import { AIProviderConfig } from "../../lib/ai/types";
import { ParseResumeResponse, ExtractedResumePayload } from "./types";
import { extractTextFromBrowserFile } from "./browserDocumentExtractor";
import { parseResumeWithAI } from "./aiResumeParser";
import { validateAndNormalizeExtractedResume } from "./schemaValidation";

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

  if (!providerConfig || !providerConfig.apiKey || !providerConfig.apiKey.trim()) {
    return {
      success: false,
      error: "AI import requires an AI provider. Configure your provider in AI Settings.",
      errorCode: "NO_PROVIDER",
    };
  }

  // Strategy 1: Attempt server-side parsing endpoint
  let serverErrorOccurred = false;
  let serverErrorMessage = "";
  let serverErrorCode: ParseResumeResponse["errorCode"] = "AI_FAILED";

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
    let isJson = false;
    try {
      data = JSON.parse(responseText);
      isJson = true;
    } catch {
      // Non-JSON response (e.g., 404 HTML, gateway 502, proxy redirect)
      isJson = false;
    }

    if (isJson && response.ok && data?.success) {
      return {
        success: true,
        data: data.data as ExtractedResumePayload,
      };
    }

    if (isJson && data && !data.success) {
      // User-specific validation or configuration error
      if (data.errorCode === "FILE_TOO_LARGE" || data.errorCode === "NO_PROVIDER") {
        return {
          success: false,
          error: data.error,
          errorCode: data.errorCode,
        };
      }
      serverErrorMessage = data.error;
      serverErrorCode = data.errorCode;
      serverErrorOccurred = true;
    } else if (!response.ok || !isJson) {
      // 404 or HTML response from preview proxy
      console.warn(`Server-side /api/resume/import returned status ${response.status} (non-JSON), falling back to client-side extraction.`);
      serverErrorOccurred = true;
    }
  } catch (netErr: any) {
    console.warn("Network request to /api/resume/import failed, falling back to client parser:", netErr?.message);
    serverErrorOccurred = true;
  }

  // Strategy 2: Client-side parsing fallback (runs in browser without requiring backend proxy)
  if (serverErrorOccurred) {
    try {
      console.log("Extracting document text directly in browser...");
      const extraction = await extractTextFromBrowserFile(file);

      if (!extraction.text || (extraction.wordCount < 3 && !extraction.isScanned)) {
        return {
          success: false,
          errorCode: "NO_TEXT",
          error: "No readable text could be found in this resume. If this is a scanned document, please ensure it contains selectable text or try another format.",
        };
      }

      console.log(`Extracted ${extraction.wordCount} words. Sending to AI provider directly...`);
      const rawAiJson = await parseResumeWithAI(
        extraction.text,
        providerConfig,
        language
      );

      const payload = validateAndNormalizeExtractedResume(rawAiJson, {
        fileName: file.name,
        fileSize: file.size,
        rawTextPreview: extraction.text.slice(0, 3000),
        isScanned: extraction.isScanned,
      });

      return {
        success: true,
        data: payload,
      };
    } catch (clientErr: any) {
      console.error("Client-side fallback error:", clientErr);
      return {
        success: false,
        error: clientErr?.message || serverErrorMessage || "Could not process resume with the current AI provider.",
        errorCode: serverErrorCode || "AI_FAILED",
      };
    }
  }

  return {
    success: false,
    error: "An unexpected error occurred during resume import.",
    errorCode: "AI_FAILED",
  };
}
