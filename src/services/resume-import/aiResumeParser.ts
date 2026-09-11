import { GoogleGenAI } from "@google/genai";
import { AIProviderConfig } from "../../lib/ai/types";
import { normalizeOpenAICompatibleEndpoint } from "../../lib/ai/serverAI";

export interface ParseResumeDocOptions {
  fileBase64?: string;
  fileType?: string;
  fileName?: string;
  isScanned?: boolean;
}

/**
 * Constructs the system prompt for high-fidelity resume extraction.
 * Strictly enforces truthfulness, zero-hallucination, and preservation of Arabic or English text.
 */
export function buildResumeParserSystemPrompt(language: "en" | "ar" | "mixed"): string {
  const isArabicContext = language === "ar";

  return `You are a high-precision, factual resume parser and data extractor for ResumeCraft.
Your sole job is to faithfully extract and structure existing resume text into clean, strict JSON matching our ResumeData schema.

CRITICAL NON-NEGOTIABLE INTEGRITY RULES:
1. STRICT FACTUAL EXTRACTION: Extract ONLY information explicitly stated in the document.
2. ABSOLUTELY NO HALLUCINATIONS: Do NOT invent companies, job titles, dates, skills, projects, certifications, degrees, or achievements.
3. PRESERVE ORIGINAL MEANING & VOCABULARY: Do NOT rewrite, embellish, or "improve" bullets or credentials. Maintain the user's authentic wording.
4. MISSING SECTIONS: If a section (e.g. projects, awards, certifications) is not present in the document, return an empty array []. Never invent entries.
5. LANGUAGE PRESERVATION:
   - If the resume is in Arabic, extract Arabic fields in Arabic text without translating to English.
   - If the resume is in English, keep it in English.
   - If bilingual/mixed, keep each section in its original language.
   - Do NOT translate names, companies, or bullets unless specifically written that way in the document.
6. DATES: Extract dates exactly as stated (e.g. "Jan 2022 - Present", "2019 - 2023", "مايو 2021 - الآن"). If end date is current/present, set "current": true.
7. SKILL LEVELS: Map skills to one of: "beginner" | "intermediate" | "advanced" | "expert". If not specified, default to "intermediate".
8. CONFIDENCE & VERIFICATION:
   Assess your extraction confidence for fields. Flag any field as "needs_review" if:
   - The date was ambiguous or unclear
   - The job title was ambiguous or had OCR typos
   - The email or phone number format appeared suspicious or fragmented
   - Text was truncated or missing
   Otherwise assign "high" or "medium".

OUTPUT FORMAT:
Respond with ONLY a single valid JSON object adhering strictly to the schema provided. Do NOT include markdown code fences (\`\`\`json), commentary, or apologies.`;
}

export function buildResumeParserUserPrompt(documentText: string): string {
  return `Please parse the following extracted resume text into the required JSON structure.

=== RESUME DOCUMENT TEXT START ===
${documentText.slice(0, 40000)}
=== RESUME DOCUMENT TEXT END ===

REQUIRED JSON STRUCTURE:
{
  "personalInfo": {
    "fullName": "Full Name",
    "jobTitle": "Professional Headline / Current Job Title",
    "email": "email@example.com",
    "phone": "+1 234 567 8900",
    "location": "City, Country or State",
    "linkedin": "linkedin.com/in/username or URL",
    "portfolio": "Personal website, GitHub, or portfolio URL"
  },
  "summary": "Professional summary or objective statement if present, otherwise empty string",
  "experience": [
    {
      "jobTitle": "Exact Job Title",
      "company": "Exact Company / Organization",
      "location": "Job Location if stated",
      "startDate": "Start Date",
      "endDate": "End Date or Present",
      "current": false,
      "bullets": [
        "Responsibility or achievement 1",
        "Responsibility or achievement 2"
      ]
    }
  ],
  "education": [
    {
      "degree": "Degree and field of study (e.g. B.S. in Computer Science)",
      "institution": "University / Institution Name",
      "location": "Location if stated",
      "graduationYear": "Year (e.g. 2022)",
      "gpa": "GPA if explicitly stated, otherwise omit",
      "description": "Honors or notable coursework if stated"
    }
  ],
  "skills": [
    {
      "name": "Skill Name",
      "level": "beginner | intermediate | advanced | expert"
    }
  ],
  "projects": [
    {
      "name": "Project Name",
      "role": "Role in project if mentioned, or empty",
      "description": "Brief project description",
      "technologies": "Comma separated technologies",
      "link": "Project URL or GitHub if mentioned"
    }
  ],
  "certifications": [
    {
      "name": "Certification Name",
      "issuer": "Issuing Organization",
      "issueDate": "Date issued",
      "credentialId": "Credential ID or URL if present"
    }
  ],
  "languages": [
    {
      "language": "Language Name",
      "proficiency": "Native | Fluent | Proficient | Conversational"
    }
  ],
  "awards": [
    {
      "title": "Award Title",
      "issuer": "Awarding body",
      "year": "Year"
    }
  ],
  "confidenceMap": {
    "personalInfo.fullName": { "level": "high | medium | needs_review", "reason": "Optional note" },
    "personalInfo.jobTitle": { "level": "high | medium | needs_review" },
    "personalInfo.email": { "level": "high | medium | needs_review" },
    "personalInfo.phone": { "level": "high | medium | needs_review" },
    "experience": { "level": "high | medium | needs_review" },
    "education": { "level": "high | medium | needs_review" },
    "skills": { "level": "high | medium | needs_review" }
  },
  "detectedLanguage": "en | ar | mixed",
  "warnings": [
    "Optional list of items user should check, e.g. 'Unclear end date for ABC Corp'"
  ]
}`;
}

