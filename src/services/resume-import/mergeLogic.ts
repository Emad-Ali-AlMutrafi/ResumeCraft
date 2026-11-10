import { ResumeData, SkillItem } from "../../types";
import { ImportMode } from "./types";
import { isUntouchedDemoResume } from "../../lib/resumeSafety";

/**
 * Checks if a resume is virtually blank or contains purely placeholder content.
 */
export function isResumeDataEmpty(data: ResumeData): boolean {
  if (!data) return true;
  const hasName = Boolean(data.personalInfo?.fullName?.trim());
  const hasExp = (data.experience || []).length > 0;
  const hasEdu = (data.education || []).length > 0;
  const hasSkills = (data.skills || []).length > 0;

  return !hasName && !hasExp && !hasEdu && !hasSkills;
}

/**
 * Normalizes strings for robust duplicate detection (case-insensitive, trims punctuation)
 */
function normalizeKey(str: string): string {
  return (str || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "")
    .trim();
}

/**
 * Merges extracted resume data into existing resume data based on the chosen mode.
 */
export function applyImportedResume(
  existing: ResumeData,
  incoming: ResumeData,
  mode: ImportMode
): ResumeData {
  if (mode === "new" || mode === "replace" || isUntouchedDemoResume(existing) || isResumeDataEmpty(existing)) {
    // Clean slate replacement
    return {
      ...incoming,
      visibleSections: {
        projects: incoming.projects.length > 0,
        certifications: incoming.certifications.length > 0,
        languages: incoming.languages.length > 0,
        awards: incoming.awards.length > 0,
      },
    };
  }

  // Merge Mode: intelligently merge without duplicates
  // 1. Personal Info: keep existing if set; fill in any missing fields from incoming
  const personalInfo = {
    fullName: existing.personalInfo.fullName?.trim() || incoming.personalInfo.fullName?.trim() || "",
    jobTitle: existing.personalInfo.jobTitle?.trim() || incoming.personalInfo.jobTitle?.trim() || "",
    email: existing.personalInfo.email?.trim() || incoming.personalInfo.email?.trim() || "",
    phone: existing.personalInfo.phone?.trim() || incoming.personalInfo.phone?.trim() || "",
    location: existing.personalInfo.location?.trim() || incoming.personalInfo.location?.trim() || "",
    linkedin: existing.personalInfo.linkedin?.trim() || incoming.personalInfo.linkedin?.trim() || "",
    portfolio: existing.personalInfo.portfolio?.trim() || incoming.personalInfo.portfolio?.trim() || "",
  };

  // 2. Summary: if existing summary is empty, use incoming
  const summary = existing.summary?.trim() ? existing.summary : incoming.summary;

  // 3. Experience: deduplicate by (company + jobTitle) or exact dates
  const existingExpKeys = new Set(
    existing.experience.map(
      (e) => `${normalizeKey(e.company)}_${normalizeKey(e.jobTitle)}`
    )
  );
  const newExperiences = incoming.experience.filter((e) => {
    const key = `${normalizeKey(e.company)}_${normalizeKey(e.jobTitle)}`;
    return !existingExpKeys.has(key);
  });
  const experience = [...existing.experience, ...newExperiences];

  // 4. Education: deduplicate by (institution + degree)
  const existingEduKeys = new Set(
    existing.education.map(
      (e) => `${normalizeKey(e.institution)}_${normalizeKey(e.degree)}`
    )
  );
  const newEducation = incoming.education.filter((e) => {
    const key = `${normalizeKey(e.institution)}_${normalizeKey(e.degree)}`;
    return !existingEduKeys.has(key);
  });
  const education = [...existing.education, ...newEducation];

  // 5. Skills: deduplicate by normalized skill name
  const existingSkillNames = new Set(
    existing.skills.map((s) => normalizeKey(s.name))
  );
  const newSkills = incoming.skills.filter(
    (s) => !existingSkillNames.has(normalizeKey(s.name))
  );
  const skills: SkillItem[] = [...existing.skills, ...newSkills];

  // 6. Projects: deduplicate by project name
  const existingProjKeys = new Set(
    existing.projects.map((p) => normalizeKey(p.name))
  );
  const newProjects = incoming.projects.filter(
    (p) => !existingProjKeys.has(normalizeKey(p.name))
  );
  const projects = [...existing.projects, ...newProjects];

  // 7. Certifications: deduplicate by certification name
  const existingCertKeys = new Set(
    existing.certifications.map((c) => normalizeKey(c.name))
  );
  const newCertifications = incoming.certifications.filter(
    (c) => !existingCertKeys.has(normalizeKey(c.name))
  );
  const certifications = [...existing.certifications, ...newCertifications];

  // 8. Languages: deduplicate by language name
  const existingLangKeys = new Set(
    existing.languages.map((l) => normalizeKey(l.language))
  );
  const newLanguages = incoming.languages.filter(
    (l) => !existingLangKeys.has(normalizeKey(l.language))
  );
  const languages = [...existing.languages, ...newLanguages];

  // 9. Awards: deduplicate by award title
  const existingAwardKeys = new Set(
    existing.awards.map((a) => normalizeKey(a.title))
  );
  const newAwards = incoming.awards.filter(
    (a) => !existingAwardKeys.has(normalizeKey(a.title))
  );
  const awards = [...existing.awards, ...newAwards];

  return {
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
      projects: existing.visibleSections.projects || projects.length > 0,
      certifications: existing.visibleSections.certifications || certifications.length > 0,
      languages: existing.visibleSections.languages || languages.length > 0,
      awards: existing.visibleSections.awards || awards.length > 0,
    },
    sectionTitles: existing.sectionTitles || incoming.sectionTitles,
  };
}
