import mammoth from "mammoth";
import { AIProviderConfig } from "../../lib/ai/types";
import { ExtractedResumePayload } from "./types";
import { validateAndNormalizeExtractedResume } from "./schemaValidation";
import { buildResumeParserSystemPrompt, buildResumeParserUserPrompt } from "./aiResumeParser";

/**
 * Extracts plain text stream from raw PDF binary data in pure JavaScript.
 * Runs in the browser without any canvas, node bindings, or worker files.
 */
export function extractTextFromPdfBytes(uint8Array: Uint8Array): string {
  try {
    const raw = new TextDecoder("latin1").decode(uint8Array);
    const regex = /BT[\s\S]*?ET/g;
    const matches = raw.match(regex) || [];
    const extracted: string[] = [];

    for (const block of matches) {
      // Direct string format: (Some Text) Tj
      const tjRegex = /\((.*?)\)\s*Tj/g;
      let m;
      while ((m = tjRegex.exec(block)) !== null) {
        if (m[1]) extracted.push(m[1]);
      }

      // Array format: [(Part 1) 20 (Part 2)] TJ
      const arrayRegex = /\[(.*?)\]\s*TJ/g;
      while ((m = arrayRegex.exec(block)) !== null) {
        const innerTj = /\((.*?)\)/g;
        let inner;
        while ((inner = innerTj.exec(m[1])) !== null) {
          if (inner[1]) extracted.push(inner[1]);
        }
      }
    }

    const joined = extracted.join(" ")
      .replace(/\\([0-7]{3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)))
      .replace(/\\[nrtbf]/g, " ")
      .replace(/\\([()\\])/g, "$1")
      .trim();

    return joined;
  } catch (err) {
    console.warn("Pure JS PDF stream text extraction encountered an issue:", err);
    return "";
  }
}

/**
 * Extracts text from file directly in browser memory without relying on server
 */
export async function extractTextInBrowser(file: File): Promise<string> {
  const name = file.name.toLowerCase();

  if (name.endsWith(".txt")) {
    return await file.text();
  }

  if (name.endsWith(".docx")) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value || "";
    } catch (err) {
      console.warn("Mammoth DOCX extraction failed in browser:", err);
      return "";
    }
  }

  if (name.endsWith(".pdf")) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      return extractTextFromPdfBytes(new Uint8Array(arrayBuffer));
    } catch (err) {
      console.warn("PDF byte extraction failed in browser:", err);
      return "";
    }
  }

  return "";
}

/**
 * Directly parses a resume in the browser with the user's BYOK provider.
 * Used whenever the server endpoint is unreachable, starting up, or blocked by proxy checks.
 */
export async function parseResumeInBrowser(
  file: File,
  fileBase64: string,
  config: AIProviderConfig,
  language: "en" | "ar" = "en"
): Promise<ExtractedResumePayload> {
  const { provider, apiKey, model, baseUrl } = config;

  if (!apiKey || !apiKey.trim()) {
    throw new Error("AI Provider is not configured or missing an API key. Please open AI Settings.");
  }

  const isArabic = language === "ar" || /[\u0600-\u06FF]/.test(file.name);
  const systemPrompt = buildResumeParserSystemPrompt(isArabic ? "ar" : "en");
  const isPdf = file.name.toLowerCase().endsWith(".pdf") || file.type.includes("pdf");

  let extractedText = "";
  if (!isPdf || provider !== "gemini") {
    extractedText = await extractTextInBrowser(file);
  }

  const userPrompt = buildResumeParserUserPrompt(
    extractedText || `(File: ${file.name}, format: ${file.type || "PDF"})`
  );

  let rawJson = "";

  if (provider === "gemini") {
    const candidateModels = Array.from(
      new Set([model || "gemini-2.5-flash", "gemini-flash-latest", "gemini-2.5-pro"])
    );

    let lastError: any = null;

    for (const targetModel of candidateModels) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${encodeURIComponent(
        apiKey.trim()
      )}`;

      const parts: any[] = [];
      if (isPdf && fileBase64) {
        parts.push({
          inlineData: {
            mimeType: "application/pdf",
            data: fileBase64,
          },
        });
        parts.push({
          text: `${systemPrompt}\n\nTask: Extract this uploaded resume PDF accurately into strict JSON following the schema:\n\n${userPrompt}`,
        });
      } else {
        parts.push({
          text: `${systemPrompt}\n\nTask Input:\n${userPrompt}`,
        });
      }

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.1,
            },
          }),
          signal: AbortSignal.timeout(60000),
        });

        if (!response.ok) {
          let errorDetail = `Gemini API error (${response.status})`;
          try {
            const errData = await response.json();
            if (errData?.error?.message) {
              errorDetail = errData.error.message;
            }
          } catch {
            // ignore
          }

          if (response.status === 429 || errorDetail.toLowerCase().includes("quota") || errorDetail.toLowerCase().includes("resource_exhausted")) {
            throw new Error(
              "Gemini API quota exceeded for your API key. Please check your Google AI Studio quota, wait a few minutes, or switch to another provider in AI Settings."
            );
          }

          if (response.status === 400 || response.status === 401 || response.status === 403) {
            throw new Error(`Gemini authentication error: ${errorDetail}. Please check your API key in AI Settings.`);
          }

          throw new Error(errorDetail);
        }

        const data = await response.json();
        rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (rawJson) break;
      } catch (err: any) {
        lastError = err;
        if (err?.message?.includes("quota") || err?.message?.includes("authentication")) {
          throw err;
        }
        console.warn(`Browser Gemini call to ${targetModel} failed:`, err?.message);
      }
    }

    if (!rawJson && lastError) {
      throw lastError;
    }
  } else if (provider === "openai" || provider === "custom") {
    const endpoint = baseUrl ? `${baseUrl.replace(/\/+$/, "")}/chat/completions` : "https://api.openai.com/v1/chat/completions";
    const targetModel = model || "gpt-4o-mini";

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: targetModel,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.1,
        response_format: { type: "json_object" },
      }),
      signal: AbortSignal.timeout(60000),
    });

    if (!response.ok) {
      let errMsg = `OpenAI API error (${response.status})`;
      try {
        const errData = await response.json();
        if (errData?.error?.message) errMsg = errData.error.message;
      } catch {
        // ignore
      }
      throw new Error(errMsg);
    }

    const data = await response.json();
    rawJson = data?.choices?.[0]?.message?.content || "";
  } else if (provider === "anthropic") {
    const targetModel = model || "claude-3-5-sonnet-20241022";
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey.trim(),
        "anthropic-version": "2023-06-01",
        "dangerously-allow-browser": "true",
      },
      body: JSON.stringify({
        model: targetModel,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
        max_tokens: 4096,
        temperature: 0.1,
      }),
      signal: AbortSignal.timeout(60000),
    });

    if (!response.ok) {
      let errMsg = `Anthropic error (${response.status})`;
      try {
        const errData = await response.json();
        if (errData?.error?.message) errMsg = errData.error.message;
      } catch {
        // ignore
      }
      throw new Error(errMsg);
    }

    const data = await response.json();
    rawJson = data?.content?.[0]?.text || "";
  } else {
    throw new Error(`Unsupported AI provider '${provider}'.`);
  }

  // Sanitize Markdown wrapping
  let cleaned = (rawJson || "").trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*/, "").replace(/\s*```$/, "");
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/, "").replace(/\s*```$/, "");
  }

  return validateAndNormalizeExtractedResume(cleaned, {
    fileName: file.name,
    fileSize: file.size,
    rawTextPreview: extractedText ? extractedText.slice(0, 3000) : file.name,
    isScanned: !extractedText,
  });
}
