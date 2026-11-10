export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
}

export interface ExperienceItem {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  graduationYear: string;
  gpa?: string;
  description?: string;
}

export type SkillLevel = "beginner" | "intermediate" | "advanced" | "expert";

export interface SkillItem {
  id: string;
  name: string;
  level: SkillLevel;
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  link?: string;
  description: string;
  technologies?: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialId?: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  proficiency: string;
}

export interface AwardItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
}

export interface SectionTitles {
  summary?: string;
  experience?: string;
  education?: string;
  skills?: string;
  projects?: string;
  certifications?: string;
  languages?: string;
  awards?: string;
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
  awards: AwardItem[];
  visibleSections: {
    projects: boolean;
    certifications: boolean;
    languages: boolean;
    awards: boolean;
  };
  sectionTitles?: SectionTitles;
}

export type TemplateId = "modern" | "minimal" | "executive";

export type AccentColor = "navy" | "royal" | "emerald" | "burgundy" | "slate";

export type ResumeFont = "inter" | "geist" | "source" | "georgia";

export type SpacingScale = "compact" | "comfortable" | "spacious";

export type ZoomLevel = 75 | 100 | 125;

export interface ThemeConfig {
  templateId: TemplateId;
  accentColor: AccentColor;
  font: ResumeFont;
  spacing: SpacingScale;
}

export type SaveStatus = "saved" | "saving" | "unsaved";

export type ActiveAppView = "landing" | "builder";

// --- Tailor to Job Feature Types ---

export interface JobDescription {
  title?: string;
  company?: string;
  description: string;
}

export type SuggestionCategory = "summary" | "experience" | "skills";

export type SuggestionStatus = "pending" | "applied" | "dismissed";

export interface ResumeSuggestion {
  id: string;
  category: SuggestionCategory;
  sectionId?: string; // ID of the experience item or skill item if applicable
  bulletIndex?: number; // for experience bullets
  currentText?: string;
  suggestedText: string;
  reason: string;
  status: SuggestionStatus;
  isMissingRequirement?: boolean; // When true, flagged as "Not currently found in your resume"
  requiresVerification?: boolean; // For skills: "Potentially relevant — verify before adding"
}

export interface KeywordMatch {
  keyword: string;
  status: "matched" | "missing";
  category?: "technical" | "methodology" | "soft_skill" | "domain";
  frequencyInJob?: number;
}

export interface JobAnalysis {
  matchScore: number; // 0 - 100
  matchingKeywords: string[];
  missingKeywords: string[];
  allKeywordMatches?: KeywordMatch[];
  suggestions: ResumeSuggestion[];
  analyzedAt: string;
  jobInfo: {
    title?: string;
    company?: string;
  };
}

export interface ResumeChange {
  suggestionId: string;
  category: SuggestionCategory;
  appliedAt: string;
  previousValue?: string;
  newValue: string;
}
