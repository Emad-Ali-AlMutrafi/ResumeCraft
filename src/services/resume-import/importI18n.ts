export interface ImportTranslations {
  importButton: string;
  modalTitle: string;
  modalSubtitle: string;
  dropzoneTitle: string;
  dropzoneBrowse: string;
  dropzoneFormats: string;
  dropzoneSelected: string;
  removeFile: string;
  analyzingTitle: string;
  analyzingSubtitle: string;
  stepReading: string;
  stepExtracting: string;
  stepStructuring: string;
  stepPreparing: string;
  scannedNotice: string;
  missingProviderTitle: string;
  missingProviderDesc: string;
  openAISettings: string;
  reviewTitle: string;
  reviewSubtitle: string;
  tabExtracted: string;
  tabOriginal: string;
  tabEdit: string;
  confidenceHigh: string;
  confidenceMedium: string;
  confidenceNeedsReview: string;
  modeSectionTitle: string;
  modeNewTitle: string;
  modeNewDesc: string;
  modeMergeTitle: string;
  modeMergeDesc: string;
  modeReplaceTitle: string;
  modeReplaceDesc: string;
  actionImport: string;
  actionCancel: string;
  actionStartOver: string;
  personalInfoSection: string;
  summarySection: string;
  experienceSection: string;
  educationSection: string;
  skillsSection: string;
  projectsSection: string;
  certificationsSection: string;
  languagesSection: string;
  awardsSection: string;
  warningsTitle: string;
  noTextExtracted: string;
  privacyNotice: string;
}

