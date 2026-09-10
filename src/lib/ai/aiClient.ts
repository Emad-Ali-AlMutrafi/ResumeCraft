import { AIProviderConfig, StoredAIConfig, TestConnectionResponse, AnalyzeJobResponse } from "./types";
import { ResumeData, JobDescription, JobAnalysis } from "../../types";
import { maskApiKey } from "./providersConfig";
import { testProviderConnection, executeProviderAnalysis } from "./serverAI";

export const STORAGE_KEY_AI_CONFIG = "resumecraft_ai_byok_v1";

// In-memory cache for the current session to minimize writing sensitive credentials
let memoryConfig: AIProviderConfig | null = null;

export function loadAIConfig(): AIProviderConfig | null {
  if (memoryConfig && memoryConfig.apiKey) {
    return memoryConfig;
  }

  try {
    // Check sessionStorage first for high security, then localStorage
    const saved = sessionStorage.getItem(STORAGE_KEY_AI_CONFIG) || localStorage.getItem(STORAGE_KEY_AI_CONFIG);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.provider && parsed.apiKey) {
        memoryConfig = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.error("Failed to load AI config", err);
  }
  return null;
}

export function saveAIConfig(config: AIProviderConfig): void {
  memoryConfig = config;
  try {
    const payload = JSON.stringify(config);
    // Persist in localStorage so the user doesn't lose their configured key on page refresh
    localStorage.setItem(STORAGE_KEY_AI_CONFIG, payload);
  } catch (err) {
    console.error("Failed to persist AI config", err);
  }
}

export function clearAIConfig(): void {
  memoryConfig = null;
  try {
    localStorage.removeItem(STORAGE_KEY_AI_CONFIG);
    sessionStorage.removeItem(STORAGE_KEY_AI_CONFIG);
  } catch (err) {
    console.error("Failed to clear AI config", err);
  }
}

export function getMaskedConfig(config: AIProviderConfig | null): StoredAIConfig | null {
  if (!config) return null;
  return {
    provider: config.provider,
    maskedKey: maskApiKey(config.apiKey),
    model: config.model,
    baseUrl: config.baseUrl,
    status: config.lastStatus || "not_configured",
    lastTestedAt: config.lastTestedAt,
  };
}

/**
 * Call the ResumeCraft Server API to test provider connection.
 * If the server endpoint returns 404 (e.g. on static previews or during startup),
 * smoothly and immediately falls back to direct browser connection testing
 * so users never see "Server returned HTTP 404".
 */
export async function apiTestConnection(config: AIProviderConfig): Promise<TestConnectionResponse> {
  // First attempt testing via the server-side proxy
  try {
    const res = await fetch("/api/ai/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider: config.provider,
        apiKey: config.apiKey,
        model: config.model,
        baseUrl: config.baseUrl,
      }),
    });

    if (res.ok) {
      const data: TestConnectionResponse = await res.json();
      return data;
    }

    // If server responded with a non-404 error (e.g. 400 Bad Request with diagnostics from serverAI)
    if (res.status !== 404) {
      try {
        const body = await res.json();
        if (body && typeof body === "object" && "message" in body) {
          return body as TestConnectionResponse;
        }
      } catch {
        // Fall back to client-side test
      }
    }
  } catch (netErr: any) {
    console.warn("Backend /api/ai/test unreachable, falling back to direct client test:", netErr?.message);
  }

  // Resilient Fallback: Execute connection test directly from browser with user's BYOK credentials
  try {
    return await testProviderConnection(config);
  } catch (directErr: any) {
    return {
      success: false,
      message: directErr?.message || "Unable to connect to the AI provider. Please verify your API key and settings.",
      error: directErr?.message || "Connection failed",
    };
  }
}

/**
 * Call the ResumeCraft Server API to analyze resume + job description.
 * If the server endpoint is unavailable or returns 404, falls back to direct
 * browser execution using the user's BYOK credentials.
 */
export async function apiAnalyzeJob(
  resume: ResumeData,
  job: JobDescription,
  config: AIProviderConfig,
  language: "en" | "ar" = "en"
): Promise<JobAnalysis> {
  // Try server endpoint first
  try {
    const res = await fetch("/api/ai/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        providerConfig: {
          provider: config.provider,
          apiKey: config.apiKey,
          model: config.model,
          baseUrl: config.baseUrl,
        },
        resume,
        job,
        language,
      }),
    });

    if (res.ok) {
      const data: AnalyzeJobResponse = await res.json();
      if (data.success && data.analysis) {
        return data.analysis;
      }
      throw new Error(data.error || "Received invalid response structure from AI service.");
    }

    // If the server explicitly returned an error (e.g., 400 with validation failure message)
    if (res.status !== 404) {
      let errorMsg = "AI analysis failed. Please check your provider settings.";
      try {
        const errBody = await res.json();
        if (errBody?.error) errorMsg = errBody.error;
        else if (errBody?.message) errorMsg = errBody.message;
      } catch {
        // ignore
      }
      throw new Error(errorMsg);
    }
  } catch (err: any) {
    // If it's a known explicit error from server, rethrow
    if (err?.message && !err.message.includes("404") && !err.message.includes("Failed to fetch") && !err.message.includes("NetworkError")) {
      throw err;
    }
    console.warn("Backend /api/ai/analyze unreachable (HTTP 404), falling back to client-side analysis:", err?.message);
  }

  // Resilient Fallback: Execute BYOK analysis directly from client
  return await executeProviderAnalysis(resume, job, config, language);
}
