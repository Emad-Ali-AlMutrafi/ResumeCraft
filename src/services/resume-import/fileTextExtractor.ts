import * as pdfParseModule from "pdf-parse";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import mammoth from "mammoth";

export interface ExtractionResult {
  text: string;
  isScanned: boolean;
  pageCount?: number;
  wordCount: number;
}

/**
 * Robust helper to extract text from a PDF Buffer or Uint8Array
 */
async function parsePdfBuffer(buffer: Buffer | Uint8Array): Promise<{ text: string; pageCount?: number }> {
  const data = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);

  // Strategy 1: Check for PDFParse class in pdf-parse (v2+)
  const AnyPDFModule: any = pdfParseModule;
  const PDFClass = AnyPDFModule.PDFParse || AnyPDFModule.default?.PDFParse;
  if (typeof PDFClass === "function") {
    try {
      const parser = new PDFClass({ data: Buffer.from(data) });
      const result = await parser.getText();
      const rawText = (result.text || "").replace(/-- \d+ of \d+ --/g, "").trim();
      if (rawText) {
        return {
          text: rawText,
          pageCount: result.total || result.pages?.length || 1,
        };
      }
    } catch (err: any) {
      console.warn("PDFParse class parsing failed, falling back:", err?.message);
    }
  }

  // Strategy 2: Traditional functional call (pdf-parse v1)
  const fnParse = typeof AnyPDFModule === "function" ? AnyPDFModule : AnyPDFModule.default;
  if (typeof fnParse === "function" && fnParse !== PDFClass) {
    try {
      const pdfData = await fnParse(Buffer.from(data));
      if (pdfData?.text) {
        return {
          text: pdfData.text.trim(),
          pageCount: pdfData.numpages,
        };
      }
    } catch (err: any) {
      console.warn("Functional pdf-parse failed, falling back:", err?.message);
    }
  }

  // Strategy 3: pdfjs-dist fallback
  try {
    const loadingTask = pdfjs.getDocument({
      data,
      disableFontFace: true,
      useSystemFonts: true,
    });
    const pdf = await loadingTask.promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => (typeof item?.str === "string" ? item.str : ""))
        .join(" ");
      fullText += pageText + "\n";
    }
    return {
      text: fullText.trim(),
      pageCount: pdf.numPages,
    };
  } catch (err: any) {
    console.error("pdfjs-dist parsing failed:", err?.message);
    throw new Error(
      "Could not read this PDF document. The file may be password-protected or corrupted."
    );
  }
}

/**
 * Extracts raw textual content from uploaded document buffer based on file extension and mime type.
 * Supports PDF, DOCX, DOC, and TXT files up to 10MB.
 */
export async function extractDocumentText(
  buffer: Buffer | Uint8Array,
  fileName: string,
  fileType?: string
): Promise<ExtractionResult> {
  const ext = fileName.toLowerCase().split(".").pop() || "";
  const isPdf = ext === "pdf" || fileType?.includes("pdf");
  const isDocx = ext === "docx" || fileType?.includes("wordprocessingml");
  const isDoc = ext === "doc" || fileType?.includes("msword");
  const isTxt = ext === "txt" || fileType?.includes("text/plain");

  if (!isPdf && !isDocx && !isDoc && !isTxt) {
    throw new Error(
      `Unsupported file format: '.${ext}'. Please upload a PDF, DOCX, or TXT file.`
    );
  }

  let text = "";
  let pageCount: number | undefined;
  let isScanned = false;

  if (isPdf) {
    try {
      const pdfData = await parsePdfBuffer(buffer);
      text = (pdfData.text || "").trim();
      pageCount = pdfData.pageCount;

      // Clean typical PDF null bytes or control characters while preserving Arabic & Latin characters
      text = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

      // Detect if the PDF is scanned / image-based (less than 50 printable characters)
      const cleanChars = text.replace(/\s+/g, "");
      if (cleanChars.length < 50) {
        isScanned = true;
      }
    } catch (err: any) {
      console.error("PDF parse error:", err?.message);
      throw new Error(
        "Could not read this PDF document. The file may be password-protected or corrupted."
      );
    }
  } else if (isDocx || isDoc) {
    try {
      const nodeBuf = buffer instanceof Buffer ? buffer : Buffer.from(buffer);
      const result = await mammoth.extractRawText({ buffer: nodeBuf });
      text = (result.value || "").trim();

      // If mammoth encountered severe warnings or empty text
      if (!text && isDoc) {
        // Legacy .doc fallback: attempt plain string extraction of ASCII/Unicode chunks
        text = nodeBuf.toString("utf-8").replace(/[^\x20-\x7E\u0600-\u06FF\n\r\t]/g, " ");
        text = text.replace(/\s{3,}/g, "\n").trim();
      }
    } catch (err: any) {
      console.error("DOCX parse error:", err?.message);
      throw new Error(
        "Could not parse Word document. Please ensure the DOCX file is not corrupted or try saving it as PDF."
      );
    }
  } else if (isTxt) {
    try {
      const nodeBuf = buffer instanceof Buffer ? buffer : Buffer.from(buffer);
      text = nodeBuf.toString("utf-8").trim();
    } catch (err: any) {
      console.error("TXT read error:", err?.message);
      throw new Error("Could not read plain text file.");
    }
  }

  // Final text sanitization
  text = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();

  const words = text ? text.split(/\s+/).filter(Boolean) : [];

  if (!text || (words.length < 5 && !isScanned)) {
    throw new Error(
      "No readable text could be found in this resume. If this is a scanned document, please ensure it contains selectable text or try another format."
    );
  }

  return {
    text,
    isScanned,
    pageCount,
    wordCount: words.length,
  };
}
