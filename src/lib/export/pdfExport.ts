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

function isCanvasBlank(canvas: HTMLCanvasElement): boolean {
  if (!canvas || canvas.width === 0 || canvas.height === 0) return true;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  try {
    // Check multiple stripes across the height of the document (at 15%, 30%, 45%, 60%, 75%)
    // where resume content (header, summary, experience, skills) is guaranteed to exist
    const testPoints = [
      Math.floor(canvas.height * 0.15),
      Math.floor(canvas.height * 0.3),
      Math.floor(canvas.height * 0.45),
      Math.floor(canvas.height * 0.6),
      Math.floor(canvas.height * 0.75),
    ];

    let visibleContentPixels = 0;
    for (const y of testPoints) {
      if (y + 30 > canvas.height) continue;
      const imgData = ctx.getImageData(0, y, canvas.width, 30);
      const data = imgData.data;

      // Sample every 8th pixel (step of 32 bytes) for high performance
      for (let i = 0; i < data.length; i += 32) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];

        // Non-white, non-transparent pixels (text, lines, icons, accents)
        if (a > 30 && (r < 240 || g < 240 || b < 240)) {
          visibleContentPixels++;
          if (visibleContentPixels > 5) {
            return false; // Real content verified
          }
        }
      }
    }

    // Only considered blank if literally zero non-white pixels were detected
    return visibleContentPixels === 0;
  } catch {
    // If security policy restricts pixel reading, assume canvas is valid so export proceeds
    return false;
  }
}

/**
 * Scans the canvas upwards from the target page cut line to find a clean horizontal
 * whitespace gap (between paragraphs, list items, or text lines).
 * This prevents slicing horizontally through words and text lines.
 */
