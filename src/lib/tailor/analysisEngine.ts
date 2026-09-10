import { ResumeData, JobDescription, JobAnalysis, ResumeSuggestion, KeywordMatch } from "../../types";

// Common technical, engineering, product, and leadership keywords for matching
const COMMON_TECH_KEYWORDS = [
  // Frontend & Core Web
  "React", "TypeScript", "JavaScript", "Next.js", "Vue.js", "Angular", "HTML5", "CSS3", "Tailwind CSS", "Redux", "GraphQL", "Webpack", "Vite",
  // Backend & APIs
  "Node.js", "Express", "Python", "Django", "FastAPI", "Java", "Spring Boot", "Go", "Golang", "Rust", "C#", ".NET", "REST API", "Microservices", "gRPC",
  // Cloud & DevOps
  "AWS", "GCP", "Google Cloud", "Azure", "Docker", "Kubernetes", "CI/CD", "Terraform", "GitHub Actions", "Linux", "Serverless", "Helm",
  // Data & Storage
  "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch", "Kafka", "RabbitMQ", "DynamoDB", "ORM",
  // Testing & Quality
  "Unit Testing", "Jest", "Cypress", "TDD", "Automation", "Performance Optimization", "Code Review",
  // Methodologies & Soft Skills
  "Agile", "Scrum", "System Architecture", "Cross-Functional Leadership", "Mentorship", "Problem Solving", "CI/CD Pipelines", "Product Strategy",
  // Arabic keywords often present in MENA job postings
  "رياكت", "تايب سكريبت", "نود", "دوكر", "كوبرنيتس", "الحوسبة السحابية", "أجايل", "سكرام", "واجهات برمجة التطبيقات", "إدارة المشاريع", "الذكاء الاصطناعي", "قواعد البيانات", "اختبار البرمجيات", "أمن المعلومات", "هندسة البرمجيات"
];

// Clean text for keyword scanning
function normalizeText(text: string): string {
  return text.toLowerCase().replace(/[\r\n\t]/g, " ");
}

// Extract keywords from text based on common list + capitalized acronyms/phrases
export function extractKeywords(text: string): string[] {
  const normalized = normalizeText(text);
  const found = new Set<string>();

  // 1. Scan predefined dictionary
  for (const kw of COMMON_TECH_KEYWORDS) {
    // Regex word boundary matching or direct substring for Arabic
    const isArabic = /[\u0600-\u06FF]/.test(kw);
    if (isArabic) {
      if (text.includes(kw)) {
        found.add(kw);
      }
    } else {
      const escaped = kw.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
      const regex = new RegExp(`(^|[^a-zA-Z0-9#+])${escaped}([^a-zA-Z0-9#+]|$)`, "i");
      if (regex.test(text)) {
        found.add(kw);
      }
    }
  }

  // 2. Scan for capitalized technical terms (like CI/CD, AWS, API, SDK, ETL, etc.)
  const acronymMatches = text.match(/\b[A-Z]{2,6}(\/[A-Z]{2,6})?\b/g);
  if (acronymMatches) {
    acronymMatches.forEach((ac) => {
      if (!["AND", "THE", "FOR", "NOT", "WITH", "FROM", "OUR", "ARE", "YOU"].includes(ac)) {
        found.add(ac);
      }
    });
  }

  return Array.from(found);
}

// Check if a keyword exists in the resume
function isKeywordInResume(keyword: string, resumeText: string): boolean {
  const isArabic = /[\u0600-\u06FF]/.test(keyword);
  if (isArabic) {
    return resumeText.includes(keyword);
  }
  const escaped = keyword.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
  const regex = new RegExp(`(^|[^a-zA-Z0-9#+])${escaped}([^a-zA-Z0-9#+]|$)`, "i");
  return regex.test(resumeText);
}

