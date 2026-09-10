import { AIProviderConfig, TestConnectionResponse, JobAnalysis } from "./types";
import { ResumeData, JobDescription } from "../../types";
import { buildAnalysisSystemPrompt, buildAnalysisUserPrompt, validateAndSanitizeJobAnalysis } from "./aiPrompt";

/**
 * Normalizes OpenAI-compatible base URLs and model identifiers.
 * Automatically corrects common mistakes like pasting the OpenRouter dashboard URL
 * or missing the vendor prefix on OpenRouter models.
 */
export function normalizeOpenAICompatibleEndpoint(
  baseUrl: string | undefined,
  model: string | undefined,
  provider: "openai" | "custom"
): { endpoint: string; normalizedModel: string; extraHeaders: Record<string, string> } {
  if (provider === "openai") {
    return {
      endpoint: "https://api.openai.com/v1/chat/completions",
      normalizedModel: model || "gpt-4o-mini",
      extraHeaders: {},
    };
  }

  let cleanBase = (baseUrl || "https://openrouter.ai/api/v1").trim().replace(/\/+$/, "");

  // Auto-correct if user pasted OpenRouter dashboard/settings web URL
  if (cleanBase.includes("openrouter.ai")) {
    cleanBase = "https://openrouter.ai/api/v1";
    let normalizedModel = model || "deepseek/deepseek-chat:free";
    if (normalizedModel === "deepseek-chat") {
      normalizedModel = "deepseek/deepseek-chat:free";
    }
    return {
      endpoint: `${cleanBase}/chat/completions`,
      normalizedModel,
      extraHeaders: {
        "HTTP-Referer": "https://resumecraft.app",
        "X-Title": "ResumeCraft",
      },
    };
  }

  // Auto-correct DeepSeek direct API
  if (cleanBase.includes("api.deepseek.com")) {
    cleanBase = cleanBase.replace(/\/v1$/, "");
    let normalizedModel = model || "deepseek-chat";
    if (normalizedModel.startsWith("deepseek/")) {
      normalizedModel = normalizedModel.replace(/^deepseek\//, "");
    }
    return {
      endpoint: `${cleanBase}/chat/completions`,
      normalizedModel,
      extraHeaders: {},
    };
  }

  const endpoint = cleanBase.endsWith("/chat/completions") ? cleanBase : `${cleanBase}/chat/completions`;
  return {
    endpoint,
    normalizedModel: model || "llama-3.3-70b-versatile",
    extraHeaders: {},
  };
}

/**
 * Execute a test connection against the requested provider.
 * Never leaks raw credentials or sensitive stack traces in errors.
 */
export async function testProviderConnection(config: AIProviderConfig): Promise<TestConnectionResponse> {
  const { provider, apiKey, model, baseUrl } = config;

  if (!apiKey || !apiKey.trim()) {
    return {
      success: false,
      message: "Missing API key.",
      error: "API key is required.",
    };
  }

  const startTime = Date.now();

  try {
    if (provider === "openai" || provider === "custom") {
      const { endpoint, normalizedModel, extraHeaders } = normalizeOpenAICompatibleEndpoint(
        baseUrl,
        model,
        provider
      );

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey.trim()}`,
          ...extraHeaders,
        },
        body: JSON.stringify({
          model: normalizedModel,
          messages: [{ role: "user", content: "Ping: Respond with OK" }],
          max_tokens: 5,
          temperature: 0,
        }),
        signal: AbortSignal.timeout(14000),
      });

      const latencyMs = Date.now() - startTime;

      if (!response.ok) {
        let errDesc = `HTTP error ${response.status}`;
        try {
          const errBody = await response.json();
          if (errBody?.error?.message) {
            errDesc = String(errBody.error.message).slice(0, 180);
          } else if (errBody?.message) {
            errDesc = String(errBody.message).slice(0, 180);
          }
        } catch {
          // ignore
        }

        if (response.status === 401 || response.status === 403) {
          const trimmedKey = apiKey.trim();
          let helpfulMsg = `Authentication failed. The provided API key is invalid or unauthorized (${errDesc}).`;

          if (endpoint.includes("openrouter.ai")) {
            if (trimmedKey.startsWith("sk-") && !trimmedKey.startsWith("sk-or-v1-")) {
              helpfulMsg = `OpenRouter authentication failed (${errDesc}). Your key starts with "sk-", which looks like a direct DeepSeek or OpenAI key rather than an OpenRouter key. If your key is from platform.deepseek.com, click the "DeepSeek" preset above to use https://api.deepseek.com.`;
            } else if (!trimmedKey.startsWith("sk-or-v1-")) {
              helpfulMsg = `OpenRouter authentication failed (${errDesc}). OpenRouter keys start with "sk-or-v1-". Please verify your key at https://openrouter.ai/keys.`;
            } else {
              helpfulMsg = `OpenRouter authentication failed (${errDesc}). OpenRouter did not recognize this key. Please verify that the entire key was copied from https://openrouter.ai/keys and has not been deleted.`;
            }
          }

          return {
            success: false,
            message: helpfulMsg,
            latencyMs,
          };
        } else if (response.status === 402) {
          let creditMsg = `Insufficient credits: ${errDesc}. Please check your account balance.`;
          if (endpoint.includes("openrouter.ai")) {
            creditMsg = `Insufficient credits on OpenRouter. This model requires a paid balance. Tip: Switch to "DeepSeek V3 [Free]" (deepseek/deepseek-chat:free) which requires no credits, or add funds at https://openrouter.ai/credits.`;
          }
          return {
            success: false,
            message: creditMsg,
            latencyMs,
          };
        } else if (response.status === 404) {
          return {
            success: false,
            message: `Model '${normalizedModel}' not found or endpoint URL is incorrect (${errDesc}).`,
            latencyMs,
          };
        }

        return {
          success: false,
          message: `Connection failed (${errDesc}).`,
          latencyMs,
        };
      }

      return {
        success: true,
        message: "Connection successful",
        modelUsed: normalizedModel,
        latencyMs,
      };
    } else if (provider === "gemini") {
      const targetModel = model || "gemini-2.5-flash";
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "Ping: Respond with OK" }] }],
          generationConfig: { maxOutputTokens: 5, temperature: 0 },
        }),
        signal: AbortSignal.timeout(12000),
      });

      const latencyMs = Date.now() - startTime;

      if (!response.ok) {
        let errDesc = `HTTP error ${response.status}`;
        try {
          const errBody = await response.json();
          if (errBody?.error?.message) {
            errDesc = String(errBody.error.message).slice(0, 150);
          }
        } catch {
          // ignore
        }

        if (response.status === 400 || response.status === 403) {
          return {
            success: false,
            message: "Authentication failed. Check your Gemini API key.",
            latencyMs,
          };
        } else if (response.status === 404) {
          return {
            success: false,
            message: `Model '${targetModel}' not found on Gemini API.`,
            latencyMs,
          };
        }

        return {
          success: false,
          message: `Connection failed (${errDesc}).`,
          latencyMs,
        };
      }

      return {
        success: true,
        message: "Connection successful",
        modelUsed: targetModel,
        latencyMs,
      };
    } else if (provider === "anthropic") {
      const targetModel = model || "claude-3-5-sonnet-20241022";
      const endpoint = "https://api.anthropic.com/v1/messages";

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey.trim(),
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: targetModel,
          max_tokens: 10,
          messages: [{ role: "user", content: "Ping: Respond with OK" }],
        }),
        signal: AbortSignal.timeout(12000),
      });

      const latencyMs = Date.now() - startTime;

      if (!response.ok) {
        let errDesc = `HTTP error ${response.status}`;
        try {
          const errBody = await response.json();
          if (errBody?.error?.message) {
            errDesc = String(errBody.error.message).slice(0, 150);
          }
        } catch {
          // ignore
        }

        if (response.status === 401 || response.status === 403) {
          return {
            success: false,
            message: "Authentication failed. Check your Anthropic API key.",
            latencyMs,
          };
        } else if (response.status === 404) {
          return {
            success: false,
            message: `Model '${targetModel}' not found on Anthropic API.`,
            latencyMs,
          };
        }

        return {
          success: false,
          message: `Connection failed (${errDesc}).`,
          latencyMs,
        };
      }

      return {
        success: true,
        message: "Connection successful",
        modelUsed: targetModel,
        latencyMs,
      };
    }

    return {
      success: false,
      message: "Unsupported AI provider.",
    };
  } catch (err: any) {
    const latencyMs = Date.now() - startTime;
    const isTimeout = err?.name === "TimeoutError" || err?.message?.includes("timeout");
    return {
      success: false,
      message: isTimeout
        ? "Connection timed out. Check your network or base URL."
        : `Connection failed: ${err?.message || "Check your network and endpoint configuration"}`,
      latencyMs,
    };
  }
}

