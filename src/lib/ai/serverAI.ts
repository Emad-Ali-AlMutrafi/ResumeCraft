import { AIProviderConfig, TestConnectionResponse, JobAnalysis } from "./types";
import { ResumeData, JobDescription } from "../../types";
import { buildAnalysisSystemPrompt, buildAnalysisUserPrompt, validateAndSanitizeJobAnalysis } from "./aiPrompt";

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
      const endpoint = provider === "openai"
        ? "https://api.openai.com/v1/chat/completions"
        : `${(baseUrl || "https://api.openai.com/v1").replace(/\/+$/, "")}/chat/completions`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: model || (provider === "openai" ? "gpt-4o-mini" : "llama-3.3-70b-versatile"),
          messages: [{ role: "user", content: "Ping: Respond with OK" }],
          max_tokens: 5,
          temperature: 0,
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
            message: "Authentication failed. The provided API key is invalid or unauthorized.",
            latencyMs,
          };
        } else if (response.status === 404) {
          return {
            success: false,
            message: `Model '${model}' not found or endpoint URL is incorrect.`,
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
        modelUsed: model,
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
        : "Unable to connect to this provider. Check your API key, model, and configuration.",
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
    const endpoint = provider === "openai"
      ? "https://api.openai.com/v1/chat/completions"
      : `${(baseUrl || "https://api.openai.com/v1").replace(/\/+$/, "")}/chat/completions`;

    const requestBody: any = {
      model: model || (provider === "openai" ? "gpt-4o-mini" : "llama-3.3-70b-versatile"),
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.2,
    };

    // Use response_format json_object if supported
    if (provider === "openai" || !model.toLowerCase().includes("o1")) {
      requestBody.response_format = { type: "json_object" };
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey.trim()}`,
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
