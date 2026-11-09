import { exec } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";

// Chrome headless binary installed in the container
const DEFAULT_CHROME_PATHS = [
  "/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell",
  "/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
];

function getChromePath(): string | null {
  for (const p of DEFAULT_CHROME_PATHS) {
    if (fs.existsSync(p)) {
      return p;
    }
  }
  return null;
}

export interface RenderPdfOptions {
  html: string;
  landscape?: boolean;
}

/**
 * Renders an HTML string into an authentic vector PDF document with true
 * selectable text, proper Unicode CMap font tables, and correct reading order.
 *
 * Uses the native Chromium headless rendering engine (HarfBuzz + Skia),
 * ensuring flawless Arabic ligature shaping, proper RTL/LTR bidi directionality,
 * zero rasterization, and 100% ATS readability.
 */
export function renderHtmlToVectorPdf(options: RenderPdfOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chromePath = getChromePath();
    if (!chromePath) {
      return reject(
        new Error("Chromium engine not found on server for vector PDF rendering.")
      );
    }

    const tmpDir = os.tmpdir();
    const id = "resumecraft-pdf-" + Date.now() + "-" + Math.random().toString(36).substring(2, 8);
    const htmlFile = path.join(tmpDir, `${id}.html`);
    const pdfFile = path.join(tmpDir, `${id}.pdf`);

    // Clean up temporary files on exit or error
    const cleanup = () => {
      try {
        if (fs.existsSync(htmlFile)) fs.unlinkSync(htmlFile);
      } catch {}
      try {
        if (fs.existsSync(pdfFile)) fs.unlinkSync(pdfFile);
      } catch {}
    };

    try {
      fs.writeFileSync(htmlFile, options.html, "utf-8");
    } catch (err) {
      return reject(err);
    }

    const flags = [
      "--headless",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-software-rasterizer",
      "--disable-dev-shm-usage",
      "--no-zygote",
      "--disable-crash-reporter",
      "--disable-logging",
      "--log-level=3",
      "--v=0",
      "--run-all-compositor-stages-before-draw",
      `--print-to-pdf="${pdfFile}"`,
      `"${htmlFile}"`,
    ];

    const command = `"${chromePath}" ${flags.join(" ")}`;

    exec(command, { timeout: 20000 }, (error, _stdout, stderr) => {
      if (error) {
        cleanup();
        console.error("Vector PDF engine error:", stderr || error.message);
        return reject(
          new Error("Vector PDF rendering failed: " + (stderr || error.message))
        );
      }

      if (!fs.existsSync(pdfFile)) {
        cleanup();
        return reject(new Error("Vector PDF output file was not generated."));
      }

      try {
        const pdfBuffer = fs.readFileSync(pdfFile);
        cleanup();
        resolve(pdfBuffer);
      } catch (readErr) {
        cleanup();
        reject(readErr);
      }
    });
  });
}
