import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";

dotenv.config();
import { createServer as createViteServer } from "vite";
import { testProviderConnection, executeProviderAnalysis } from "./src/lib/ai/serverAI";
import { extractDocumentText } from "./src/services/resume-import/fileTextExtractor";
import { parseResumeWithAI } from "./src/services/resume-import/aiResumeParser";
import { validateAndNormalizeExtractedResume } from "./src/services/resume-import/schemaValidation";
import { renderHtmlToVectorPdf } from "./src/services/pdf/serverPdfRenderer";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Parse JSON payloads supporting up to 20mb for base64 encoded document uploads
  app.use(express.json({ limit: "20mb" }));

  // CORS and options handling for API routes
  app.use("/api", (req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.header("Access-Control-Allow-Credentials", "true");
    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }
    next();
  });

  // Health check endpoint
  app.get(["/api/health", "/api/health/"], (_req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Supabase Status Endpoint
  app.get("/api/supabase/status", (_req: Request, res: Response) => {
    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.SUPABASE_URL ||
      process.env.VITE_SUPABASE_URL ||
      "https://nchytwttddrwlxaessww.supabase.co";
    const hasKey = Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      process.env.VITE_SUPABASE_ANON_KEY
    );
    res.json({
      configured: Boolean(supabaseUrl && hasKey),
      projectUrl: supabaseUrl,
      hasAnonKey: hasKey,
    });
  });

  // Test AI Provider Connection
  app.post("/api/ai/test", async (req: Request, res: Response) => {
    try {
      const { provider, apiKey, model, baseUrl } = req.body || {};

      if (!provider || !apiKey) {
        return res.status(400).json({
          success: false,
          message: "Provider and API Key are required.",
        });
      }

      const result = await testProviderConnection({
        provider,
        apiKey,
        model,
        baseUrl,
      });

      res.status(result.success ? 200 : 400).json(result);
    } catch (err: any) {
      console.error("Error testing AI connection:", err?.message);
      res.status(500).json({
        success: false,
        message: err?.message || "Internal server error while testing AI provider.",
      });
    }
  });

  // Analyze Resume + Job Description with BYOK Provider
  app.post("/api/ai/analyze", async (req: Request, res: Response) => {
    try {
      const { providerConfig, resume, job, language } = req.body || {};

      if (!providerConfig || !providerConfig.apiKey) {
        return res.status(400).json({
          success: false,
          error: "AI Provider is not configured or missing API key.",
        });
      }

      if (!job || !job.description || !job.description.trim()) {
        return res.status(400).json({
          success: false,
          error: "Job description is required for analysis.",
        });
      }

      if (!resume) {
        return res.status(400).json({
          success: false,
          error: "Resume data is required for analysis.",
        });
      }

      const analysis = await executeProviderAnalysis(
        resume,
        job,
        providerConfig,
        language || "en"
      );

      res.json({
        success: true,
        analysis,
        providerUsed: providerConfig.provider,
        modelUsed: providerConfig.model,
      });
    } catch (err: any) {
      console.error("AI Analysis failed:", err?.message);
      res.status(500).json({
        success: false,
        error: err?.message || "Failed to analyze resume against job description.",
      });
    }
  });

  // Import Resume Endpoint: Extract text, parse with AI provider, validate and return ResumeData
  app.post(["/api/resume/import", "/api/resume/import/"], async (req: Request, res: Response) => {
    try {
      const { fileName, fileType, fileBase64, providerConfig, language } = req.body || {};

      if (!fileBase64 || !fileName) {
        return res.status(400).json({
          success: false,
          errorCode: "CORRUPT_DOCUMENT",
          error: "No file content was received for import.",
        });
      }

      // Resolve provider configuration (BYOK or fallback to server GEMINI_API_KEY)
      let resolvedConfig = providerConfig;
      if (
        (!resolvedConfig || !resolvedConfig.apiKey || !resolvedConfig.apiKey.trim()) &&
        process.env.GEMINI_API_KEY
      ) {
        resolvedConfig = {
          provider: "gemini",
          apiKey: process.env.GEMINI_API_KEY,
          model: "gemini-2.5-flash",
        };
      }

      if (!resolvedConfig || !resolvedConfig.apiKey || !resolvedConfig.apiKey.trim()) {
        return res.status(400).json({
          success: false,
          errorCode: "NO_PROVIDER",
          error: "AI import requires an AI provider. Configure your provider in AI Settings.",
        });
      }

      // Convert Base64 payload to in-memory Buffer (no disk persistence)
      const buffer = Buffer.from(fileBase64, "base64");

      // Validate size (max 10MB)
      if (buffer.length > 10 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          errorCode: "FILE_TOO_LARGE",
          error: "The uploaded file exceeds the 10 MB maximum limit.",
        });
      }

      // Step 1: Text extraction from document
      let extraction;
      try {
        extraction = await extractDocumentText(buffer, fileName, fileType);
      } catch (extractErr: any) {
        const isPdf = fileName?.toLowerCase().endsWith(".pdf") || fileType?.includes("pdf");
        if (isPdf && resolvedConfig.provider === "gemini") {
          extraction = {
            text: "",
            isScanned: true,
            pageCount: 1,
            wordCount: 0,
          };
        } else {
          return res.status(400).json({
            success: false,
            errorCode: "NO_TEXT",
            error: extractErr?.message || "Could not read text from this document.",
          });
        }
      }

      // Step 2: AI Parsing with BYOK or server credentials
      let rawAiJson = "";
      try {
        rawAiJson = await parseResumeWithAI(
          extraction.text,
          resolvedConfig,
          language || "en",
          {
            fileBase64,
            fileType,
            fileName,
            isScanned: extraction.isScanned,
          }
        );
      } catch (aiErr: any) {
        console.error("AI parse execution error:", aiErr?.message);
        return res.status(500).json({
          success: false,
          errorCode: "AI_FAILED",
          error: aiErr?.message || "Failed to structure resume with the selected AI provider.",
        });
      }

      // Step 3: Schema validation & normalization
      try {
        const payload = validateAndNormalizeExtractedResume(rawAiJson, {
          fileName,
          fileSize: buffer.length,
          rawTextPreview: extraction.text.slice(0, 3000),
          isScanned: extraction.isScanned,
        });

        res.json({
          success: true,
          data: payload,
        });
      } catch (valErr: any) {
        console.error("Validation error:", valErr?.message);
        return res.status(500).json({
          success: false,
          errorCode: "VALIDATION_FAILED",
          error: valErr?.message || "Could not validate the structured resume data.",
        });
      }
    } catch (err: any) {
      console.error("Resume import unexpected failure:", err?.message);
      res.status(500).json({
        success: false,
        errorCode: "AI_FAILED",
        error: "An unexpected error occurred while processing your resume.",
      });
    }
  });

  // Vector PDF Rendering Endpoint:
  // Converts live resume HTML into an authentic vector PDF document with true
  // selectable text, proper Unicode CMap font tables, and correct reading order.
  app.post(["/api/pdf/render-vector", "/api/pdf/render-vector/"], async (req: Request, res: Response) => {
    try {
      const { html, filename } = req.body || {};

      if (!html || typeof html !== "string" || !html.trim()) {
        return res.status(400).json({
          success: false,
          error: "HTML payload is required to generate vector PDF.",
        });
      }

      const pdfBuffer = await renderHtmlToVectorPdf({ html });

      const safeFilename = (filename || "Resume").replace(/[/\\?%*:|"<>]/g, "").replace(/\s+/g, "_");

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(safeFilename)}.pdf"`);
      res.setHeader("Content-Length", pdfBuffer.length);
      return res.end(pdfBuffer);
    } catch (err: any) {
      console.error("Vector PDF endpoint error:", err?.message);
      return res.status(500).json({
        success: false,
        error: err?.message || "Failed to render vector PDF document.",
      });
    }
  });

  // Vite middleware in development vs Static serving in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ResumeCraft server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
