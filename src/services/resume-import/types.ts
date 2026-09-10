import { ResumeData, SkillLevel } from "../../types";
import { AIProviderConfig } from "../../lib/ai/types";

export type ConfidenceLevel = "high" | "medium" | "needs_review";

export interface FieldVerification {
  level: ConfidenceLevel;
  reason?: string;
  isUncertain?: boolean;
}

export type SectionVerificationMap = Record<string, FieldVerification>;

export type ImportMode = "new" | "merge" | "replace";

export interface ExtractedResumePayload {
  resumeData: ResumeData;
  confidenceMap: SectionVerificationMap;
  warnings: string[];
  rawTextPreview: string;
  fileName: string;
  fileSize: number;
  detectedLanguage: "en" | "ar" | "mixed";
  isScanned: boolean;
}

export interface ParseResumeRequest {
  fileName: string;
  fileType: string;
  fileBase64: string;
  providerConfig: AIProviderConfig;
  language?: "en" | "ar";
}

export interface ParseResumeResponse {
  success: boolean;
  data?: ExtractedResumePayload;
  error?: string;
  errorCode?:
    | "UNSUPPORTED_TYPE"
    | "FILE_TOO_LARGE"
    | "CORRUPT_DOCUMENT"
    | "NO_TEXT"
    | "NO_PROVIDER"
    | "AUTH_FAILED"
    | "AI_FAILED"
    | "VALIDATION_FAILED";
}

export type ProcessingStepId = "reading" | "extracting" | "structuring" | "preparing";

export interface ProcessingStep {
  id: ProcessingStepId;
  label: string;
  status: "pending" | "running" | "completed" | "error";
}