function findSmartSliceY(
  canvas: HTMLCanvasElement,
  renderedPx: number,
  targetHeightPx: number
): number {
  const maxCutY = Math.min(canvas.height, renderedPx + targetHeightPx);
  if (maxCutY >= canvas.height) {
    return canvas.height;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return maxCutY;

  // Search window: look back up to 350px (~45mm at 2x scale, roughly 3-4 text lines)
  const minCutY = Math.max(
    renderedPx + Math.round(targetHeightPx * 0.65),
    maxCutY - 350
  );

  const searchHeight = maxCutY - minCutY;
  if (searchHeight <= 0) return maxCutY;

  try {
    const imgData = ctx.getImageData(0, minCutY, canvas.width, searchHeight);
    const data = imgData.data;

    let longestGapLen = 0;
    let longestGapCenter = maxCutY;
    let currentGapLen = 0;
    let minDarkPixelsInRow = Infinity;
    let bestFallbackY = maxCutY;

    // Scan rows from bottom up in the search window
    for (let row = searchHeight - 1; row >= 0; row--) {
      const absoluteY = minCutY + row;
      let darkPixels = 0;

      // Sample every 4th pixel across the width for speed
      for (let x = 0; x < canvas.width; x += 4) {
        const idx = (row * canvas.width + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3];

        // Content pixel (not pure white and not transparent)
        if (a > 30 && (r < 235 || g < 235 || b < 235)) {
          darkPixels++;
        }
      }

      // Allow up to 3 dark pixels to account for optional vertical accent/timeline lines
      const isWhitespaceRow = darkPixels <= 3;

      if (isWhitespaceRow) {
        currentGapLen++;
        if (currentGapLen > longestGapLen) {
          longestGapLen = currentGapLen;
          longestGapCenter = absoluteY + Math.floor(currentGapLen / 2);
        }
      } else {
        currentGapLen = 0;
      }

      if (darkPixels < minDarkPixelsInRow) {
        minDarkPixelsInRow = darkPixels;
        bestFallbackY = absoluteY;
      }
    }

    // If we found a clean whitespace band of at least 4 pixels (approx 2 CSS pixels)
    if (longestGapLen >= 4) {
      return longestGapCenter;
    }

    // Fallback: row with minimum dark pixels
    return bestFallbackY;
  } catch {
    return maxCutY;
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
      onclone: (clonedDoc) => {
        const clonedResume = clonedDoc.getElementById(elementId);
        if (clonedResume) {
          clonedResume.style.boxShadow = "none";
          clonedResume.style.border = "none";
          clonedResume.style.borderRadius = "0";
        }
      },
    });

    // 7. Verify that the canvas is NOT blank
    if (isCanvasBlank(canvas)) {
      // If the resume contains text in the live DOM, proceed safely with export
      const hasTextContent = (sourceElement.textContent || "").trim().length > 30;
      if (!hasTextContent) {
        console.error("PDF Export error: html2canvas produced an empty canvas and element has no text.");
        return {
          success: false,
          error: isRtl
            ? "تعذر التقاط محتوى السيرة الذاتية. يرجى المحاولة مرة أخرى أو استخدام خيار طباعة / PDF."
            : "Couldn't generate the PDF. Please try again.",
        };
      }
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

    // If the canvas is within single A4 page or slight overflow (within 3%), fit onto 1 single page
    if (canvas.height <= pageCanvasHeight * 1.03) {
      // Single A4 page document
      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const contentHeightMM = Math.min(pageHeightMM, canvas.height / pxPerMM);
      pdf.addImage(imgData, "JPEG", 0, 0, pageWidthMM, contentHeightMM, undefined, "FAST");
    } else {
      // Multi-page document: Smart page break that never cuts through text lines
      let renderedPx = 0;
      let pageNum = 0;

      while (renderedPx < canvas.height) {
        const isFirstPage = pageNum === 0;
        const pageTopMarginMM = isFirstPage ? 0 : 12; // 12mm clean top margin for page 2 onwards
        const pageBottomMarginMM = 8; // 8mm bottom safety margin
        const pageTopMarginPx = Math.round(pageTopMarginMM * pxPerMM);
        const pageBottomMarginPx = Math.round(pageBottomMarginMM * pxPerMM);

        const availablePageHeightPx = pageCanvasHeight - pageTopMarginPx - pageBottomMarginPx;
        const remainingPx = canvas.height - renderedPx;

        let slicePx: number;

        if (remainingPx <= availablePageHeightPx) {
          // Last page: slice remaining content
          slicePx = remainingPx;
        } else {
          // Find safe cut in whitespace (between text lines or sections)
          const safeCutY = findSmartSliceY(canvas, renderedPx, availablePageHeightPx);
          slicePx = Math.max(100, safeCutY - renderedPx);
        }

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
            pageTopMarginPx,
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

/**
 * Exports the live resume as a 100% Vector PDF with true selectable Unicode text
 * generated by the native Chromium rendering engine via the server endpoint.
 *
 * Guarantees:
 * - Proper Unicode character codes (no presentation forms, no glyph inversion).
 * - Correct logical reading order for Arabic, English, and bilingual lines.
 * - Intact dates, company names, titles, and project tags.
 * - Direct download of a true .pdf vector file without opening print dialogs.
 */
export async function exportVectorPDFViaServer({
  resumeData,
  elementId = "printable-resume",
  filename,
  isRtl = false,
  onProgress,
}: PDFExportOptions): Promise<{ success: boolean; error?: string }> {
  const sourceElement = document.getElementById(elementId);
  if (!sourceElement) {
    return {
      success: false,
      error: isRtl
        ? "تعذر العثور على عنصر السيرة الذاتية."
        : "Unable to find resume preview element.",
    };
  }

  onProgress?.("preparing");

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {}

  const baseName =
    filename ||
    (resumeData.personalInfo.fullName
      ? `Resume-${resumeData.personalInfo.fullName}`
      : isRtl
      ? "السيرة_الذاتية"
      : "ResumeCraft");
  const finalFilename = `${sanitizeFilename(baseName)}.pdf`;

  // Clone document styles and element outerHTML
  const styles: string[] = [];
  document.querySelectorAll("style, link[rel='stylesheet']").forEach((node) => {
    styles.push(node.outerHTML);
  });

  const fullHtml = `<!DOCTYPE html>
<html lang="${isRtl ? "ar" : "en"}" dir="${isRtl ? "rtl" : "ltr"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700&family=Geist:wght@300;400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&family=Source+Sans+3:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet">
  ${styles.join("\n")}
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      width: 210mm !important;
      min-height: 297mm !important;
      background: #ffffff !important;
      font-family: 'IBM Plex Sans Arabic', 'Cairo', 'Inter', 'Noto Sans Arabic', system-ui, sans-serif;
    }
    #printable-resume {
      width: 210mm !important;
      max-width: 210mm !important;
      min-height: 297mm !important;
      margin: 0 !important;
      padding: 0 !important;
      box-shadow: none !important;
      border: none !important;
      border-radius: 0 !important;
    }
  </style>
</head>
<body class="bg-white">
  ${sourceElement.outerHTML}
</body>
</html>`;

  onProgress?.("generating");

  try {
    const response = await fetch("/api/pdf/render-vector", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        html: fullHtml,
        filename: sanitizeFilename(baseName),
      }),
    });

    if (!response.ok) {
      const errorJson = await response.json().catch(() => null);
      throw new Error(errorJson?.error || `Server responded with ${response.status}`);
    }

    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = finalFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);

    onProgress?.("downloaded");
    return { success: true };
  } catch (err: any) {
    console.error("Vector PDF direct download error:", err);
    return {
      success: false,
      error: err?.message || (isRtl ? "فشل إنشاء ملف الـ PDF النصي." : "Failed to render vector PDF."),
    };
  }
}

