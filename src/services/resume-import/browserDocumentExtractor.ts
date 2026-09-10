import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import mammoth from "mammoth";

export interface BrowserExtractionResult {
  text: string;
  isScanned: boolean;
  pageCount?: number;
  wordCount: number;
}

/**
 * Extracts text directly in the browser from PDF, DOCX, and TXT files.
 * Provides a resilient client-side execution path when backend routes are unreachable or in static hosting.
 */
export async function extractTextFromBrowserFile(file: File): Promise<BrowserExtractionResult> {
  const fileName = file.name.toLowerCase();
  const isPdf = fileName.endsWith(".pdf") || file.type.includes("pdf");
  const isDocx = fileName.endsWith(".docx") || file.type.includes("wordprocessingml");
  const isTxt = fileName.endsWith(".txt") || file.type.includes("text/plain");

  let text = "";
  let pageCount: number | undefined;
  let isScanned = false;

  if (isTxt) {
    text = await file.text();
  } else if (isDocx) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      text = (result.value || "").trim();
    } catch (docxErr: any) {
      console.warn("DOCX browser parsing warning:", docxErr?.message);
      text = await file.text();
    }
  } else if (isPdf) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(arrayBuffer),
        disableFontFace: true,
        useSystemFonts: true,
      });
      const pdf = await loadingTask.promise;
      pageCount = pdf.numPages;
      let fullText = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => (typeof item?.str === "string" ? item.str : ""))
          .join(" ");
        fullText += pageText + "\n";
      }
      text = fullText;
    } catch (pdfErr: any) {
      console.warn("PDF browser extraction fallback to text:", pdfErr?.message);
      throw new Error(
        "Could not extract text from this PDF in the browser. Please ensure the PDF has selectable text."
      );
    }
  } else {
    text = await file.text();
  }

  // Clean null bytes and control chars while keeping Unicode/Arabic
  text = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").trim();
  text = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  const cleanChars = text.replace(/\s+/g, "");
  if (isPdf && cleanChars.length < 50) {
    isScanned = true;
  }

  const words = text ? text.split(/\s+/).filter(Boolean) : [];

  return {
    text,
    isScanned,
    pageCount,
    wordCount: words.length,
  };
}
