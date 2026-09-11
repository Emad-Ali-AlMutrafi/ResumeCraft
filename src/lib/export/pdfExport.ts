import jsPDF from "jspdf";
import html2canvas from "html2canvas-pro";
import { ResumeData } from "../../types";

export type ExportStep = "idle" | "preparing" | "generating" | "downloaded";

export interface PDFExportOptions {
  resumeData: ResumeData;
  elementId?: string;
  filename?: string;
  isRtl?: boolean;
  onProgress?: (step: "preparing" | "generating" | "downloaded") => void;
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
 * Checks if an HTML canvas is completely blank (all white or all transparent)
 * to avoid generating or downloading empty PDF documents.
 */
function isCanvasBlank(canvas: HTMLCanvasElement): boolean {
  if (!canvas || canvas.width === 0 || canvas.height === 0) return true;
  const ctx = canvas.getContext("2d");
  if (!ctx) return true;

  try {
    // Inspect a 300x300 pixel sample where resume header/content must be present
    const sampleWidth = Math.min(canvas.width, 300);
    const sampleHeight = Math.min(canvas.height, 300);
    const imgData = ctx.getImageData(0, 0, sampleWidth, sampleHeight);
    const data = imgData.data;

    let visibleContentPixels = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];

      // Non-white, non-transparent pixels (text, lines, icons, accents)
      if (a > 30 && (r < 240 || g < 240 || b < 240)) {
        visibleContentPixels++;
        if (visibleContentPixels > 15) {
          return false; // Found legitimate content
        }
      }
    }
    return visibleContentPixels <= 15;
  } catch {
    // If security policy restricts pixel reading, assume canvas is valid
    return false;
  }
}

/**
 * Exports the live resume DOM element directly to an A4 PDF file and triggers download.
 * Features:
 * - Direct capture of the live A4 template renderer (no disconnected clone/staging area)
 * - Dynamic zoom neutralization during capture (unaffected by 50% - 150% preview zoom)
 * - Safe font & image waiting for Arabic & English ligatures
 * - Pixel-by-pixel blank canvas check to guarantee no empty PDFs are generated
 * - Multi-page pagination when content exceeds single A4 page height
 * - High-DPI 2x rasterization for crisp vector-like output
 */
