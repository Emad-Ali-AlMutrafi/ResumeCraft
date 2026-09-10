import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { ResumeData } from "../../types";

export interface PDFExportOptions {
  resumeData: ResumeData;
  elementId?: string;
  filename?: string;
  isRtl?: boolean;
}

/**
 * Sanitizes a string to make it safe for a download filename
 */
function sanitizeFilename(name: string, fallback = "Resume"): string {
  const cleaned = name
    .trim()
    .replace(/[/\\?%*:|"<>]/g, "")
    .replace(/\s+/g, "_");
  return cleaned || fallback;
}

/**
 * Exports the resume element directly to an A4 PDF file and initiates download.
 * Handles:
 * - Unscaled DOM capture even when zoomed or hidden on mobile tab
 * - Awaited font rendering for Arabic and English typography
 * - Multi-page pagination when content overflows single A4 page
 * - High-DPI 2x rasterization for crisp vector-like output
 */
export async function exportResumeToPDF({
  resumeData,
  elementId = "printable-resume",
  filename,
  isRtl = false,
}: PDFExportOptions): Promise<{ success: boolean; error?: string }> {
  // 1. Locate the source resume element
  const sourceElement = document.getElementById(elementId);
  if (!sourceElement) {
    return {
      success: false,
      error: "Resume preview element not found. Please ensure the builder is open.",
    };
  }

  // Determine output filename
  const baseName =
    filename ||
    (resumeData.personalInfo.fullName
      ? `Resume-${resumeData.personalInfo.fullName}`
      : isRtl
      ? "السيرة_الذاتية"
      : "ResumeCraft");
  const finalFilename = `${sanitizeFilename(baseName)}.pdf`;

  // 2. Wait for fonts to be ready so Arabic & English text render with exact ligatures
  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Non-blocking fallback
  }

  // 3. Create an isolated off-screen staging container
  // This guarantees that CSS zoom/scale or mobile tab visibility won't distort the capture
  const stage = document.createElement("div");
  stage.id = "resume-export-staging-area";
  stage.setAttribute("dir", isRtl ? "rtl" : "ltr");
  stage.style.position = "fixed";
  stage.style.left = "-99999px";
  stage.style.top = "0";
  stage.style.width = "794px"; // 210mm at 96 DPI
  stage.style.minHeight = "1123px"; // 297mm at 96 DPI
  stage.style.background = "#ffffff";
  stage.style.zIndex = "-99999";
  stage.style.opacity = "1";
  stage.style.pointerEvents = "none";
  stage.style.display = "block";
  stage.style.transform = "none";

  // Clone source DOM
  const clone = sourceElement.cloneNode(true) as HTMLElement;
  clone.style.transform = "none";
  clone.style.margin = "0";
  clone.style.boxShadow = "none";
  clone.style.border = "none";
  clone.style.borderRadius = "0";
  clone.style.width = "794px";
  clone.style.maxWidth = "794px";
  clone.style.minHeight = "1123px";
  clone.style.display = "block";
  clone.style.visibility = "visible";

  stage.appendChild(clone);
  document.body.appendChild(stage);

  try {
    // Small pause to allow browser reflow in stage
    await new Promise((resolve) => setTimeout(resolve, 150));

    // 4. Capture with html2canvas at 2x resolution
    const canvas = await html2canvas(clone, {
      scale: 2, // 2x gives 1588px width for sharp text and icons
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: "#ffffff",
      width: 794,
      height: clone.scrollHeight > 1123 ? clone.scrollHeight : 1123,
      windowWidth: 1200,
    });

    // 5. Build A4 PDF with jsPDF
    const imgData = canvas.toDataURL("image/jpeg", 0.98);
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    const pageWidthMM = 210;
    const pageHeightMM = 297;
    const contentHeightMM = (canvas.height * pageWidthMM) / canvas.width;

    if (contentHeightMM <= pageHeightMM + 2) {
      // Single A4 Page document
      pdf.addImage(
        imgData,
        "JPEG",
        0,
        0,
        pageWidthMM,
        contentHeightMM,
        undefined,
        "FAST"
      );
    } else {
      // Multi-page document handling
      let heightLeft = contentHeightMM;
      let position = 0;

      pdf.addImage(
        imgData,
        "JPEG",
        0,
        position,
        pageWidthMM,
        contentHeightMM,
        undefined,
        "FAST"
      );
      heightLeft -= pageHeightMM;

      while (heightLeft > 3) {
        position -= pageHeightMM;
        pdf.addPage();
        pdf.addImage(
          imgData,
          "JPEG",
          0,
          position,
          pageWidthMM,
          contentHeightMM,
          undefined,
          "FAST"
        );
        heightLeft -= pageHeightMM;
      }
    }

    // 6. Trigger native direct file download
    pdf.save(finalFilename);

    return { success: true };
  } catch (err: unknown) {
    console.error("PDF generation failed:", err);
    const message = err instanceof Error ? err.message : "Failed to generate PDF";
    return { success: false, error: message };
  } finally {
    // Cleanup temporary offscreen DOM
    if (document.body.contains(stage)) {
      document.body.removeChild(stage);
    }
  }
}