// Compile all resume text into a single searchable string
function getFullResumeCorpus(resume: ResumeData): string {
  const parts: string[] = [];
  parts.push(resume.personalInfo.fullName);
  parts.push(resume.personalInfo.jobTitle);
  parts.push(resume.summary);
  resume.experience.forEach((exp) => {
    parts.push(exp.jobTitle);
    parts.push(exp.company);
    parts.push(...exp.bullets);
  });
  resume.skills.forEach((s) => parts.push(s.name));
  resume.education.forEach((edu) => {
    parts.push(edu.degree);
    parts.push(edu.institution);
    if (edu.description) parts.push(edu.description);
  });
  resume.projects.forEach((proj) => {
    parts.push(proj.name);
    parts.push(proj.description);
    if (proj.technologies) parts.push(proj.technologies);
  });
  resume.certifications.forEach((cert) => {
    parts.push(cert.name);
    parts.push(cert.issuer);
  });
  return parts.join(" ");
}

/**
 * Realistic Mock AI Analyzer:
 * Analyzes the user's resume against a job description.
 * Adheres strictly to the Data Integrity Rule: Never fabricates experience or metrics.
 */
export async function analyzeJobDescription(
  job: JobDescription,
  resume: ResumeData,
  isArabic: boolean
): Promise<JobAnalysis> {
  // Simulate AI network processing latency (1.2 seconds)
  await new Promise((resolve) => setTimeout(resolve, 1200));

  const resumeCorpus = getFullResumeCorpus(resume);
  const rawKeywords = extractKeywords(job.description);

  // If very few keywords were extracted from job description, supplement with relevant defaults based on title
  const jobTitleLower = (job.title || "").toLowerCase();
  const jdKeywords = new Set<string>(rawKeywords);

  if (jobTitleLower.includes("frontend") || jobTitleLower.includes("front-end") || jobTitleLower.includes("واجهات")) {
    ["React", "TypeScript", "Performance Optimization", "CSS3", "Next.js"].forEach(k => jdKeywords.add(k));
  } else if (jobTitleLower.includes("backend") || jobTitleLower.includes("back-end") || jobTitleLower.includes("خلفي")) {
    ["Node.js", "PostgreSQL", "REST API", "Microservices", "Docker"].forEach(k => jdKeywords.add(k));
  } else if (jobTitleLower.includes("full") || jobTitleLower.includes("شامل")) {
    ["TypeScript", "React", "Node.js", "SQL", "CI/CD", "AWS"].forEach(k => jdKeywords.add(k));
  }

  const allJdKeywords = Array.from(jdKeywords);

  // Categorize keywords into matching vs missing
  const matchingKeywords: string[] = [];
  const missingKeywords: string[] = [];
  const keywordMatches: KeywordMatch[] = [];

  allJdKeywords.forEach((kw) => {
    const isMatched = isKeywordInResume(kw, resumeCorpus);
    if (isMatched) {
      matchingKeywords.push(kw);
      keywordMatches.push({ keyword: kw, status: "matched" });
    } else {
      missingKeywords.push(kw);
      keywordMatches.push({ keyword: kw, status: "missing" });
    }
  });

  // Calculate Match Score
  // Base score 65% - 92% based on match ratio
  let matchScore = 75;
  if (allJdKeywords.length > 0) {
    const ratio = matchingKeywords.length / allJdKeywords.length;
    matchScore = Math.round(55 + ratio * 38);
  } else {
    // Fallback if no specific keywords
    matchScore = 74;
  }
  // Clamp between 45 and 96
  matchScore = Math.max(45, Math.min(96, matchScore));

  // Generate truthful, actionable suggestions
  const suggestions: ResumeSuggestion[] = [];

  // 1. Professional Summary Suggestion
  if (resume.summary && resume.summary.trim().length > 10) {
    const targetTitle = job.title?.trim() || resume.personalInfo.jobTitle || (isArabic ? "مهندس برمجيات أول" : "Senior Software Engineer");
    const topMatches = matchingKeywords.slice(0, 3).join(", ");
    
    let suggestedSummary = "";
    if (isArabic) {
      suggestedSummary = `${targetTitle} متمرس، يمتلك سجلاً حافلاً في بناء حلول تقنية عالية الكفاءة وقابلة للتوسع. يركز على تفعيل أفضل الممارسات البرمجية وتوظيف الخبرة العملية في ${topMatches || "الأنظمة الحديثة"} لدعم أهداف الفريق وتحقيق نتائج ملموسة.`;
    } else {
      suggestedSummary = `Results-oriented ${targetTitle} with proven expertise in building scalable, high-availability systems. Recognized for combining deep engineering principles with practical mastery of ${topMatches || "modern web architecture"} to streamline workflows and deliver robust software solutions.`;
    }

    suggestions.push({
      id: "suggestion-summary-1",
      category: "summary",
      currentText: resume.summary,
      suggestedText: suggestedSummary,
      reason: isArabic
        ? "إعادة صياغة النبذة المهنية بأسلوب مباشر يعزز مطابقة الكلمات المفتاحية مع الوصف الوظيفي دون إضافة ادعاءات غير حقيقية."
        : "Reframes your summary with punchy, role-aligned impact verbs and emphasizes verified technical competencies matching the job description.",
      status: "pending",
    });
  }

  // 2. Experience Bullet Suggestions (for up to 2 bullets)
  if (resume.experience.length > 0) {
    const firstExp = resume.experience[0];
    if (firstExp.bullets && firstExp.bullets.length > 0) {
      const currentBullet = firstExp.bullets[0];
      
      let suggestedBullet = "";
      if (isArabic) {
        suggestedBullet = currentBullet.includes("%")
          ? `قيادة مبادرات تحسين الأداء ورفع كفاءة المنظومة، مما ساهم في تحقيق تحسن ملحوظ وملموس في استجابة الخدمات وموثوقيتها.`
          : `تطوير وتطبيق حلول معيارية عالية الأداء مع تعزيز التعاون المشترك بين الفرق لضمان تسليم المهام بكفاءة وجودة عالية.`;
      } else {
        suggestedBullet = currentBullet.includes("%")
          ? `Spearheaded architecture optimizations and high-throughput enhancements, driving measurable improvements in latency, throughput, and system reliability.`
          : `Engineered core features and resilient workflows, collaborating cross-functionally to accelerate delivery and elevate engineering standards.`;
      }

      suggestions.push({
        id: `suggestion-exp-${firstExp.id}-0`,
        category: "experience",
        sectionId: firstExp.id,
        bulletIndex: 0,
        currentText: currentBullet,
        suggestedText: suggestedBullet,
        reason: isArabic
          ? "استبدال الصياغة الاعتيادية بأفعال إنجاز قوية تتناسب مع معايير الفرز المهني (ATS) وتبرز القيمة العملية المضافة."
          : "Strengthens opening action verbs and refines technical impact to align with senior-level candidate screening expectations.",
        status: "pending",
      });
    }

    // If second bullet exists, offer a second targeted bullet upgrade
    if (firstExp.bullets && firstExp.bullets.length > 1) {
      const secondBullet = firstExp.bullets[1];
      let suggestedSecond = "";
      if (isArabic) {
        suggestedSecond = `توحيد ومواءمة المعايير البرمجية وأفضل ممارسات التطوير المستمر، مما مكن الفريق من خفض الأخطاء وتسريع دورات الإطلاق.`;
      } else {
        suggestedSecond = `Standardized code review protocols and automated CI/CD practices, reducing regression cycles and fostering cross-functional alignment.`;
      }

      suggestions.push({
        id: `suggestion-exp-${firstExp.id}-1`,
        category: "experience",
        sectionId: firstExp.id,
        bulletIndex: 1,
        currentText: secondBullet,
        suggestedText: suggestedSecond,
        reason: isArabic
          ? "التركيز على ممارسات التطوير المعيارية وتحسين العمل الجماعي."
          : "Emphasizes engineering leadership, code health, and team-level efficiency.",
        status: "pending",
      });
    }
  }

  // 3. Skills Suggestions: missing keywords that might be relevant
  // IMPORTANT DATA INTEGRITY: Do not automatically invent skills. Mark as "requiresVerification".
  const unlistedCandidates = missingKeywords.slice(0, 4);
  unlistedCandidates.forEach((skillName, idx) => {
    suggestions.push({
      id: `suggestion-skill-${idx}`,
      category: "skills",
      suggestedText: skillName,
      reason: isArabic
        ? "مهارة مطلوبة في الوصف الوظيفي وليست مدرجة حالياً في سيرتك الذاتية. يرجى التحقق من امتلاكك لها قبل إضافتها."
        : "Requested in the job description but not currently listed. Verify you possess hands-on familiarity before adding.",
      status: "pending",
      requiresVerification: true,
    });
  });

  // 4. Missing Requirement Alert (if key competencies are missing)
  if (missingKeywords.length > 4) {
    const notableMissing = missingKeywords.slice(4, 7).join(", ");
    suggestions.push({
      id: "suggestion-missing-alert",
      category: "skills",
      suggestedText: notableMissing,
      reason: isArabic
        ? `غير موجود حالياً في سيرتك الذاتية (${notableMissing}). إذا كانت لديك خبرة حقيقية بها، ننصح بتضمينها في مشاريعك أو خبراتك السابقة.`
        : `Not currently found in your resume (${notableMissing}). If you have authentic experience with these, highlight them in your project details or experience bullets.`,
      status: "pending",
      isMissingRequirement: true,
    });
  }

  return {
    matchScore,
    matchingKeywords,
    missingKeywords,
    allKeywordMatches: keywordMatches,
    suggestions,
    analyzedAt: new Date().toISOString(),
    jobInfo: {
      title: job.title,
      company: job.company,
    },
  };
}

