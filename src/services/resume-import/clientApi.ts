import { AIProviderConfig } from "../../lib/ai/types";
import { ParseResumeResponse, ExtractedResumePayload } from "./types";

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const SUPPORTED_EXTENSIONS = [".pdf", ".docx", ".doc", ".txt"];

/**
 * Validates file constraints prior to upload
 */
export function validateResumeFile(file: File): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: "No file was selected." };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size exceeds the 10 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB). Please upload a smaller file.`,
    };
  }

  const name = file.name.toLowerCase();
  const hasSupportedExt = SUPPORTED_EXTENSIONS.some((ext) => name.endsWith(ext));

  if (!hasSupportedExt) {
    return {
      valid: false,
      error: "Unsupported file format. Please upload a PDF (.pdf), Word document (.docx), or text file (.txt).",
    };
  }

  return { valid: true };
}

/**
 * Converts browser File to Base64
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Strip metadata data:...;base64,
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads document to server for text extraction, AI parsing, and schema validation
 */
export async function uploadAndParseResume(
  file: File,
  providerConfig: AIProviderConfig,
  language: "en" | "ar" = "en"
): Promise<ParseResumeResponse> {
  const validation = validateResumeFile(file);
  if (!validation.valid) {
    return {
      success: false,
      error: validation.error,
      errorCode: "UNSUPPORTED_TYPE",
    };
  }

  try {
    const fileBase64 = await fileToBase64(file);

    const response = await fetch("/api/resume/import", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        fileBase64,
        providerConfig,
        language,
      }),
    });

    const responseText = await response.text();
    let data: any = null;
    try {
      data = JSON.parse(responseText);
    } catch {
      // Non-JSON response (e.g. 502/504 gateway or proxy HTML)
      return {
        success: false,
        error: `Server returned an unexpected response (status ${response.status}). Please try again.`,
        errorCode: "AI_FAILED",
      };
    }

    if (response.ok && data?.success && data?.data) {
      return {
        success: true,
        data: data.data as ExtractedResumePayload,
      };
    }

    return {
      success: false,
      error: data?.error || "Failed to process resume document.",
      errorCode: data?.errorCode || "AI_FAILED",
    };
  } catch (netErr: any) {
    console.error("Resume import network error:", netErr);
    return {
      success: false,
      error: netErr?.message || "Failed to connect to the resume import service.",
      errorCode: "AI_FAILED",
    };
  }
}
