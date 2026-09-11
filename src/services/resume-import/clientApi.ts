import { AIProviderConfig } from "../../lib/ai/types";
import { ParseResumeResponse, ExtractedResumePayload } from "./types";
import { parseResumeInBrowser } from "./browserResumeParser";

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
 * Uploads document to server for text extraction, AI parsing, and schema validation.
 * If the server endpoint is unavailable, in startup, or blocked by proxy auth bridge,
 * smoothly executes direct client-side parsing with the user's BYOK provider.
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

  let fileBase64 = "";
  try {
    fileBase64 = await fileToBase64(file);
  } catch (readErr: any) {
    return {
      success: false,
      error: "Failed to read the file contents. Please try again.",
      errorCode: "CORRUPT_DOCUMENT",
    };
  }

  // Attempt server-side processing first
  try {
    const response = await fetch("/api/resume/import", {
      method: "POST",
      credentials: "include",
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
      // Non-JSON response (e.g. 404 Vite fallback, 502/504 gateway, or Auth Bridge cookie check HTML)
      data = null;
    }

    if (response.ok && data?.success && data?.data) {
      return {
        success: true,
        data: data.data as ExtractedResumePayload,
      };
    }

    // If server returned a meaningful JSON error (e.g. FILE_TOO_LARGE, NO_PROVIDER), return it
    if (data && !data.success && data.error && response.status !== 404 && response.status !== 405) {
      return {
        success: false,
        error: data.error,
        errorCode: data.errorCode || "AI_FAILED",
      };
    }

    // If response was 404, 405, or non-JSON HTML, proceed to client-side fallback
    console.warn(
      `Backend /api/resume/import returned status ${response.status} (non-JSON), falling back to client-side extraction.`
    );
  } catch (netErr: any) {
    console.warn("Backend /api/resume/import unreachable, falling back to client-side extraction:", netErr?.message);
  }

  // Resilient Client-Side Fallback: Execute parsing directly in browser
  try {
    const fallbackData = await parseResumeInBrowser(file, fileBase64, providerConfig, language);
    return {
      success: true,
      data: fallbackData,
    };
  } catch (fallbackErr: any) {
    console.error("Client-side resume extraction failed:", fallbackErr);
    return {
      success: false,
      error: fallbackErr?.message || "Failed to process resume document with your AI provider.",
      errorCode: "AI_FAILED",
    };
  }
}