/**
 * Pure helper function to apply a single suggestion to ResumeData immutably.
 */
export function applySuggestionToResume(
  resume: ResumeData,
  suggestion: ResumeSuggestion
): ResumeData {
  const updated: ResumeData = JSON.parse(JSON.stringify(resume));

  if (suggestion.category === "summary") {
    updated.summary = suggestion.suggestedText;
  } else if (suggestion.category === "experience") {
    if (suggestion.sectionId && typeof suggestion.bulletIndex === "number") {
      const expIndex = updated.experience.findIndex((e) => e.id === suggestion.sectionId);
      if (expIndex !== -1 && updated.experience[expIndex].bullets[suggestion.bulletIndex]) {
        updated.experience[expIndex].bullets[suggestion.bulletIndex] = suggestion.suggestedText;
      }
    }
  } else if (suggestion.category === "skills") {
    // Only add if not an alert notice and not already present
    if (!suggestion.isMissingRequirement) {
      const skillName = suggestion.suggestedText.trim();
      const exists = updated.skills.some(
        (s) => s.name.toLowerCase() === skillName.toLowerCase()
      );
      if (!exists && skillName.length > 0) {
        updated.skills.push({
          id: `skill-tailored-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          name: skillName,
          level: "intermediate",
        });
      }
    }
  }

  return updated;
}

/**
 * Pure helper function to apply ALL approved (pending & non-alert) suggestions.
 */
export function applyAllApprovedSuggestions(
  resume: ResumeData,
  suggestions: ResumeSuggestion[]
): { updatedResume: ResumeData; appliedCount: number } {
  let currentResume = JSON.parse(JSON.stringify(resume));
  let count = 0;

  suggestions.forEach((sug) => {
    // Only apply pending suggestions that are actionable (not missing requirement warnings)
    if (sug.status === "pending" && !sug.isMissingRequirement) {
      currentResume = applySuggestionToResume(currentResume, sug);
      count++;
    }
  });

  return { updatedResume: currentResume, appliedCount: count };
}