/**
 * Sends document text to the user's configured AI Provider.
 * Supports OpenAI, Gemini, Anthropic Claude, and Custom OpenAI-compatible endpoints.
 */
export async function parseResumeWithAI(
  documentText: string,
  config: AIProviderConfig,
  language: "en" | "ar" = "en",
  docOptions?: ParseResumeDocOptions
): Promise<string> {
  const { provider, apiKey, model, baseUrl } = config;

  if (!apiKey || !apiKey.trim()) {
    throw new Error("AI Provider is not configured or missing API key.");
  }

  const isArabic = language === "ar" || /[\u0600-\u06FF]/.test(documentText.slice(0, 1000));
  const systemPrompt = buildResumeParserSystemPrompt(isArabic ? "ar" : "en");
  const userPrompt = buildResumeParserUserPrompt(documentText);

  let rawJson = "";

  if (provider === "openai" || provider === "custom") {
    const { endpoint, normalizedModel, extraHeaders } = normalizeOpenAICompatibleEndpoint(
      baseUrl,
      model,
      provider
    );

    const targetModel = normalizedModel;
    const requestBody: any = {
      model: targetModel,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.1,
    };

    if (provider === "openai" || !targetModel.toLowerCase().includes("o1")) {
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
      signal: AbortSignal.timeout(60000),
    });

    if (!response.ok) {
      let errMsg = `Provider error (${response.status})`;
      try {
        const data = await response.json();
        if (data?.error?.message) {
          errMsg = data.error.message;
        }
      } catch {
        // ignore
      }
      throw new Error(errMsg);
    }

    const data = await response.json();
    rawJson = data?.choices?.[0]?.message?.content || "";
  } else if (provider === "gemini") {
    const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
    const isPdf =
      Boolean(docOptions?.fileBase64) &&
      (Boolean(docOptions?.fileType?.includes("pdf")) ||
        Boolean(docOptions?.fileName?.toLowerCase().endsWith(".pdf")));
    const shouldUseMultimodalPdf =
      isPdf && (Boolean(docOptions?.isScanned) || !documentText || documentText.trim().length < 50);

    const contents: any[] = shouldUseMultimodalPdf
      ? [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: "application/pdf",
                  data: docOptions!.fileBase64!,
                },
              },
              {
                text: `${systemPrompt}\n\nTask: Extract all structured information from this attached resume PDF accurately according to the JSON schema:\n\n${userPrompt}`,
              },
            ],
          },
        ]
      : [
          {
            role: "user",
            parts: [
              {
                text: userPrompt,
              },
            ],
          },
        ];

    const candidateModels = Array.from(
      new Set([model || "gemini-2.5-flash", "gemini-flash-latest", "gemini-2.5-pro"])
    );

    let lastError: any = null;
    for (const targetModel of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: targetModel,
          contents,
          config: {
            systemInstruction: systemPrompt,
            responseMimeType: "application/json",
            temperature: 0.1,
          },
        });
        if (response.text) {
          rawJson = response.text;
          break;
        }
      } catch (genErr: any) {
        lastError = genErr;
        console.warn(`Gemini model ${targetModel} attempt failed:`, genErr?.message);
        const isOverloaded =
          genErr?.message?.includes("high demand") ||
          genErr?.message?.includes("overloaded") ||
          genErr?.message?.includes("429") ||
          genErr?.message?.includes("503") ||
          genErr?.status === 429 ||
          genErr?.status === 503;
        if (!isOverloaded) {
          throw genErr;
        }
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    if (!rawJson && lastError) {
      throw lastError;
    }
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
        temperature: 0.1,
      }),
      signal: AbortSignal.timeout(60000),
    });

    if (!response.ok) {
      let errMsg = `Anthropic API error (${response.status})`;
      try {
        const data = await response.json();
        if (data?.error?.message) {
          errMsg = data.error.message;
        }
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

  let cleaned = (rawJson || "").trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*/, "").replace(/\s*```$/, "");
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/, "").replace(/\s*```$/, "");
  }

  return cleaned.trim();
}