export async function exportResumeToPDF({
  resumeData,
  elementId = "printable-resume",
  filename,
  isRtl = false,
  onProgress,
}: PDFExportOptions): Promise<{ success: boolean; error?: string }> {
  // 1. Locate the source resume element
  const sourceElement = document.getElementById(elementId);
  if (!sourceElement) {
    return {
      success: false,
      error: isRtl
        ? "تعذر العثور على عنصر السيرة الذاتية. يرجى التأكد من فتح نافذة المعاينة."
        : "Unable to export the resume. Please try again.",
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

  // 2. Ensure the element is rendered and has non-zero width & height
  let rect = sourceElement.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0 || sourceElement.offsetWidth === 0) {
    // Wait briefly in case tab or layout transition is completing
    await new Promise((resolve) => setTimeout(resolve, 200));
    rect = sourceElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0 || sourceElement.offsetWidth === 0) {
      return {
        success: false,
        error: isRtl
          ? "يرجى التبديل إلى تبويب المعاينة قبل تحميل ملف PDF."
          : "Unable to export the resume. Please ensure the preview is visible and try again.",
      };
    }
  }

  // Step: Preparing PDF
  onProgress?.("preparing");

  // 3. Wait for typography fonts to finish loading (essential for Arabic ligatures)
  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Non-blocking fallback
  }

  // 4. Wait for all embedded images to be completely loaded
  const images = Array.from(sourceElement.querySelectorAll("img"));
  if (images.length > 0) {
    await Promise.all(
      images.map(
        (img) =>
          new Promise((resolve) => {
            if (img.complete) resolve(true);
            else {
              img.onload = () => resolve(true);
              img.onerror = () => resolve(true);
            }
          })
      )
    );
  }

  // 5. Layout stabilization & zoom scale neutralization
  const zoomWrapper = (sourceElement.closest(".resume-zoom-wrapper") || sourceElement.parentElement) as HTMLElement | null;
  const scrollContainer = (sourceElement.closest(".overflow-auto") || sourceElement.parentElement) as HTMLElement | null;

  const originalTransform = zoomWrapper ? zoomWrapper.style.transform : "";
  const originalTransformOrigin = zoomWrapper ? zoomWrapper.style.transformOrigin : "";
  const originalTransition = zoomWrapper ? zoomWrapper.style.transition : "";
  const originalScrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
  const originalScrollLeft = scrollContainer ? scrollContainer.scrollLeft : 0;
  const originalWindowScrollY = window.scrollY;
  const originalWindowScrollX = window.scrollX;

  try {
    // Temporarily reset CSS scale transform on the live DOM so html2canvas renders true 1:1 A4
    if (zoomWrapper) {
      zoomWrapper.style.transition = "none";
      zoomWrapper.style.transform = "none";
      zoomWrapper.style.transformOrigin = "top center";
    }
    if (scrollContainer) {
      scrollContainer.scrollTop = 0;
      scrollContainer.scrollLeft = 0;
    }
    window.scrollTo(0, 0);

    // Give browser a short tick to reflow unscaled geometry
    await new Promise((resolve) => setTimeout(resolve, 150));

    // Step: Generating PDF
    onProgress?.("generating");

    // 6. Capture live resume element with html2canvas at 2x resolution
    const canvas = await html2canvas(sourceElement, {
      scale: 2, // 2x gives 1588px width for sharp text and crisp lines
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      logging: false,
      scrollX: 0,
      scrollY: 0,
      windowWidth: 1200, // Explicitly enforce desktop viewport width so mobile viewports do not shrink the sheet
      windowHeight: 1600,
      width: 794, // Fixed 210mm width in standard CSS pixels (210mm = 793.7px)
      onclone: (clonedDoc) => {
        // Enforce desktop viewport and width in cloned document
        clonedDoc.documentElement.style.width = "1200px";
        clonedDoc.documentElement.style.minWidth = "1200px";
        clonedDoc.body.style.width = "1200px";
        clonedDoc.body.style.minWidth = "1200px";
        clonedDoc.body.style.overflow = "visible";

        const clonedResume = clonedDoc.getElementById(elementId);
        if (clonedResume) {
          clonedResume.style.boxShadow = "none";
          clonedResume.style.border = "none";
          clonedResume.style.borderRadius = "0";
          clonedResume.style.transform = "none";
          clonedResume.style.overflow = "visible";
          clonedResume.style.width = "794px";
          clonedResume.style.minWidth = "794px";
          clonedResume.style.maxWidth = "794px";
          clonedResume.style.boxSizing = "border-box";
        }
        const clonedZoomWrapper = (clonedDoc.querySelector(".resume-zoom-wrapper") || clonedDoc.getElementById(elementId)?.parentElement) as HTMLElement | null;
        if (clonedZoomWrapper) {
          clonedZoomWrapper.style.transform = "none";
          clonedZoomWrapper.style.transition = "none";
          clonedZoomWrapper.style.width = "794px";
          clonedZoomWrapper.style.minWidth = "794px";
          clonedZoomWrapper.style.maxWidth = "794px";
          clonedZoomWrapper.style.margin = "0";
          clonedZoomWrapper.style.padding = "0";
          clonedZoomWrapper.style.overflow = "visible";
        }
      },
    });

    // 7. Verify that the canvas is NOT blank
    if (isCanvasBlank(canvas)) {
      console.error("PDF Export error: html2canvas produced an empty canvas.");
      return {
        success: false,
        error: isRtl
          ? "تعذر التقاط محتوى السيرة الذاتية. يرجى المحاولة مرة أخرى أو استخدام خيار طباعة / PDF."
          : "Couldn't generate the PDF. Please try again.",
      };
    }

    // 8. Construct A4 PDF with jsPDF
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    const pageWidthMM = 210;
    const pageHeightMM = 297;
    const pxPerMM = canvas.width / pageWidthMM;
    const pageCanvasHeight = Math.round(pageHeightMM * pxPerMM);

    if (canvas.height <= pageCanvasHeight + 25) {
      // Single A4 page document
      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const contentHeightMM = canvas.height / pxPerMM;
      pdf.addImage(imgData, "JPEG", 0, 0, pageWidthMM, contentHeightMM, undefined, "FAST");
    } else {
      // Multi-page document: slice canvas cleanly into standard A4 pages
      let renderedPx = 0;
      let pageNum = 0;

      while (renderedPx < canvas.height) {
        const slicePx = Math.min(pageCanvasHeight, canvas.height - renderedPx);

        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = canvas.width;
        pageCanvas.height = pageCanvasHeight;
        const pageCtx = pageCanvas.getContext("2d");

        if (pageCtx) {
          pageCtx.fillStyle = "#ffffff";
          pageCtx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
          pageCtx.drawImage(
            canvas,
            0,
            renderedPx,
            canvas.width,
            slicePx,
            0,
            0,
            canvas.width,
            slicePx
          );
        }

        if (pageNum > 0) {
          pdf.addPage();
        }

        const pageImg = pageCanvas.toDataURL("image/jpeg", 0.95);
        pdf.addImage(pageImg, "JPEG", 0, 0, pageWidthMM, pageHeightMM, undefined, "FAST");

        renderedPx += slicePx;
        pageNum++;
      }
    }

    // 9. Save file & trigger native download
    pdf.save(finalFilename);

    // Step: Downloaded
    onProgress?.("downloaded");

    return { success: true };
  } catch (err: unknown) {
    console.error("PDF generation exception:", err);
    return {
      success: false,
      error: isRtl
        ? "حدث خطأ أثناء إنشاء ملف PDF. يرجى المحاولة مرة أخرى أو استخدام خيار الطباعة."
        : "Couldn't generate the PDF. Please try again.",
    };
  } finally {
    // 10. Restore original zoom scale and scroll positions
    if (zoomWrapper) {
      zoomWrapper.style.transform = originalTransform;
      zoomWrapper.style.transformOrigin = originalTransformOrigin;
      zoomWrapper.style.transition = originalTransition;
    }
    if (scrollContainer) {
      scrollContainer.scrollTop = originalScrollTop;
      scrollContainer.scrollLeft = originalScrollLeft;
    }
    window.scrollTo(originalWindowScrollX, originalWindowScrollY);
  }
}
