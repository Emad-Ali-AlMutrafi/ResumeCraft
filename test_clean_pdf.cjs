const { execSync } = require("child_process");
const fs = require("fs");

const CHROME_PATH = "/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell";

// Simulate the captured HTML with Google Fonts Cairo & IBM Plex Sans Arabic
const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap" rel="stylesheet">
<style>
@page { size: A4 portrait; margin: 0; }
body {
  margin: 0;
  padding: 0;
  font-family: 'IBM Plex Sans Arabic', 'Cairo', sans-serif;
  background: #ffffff;
  color: #0f172a;
}
.page {
  width: 210mm;
  min-height: 297mm;
  padding: 10mm 15mm;
  box-sizing: border-box;
}
h1 { font-size: 22pt; margin: 0 0 2pt 0; font-weight: 700; color: #020617; }
.job-title { font-size: 13pt; color: #4338ca; font-weight: 600; margin: 0 0 8pt 0; }
.contact-row { font-size: 9pt; color: #475569; display: flex; flex-wrap: wrap; gap: 12pt; border-bottom: 1.5pt solid #4338ca; padding-bottom: 8pt; margin-bottom: 12pt; }
.section-title { font-size: 11pt; font-weight: 700; color: #4338ca; border-bottom: 1pt solid #e2e8f0; padding-bottom: 2pt; margin: 12pt 0 6pt 0; }
.item-header { display: flex; justify-content: space-between; align-items: baseline; font-size: 10pt; }
.item-title { font-weight: 700; color: #0f172a; }
.item-company { color: #475569; }
.item-date { font-size: 8.5pt; color: #64748b; font-weight: 600; }
ul { margin: 4pt 0 8pt 0; padding-right: 14pt; }
li { font-size: 9pt; line-height: 1.5; color: #334155; margin-bottom: 3pt; }
</style>
</head>
<body>
<div class="page">
  <h1>أحمد عبد الله المنصور</h1>
  <div class="job-title">مهندس برمجيات أول ومطور نظم سحابية</div>
  <div class="contact-row">
    <span>ahmed.almansour@example.com</span>
    <span dir="ltr">+966 50 123 4567</span>
    <span>الرياض، المملكة العربية السعودية</span>
    <span>linkedin.com/in/ahmed-almansour</span>
  </div>

  <div class="section-title">الخبرات المهنية</div>
  
  <div>
    <div class="item-header">
      <div>
        <span class="item-title">قائد فريق هندسة البرمجيات</span>
        <span class="item-company"> — شركة سحاب للنظم التقنية</span>
      </div>
      <div class="item-date">مارس 2022 – حتى الآن</div>
    </div>
    <ul>
      <li>بناء وتدشين محرك تحليلي متعدد المستأجرين باستخدام React وTypeScript وGo، مما خفّض زمن استجابة الاستعلامات بنسبة 42% لأكثر من 1.4 مليون حساب نشط يومياً.</li>
      <li>قيادة مبادرة توحيد نظام التصميم البرمجي للشركة مع أتمتة الفحص الشامل، مما وفّر 30% من وقت دورة تطوير واجهات المستخدم.</li>
    </ul>
  </div>
</div>
</body>
</html>`;

fs.writeFileSync("test_clean.html", html);

// Wait 1.5s in headless shell or load network font
execSync(`"${CHROME_PATH}" --headless --no-sandbox --disable-gpu --disable-software-rasterizer --disable-dev-shm-usage --no-zygote --disable-crash-reporter --disable-logging --log-level=3 --v=0 --run-all-compositor-stages-before-draw --print-to-pdf="test_clean.pdf" "test_clean.html" 2>/dev/null || true`);

const txt = execSync("pdftotext test_clean.pdf -").toString();
console.log("=== RAW EXTRACTED TEXT ===");
console.log(txt);

console.log("=== WORD INSPECTION ===");
const words = ["خبرة", "في", "المعاصرة", "تحسين", "الخبرات", "فريق", "البرمجيات", "شركة", "سحاب"];
for (const w of words) {
  const found = txt.includes(w);
  console.log(`Word '${w}':`, found ? "FOUND EXACT" : "NOT FOUND");
}

