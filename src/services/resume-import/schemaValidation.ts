import {
  ResumeData,
  PersonalInfo,
  ExperienceItem,
  EducationItem,
  SkillItem,
  ProjectItem,
  CertificationItem,
  LanguageItem,
  AwardItem,
  SkillLevel,
} from "../../types";
import {
  ExtractedResumePayload,
  SectionVerificationMap,
  FieldVerification,
} from "./types";

/**
 * Generate a collision-safe item ID
 */
function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
}

/**
 * Strips markdown code blocks and trims extraneous text
 */
function extractJsonSubstring(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "");
    cleaned = cleaned.replace(/\s*```$/, "");
  }
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned.trim();
}

/**
 * Attempts a safe repair of common JSON anomalies (such as unescaped newlines or trailing commas)
 */
function safeJsonParse(raw: string): any {
  const candidate = extractJsonSubstring(raw);
  try {
    return JSON.parse(candidate);
  } catch {
    // Attempt repair: remove trailing commas before } or ]
    const repaired = candidate
      .replace(/,\s*([}\]])/g, "$1")
      .replace(/[\u0000-\u001F\u007F-\u009F]/g, "");
    return JSON.parse(repaired);
  }
}

/**
 * Validates and normalizes raw AI output into a guaranteed conformant ExtractedResumePayload.
 */
export function validateAndNormalizeExtractedResume(
  rawJsonText: string,
  meta: {
    fileName: string;
    fileSize: number;
    rawTextPreview: string;
    isScanned: boolean;
  }
): ExtractedResumePayload {
  let parsed: any;
  try {
    parsed = safeJsonParse(rawJsonText);
  } catch (err: any) {
    throw new Error(
      "The AI model returned an unreadable response format. Please retry the import or check your model settings."
    );
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Invalid structure returned by AI parser.");
  }

  const warnings: string[] = Array.isArray(parsed.warnings)
    ? parsed.warnings.map(String).filter(Boolean)
    : [];

  const confidenceMap: SectionVerificationMap = {};

  // 1. Personal Info
  const rawInfo = parsed.personalInfo || {};
  const personalInfo: PersonalInfo = {
    fullName: String(rawInfo.fullName || "").trim(),
    jobTitle: String(rawInfo.jobTitle || "").trim(),
    email: String(rawInfo.email || "").trim(),
    phone: String(rawInfo.phone || "").trim(),
    location: String(rawInfo.location || "").trim(),
    linkedin: String(rawInfo.linkedin || "").trim(),
    portfolio: String(rawInfo.portfolio || "").trim(),
  };

  // Evaluate Personal Info Confidence
  if (personalInfo.fullName) {
    if (personalInfo.fullName.length < 3 || /resume|curriculum|cv/i.test(personalInfo.fullName)) {
      confidenceMap["personalInfo.fullName"] = {
        level: "needs_review",
        reason: "Name appears generic or uncertain.",
      };
      warnings.push("Please verify your extracted full name.");
    } else {
      confidenceMap["personalInfo.fullName"] = { level: "high" };
    }
  } else {
    confidenceMap["personalInfo.fullName"] = {
      level: "needs_review",
      reason: "No name was identified.",
    };
  }

  if (personalInfo.email) {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalInfo.email)) {
      confidenceMap["personalInfo.email"] = { level: "high" };
    } else {
      confidenceMap["personalInfo.email"] = {
        level: "needs_review",
        reason: "Email format seems fragmented.",
      };
    }
  }

  if (personalInfo.phone) {
    const digitCount = (personalInfo.phone.match(/\d/g) || []).length;
    confidenceMap["personalInfo.phone"] = {
      level: digitCount >= 7 ? "high" : "medium",
    };
  }

  // 2. Summary
  const summary = String(parsed.summary || "").trim();

  // 3. Experience
  const rawExperience = Array.isArray(parsed.experience) ? parsed.experience : [];
  const experience: ExperienceItem[] = rawExperience
    .filter((item: any) => item && (item.jobTitle || item.company))
    .map((item: any) => {
      const bullets = Array.isArray(item.bullets)
        ? item.bullets.map(String).map((b: string) => b.trim()).filter(Boolean)
        : [];

      return {
        id: item.id ? String(item.id) : makeId("exp"),
        jobTitle: String(item.jobTitle || "Role").trim(),
        company: String(item.company || "").trim(),
        location: String(item.location || "").trim(),
        startDate: String(item.startDate || "").trim(),
        endDate: String(item.endDate || (item.current ? "Present" : "")).trim(),
        current: Boolean(item.current || /present|current|الآن/i.test(item.endDate || "")),
        bullets: bullets.length > 0 ? bullets : ["Maintained key professional responsibilities."],
      };
    });

  confidenceMap["experience"] = {
    level: experience.length > 0 ? "high" : "medium",
  };

  // 4. Education
  const rawEducation = Array.isArray(parsed.education) ? parsed.education : [];
  const education: EducationItem[] = rawEducation
    .filter((item: any) => item && (item.institution || item.degree))
    .map((item: any) => ({
      id: item.id ? String(item.id) : makeId("edu"),
      degree: String(item.degree || "").trim(),
      institution: String(item.institution || "").trim(),
      location: String(item.location || "").trim(),
      graduationYear: String(item.graduationYear || "").trim(),
      gpa: item.gpa ? String(item.gpa).trim() : undefined,
      description: item.description ? String(item.description).trim() : undefined,
    }));

  confidenceMap["education"] = {
    level: education.length > 0 ? "high" : "medium",
  };

  // 5. Skills
  const validLevels: SkillLevel[] = ["beginner", "intermediate", "advanced", "expert"];
  const rawSkills = Array.isArray(parsed.skills) ? parsed.skills : [];
  const seenSkillNames = new Set<string>();
  const skills: SkillItem[] = [];

  for (const item of rawSkills) {
    const name = typeof item === "string" ? item.trim() : String(item?.name || "").trim();
    if (!name || seenSkillNames.has(name.toLowerCase())) continue;
    seenSkillNames.add(name.toLowerCase());

    const levelCandidate = String(item?.level || "").toLowerCase();
    const level: SkillLevel = validLevels.includes(levelCandidate as SkillLevel)
      ? (levelCandidate as SkillLevel)
      : "intermediate";

    skills.push({
      id: makeId("sk"),
      name,
      level,
    });
  }

  confidenceMap["skills"] = {
    level: skills.length > 0 ? "high" : "medium",
  };

  // 6. Projects
  const rawProjects = Array.isArray(parsed.projects) ? parsed.projects : [];
  const projects: ProjectItem[] = rawProjects
    .filter((item: any) => item && (item.name || item.description))
    .map((item: any) => ({
      id: makeId("proj"),
      name: String(item.name || "Project").trim(),
      role: String(item.role || "").trim(),
      link: item.link ? String(item.link).trim() : undefined,
      description: String(item.description || "").trim(),
      technologies: item.technologies ? String(item.technologies).trim() : undefined,
    }));

  // 7. Certifications
  const rawCerts = Array.isArray(parsed.certifications) ? parsed.certifications : [];
  const certifications: CertificationItem[] = rawCerts
    .filter((item: any) => item && item.name)
    .map((item: any) => ({
      id: makeId("cert"),
      name: String(item.name || "").trim(),
      issuer: String(item.issuer || "").trim(),
      issueDate: String(item.issueDate || "").trim(),
      credentialId: item.credentialId ? String(item.credentialId).trim() : undefined,
    }));

  // 8. Languages
  const rawLanguages = Array.isArray(parsed.languages) ? parsed.languages : [];
  const validProficiencies = ["Native", "Fluent", "Proficient", "Conversational"] as const;
  const languages: LanguageItem[] = rawLanguages
    .filter((item: any) => item && (item.language || item.name))
    .map((item: any) => {
      const langName = String(item.language || item.name || "").trim();
      const prof = String(item.proficiency || "Proficient");
      const matchedProf = validProficiencies.find(
        (p) => p.toLowerCase() === prof.toLowerCase()
      ) || "Proficient";

      return {
        id: makeId("lang"),
        language: langName,
        proficiency: matchedProf,
      };
    });

  // 9. Awards
  const rawAwards = Array.isArray(parsed.awards) ? parsed.awards : [];
  const awards: AwardItem[] = rawAwards
    .filter((item: any) => item && item.title)
    .map((item: any) => ({
      id: makeId("award"),
      title: String(item.title || "").trim(),
      issuer: String(item.issuer || "").trim(),
      year: String(item.year || "").trim(),
    }));

  // Merge AI confidence map if present
  if (parsed.confidenceMap && typeof parsed.confidenceMap === "object") {
    for (const [key, val] of Object.entries(parsed.confidenceMap)) {
      if (val && typeof val === "object" && (val as any).level) {
        const lvl = (val as any).level;
        if (lvl === "high" || lvl === "medium" || lvl === "needs_review") {
          confidenceMap[key] = {
            level: lvl,
            reason: (val as any).reason ? String((val as any).reason) : undefined,
          };
        }
      }
    }
  }

  // Detect language
  const combinedText = `${personalInfo.fullName} ${summary} ${experience.map((e) => e.jobTitle).join(" ")}`;
  const arabicCharCount = (combinedText.match(/[\u0600-\u06FF]/g) || []).length;
  const latinCharCount = (combinedText.match(/[a-zA-Z]/g) || []).length;
  let detectedLanguage: "en" | "ar" | "mixed" = "en";
  if (arabicCharCount > 20 && latinCharCount > 20) {
    detectedLanguage = "mixed";
  } else if (arabicCharCount > latinCharCount) {
    detectedLanguage = "ar";
  }

  const resumeData: ResumeData = {
    personalInfo,
    summary,
    experience,
    education,
    skills,
    projects,
    certifications,
    languages,
    awards,
    visibleSections: {
      projects: projects.length > 0,
      certifications: certifications.length > 0,
      languages: languages.length > 0,
      awards: awards.length > 0,
    },
  };

  return {
    resumeData,
    confidenceMap,
    warnings,
    rawTextPreview: meta.rawTextPreview,
    fileName: meta.fileName,
    fileSize: meta.fileSize,
    detectedLanguage,
    isScanned: meta.isScanned,
  };
}