/**
 * Execute job analysis using the user's configured provider.
 */
export async function executeProviderAnalysis(
  resume: ResumeData,
  job: JobDescription,
  config: AIProviderConfig,
  language: "en" | "ar" = "en"
): Promise<JobAnalysis> {
  const { provider, apiKey, model, baseUrl } = config;

  if (!apiKey || !apiKey.trim()) {
    throw new Error("API key is required for AI analysis.");
  }

  const isArabic = language === "ar" || /[\u0600-\u06FF]/.test(job.description);
  const systemPrompt = buildAnalysisSystemPrompt(isArabic);
  const userPrompt = buildAnalysisUserPrompt(resume, job);

  let rawJsonText = "";

  if (provider === "openai" || provider === "custom") {
    const { endpoint, normalizedModel, extraHeaders } = normalizeOpenAICompatibleEndpoint(
      baseUrl,
      model,
      provider
    );

    const requestBody: any = {
      model: normalizedModel,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.2,
    };

    // Use response_format json_object if supported
    if (provider === "openai" || !normalizedModel.toLowerCase().includes("o1")) {
      requestBody.response_format = { type: "json_object" };
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey.trim()}`,
        ...extraHeaders,
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(45000),
    });

    if (!response.ok) {
      let msg = `Provider error ${response.status}`;
      try {
        const body = await response.json();
        if (body?.error?.message) {
          msg = body.error.message;
        }
      } catch {
        // ignore
      }
      throw new Error(msg);
    }

    const data = await response.json();
    rawJsonText = data?.choices?.[0]?.message?.content || "";
  } else if (provider === "gemini") {
    const targetModel = model || "gemini-2.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemPrompt}\n\nTask Input:\n${userPrompt}` }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      }),
      signal: AbortSignal.timeout(45000),
    });

    if (!response.ok) {
      let msg = `Gemini API error ${response.status}`;
      try {
        const body = await response.json();
        if (body?.error?.message) {
          msg = body.error.message;
        }
      } catch {
        // ignore
      }
      throw new Error(msg);
    }

    const data = await response.json();
    rawJsonText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  } else if (provider === "anthropic") {
    const targetModel = model || "claude-3-5-sonnet-20241022";
    const endpoint = "https://api.anthropic.com/v1/messages";

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey.trim(),
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: targetModel,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
        max_tokens: 4096,
        temperature: 0.2,
      }),
      signal: AbortSignal.timeout(45000),
    });

    if (!response.ok) {
      let msg = `Anthropic API error ${response.status}`;
      try {
        const body = await response.json();
        if (body?.error?.message) {
          msg = body.error.message;
        }
      } catch {
        // ignore
      }
      throw new Error(msg);
    }

    const data = await response.json();
    rawJsonText = data?.content?.[0]?.text || "";
  } else {
    throw new Error("Unsupported AI provider specified.");
  }

  return validateAndSanitizeJobAnalysis(rawJsonText, job);
}
