import { ResumeData } from "../types";
import { initialResumeData } from "../data/initialResume";
import { arabicResumeData } from "../data/arabicResume";

export const STORAGE_KEY_USER_EDITED = "resumecraft_user_edited_v1";

/**
 * Checks if a resume matches the initial untouched English demo data.
 */
export function isUntouchedEnglishResume(data: ResumeData | null | undefined): boolean {
  if (!data || !data.personalInfo) return false;
  return (
    data.personalInfo.fullName === initialResumeData.personalInfo.fullName &&
    data.personalInfo.email === initialResumeData.personalInfo.email &&
    data.personalInfo.jobTitle === initialResumeData.personalInfo.jobTitle &&
    data.personalInfo.phone === initialResumeData.personalInfo.phone &&
    data.summary === initialResumeData.summary &&
    data.experience?.length === initialResumeData.experience.length &&
    data.experience?.[0]?.company === initialResumeData.experience[0]?.company &&
    data.skills?.length === initialResumeData.skills.length
  );
}

/**
 * Checks if a resume matches the initial untouched Arabic demo data.
 */
export function isUntouchedArabicResume(data: ResumeData | null | undefined): boolean {
  if (!data || !data.personalInfo) return false;
  return (
    data.personalInfo.fullName === arabicResumeData.personalInfo.fullName &&
    data.personalInfo.email === arabicResumeData.personalInfo.email &&
    data.personalInfo.jobTitle === arabicResumeData.personalInfo.jobTitle &&
    data.personalInfo.phone === arabicResumeData.personalInfo.phone &&
    data.summary === arabicResumeData.summary &&
    data.experience?.length === arabicResumeData.experience.length &&
    data.experience?.[0]?.company === arabicResumeData.experience[0]?.company &&
    data.skills?.length === arabicResumeData.skills.length
  );
}

/**
 * Returns true if the resume is any untouched seed resume (English or Arabic).
 */
export function isUntouchedDemoResume(data: ResumeData | null | undefined): boolean {
  return isUntouchedEnglishResume(data) || isUntouchedArabicResume(data);
}