export const importTranslations: Record<"en" | "ar", ImportTranslations> = {
  en: {
    importButton: "Import Resume",
    modalTitle: "Import your existing resume",
    modalSubtitle: "Upload your resume and we'll extract your information so you don't have to enter everything manually.",
    dropzoneTitle: "Drop your resume here",
    dropzoneBrowse: "or browse files",
    dropzoneFormats: "Supported formats: PDF, DOCX, TXT (Max 10 MB)",
    dropzoneSelected: "Ready for processing",
    removeFile: "Remove file",
    analyzingTitle: "Analyzing your resume...",
    analyzingSubtitle: "Our AI extraction pipeline is reading and structuring your document accurately.",
    stepReading: "Reading document",
    stepExtracting: "Extracting information",
    stepStructuring: "Structuring resume data",
    stepPreparing: "Preparing your resume",
    scannedNotice: "This resume appears to be scanned. We'll try to extract the text using document analysis.",
    missingProviderTitle: "AI Provider Required",
    missingProviderDesc: "AI import requires an AI provider. Configure your provider in AI Settings to continue.",
    openAISettings: "Open AI Settings",
    reviewTitle: "Review Imported Resume",
    reviewSubtitle: "Verify and adjust the extracted fields before bringing them into your active resume workspace.",
    tabExtracted: "Extracted Overview",
    tabOriginal: "Original Text",
    tabEdit: "Edit Fields",
    confidenceHigh: "High confidence",
    confidenceMedium: "Medium confidence",
    confidenceNeedsReview: "Needs review",
    modeSectionTitle: "How would you like to import this resume?",
    modeNewTitle: "Create New Resume",
    modeNewDesc: "Start a fresh resume document with the extracted content.",
    modeMergeTitle: "Merge with Existing",
    modeMergeDesc: "Add new entries and skills without duplicating existing positions.",
    modeReplaceTitle: "Replace Current Resume",
    modeReplaceDesc: "Completely replace current resume data with the imported document.",
    actionImport: "Import Resume",
    actionCancel: "Cancel",
    actionStartOver: "Start Over",
    personalInfoSection: "Personal Information",
    summarySection: "Professional Summary",
    experienceSection: "Work Experience",
    educationSection: "Education",
    skillsSection: "Skills",
    projectsSection: "Projects",
    certificationsSection: "Certifications",
    languagesSection: "Languages",
    awardsSection: "Honors & Awards",
    warningsTitle: "Items Needing Attention",
    noTextExtracted: "No readable text was found in this file.",
    privacyNotice: "Your resume is processed securely in-memory to extract information. Review the imported data before saving.",
  },
  ar: {
    importButton: "استيراد سيرة ذاتية",
    modalTitle: "استورد سيرتك الذاتية الحالية",
    modalSubtitle: "ارفع سيرتك الذاتية وسنقوم باستخراج بياناتك تلقائياً لتوفر عناء الإدخال اليدوي.",
    dropzoneTitle: "اسحب سيرتك الذاتية وأفلتها هنا",
    dropzoneBrowse: "أو تصفح الملفات من جهازك",
    dropzoneFormats: "الملفات المدعومة: PDF، DOCX، TXT (الحد الأقصى 10 ميجابايت)",
    dropzoneSelected: "جاهز للبدء في المعالجة",
    removeFile: "إزالة الملف",
    analyzingTitle: "جارٍ تحليل سيرتك الذاتية...",
    analyzingSubtitle: "يقوم نموذج الذكاء الاصطناعي بقراءة بيانات المستند وهيكلتها بدقة عالية.",
    stepReading: "قراءة المستند",
    stepExtracting: "استخراج البيانات",
    stepStructuring: "هيكلة بيانات السيرة الذاتية",
    stepPreparing: "تجهيز السيرة الذاتية",
    scannedNotice: "يبدو أن هذه السيرة الذاتية ممسوحة ضوئياً كصورة. سنحاول استخراج النص عبر تحليل المستند.",
    missingProviderTitle: "مطلوب مزود ذكاء اصطناعي",
    missingProviderDesc: "تتطلب ميزة استيراد السيرة الذاتية تفعيل مزود ذكاء اصطناعي. يرجى ضبط المفتاح من إعدادات الذكاء الاصطناعي.",
    openAISettings: "فتح إعدادات الذكاء الاصطناعي",
    reviewTitle: "مراجعة السيرة المستوردة",
    reviewSubtitle: "راجع الحقول المستخرجة وتأكد من صحتها قبل تطبيقها على مساحة العمل.",
    tabExtracted: "البيانات المستخرجة",
    tabOriginal: "المستند الأصلي",
    tabEdit: "تعديل الحقول",
    confidenceHigh: "ثقة عالية",
    confidenceMedium: "ثقة متوسطة",
    confidenceNeedsReview: "بحاجة لمراجعة",
    modeSectionTitle: "كيف ترغب في استيراد هذه السيرة الذاتية؟",
    modeNewTitle: "إنشاء سيرة ذاتية جديدة",
    modeNewDesc: "بدء سيرة ذاتية نظيفة وجديدة تماماً بالبيانات المستخرجة.",
    modeMergeTitle: "دمج مع السيرة الحالية",
    modeMergeDesc: "إضافة البنود والمهارات الجديدة دون تكرار الوظائف الموجودة حالياً.",
    modeReplaceTitle: "استبدال السيرة الحالية",
    modeReplaceDesc: "استبدال بيانات السيرة الذاتية الحالية بالكامل بالمستند المستورد.",
    actionImport: "استيراد السيرة الذاتية",
    actionCancel: "إلغاء",
    actionStartOver: "البدء من جديد",
    personalInfoSection: "المعلومات الشخصية",
    summarySection: "الملخص المهني",
    experienceSection: "الخبرات المهنية",
    educationSection: "المؤهلات التعليمية",
    skillsSection: "المهارات",
    projectsSection: "المشاريع",
    certificationsSection: "الشهادات والاعتمادات",
    languagesSection: "اللغات",
    awardsSection: "الجوائز والتكريمات",
    warningsTitle: "بنود تحتاج لانتباهك",
    noTextExtracted: "لم نتمكن من قراءة أي نصوص داخل هذا الملف.",
    privacyNotice: "تتم معالجة سيرتك الذاتية في الذاكرة المؤقتة بأمان ودون تخزين دائم. راجع البيانات قبل الحفظ.",
  },
};
