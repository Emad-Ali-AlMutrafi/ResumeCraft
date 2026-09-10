import { AIProviderConfig, StoredAIConfig, TestConnectionResponse, AnalyzeJobResponse } from "./types";
import { ResumeData, JobDescription, JobAnalysis } from "../../types";
import { maskApiKey } from "./providersConfig";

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
 */
export async function apiTestConnection(config: AIProviderConfig): Promise<TestConnectionResponse> {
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

    if (!res.ok) {
      let errDetail = "Unable to connect to this provider. Check your API key, model, and configuration.";
      try {
        const body = await res.json();
        if (body?.message) errDetail = body.message;
      } catch {
        // ignore
      }
      return {
        success: false,
        message: errDetail,
        error: `HTTP ${res.status}`,
      };
    }

    const data: TestConnectionResponse = await res.json();
    return data;
  } catch (err: any) {
    return {
      success: false,
      message: "Unable to connect to this provider. Check your API key, model, and configuration.",
      error: err?.message || "Network request failed",
    };
  }
}

/**
 * Call the ResumeCraft Server API to analyze resume + job description.
 */
export async function apiAnalyzeJob(
  resume: ResumeData,
  job: JobDescription,
  config: AIProviderConfig,
  language: "en" | "ar" = "en"
): Promise<JobAnalysis> {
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

  if (!res.ok) {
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

  const data: AnalyzeJobResponse = await res.json();
  if (!data.success || !data.analysis) {
    throw new Error(data.error || "Received invalid response structure from AI service.");
  }

  return data.analysis;
}
