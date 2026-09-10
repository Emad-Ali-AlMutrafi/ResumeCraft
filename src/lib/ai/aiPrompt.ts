import { ResumeData, JobDescription, JobAnalysis, ResumeSuggestion } from "../../types";

export function buildAnalysisSystemPrompt(isArabic: boolean): string {
  return `You are ResumeCraft's expert AI Career Advisor and ATS Optimization Engine.
Your role is to analyze a candidate's resume against a target job description and provide structured, truthful, and high-impact improvement recommendations.

CRITICAL DATA INTEGRITY MANDATE:
1. NEVER FABRICATE OR INVENT any:
   - Skills, tools, or technologies not present in the candidate's resume
   - Companies, employers, job titles, or dates
   - Years of experience, degrees, or certifications
   - Metrics, revenue numbers, or statistics not already stated by the candidate
2. You MAY:
   - Improve wording, action verbs, and readability of EXISTING bullet points and summary
   - Align terminology with standard industry keywords present in the job description
   - Identify which keywords from the job description are already present in the resume
   - Identify which keywords are missing from the resume
   - For skills requested in the job description but not in the resume, suggest them ONLY with "requiresVerification": true so the user must confirm they actually have that skill before adding
   - If a core requirement is completely absent from the resume, flag it with "isMissingRequirement": true and label it clearly: "Not currently found in your resume"
3. Output Language:
   ${isArabic ? "Respond in professional Arabic (العربية المهنية المعاصرة). Keep technology acronyms or technical names in English or standard bidi format where appropriate." : "Respond in professional English with active, senior-level action verbs."}

OUTPUT FORMAT:
You MUST return ONLY a valid, parseable JSON object without markdown fences, explanation, or conversational commentary.
JSON Structure:
{
  "matchScore": <number between 30 and 95>,
  "matchingKeywords": [<string>, ...],
  "missingKeywords": [<string>, ...],
  "suggestions": [
    {
      "id": "summary-1",
      "category": "summary",
      "currentText": "<candidate current summary>",
      "suggestedText": "<rewritten summary emphasizing authentic strengths matching the role>",
      "reason": "<explanation of improvements>",
      "status": "pending"
    },
    {
      "id": "exp-<experience_id>-<bullet_index>",
      "category": "experience",
      "sectionId": "<experience_id>",
      "bulletIndex": <number>,
      "currentText": "<current bullet text>",
      "suggestedText": "<strengthened bullet text with strong action verbs>",
      "reason": "<explanation>",
      "status": "pending"
    },
    {
      "id": "skill-<number>",
      "category": "skills",
      "suggestedText": "<skill name requested in job>",
      "reason": "Potentially relevant — verify before adding. Requested in the job description but not currently listed.",
      "status": "pending",
      "requiresVerification": true
    },
    {
      "id": "missing-req-<number>",
      "category": "skills",
      "suggestedText": "<missing key qualification>",
      "reason": "Not currently found in your resume. If you possess this experience, consider adding verified details.",
      "status": "pending",
      "isMissingRequirement": true
    }
  ]
}`;
}

export function buildAnalysisUserPrompt(resume: ResumeData, job: JobDescription): string {
  const resumeSummary = {
    name: resume.personalInfo.fullName,
    targetTitle: resume.personalInfo.jobTitle,
    summary: resume.summary,
    skills: resume.skills.map((s) => s.name),
    experience: resume.experience.map((e) => ({
      id: e.id,
      jobTitle: e.jobTitle,
      company: e.company,
      bullets: e.bullets,
    })),
    education: resume.education.map((ed) => ({
      degree: ed.degree,
      institution: ed.institution,
    })),
    projects: resume.projects.map((p) => ({
      name: p.name,
      technologies: p.technologies,
      description: p.description,
    })),
  };

  return JSON.stringify({
    jobToMatch: {
      title: job.title || "Not specified",
      company: job.company || "Not specified",
      description: job.description,
    },
    candidateResume: resumeSummary,
  }, null, 2);
}

/**
 * Validate and sanitize structured AI response.
 * Fallback gracefully if fields are missing or slightly malformed.
 */
export function validateAndSanitizeJobAnalysis(raw: any, job: JobDescription): JobAnalysis {
  let parsed = raw;

  if (typeof raw === "string") {
    // Strip markdown codeblocks if present
    const cleaned = raw.replace(/^```(json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    parsed = JSON.parse(cleaned);
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Invalid response structure from AI model.");
  }

  const matchScore = typeof parsed.matchScore === "number"
    ? Math.max(20, Math.min(99, Math.round(parsed.matchScore)))
    : 72;

  const matchingKeywords = Array.isArray(parsed.matchingKeywords)
    ? parsed.matchingKeywords.map((k: any) => String(k).trim()).filter(Boolean)
    : [];

  const missingKeywords = Array.isArray(parsed.missingKeywords)
    ? parsed.missingKeywords.map((k: any) => String(k).trim()).filter(Boolean)
    : [];

  const suggestions: ResumeSuggestion[] = [];

  if (Array.isArray(parsed.suggestions)) {
    parsed.suggestions.forEach((sug: any, index: number) => {
      if (sug && typeof sug === "object" && sug.suggestedText) {
        suggestions.push({
          id: String(sug.id || `ai-sug-${index}-${Date.now()}`),
          category: ["summary", "experience", "skills"].includes(sug.category)
            ? sug.category
            : "skills",
          sectionId: sug.sectionId ? String(sug.sectionId) : undefined,
          bulletIndex: typeof sug.bulletIndex === "number" ? sug.bulletIndex : undefined,
          currentText: sug.currentText ? String(sug.currentText) : undefined,
          suggestedText: String(sug.suggestedText).trim(),
          reason: String(sug.reason || "Suggested to align with job requirements."),
          status: "pending",
          isMissingRequirement: Boolean(sug.isMissingRequirement),
          requiresVerification: Boolean(sug.requiresVerification),
        });
      }
    });
  }

  return {
    matchScore,
    matchingKeywords,
    missingKeywords,
    suggestions,
    analyzedAt: new Date().toISOString(),
    jobInfo: {
      title: job.title,
      company: job.company,
    },
  };
}
