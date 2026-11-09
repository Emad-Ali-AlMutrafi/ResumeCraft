export type Language = "en" | "ar";

export interface Translations {
  // Navigation & General
  brandName: string;
  brandSubtitle: string;
  navBuilder: string;
  navTemplates: string;
  navFeatures: string;
  navHowItWorks: string;
  languageEn: string;
  languageAr: string;
  selectLanguage: string;
  
  // Landing Hero
  heroBadge: string;
  heroTitlePrefix: string;
  heroTitleHighlight: string;
  heroDescription: string;
  heroCtaBuild: string;
  heroCtaExplore: string;
  heroAtsVerified: string;
  heroPdfReady: string;
  heroNoCard: string;
  heroBrowserBar: string;
  heroLiveSync: string;
  heroSampleName: string;
  heroSampleTitle: string;
  heroSampleContact: string;
  heroSampleSummaryTitle: string;
  heroSampleSummary: string;
  heroSampleExpTitle: string;
  heroSampleExpCompany: string;
  heroSampleExpDate: string;
  heroSampleExpBullet1: string;
  heroSampleExpBullet2: string;
  heroSampleSkillsTitle: string;
  heroSamplePageNum: string;

  // Landing Features
  featuresEyebrow: string;
  featuresTitle: string;
  featuresSubtitle: string;
  featTemplatesTitle: string;
  featTemplatesDesc: string;
  featPreviewTitle: string;
  featPreviewDesc: string;
  featEditingTitle: string;
  featEditingDesc: string;
  featThemesTitle: string;
  featThemesDesc: string;
  featAtsTitle: string;
  featAtsDesc: string;
  featExportTitle: string;
  featExportDesc: string;

  // Landing How It Works
  howItWorksEyebrow: string;
  howItWorksTitle: string;
  howItWorksSubtitle: string;
  step1Num: string;
  step1Title: string;
  step1Desc: string;
  step2Num: string;
  step2Title: string;
  step2Desc: string;
  step3Num: string;
  step3Title: string;
  step3Desc: string;

  // Landing Templates Showcase
  templatesEyebrow: string;
  templatesTitle: string;
  templatesSubtitle: string;
  templateModernName: string;
  templateModernTagline: string;
  templateModernCategory: string;
  templateModernDesc: string;
  templateModernBestFor: string;
  templateModernFeat1: string;
  templateModernFeat2: string;
  templateModernFeat3: string;
  templateMinimalName: string;
  templateMinimalTagline: string;
  templateMinimalCategory: string;
  templateMinimalDesc: string;
  templateMinimalBestFor: string;
  templateMinimalFeat1: string;
  templateMinimalFeat2: string;
  templateMinimalFeat3: string;
  templateExecutiveName: string;
  templateExecutiveTagline: string;
  templateExecutiveCategory: string;
  templateExecutiveDesc: string;
  templateExecutiveBestFor: string;
  templateExecutiveFeat1: string;
  templateExecutiveFeat2: string;
  templateExecutiveFeat3: string;
  useThisTemplate: string;
  a4Standard: string;

  // Landing CTA & Footer
  ctaBadge: string;
  ctaTitle: string;
  ctaDesc: string;
  ctaButton: string;
  ctaFree: string;
  ctaInstant: string;
  footerTagline: string;
  footerRights: string;
  footerDesigned: string;
  footerHelp: string;
  footerPrivacy: string;
  footerTerms: string;

  // Resume Builder Top Bar & Actions
  builderDocumentTitle: string;
  allChangesSaved: string;
  savingChanges: string;
  loadSampleData: string;
  loadArabicSample: string;
  resetToDefault: string;
  resetConfirmTitle: string;
  resetConfirmDesc: string;
  resetConfirmBtn: string;
  cancelBtn: string;
  printPdfBtn: string;
  exportPdfBtn: string;
  previewTab: string;
  editorTab: string;

  // Resume Toolbar
  toolbarTemplates: string;
  toolbarAccentColor: string;
  toolbarTypography: string;
  toolbarSpacing: string;
  spacingCompact: string;
  spacingComfortable: string;
  spacingSpacious: string;
  zoomIn: string;
  zoomOut: string;
  zoomFit: string;
  accentNavy: string;
  accentRoyal: string;
  accentEmerald: string;
  accentBurgundy: string;
  accentSlate: string;
  resetToSample: string;

  // Template Selector Modal
  chooseTemplateTitle: string;
  chooseTemplate: string;
  chooseTemplateSubtitle: string;
  currentlySelected: string;
  clickToSelect: string;
  applyTemplateBtn: string;

  // Additional Sections Modal
  addSectionsTitle: string;
  additionalSectionsModalTitle: string;
  addSectionsSubtitle: string;
  additionalSectionsModalDesc: string;
  sectionProjectsName: string;
  sectionProjectsDesc: string;
  sectionCertificationsName: string;
  sectionCertificationsDesc: string;
  sectionLanguagesName: string;
  sectionLanguagesDesc: string;
  sectionAwardsName: string;
  sectionAwardsDesc: string;
  closeModal: string;
  doneBtn: string;
  doneModal: string;

  // Document Sections & Layout
  documentSections: string;
  documentSectionsSubtitle: string;
  liveSynchronized: string;

  // Form Navigation & Sections
  sectionContact: string;
  sectionSummary: string;
  sectionExperience: string;
  sectionEducation: string;
  sectionSkills: string;
  sectionProjects: string;
  sectionCertifications: string;
  sectionLanguages: string;
  sectionAwards: string;
  addSectionBtn: string;
  manageSectionsBtn: string;
  itemsCount: string;

  // Header / Personal Info Editor
  personalInfoSubtitle: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  jobTitleLabel: string;
  jobTitlePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  locationLabel: string;
  locationPlaceholder: string;
  linkedinLabel: string;
  linkedinPlaceholder: string;
  portfolioLabel: string;
  portfolioPlaceholder: string;

  // Summary Editor
  summarySubtitle: string;
  summaryLabel: string;
  summaryPlaceholder: string;
  summaryCharCount: string;
  summaryTip: string;

  // Experience Editor
  experienceSubtitle: string;
  addExperienceBtn: string;
  noExperienceYet: string;
  addFirstPosition: string;
  untitledPosition: string;
  companyPlaceholder: string;
  datePlaceholder: string;
  presentDate: string;
  currentlyWorkHere: string;
  keyAchievements: string;
  addBulletBtn: string;
  bulletPlaceholder: string;
  moveUp: string;
  moveDown: string;
  duplicate: string;
  deleteItem: string;

  // Education Editor
  educationSubtitle: string;
  addEducationBtn: string;
  noEducationYet: string;
  addFirstEducation: string;
  untitledDegree: string;
  degreeLabel: string;
  degreePlaceholder: string;
  institutionLabel: string;
  institutionPlaceholder: string;
  eduLocationLabel: string;
  eduLocationPlaceholder: string;
  gradYearLabel: string;
  gradYearPlaceholder: string;
  gpaLabel: string;
  gpaPlaceholder: string;
  honorsLabel: string;
  honorsPlaceholder: string;

  // Skills Editor
  skillsInputPlaceholder: string;
  skillInputPlaceholder: string;
  addSkillBtn: string;
  quickSuggestions: string;
  activeSkills: string;
  clickLevelToAdjust: string;
  noSkillsYet: string;
  levelBeginner: string;
  levelIntermediate: string;
  levelAdvanced: string;
  levelExpert: string;
  skillBeginner: string;
  skillIntermediate: string;
  skillAdvanced: string;
  skillExpert: string;
  removeSkill: string;

  // Projects Editor
  projectsSubtitle: string;
  addProjectBtn: string;
  noProjectsYet: string;
  deleteProject: string;
  projectNameLabel: string;
  projectNamePlaceholder: string;
  projectRoleLabel: string;
  projectRolePlaceholder: string;
  projectUrlLabel: string;
  projectUrlPlaceholder: string;
  techStackLabel: string;
  projectTechLabel: string;
  techStackPlaceholder: string;
  projectTechPlaceholder: string;
  descriptionLabel: string;
  projectDescLabel: string;
  projectDescPlaceholder: string;

  // Certifications Editor
  certificationsSubtitle: string;
  addCertificationBtn: string;
  addCertBtn: string;
  noCertificationsYet: string;
  noCertsYet: string;
  deleteCert: string;
  certNameLabel: string;
  certNamePlaceholder: string;
  issuerLabel: string;
  issuerPlaceholder: string;
  issueDateLabel: string;
  issueDatePlaceholder: string;
  credentialIdLabel: string;
  credentialIdPlaceholder: string;

  // Languages Editor
  languagesSubtitle: string;
  addLanguageBtn: string;
  noLanguagesYet: string;
  langPlaceholder: string;
  languagePlaceholder: string;
  proficiencyNative: string;
  proficiencyFluent: string;
  proficiencyProficient: string;
  proficiencyConversational: string;
  langNative: string;
  langFluent: string;
  langProficient: string;
  langConversational: string;
  langCustomFreeText: string;
  langCustomPlaceholder: string;
  switchToPreset: string;
  switchToCustom: string;
  deleteLanguage: string;

  // Resume Document Section Headings (A4 Template Renderers)
  resumeSummaryTitle: string;
  summarySectionTitle: string;
  resumeExperienceTitle: string;
  experienceSectionTitle: string;
  currentPresent: string;
  resumeEducationTitle: string;
  educationSectionTitle: string;
  resumeSkillsTitle: string;
  skillsSectionTitle: string;
  resumeProjectsTitle: string;
  projectsSectionTitle: string;
  resumeCertificationsTitle: string;
  certificationsSectionTitle: string;
  resumeLanguagesTitle: string;
  languagesSectionTitle: string;
  resumeAwardsTitle: string;
  resumePageCounter: string;

  // Toasts
  toastSavedTitle: string;
  toastSavedDesc: string;
  toastResetTitle: string;
  toastResetDesc: string;
  toastSampleLoadedTitle: string;
  toastSampleLoadedDesc: string;
  toastTemplateAppliedTitle: string;
  toastTemplateAppliedDesc: string;
  toastPrintingTitle: string;
  toastPrintingDesc: string;

  // Tailor to Job Feature
  tailorToJobBtn: string;
  tailorToJobTooltip: string;
  tailorModalTitle: string;
  tailorModalDesc: string;
  jobDescriptionLabel: string;
  jobDescriptionPlaceholder: string;
  jobTitleOptionalLabel: string;
  jobTitleOptionalPlaceholder: string;
  companyOptionalLabel: string;
  companyOptionalPlaceholder: string;
  pasteSampleJdBtn: string;
  clearJdBtn: string;
  charactersCount: string;
  analyzeJobBtn: string;
  analyzingJobBtn: string;
  analysisComplete: string;
  analysisError: string;
  jdEmptyError: string;
  jdTooShortError: string;
  resumeMatchScore: string;
  matchScoreLabel: string;
  matchingSkillsTitle: string;
  matchingSkillsSubtitle: string;
  missingKeywordsTitle: string;
  missingKeywordsSubtitle: string;
  presentInResumeBadge: string;
  missingFromResumeBadge: string;
  suggestedImprovementsTitle: string;
  suggestedImprovementsSubtitle: string;
  categorySummary: string;
  categoryExperience: string;
  categorySkills: string;
  currentVersionLabel: string;
  suggestedVersionLabel: string;
  applySuggestionBtn: string;
  dismissSuggestionBtn: string;
  appliedBadge: string;
  dismissedBadge: string;
  applyAllApprovedBtn: string;
  allChangesAppliedMsg: string;
  noSuggestionsLeftMsg: string;
  dataIntegrityNotice: string;
  verifyBeforeAddingLabel: string;
  notCurrentlyFoundLabel: string;
  reAnalyzeBtn: string;

  // AI Provider / BYOK Feature
  aiSettingsBtn: string;
  aiSettingsTooltip: string;
  aiProviderSectionTitle: string;
  aiProviderSectionDesc: string;
  aiProviderSelectLabel: string;
  aiOpenAiLabel: string;
  aiGeminiLabel: string;
  aiCustomLabel: string;
  aiApiKeyLabel: string;
  aiApiKeyPlaceholder: string;
  aiApiKeyMaskedNotice: string;
  aiApiKeyShow: string;
  aiApiKeyHide: string;
  aiApiKeyClear: string;
  aiApiKeyChange: string;
  aiModelLabel: string;
  aiModelCustomPlaceholder: string;
  aiBaseUrlLabel: string;
  aiBaseUrlPlaceholder: string;
  aiBaseUrlHelp: string;
  aiConnectionStatusLabel: string;
  aiStatusConnected: string;
  aiStatusNotConnected: string;
  aiStatusError: string;
  aiStatusTesting: string;
  aiTestConnectionBtn: string;
  aiTestingBtn: string;
  aiTestSuccessMsg: string;
  aiTestFailedMsg: string;
  aiDisconnectBtn: string;
  aiRemoveKeyBtn: string;
  aiDisconnectConfirm: string;
  aiPrivacyTitle: string;
  aiPrivacyDesc: string;
  aiProviderNotConfiguredTitle: string;
  aiProviderNotConfiguredDesc: string;
  aiConfigureProviderBtn: string;
  aiUseMockModeBtn: string;
  aiAnalyzingState: string;
  aiSaveConfigBtn: string;
  aiConfigSavedToast: string;
  aiConfigClearedToast: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    brandName: "ResumeCraft",
    brandSubtitle: "SaaS Resume Platform",
    navBuilder: "Resume Builder",
    navTemplates: "Templates",
    navFeatures: "Features",
    navHowItWorks: "How It Works",
    languageEn: "English",
    languageAr: "العربية",
    selectLanguage: "Language",

    heroBadge: "Next-Generation Resume Engineering",
    heroTitlePrefix: "Build a Resume That ",
    heroTitleHighlight: "Gets Noticed",
    heroDescription:
      "Create professional, customizable, ATS-friendly resumes with instantaneous live A4 preview. Optimized typography, curated styling, and clean vector PDF export designed to pass recruiter screening.",
    heroCtaBuild: "Build My Resume",
    heroCtaExplore: "Explore Templates",
    heroAtsVerified: "100% ATS Verified Structure",
    heroPdfReady: "Print & PDF Export Ready",
    heroNoCard: "No Credit Card Required",
    heroBrowserBar: "resumecraft.app/builder",
    heroLiveSync: "Live Sync",
    heroSampleName: "ALEX RIVERA",
    heroSampleTitle: "Senior Full-Stack Engineer",
    heroSampleContact: "alex@example.com • +1 415-892-4102 • San Francisco",
    heroSampleSummaryTitle: "Professional Summary",
    heroSampleSummary:
      "Senior Engineer with 7+ years engineering high-throughput SaaS cloud architectures.",
    heroSampleExpTitle: "Experience",
    heroSampleExpCompany: "Lead Engineer — Vantage Cloud",
    heroSampleExpDate: "Mar 2022 – Present",
    heroSampleExpBullet1: "Reduced query latency by 42% across 1.4M users.",
    heroSampleExpBullet2: "Scaled design system components for 30 engineers.",
    heroSampleSkillsTitle: "Core Skills",
    heroSamplePageNum: "1 of 1 Page",

    featuresEyebrow: "Built for Modern Job Seekers",
    featuresTitle: "Everything you need to craft an interview-winning resume",
    featuresSubtitle:
      "Eliminate hours of frustrating document formatting. Focus on highlighting your career achievements while ResumeCraft handles design balance.",
    featTemplatesTitle: "Professional Templates",
    featTemplatesDesc:
      "Beautiful resume layouts designed for modern careers, crafted to meet corporate and tech industry standards.",
    featPreviewTitle: "Live Preview",
    featPreviewDesc:
      "See every change instantly in true A4 proportions as you type, with zero rendering lag.",
    featEditingTitle: "Easy Editing",
    featEditingDesc:
      "A simple guided workflow for every resume section with reordering, duplication, and smart helpers.",
    featThemesTitle: "Custom Themes",
    featThemesDesc:
      "Control accent colors, curated typography pairings, and line spacing with one-click presets.",
    featAtsTitle: "ATS-Friendly",
    featAtsDesc:
      "Clean semantic document structure designed for 100% readability across automated parsing software.",
    featExportTitle: "PDF Export",
    featExportDesc:
      "Export crisp vector-grade PDFs and clean print-ready documents without application watermarks.",

    howItWorksEyebrow: "Streamlined Three-Step Process",
    howItWorksTitle: "How ResumeCraft Works",
    howItWorksSubtitle:
      "Go from a blank page to an interview-ready resume in under ten minutes.",
    step1Num: "01",
    step1Title: "Add your information",
    step1Desc:
      "Enter your work experience, education, key technical skills, and verified contact details using our clean guided inputs.",
    step2Num: "02",
    step2Title: "Customize your resume",
    step2Desc:
      "Choose an industry-targeted template, switch accent palettes, adjust typography, and fine-tune layout spacing.",
    step3Num: "03",
    step3Title: "Download and apply",
    step3Desc:
      "Export a crisp, print-standard A4 PDF in seconds. Submit your polished resume to recruiters and applicant systems.",

    templatesEyebrow: "Engineered for High Impact",
    templatesTitle: "ATS-Friendly Professional Templates",
    templatesSubtitle:
      "Every template is precision-crafted to ensure complete parsing fidelity across Workday, Greenhouse, Lever, and Taleo.",
    templateModernName: "Modern",
    templateModernTagline: "Tech, Startups & High-Growth",
    templateModernCategory: "Tech & Product",
    templateModernDesc:
      "Clean accent colored header line, dynamic badges, and clear section dividers that emphasize quantifiable achievements.",
    templateModernBestFor:
      "Software Engineers, Product Managers, Data Scientists, Startup roles",
    templateModernFeat1: "Vibrant accent banner",
    templateModernFeat2: "Competency tag badges",
    templateModernFeat3: "Optimal chronological layout",
    templateMinimalName: "Minimal",
    templateMinimalTagline: "Design, Architecture & Academic",
    templateMinimalCategory: "Creative & Design",
    templateMinimalDesc:
      "Generous whitespace, refined typographic weight, and understated bullet points that present your career with editorial calm.",
    templateMinimalBestFor:
      "Designers, Senior Architects, Researchers, Writers, Strategists",
    templateMinimalFeat1: "Spacious editorial pacing",
    templateMinimalFeat2: "Understated contact line",
    templateMinimalFeat3: "Pure typographic clarity",
    templateExecutiveName: "Executive",
    templateExecutiveTagline: "Leadership, Enterprise & Finance",
    templateExecutiveCategory: "Corporate & Finance",
    templateExecutiveDesc:
      "Formal centered header, traditional rules, and authoritative hierarchy built for enterprise leadership reviews.",
    templateExecutiveBestFor:
      "Directors, VPs, Management Consultants, Legal & Finance professionals",
    templateExecutiveFeat1: "Authoritative centered header",
    templateExecutiveFeat2: "Formal divider rules",
    templateExecutiveFeat3: "High-density credentials",
    useThisTemplate: "Use this template",
    a4Standard: "A4 Standard",

    ctaBadge: "Land 3x More Interviews",
    ctaTitle: "Your next opportunity starts with a better resume.",
    ctaDesc:
      "Join thousands of software engineers, product managers, and leaders who accelerated their career transitions with ResumeCraft.",
    ctaButton: "Create My Resume",
    ctaFree: "Free to edit & preview",
    ctaInstant: "Instant PDF download",
    footerTagline: "Designed for candidate success & modern hiring standards.",
    footerRights: "ResumeCraft Technologies, Inc. All rights reserved.",
    footerDesigned: "Engineered with precision for job seekers worldwide.",
    footerHelp: "Help",
    footerPrivacy: "Privacy",
    footerTerms: "Terms",

    builderDocumentTitle: "Resume Editor",
    allChangesSaved: "Saved to browser",
    savingChanges: "Saving...",
    loadSampleData: "Load Sample",
    loadArabicSample: "Load Arabic Sample",
    resetToDefault: "Reset",
    resetConfirmTitle: "Reset Resume Data?",
    resetConfirmDesc:
      "This will replace all your current resume entries with the initial clean default data. This action cannot be undone.",
    resetConfirmBtn: "Reset Data",
    cancelBtn: "Cancel",
    printPdfBtn: "Print / PDF",
    exportPdfBtn: "Download PDF",
    previewTab: "Live Preview",
    editorTab: "Editor",

    toolbarTemplates: "Template",
    toolbarAccentColor: "Accent Color",
    toolbarTypography: "Font",
    toolbarSpacing: "Spacing",
    spacingCompact: "Compact",
    spacingComfortable: "Comfortable",
    spacingSpacious: "Spacious",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    zoomFit: "Reset Zoom",
    accentNavy: "Navy",
    accentRoyal: "Royal Blue",
    accentEmerald: "Emerald",
    accentBurgundy: "Burgundy",
    accentSlate: "Slate",
    resetToSample: "Reset to Sample Data",

    chooseTemplateTitle: "Choose Resume Template",
    chooseTemplate: "Choose Resume Template",
    chooseTemplateSubtitle:
      "Select a format that matches your career level and industry. Your data is preserved automatically.",
    currentlySelected: "Currently selected",
    clickToSelect: "Click to select",
    applyTemplateBtn: "Apply Template",

    addSectionsTitle: "Add Resume Sections",
    additionalSectionsModalTitle: "Add Resume Sections",
    addSectionsSubtitle: "Enable or disable optional sections in your resume document.",
    additionalSectionsModalDesc: "Enable or disable optional sections in your resume document.",
    sectionProjectsName: "Projects",
    sectionProjectsDesc: "Open source repositories, client applications, or technical portfolios.",
    sectionCertificationsName: "Certifications",
    sectionCertificationsDesc: "Accredited certificates, AWS/GCP badges, or professional licenses.",
    sectionLanguagesName: "Languages",
    sectionLanguagesDesc: "Multilingual capabilities and fluency levels.",
    sectionAwardsName: "Awards & Honors",
    sectionAwardsDesc: "Academic distinctions, hackathon wins, or corporate awards.",
    closeModal: "Close",
    doneBtn: "Done",
    doneModal: "Done",

    documentSections: "Document Sections",
    documentSectionsSubtitle: "Fill in your details below",
    liveSynchronized: "Live Preview Sync",

    sectionContact: "Header & Contact",
    sectionSummary: "Professional Summary",
    sectionExperience: "Work Experience",
    sectionEducation: "Education",
    sectionSkills: "Skills & Technologies",
    sectionProjects: "Key Projects",
    sectionCertifications: "Certifications",
    sectionLanguages: "Languages",
    sectionAwards: "Honors & Awards",
    addSectionBtn: "Add Section",
    manageSectionsBtn: "Manage Sections",
    itemsCount: "items",

    personalInfoSubtitle: "Personal details and direct contact channels.",
    fullNameLabel: "Full Name",
    fullNamePlaceholder: "e.g. Alex Rivera",
    jobTitleLabel: "Target Job Title",
    jobTitlePlaceholder: "e.g. Senior Full-Stack Engineer",
    emailLabel: "Email Address",
    emailPlaceholder: "e.g. alex.rivera@example.com",
    phoneLabel: "Phone Number",
    phonePlaceholder: "e.g. +1 (415) 892-4102",
    locationLabel: "Location",
    locationPlaceholder: "e.g. San Francisco, CA (or Remote)",
    linkedinLabel: "LinkedIn Profile",
    linkedinPlaceholder: "e.g. linkedin.com/in/alexrivera",
    portfolioLabel: "Portfolio / Website",
    portfolioPlaceholder: "e.g. alexrivera.dev",

    summarySubtitle: "A concise 2-4 sentence overview of your career and strengths.",
    summaryLabel: "Summary Statement",
    summaryPlaceholder:
      "Summarize your professional background, core proficiencies, and top career achievements...",
    summaryCharCount: "characters",
    summaryTip: "Tip: Highlight 1-2 quantifiable metrics for maximum impact.",

    experienceSubtitle: "Highlight key career roles and quantifiable achievements.",
    addExperienceBtn: "Add Experience",
    noExperienceYet: "No experience items added yet.",
    addFirstPosition: "+ Add your first position",
    untitledPosition: "Untitled Position",
    companyPlaceholder: "Company Name",
    datePlaceholder: "Date",
    presentDate: "Present",
    currentlyWorkHere: "Currently work here",
    keyAchievements: "Key Achievements & Responsibilities",
    addBulletBtn: "Add bullet",
    bulletPlaceholder:
      "Describe a measurable accomplishment (e.g. Reduced bundle size by 40%...)",
    moveUp: "Move Up",
    moveDown: "Move Down",
    duplicate: "Duplicate",
    deleteItem: "Delete",

    educationSubtitle: "Degrees, academic distinctions, and certifications.",
    addEducationBtn: "Add Education",
    noEducationYet: "No education entries yet.",
    addFirstEducation: "+ Add degree or institution",
    untitledDegree: "Untitled Degree",
    degreeLabel: "Degree / Certification",
    degreePlaceholder: "e.g. B.S. in Computer Science",
    institutionLabel: "Institution / School",
    institutionPlaceholder: "e.g. UC Berkeley",
    eduLocationLabel: "Location",
    eduLocationPlaceholder: "e.g. Berkeley, CA",
    gradYearLabel: "Graduation Year",
    gradYearPlaceholder: "e.g. 2020",
    gpaLabel: "GPA (Optional)",
    gpaPlaceholder: "e.g. 3.8 / 4.0",
    honorsLabel: "Honors or Notes (Optional)",
    honorsPlaceholder: "e.g. Magna Cum Laude, Relevant Coursework: Distributed Systems",

    skillsInputPlaceholder: "Type a skill and press Enter (e.g. GraphQL, Kubernetes)...",
    skillInputPlaceholder: "Type a skill and press Enter (e.g. GraphQL, Kubernetes)...",
    addSkillBtn: "Add",
    quickSuggestions: "Quick suggestions:",
    activeSkills: "Active Skills",
    clickLevelToAdjust: "Click level badge to adjust",
    noSkillsYet: "No skills added yet. Choose from suggestions above or type your own.",
    levelBeginner: "Beginner",
    levelIntermediate: "Intermediate",
    levelAdvanced: "Advanced",
    levelExpert: "Expert",
    skillBeginner: "Beginner",
    skillIntermediate: "Intermediate",
    skillAdvanced: "Advanced",
    skillExpert: "Expert",
    removeSkill: "Remove skill",

    projectsSubtitle: "Highlight notable projects, open source, or client work.",
    addProjectBtn: "Add Project",
    noProjectsYet: "No projects added.",
    deleteProject: "Delete project",
    projectNameLabel: "Project Name",
    projectNamePlaceholder: "e.g. Prism UI Kit",
    projectRoleLabel: "Your Role",
    projectRolePlaceholder: "e.g. Creator / Architect",
    projectUrlLabel: "URL / Repository",
    projectUrlPlaceholder: "e.g. github.com/username/project",
    techStackLabel: "Tech Stack",
    projectTechLabel: "Tech Stack",
    techStackPlaceholder: "e.g. React, Next.js, PostgreSQL",
    projectTechPlaceholder: "e.g. React, Next.js, PostgreSQL",
    descriptionLabel: "Description",
    projectDescLabel: "Description",
    projectDescPlaceholder: "Key features, metrics, and technical accomplishments...",

    certificationsSubtitle: "Industry licenses, cloud credentials, or certificates.",
    addCertificationBtn: "Add Certification",
    addCertBtn: "Add Certification",
    noCertificationsYet: "No certifications added.",
    noCertsYet: "No certifications added.",
    deleteCert: "Delete certification",
    certNameLabel: "Certificate Name",
    certNamePlaceholder: "e.g. AWS Solutions Architect",
    issuerLabel: "Issuing Organization",
    issuerPlaceholder: "e.g. Amazon Web Services",
    issueDateLabel: "Issue Year / Date",
    issueDatePlaceholder: "e.g. 2023",
    credentialIdLabel: "Credential ID (Optional)",
    credentialIdPlaceholder: "e.g. AWS-892140",

    languagesSubtitle: "Spoken and written language competencies.",
    addLanguageBtn: "Add Language",
    noLanguagesYet: "No languages added.",
    langPlaceholder: "e.g. English, Arabic, French",
    languagePlaceholder: "e.g. English, Arabic, French",
    proficiencyNative: "Native",
    proficiencyFluent: "Fluent",
    proficiencyProficient: "Proficient",
    proficiencyConversational: "Conversational",
    langNative: "Native",
    langFluent: "Fluent",
    langProficient: "Proficient",
    langConversational: "Conversational",
    langCustomFreeText: "✏️ Custom (Free text)...",
    langCustomPlaceholder: "Type level (e.g. B2, Advanced)...",
    switchToPreset: "Back to preset options",
    switchToCustom: "Free text writing",
    deleteLanguage: "Delete language",

    resumeSummaryTitle: "Professional Summary",
    summarySectionTitle: "Professional Summary",
    resumeExperienceTitle: "Work Experience",
    experienceSectionTitle: "Work Experience",
    currentPresent: "Present",
    resumeEducationTitle: "Education",
    educationSectionTitle: "Education",
    resumeSkillsTitle: "Skills & Technologies",
    skillsSectionTitle: "Skills & Technologies",
    resumeProjectsTitle: "Key Projects",
    projectsSectionTitle: "Key Projects",
    resumeCertificationsTitle: "Certifications",
    certificationsSectionTitle: "Certifications",
    resumeLanguagesTitle: "Languages",
    languagesSectionTitle: "Languages",
    resumeAwardsTitle: "Honors & Awards",
    resumePageCounter: "Page 1 of 1",

    toastSavedTitle: "Changes saved",
    toastSavedDesc: "Your resume is synchronized with local storage.",
    toastResetTitle: "Resume reset",
    toastResetDesc: "Data restored to default template state.",
    toastSampleLoadedTitle: "Sample loaded",
    toastSampleLoadedDesc: "Sample professional data has been applied.",
    toastTemplateAppliedTitle: "Template updated",
    toastTemplateAppliedDesc: "Your layout has been switched seamlessly.",
    toastPrintingTitle: "Opening print dialog",
    toastPrintingDesc: "Use 'Save as PDF' in the print preview.",

    // Tailor to Job
    tailorToJobBtn: "Tailor to Job",
    tailorToJobTooltip: "Analyze job description and tailor resume",
    tailorModalTitle: "Tailor your resume to this job",
    tailorModalDesc: "Paste the job description below and ResumeCraft will analyze how well your resume matches the role and suggest improvements.",
    jobDescriptionLabel: "Job Description",
    jobDescriptionPlaceholder: "Paste the job description here, including responsibilities, required skills, and qualifications...",
    jobTitleOptionalLabel: "Target Job Title (Optional)",
    jobTitleOptionalPlaceholder: "e.g. Senior Frontend Engineer",
    companyOptionalLabel: "Company Name (Optional)",
    companyOptionalPlaceholder: "e.g. Stripe, Acme Corp",
    pasteSampleJdBtn: "Paste Sample Job Posting",
    clearJdBtn: "Clear",
    charactersCount: "characters",
    analyzeJobBtn: "Analyze Job",
    analyzingJobBtn: "Analyzing...",
    analysisComplete: "Analysis complete",
    analysisError: "Analysis Error",
    jdEmptyError: "Please paste a job description before analyzing.",
    jdTooShortError: "Job description is too short. Please provide at least 40 characters for meaningful analysis.",
    resumeMatchScore: "Resume Match Score",
    matchScoreLabel: "Match",
    matchingSkillsTitle: "Matching Skills & Keywords",
    matchingSkillsSubtitle: "Skills and keywords already present in your resume that align with this role.",
    missingKeywordsTitle: "Missing or Underrepresented Keywords",
    missingKeywordsSubtitle: "Important keywords from the job description that are missing or weakly represented in your resume.",
    presentInResumeBadge: "Already present",
    missingFromResumeBadge: "Missing",
    suggestedImprovementsTitle: "Suggested Improvements",
    suggestedImprovementsSubtitle: "Categorized recommendations to strengthen your resume alignment without fabricating experience.",
    categorySummary: "Professional Summary",
    categoryExperience: "Work Experience",
    categorySkills: "Skills & Keywords",
    currentVersionLabel: "Current",
    suggestedVersionLabel: "Suggested",
    applySuggestionBtn: "Apply suggestion",
    dismissSuggestionBtn: "Dismiss",
    appliedBadge: "Applied",
    dismissedBadge: "Dismissed",
    applyAllApprovedBtn: "Apply All Approved Changes",
    allChangesAppliedMsg: "All approved suggestions applied to resume.",
    noSuggestionsLeftMsg: "All suggestions have been reviewed.",
    dataIntegrityNotice: "Data Integrity Principle: Suggestions refine wording and emphasize existing strengths. We never fabricate unverified experience or claims.",
    verifyBeforeAddingLabel: "Potentially relevant — verify before adding",
    notCurrentlyFoundLabel: "Not currently found in your resume",
    reAnalyzeBtn: "Analyze Another Job",

    // AI Provider / BYOK Feature
    aiSettingsBtn: "AI Settings",
    aiSettingsTooltip: "Configure your AI provider & API key",
    aiProviderSectionTitle: "AI Provider",
    aiProviderSectionDesc: "Connect your own AI provider to use ResumeCraft's AI-powered resume tools.",
    aiProviderSelectLabel: "Choose Provider",
    aiOpenAiLabel: "OpenAI",
    aiGeminiLabel: "Gemini",
    aiCustomLabel: "Custom / OpenAI-Compatible",
    aiApiKeyLabel: "API Key",
    aiApiKeyPlaceholder: "Enter your API key...",
    aiApiKeyMaskedNotice: "Stored safely in your session. Never exposed in full.",
    aiApiKeyShow: "Show API key",
    aiApiKeyHide: "Hide API key",
    aiApiKeyClear: "Clear key",
    aiApiKeyChange: "Change key",
    aiModelLabel: "Model",
    aiModelCustomPlaceholder: "e.g. llama-3.3-70b-versatile, deepseek-chat",
    aiBaseUrlLabel: "API Base URL",
    aiBaseUrlPlaceholder: "https://api.your-provider.com/v1",
    aiBaseUrlHelp: "Enter your OpenAI-compatible endpoint (e.g. Groq, OpenRouter, Together, Local Ollama).",
    aiConnectionStatusLabel: "Connection Status",
    aiStatusConnected: "Connected",
    aiStatusNotConnected: "Not connected",
    aiStatusError: "Connection error",
    aiStatusTesting: "Testing connection...",
    aiTestConnectionBtn: "Test Connection",
    aiTestingBtn: "Testing...",
    aiTestSuccessMsg: "Connection successful",
    aiTestFailedMsg: "Unable to connect to this provider. Check your API key, model, and configuration.",
    aiDisconnectBtn: "Disconnect",
    aiRemoveKeyBtn: "Remove API Key",
    aiDisconnectConfirm: "Are you sure you want to disconnect this AI provider? Your key will be cleared from this browser session.",
    aiPrivacyTitle: "Privacy & Security",
    aiPrivacyDesc: "Your API key is used only to communicate with the AI provider you selected. ResumeCraft does not use your API key for unrelated services.",
    aiProviderNotConfiguredTitle: "AI Provider Not Configured",
    aiProviderNotConfiguredDesc: "To use Tailor to Job with real AI analysis, connect your OpenAI, Gemini, or custom API key.",
    aiConfigureProviderBtn: "Configure AI Provider",
    aiUseMockModeBtn: "Or use sample demo analysis",
    aiAnalyzingState: "Analyzing your resume against this job...",
    aiSaveConfigBtn: "Save Configuration",
    aiConfigSavedToast: "AI Provider configured successfully",
    aiConfigClearedToast: "AI Provider disconnected",
  },

  ar: {
    brandName: "سيرتك",
    brandSubtitle: "منصة السير الذاتية السحابية",
    navBuilder: "منشئ السيرة الذاتية",
    navTemplates: "النماذج",
    navFeatures: "المميزات",
    navHowItWorks: "كيف يعمل",
    languageEn: "English",
    languageAr: "العربية",
    selectLanguage: "اللغة",

    heroBadge: "هندسة السير الذاتية من الجيل القادم",
    heroTitlePrefix: "ابنِ سيرة ذاتية ",
    heroTitleHighlight: "تخطف الأنظار",
    heroDescription:
      "أنشئ سيرة ذاتية احترافية قابلة للتخصيص ومتوافقة كلياً مع أنظمة الفرز الآلي (ATS) مع معاينة فورية بقياس A4 الحقيقي، وخطوط متناسقة وتصدير PDF دقيق لاجتياز الفحص المبدئي بنجاح.",
    heroCtaBuild: "أنشئ سيرتي الذاتية الآن",
    heroCtaExplore: "استعرض النماذج",
    heroAtsVerified: "هيكل معتمد ومطابق 100% لأنظمة ATS",
    heroPdfReady: "جاهز للطباعة وتصدير PDF الفوري",
    heroNoCard: "لا يلزم بطاقة ائتمان",
    heroBrowserBar: "resumecraft.app/ar/builder",
    heroLiveSync: "تزامن مباشر",
    heroSampleName: "أحمد المنصور",
    heroSampleTitle: "مهندس برمجيات أول",
    heroSampleContact: "ahmed@example.com • +966 50 123 4567 • الرياض",
    heroSampleSummaryTitle: "نبذة مهنية",
    heroSampleSummary:
      "مهندس برمجيات أول يمتلك خبرة تتجاوز 7 سنوات في تطوير النظم السحابية عالية الأداء وتطبيقات الويب الحديثة.",
    heroSampleExpTitle: "الخبرة العملية",
    heroSampleExpCompany: "قائد فريق تقني — سحاب للتقنية",
    heroSampleExpDate: "مارس 2022 – حتى الآن",
    heroSampleExpBullet1: "تقليل زمن استجابة استعلامات البيانات بنسبة 42% لأكثر من 1.4 مليون مستخدم.",
    heroSampleExpBullet2: "تطوير منظومة مكونات واجهات المستخدم الموحدة لـ 30 مهندساً برمجياً.",
    heroSampleSkillsTitle: "المهارات الأساسية",
    heroSamplePageNum: "الصفحة 1 من 1",

    featuresEyebrow: "صُمم خصيصاً للباحثين عن التميز المهني",
    featuresTitle: "كل ما تحتاجه لتصميم سيرة ذاتية تؤهلك للمقابلات الوظيفية",
    featuresSubtitle:
      "وفّر ساعات طويلة من التنسيق اليدوي المرهق. ركّز على إبراز إنجازاتك وخبراتك بينما يتكفل سيرتك بالتصميم والاتزان البصري.",
    featTemplatesTitle: "نماذج احترافية",
    featTemplatesDesc:
      "تصاميم أنيقة مصممة للمسارات المهنية الحديثة، تلبي أعلى معايير الشركات الكبرى وقطاع التقنية.",
    featPreviewTitle: "معاينة حية ومباشرة",
    featPreviewDesc:
      "شاهد كل تعديل فور كتابته بمقاسات A4 الواقعية دون أي تأخير في التحديث.",
    featEditingTitle: "تحرير سهل وسلس",
    featEditingDesc:
      "واجهة إرشادية واضحة لكل قسم في السيرة الذاتية مع إمكانية إعادة الترتيب والنسخ والمساعدات الذكية.",
    featThemesTitle: "تخصيص كامل للألوان والخطوط",
    featThemesDesc:
      "تحكّم في الألوان المميزة وتنسيقات الخطوط الاحترافية والتباعد بين السطور بضغطة زر واحدة.",
    featAtsTitle: "متوافق مع أنظمة الفرز الآلي (ATS)",
    featAtsDesc:
      "بنية دلالية برمجية نقية تضمن قراءة واستخراج البيانات بنسبة 100% عبر برمجيات التوظيف العالمية.",
    featExportTitle: "تصدير عالي الجودة PDF",
    featExportDesc:
      "تصدير ملفات PDF نقية وجاهزة للطباعة فوراً دون أي علامات مائية على المستند.",

    howItWorksEyebrow: "خطوات ثلاث سهلة وميسرة",
    howItWorksTitle: "كيف يعمل سيرتك؟",
    howItWorksSubtitle:
      "انتقل من صفحة فارغة إلى سيرة ذاتية جاهزة للتقديم في أقل من عشر دقائق.",
    step1Num: "01",
    step1Title: "أدخل معلوماتك وخبراتك",
    step1Desc:
      "أضف مسارك الوظيفي، مؤهلاتك التعليمية، مهاراتك التقنية، وبيانات الاتصال عبر حقول إدخال منظمة وواضحة.",
    step2Num: "02",
    step2Title: "خصّص مظهر سيرتك الذاتية",
    step2Desc:
      "اختر النموذج الأنسب لمجالك الوظيفي، وغيّر درجات الألوان، ونوع الخط، والمسافات بما يناسب ذوقك.",
    step3Num: "03",
    step3Title: "حمّل سيرتك وقدّم بثقة",
    step3Desc:
      "صدّر مستند A4 فائق الدقة كملف PDF خلال ثوانٍ، وابدأ بالتقديم على أفضل الفرص الوظيفية بثقة كاملة.",

    templatesEyebrow: "مصممة لتحقيق أعلى تأثير مهني",
    templatesTitle: "نماذج احترافية متوافقة مع أنظمة التوظيف",
    templatesSubtitle:
      "كل نموذج مصمم بدقة فائقة لضمان التعرف التام عليه عبر منصات Workday وGreenhouse وLever وTaleo.",
    templateModernName: "العصري (Modern)",
    templateModernTagline: "للتقنية والشركات الناشئة والنمو السريع",
    templateModernCategory: "التقنية والمنتجات",
    templateModernDesc:
      "شريط علوي أنيق بلون مخصص، وبطاقات مهارات ديناميكية، وفواصل أقسام واضحة تبرز إنجازاتك القابلة للقياس.",
    templateModernBestFor:
      "مهندسو البرمجيات، مديرو المنتجات، علماء البيانات، ورواد المشاريع الناشئة",
    templateModernFeat1: "شريط عنوان بارز وملهم",
    templateModernFeat2: "وسوم مهارات تفاعلية",
    templateModernFeat3: "تسلسل زمني متقن ومثالي",
    templateMinimalName: "المبسط (Minimal)",
    templateMinimalTagline: "للتصميم والعمارة والمجالات الأكاديمية",
    templateMinimalCategory: "التصميم والمجالات الإبداعية",
    templateMinimalDesc:
      "مساحات بيضاء مدروسة، وتدرج طباعي هادئ، ونقاط فرعية أنيقة تقدم خبراتك بوقار وسلاسة صحفية.",
    templateMinimalBestFor:
      "المصممون، كبار المعماريين، الباحثون، والكتّاب واستراتيجيو المحتوى",
    templateMinimalFeat1: "تنسيق طباعي رحب وهادئ",
    templateMinimalFeat2: "بيانات اتصال مدمجة بأناقة",
    templateMinimalFeat3: "وضوح طباعي نقي",
    templateExecutiveName: "التنفيذي (Executive)",
    templateExecutiveTagline: "للقيادة والمؤسسات الكبرى والمالية",
    templateExecutiveCategory: "الشركات الكبرى والمالية",
    templateExecutiveDesc:
      "ترويسة وسطية رسمية، وخطوط تقسيم كلاسيكية، وهيكل هرمي محكم مخصص لمسؤولي الإدارة العليا والمدراء.",
    templateExecutiveBestFor:
      "الرؤساء التنفيذيون، المديرون، المستشارون، وخبراء المحاسبة والقانون",
    templateExecutiveFeat1: "ترويسة رسمية متمركزة في الوسط",
    templateExecutiveFeat2: "فواصل كلاسيكية رصينة",
    templateExecutiveFeat3: "كثافة عالية في عرض المؤهلات",
    useThisTemplate: "استخدم هذا النموذج",
    a4Standard: "معيار A4 الرسمي",

    ctaBadge: "احصل على فرص مقابلات أكثر بـ 3 أضعاف",
    ctaTitle: "خطوتك المهنية القادمة تبدأ بسيرة ذاتية استثنائية.",
    ctaDesc:
      "انضم إلى آلاف المهندسين ومديري المنتجات والقادة الذين طوروا مسارهم الوظيفي باستخدام سيرتك.",
    ctaButton: "ابدأ إنشاء سيرتي الذاتية الآن",
    ctaFree: "مجاني للمعاينة والتحرير الكامل",
    ctaInstant: "تحميل PDF فوري ومباشر",
    footerTagline: "صُمم لنجاح المرشحين ومطابقة أحدث معايير التوظيف العالمية.",
    footerRights: "شركة سيرتك للتقنيات. جميع الحقوق محفوظة.",
    footerDesigned: "تم التطوير باحترافية لدعم الباحثين عن عمل حول العالم.",
    footerHelp: "المساعدة",
    footerPrivacy: "الخصوصية",
    footerTerms: "الشروط والأحكام",

    builderDocumentTitle: "محرر السيرة الذاتية",
    allChangesSaved: "تم الحفظ تلقائياً",
    savingChanges: "جارٍ الحفظ...",
    loadSampleData: "نموذج تجريبي",
    loadArabicSample: "بيانات عربية نموذجية",
    resetToDefault: "إعادة ضبط",
    resetConfirmTitle: "هل تود استعادة البيانات الافتراضية؟",
    resetConfirmDesc:
      "سيؤدي هذا الإجراء إلى استبدال كافة التعديلات الحالية بالبيانات الافتراضية الأولية. لا يمكن التراجع عن هذه الخطوة.",
    resetConfirmBtn: "نعم، استعد البيانات",
    cancelBtn: "إلغاء",
    printPdfBtn: "طباعة / PDF",
    exportPdfBtn: "تحميل ملف PDF",
    previewTab: "المعاينة الحية",
    editorTab: "المحرر",

    toolbarTemplates: "النموذج",
    toolbarAccentColor: "لون التمييز",
    toolbarTypography: "الخط",
    toolbarSpacing: "المسافات",
    spacingCompact: "مضغوط",
    spacingComfortable: "مريح ومثالي",
    spacingSpacious: "رحب",
    zoomIn: "تكبير",
    zoomOut: "تصغير",
    zoomFit: "إعادة ضبط الحجم",
    accentNavy: "كحلي كلاسيكي",
    accentRoyal: "أزرق ملكي",
    accentEmerald: "زمردي",
    accentBurgundy: "عنابي",
    accentSlate: "رمادي داكن",
    resetToSample: "استعادة البيانات النموذجية",

    chooseTemplateTitle: "اختر نموذج السيرة الذاتية",
    chooseTemplate: "اختر نموذج السيرة الذاتية",
    chooseTemplateSubtitle:
      "اختر التصميم الذي يلائم مجالك الوظيفي ومستواك المهني. يتم حفظ كافة بياناتك المدخلة تلقائياً.",
    currentlySelected: "محدد حالياً",
    clickToSelect: "انقر للاختيار",
    applyTemplateBtn: "تطبيق النموذج",

    addSectionsTitle: "إدارة أقسام السيرة الذاتية",
    additionalSectionsModalTitle: "إدارة أقسام السيرة الذاتية",
    addSectionsSubtitle: "تفعيل أو تعطيل الأقسام الإضافية حسب رغبتك.",
    additionalSectionsModalDesc: "تفعيل أو تعطيل الأقسام الإضافية حسب رغبتك.",
    sectionProjectsName: "المشاريع",
    sectionProjectsDesc: "المشاريع البرمجية، المشاريع المفتوحة، أو الأعمال الاستشارية المستقلة.",
    sectionCertificationsName: "الشهادات المهنية",
    sectionCertificationsDesc: "الشهادات التقنية المعتمدة، شهادات الحوسبة السحابية، والتراخيص المهنية.",
    sectionLanguagesName: "اللغات",
    sectionLanguagesDesc: "اللغات التي تتقنها مع تحديد درجة الطلاقة.",
    sectionAwardsName: "الجوائز والتقديرات",
    sectionAwardsDesc: "الأوسمة الأكاديمية، جوائز الهاكاثون، والتقديرات الوظيفية.",
    closeModal: "إغلاق",
    doneBtn: "تم",
    doneModal: "تم",

    documentSections: "أقسام السيرة الذاتية",
    documentSectionsSubtitle: "املأ تفاصيل أقسامك أدناه",
    liveSynchronized: "مزامنة المعاينة المباشرة",

    sectionContact: "الترويسة وبيانات الاتصال",
    sectionSummary: "النبذة المهنية (الملخص)",
    sectionExperience: "الخبرات المهنية",
    sectionEducation: "التعليم والمؤهلات",
    sectionSkills: "المهارات والتقنيات",
    sectionProjects: "أبرز المشاريع",
    sectionCertifications: "الشهادات المهنية",
    sectionLanguages: "اللغات",
    sectionAwards: "الجوائز والتقديرات",
    addSectionBtn: "إضافة قسم",
    manageSectionsBtn: "إدارة الأقسام",
    itemsCount: "عنصر",

    personalInfoSubtitle: "بياناتك الشخصية وقنوات التواصل المباشرة.",
    fullNameLabel: "الاسم الكامل",
    fullNamePlaceholder: "مثال: أحمد عبد الله المنصور",
    jobTitleLabel: "المسمى الوظيفي المستهدف",
    jobTitlePlaceholder: "مثال: مهندس برمجيات أول",
    emailLabel: "البريد الإلكتروني",
    emailPlaceholder: "مثال: ahmed@example.com",
    phoneLabel: "رقم الهاتف",
    phonePlaceholder: "مثال: +966 50 123 4567",
    locationLabel: "الموقع / المدينة",
    locationPlaceholder: "مثال: الرياض، المملكة العربية السعودية (أو عن بُعد)",
    linkedinLabel: "رابط لينكد إن",
    linkedinPlaceholder: "مثال: linkedin.com/in/ahmed-almansour",
    portfolioLabel: "الموقع الشخصي / المعرض",
    portfolioPlaceholder: "مثال: ahmedalmansour.dev",

    summarySubtitle: "فقرة موجزة ومكثفة من 2 إلى 4 أسطر تستعرض نقاط قوتك وخلاصة مسيرتك.",
    summaryLabel: "نص النبذة المهنية",
    summaryPlaceholder:
      "لخّص مسيرتك المهنية، وأهم خبراتك التخصصية، وأبرز الإنجازات التي تُميزك عن غيرك...",
    summaryCharCount: "حرف",
    summaryTip: "نصيحة: ضمّن مقياساً أو نسبة رقمية واضحة لترك أثر قوي لدى صاحب العمل.",

    experienceSubtitle: "أبرز المناصب الوظيفية التي شغلتها وإنجازاتك القابلة للقياس.",
    addExperienceBtn: "إضافة خبرة عمل",
    noExperienceYet: "لم تتم إضافة أي خبرات بعد.",
    addFirstPosition: "+ أضف أول وظيفة لك",
    untitledPosition: "وظيفة غير معنونة",
    companyPlaceholder: "اسم الشركة / الجهة",
    datePlaceholder: "التاريخ",
    presentDate: "حتى الآن",
    currentlyWorkHere: "أعمل هنا حالياً",
    keyAchievements: "أبرز الإنجازات والمسؤوليات الرئيسية",
    addBulletBtn: "إضافة نقطة إنجاز",
    bulletPlaceholder:
      "صِف إنجازاً ملموساً (مثال: خفض زمن تحميل النظام بنسبة 40% من خلال تحسين قواعد البيانات...)",
    moveUp: "تحريك لأعلى",
    moveDown: "تحريك لأسفل",
    duplicate: "نسخ العنصر",
    deleteItem: "حذف",

    educationSubtitle: "الدرجات العلمية والجامعات والشهادات الأكاديمية.",
    addEducationBtn: "إضافة مؤهل تعليمي",
    noEducationYet: "لم تتم إضافة أي مؤهلات بعد.",
    addFirstEducation: "+ أضف درجة علمية أو جامعة",
    untitledDegree: "مؤهل غير معنون",
    degreeLabel: "الدرجة العلمية / التخصص",
    degreePlaceholder: "مثال: بكالوريوس في علوم الحاسب",
    institutionLabel: "الجامعة / الكلية",
    institutionPlaceholder: "مثال: جامعة الملك فهد للبترول والمعادن",
    eduLocationLabel: "المدينة / الدولة",
    eduLocationPlaceholder: "مثال: الظهران، المملكة العربية السعودية",
    gradYearLabel: "سنة التخرج",
    gradYearPlaceholder: "مثال: 2021",
    gpaLabel: "المعدل التراكمي (اختياري)",
    gpaPlaceholder: "مثال: 4.85 / 5.00 أو ممتاز مع مرتبة الشرف",
    honorsLabel: "مرتبة الشرف أو ملاحظات (اختياري)",
    honorsPlaceholder: "مثال: مرتبة الشرف الأولى، مشروع التخرج: نظام ذكاء اصطناعي",

    skillsInputPlaceholder: "اكتب مهارة واضغط Enter (مثال: تايب سكريبت، بايثون، إدارة مشاريع)...",
    skillInputPlaceholder: "اكتب مهارة واضغط Enter (مثال: تايب سكريبت، بايثون، إدارة مشاريع)...",
    addSkillBtn: "إضافة",
    quickSuggestions: "اقتراحات سريعة:",
    activeSkills: "المهارات المضافة",
    clickLevelToAdjust: "انقر على شارة المستوى للتعديل",
    noSkillsYet: "لم تتم إضافة مهارات بعد. اختر من الاقتراحات أعلاه أو اكتب مهاراتك.",
    levelBeginner: "مبتدئ",
    levelIntermediate: "متوسط",
    levelAdvanced: "متقدم",
    levelExpert: "خبير",
    skillBeginner: "مبتدئ",
    skillIntermediate: "متوسط",
    skillAdvanced: "متقدم",
    skillExpert: "خبير",
    removeSkill: "حذف المهارة",

    projectsSubtitle: "أبرز مشاريعك الشخصية أو البرمجية أو الاستشارية.",
    addProjectBtn: "إضافة مشروع",
    noProjectsYet: "لم تتم إضافة مشاريع.",
    deleteProject: "حذف المشروع",
    projectNameLabel: "اسم المشروع",
    projectNamePlaceholder: "مثال: منصة سيرتك",
    projectRoleLabel: "دورك في المشروع",
    projectRolePlaceholder: "مثال: مطور رئيسي / مهندس بنية النظام",
    projectUrlLabel: "رابط المشروع / المستودع",
    projectUrlPlaceholder: "مثال: github.com/username/project",
    techStackLabel: "التقنيات المستخدمة",
    projectTechLabel: "التقنيات المستخدمة",
    techStackPlaceholder: "مثال: React, Next.js, PostgreSQL",
    projectTechPlaceholder: "مثال: React, Next.js, PostgreSQL",
    descriptionLabel: "وصف المشروع وإنجازاته",
    projectDescLabel: "وصف المشروع وإنجازاته",
    projectDescPlaceholder: "الميزات الأساسية، الأرقام المحققة، والتحديات التقنية التي تم التغلب عليها...",

    certificationsSubtitle: "الرخص والشهادات التقنية والاعتمادات المهنية.",
    addCertificationBtn: "إضافة شهادة مهنية",
    addCertBtn: "إضافة شهادة مهنية",
    noCertificationsYet: "لم تتم إضافة شهادات بعد.",
    noCertsYet: "لم تتم إضافة شهادات بعد.",
    deleteCert: "حذف الشهادة",
    certNameLabel: "اسم الشهادة المعتمدة",
    certNamePlaceholder: "مثال: AWS Certified Solutions Architect",
    issuerLabel: "الجهة المانحة",
    issuerPlaceholder: "مثال: Amazon Web Services",
    issueDateLabel: "سنة / تاريخ الإصدار",
    issueDatePlaceholder: "مثال: 2023",
    credentialIdLabel: "معرّف الاعتماد (اختياري)",
    credentialIdPlaceholder: "مثال: AWS-892140",

    languagesSubtitle: "اللغات المنطوقة والمكتوبة ومستويات الإتقان.",
    addLanguageBtn: "إضافة لغة",
    noLanguagesYet: "لم تتم إضافة لغات.",
    langPlaceholder: "مثال: العربية، الإنجليزية، الفرنسية",
    languagePlaceholder: "مثال: العربية، الإنجليزية، الفرنسية",
    proficiencyNative: "اللغة الأم",
    proficiencyFluent: "طلاقة تامة",
    proficiencyProficient: "متقدم ومتقن",
    proficiencyConversational: "مستوى محادثة",
    langNative: "اللغة الأم",
    langFluent: "طلاقة تامة",
    langProficient: "متقدم ومتقن",
    langConversational: "مستوى محادثة",
    langCustomFreeText: "✏️ كتابة حرة (مستوى مخصص)...",
    langCustomPlaceholder: "اكتب المستوى هنا (مثال: C1، مبتدئ)...",
    switchToPreset: "العودة للخيارات الجاهزة",
    switchToCustom: "كتابة حرة",
    deleteLanguage: "حذف اللغة",

    resumeSummaryTitle: "النبذة المهنية",
    summarySectionTitle: "النبذة المهنية",
    resumeExperienceTitle: "الخبرات المهنية",
    experienceSectionTitle: "الخبرات المهنية",
    currentPresent: "حتى الآن",
    resumeEducationTitle: "التعليم والمؤهلات",
    educationSectionTitle: "التعليم والمؤهلات",
    resumeSkillsTitle: "المهارات والتقنيات",
    skillsSectionTitle: "المهارات والتقنيات",
    resumeProjectsTitle: "أبرز المشاريع",
    projectsSectionTitle: "أبرز المشاريع",
    resumeCertificationsTitle: "الشهادات المهنية",
    certificationsSectionTitle: "الشهادات المهنية",
    resumeLanguagesTitle: "اللغات",
    languagesSectionTitle: "اللغات",
    resumeAwardsTitle: "الجوائز والتقديرات",
    resumePageCounter: "الصفحة 1 من 1",

    toastSavedTitle: "تم حفظ التعديلات",
    toastSavedDesc: "سيرتك الذاتية محفوظة ومحدثة محلياً في متصفحك.",
    toastResetTitle: "تمت استعادة البيانات",
    toastResetDesc: "تمت إعادة تعيين محتوى السيرة الذاتية إلى النموذج الأصلي.",
    toastSampleLoadedTitle: "تم تحميل النموذج",
    toastSampleLoadedDesc: "تم تطبيق بيانات نموذجية احترافية بنجاح.",
    toastTemplateAppliedTitle: "تم تحديث النموذج",
    toastTemplateAppliedDesc: "تم التبديل إلى النموذج الجديد مع الاحتفاظ بجميع بياناتك.",
    toastPrintingTitle: "جارٍ فتح نافذة الطباعة",
    toastPrintingDesc: "اختر 'حفظ كملف PDF' من نافذة معاينة الطباعة.",

    // Tailor to Job
    tailorToJobBtn: "تخصيص للوظيفة",
    tailorToJobTooltip: "تحليل الوصف الوظيفي ومواءمة سيرتك الذاتية مع المتطلبات",
    tailorModalTitle: "تخصيص سيرتك الذاتية لهذه الوظيفة",
    tailorModalDesc: "الصق الوصف الوظيفي أدناه وسيقوم سيرتك بتحليل مدى تطابق سيرتك الذاتية مع الدور واقتراح تحسينات دقيقة.",
    jobDescriptionLabel: "الوصف الوظيفي",
    jobDescriptionPlaceholder: "الصق نص الإعلان الوظيفي هنا كاملاً، متضمناً المسؤوليات، المهارات المطلوبة، والمؤهلات...",
    jobTitleOptionalLabel: "المسمى الوظيفي المستهدف (اختياري)",
    jobTitleOptionalPlaceholder: "مثال: مهندس برمجيات أول / Frontend Lead",
    companyOptionalLabel: "اسم الشركة (اختياري)",
    companyOptionalPlaceholder: "مثال: أرامكو، stc، شركة ناشئة",
    pasteSampleJdBtn: "إدراج وصف وظيفي تجريبي",
    clearJdBtn: "مسح",
    charactersCount: "حرف",
    analyzeJobBtn: "تحليل متطلبات الوظيفة",
    analyzingJobBtn: "جارٍ التحليل والمطابقة...",
    analysisComplete: "اكتمل التحليل بنجاح",
    analysisError: "تعذر إكمال التحليل",
    jdEmptyError: "يرجى لصق نص الوصف الوظيفي قبل بدء التحليل.",
    jdTooShortError: "نص الوصف الوظيفي قصير جداً. يرجى إدخال 40 حرفاً على الأقل للتحليل.",
    resumeMatchScore: "نسبة توافق السيرة الذاتية",
    matchScoreLabel: "توافق",
    matchingSkillsTitle: "المهارات والكلمات المفتاحية المتطابقة",
    matchingSkillsSubtitle: "المهارات والخبرات الموجودة حالياً في سيرتك الذاتية والتي تتوافق تماماً مع متطلبات الوظيفة.",
    missingKeywordsTitle: "كلمات مفتاحية مفقودة أو غير مذكورة",
    missingKeywordsSubtitle: "مصطلحات رئيسية وردت في الوصف الوظيفي ولم يتم العثور عليها في سيرتك الذاتية.",
    presentInResumeBadge: "موجودة في السيرة",
    missingFromResumeBadge: "مفقودة",
    suggestedImprovementsTitle: "التحسينات والمقترحات الموصى بها",
    suggestedImprovementsSubtitle: "توصيات مصنفة لتعزيز صياغة السيرة الذاتية مع الحفاظ التام على صدق الخبرات وعدم تلفيق أي بيانات.",
    categorySummary: "النبذة المهنية",
    categoryExperience: "الخبرات العملية",
    categorySkills: "المهارات والتقنيات",
    currentVersionLabel: "الصياغة الحالية",
    suggestedVersionLabel: "الصياغة المقترحة",
    applySuggestionBtn: "تطبيق التعديل",
    dismissSuggestionBtn: "تجاهل",
    appliedBadge: "تم التطبيق",
    dismissedBadge: "تم التجاهل",
    applyAllApprovedBtn: "تطبيق جميع التعديلات المعتمدة",
    allChangesAppliedMsg: "تم تطبيق كافة التعديلات المعتمدة على سيرتك الذاتية بنجاح.",
    noSuggestionsLeftMsg: "تمت مراجعة جميع المقترحات.",
    dataIntegrityNotice: "مبدأ النزاهة المهنية: تعمل المقترحات على تحسين الصياغة وإبراز نقاط قوتك الحقيقية، ولن نختلق أبداً أي مهارات أو أرقام لا تمتلكها.",
    verifyBeforeAddingLabel: "قد تكون ملائمة — تحقق من امتلاكك لها قبل إضافتها",
    notCurrentlyFoundLabel: "غير موجود حالياً في سيرتك الذاتية",
    reAnalyzeBtn: "تحليل إعلان وظيفي آخر",

    // AI Provider / BYOK Feature
    aiSettingsBtn: "إعدادات الذكاء الاصطناعي",
    aiSettingsTooltip: "إعداد وتخصيص مزود الذكاء الاصطناعي ومفتاحك الخاص",
    aiProviderSectionTitle: "مزود الذكاء الاصطناعي",
    aiProviderSectionDesc: "قم بربط مزود الذكاء الاصطناعي الخاص بك للاستفادة من أدوات تحليل وتطوير السيرة الذاتية في سيرتك.",
    aiProviderSelectLabel: "اختر المزود",
    aiOpenAiLabel: "أوبن إيه آي (OpenAI)",
    aiGeminiLabel: "جيميني (Gemini)",
    aiCustomLabel: "مزود مخصص / متوافق مع OpenAI",
    aiApiKeyLabel: "مفتاح API",
    aiApiKeyPlaceholder: "أدخل مفتاح API الخاص بك...",
    aiApiKeyMaskedNotice: "محفوظ بأمان في جلستك الحالية. لن يُعرض بالكامل أبداً.",
    aiApiKeyShow: "إظهار المفتاح",
    aiApiKeyHide: "إخفاء المفتاح",
    aiApiKeyClear: "مسح المفتاح",
    aiApiKeyChange: "تغيير المفتاح",
    aiModelLabel: "النموذج",
    aiModelCustomPlaceholder: "مثال: llama-3.3-70b-versatile, deepseek-chat",
    aiBaseUrlLabel: "عنوان URL الأساسي لـ API",
    aiBaseUrlPlaceholder: "https://api.your-provider.com/v1",
    aiBaseUrlHelp: "أدخل نقطة نهاية متوافقة مع OpenAI (مثل Groq أو OpenRouter أو Together أو خادم محلي).",
    aiConnectionStatusLabel: "حالة الاتصال",
    aiStatusConnected: "متصل",
    aiStatusNotConnected: "غير متصل",
    aiStatusError: "خطأ في الاتصال",
    aiStatusTesting: "جارٍ اختبار الاتصال...",
    aiTestConnectionBtn: "اختبار الاتصال",
    aiTestingBtn: "جارٍ الاختبار...",
    aiTestSuccessMsg: "تم الاتصال بنجاح",
    aiTestFailedMsg: "تعذر الاتصال بهذا المزود. تحقق من مفتاح API والنموذج والإعدادات.",
    aiDisconnectBtn: "قطع الاتصال",
    aiRemoveKeyBtn: "حذف مفتاح API",
    aiDisconnectConfirm: "هل أنت متأكد من رغبتك في قطع الاتصال وحذف المفتاح من هذا المتصفح؟",
    aiPrivacyTitle: "الخصوصية والأمان",
    aiPrivacyDesc: "يُستخدم مفتاح API الخاص بك فقط للتواصل المباشر مع مزود الذكاء الاصطناعي الذي اخترته. لا تقوم منصة سيرتك باستخدام مفتاحك لأي أغراض أخرى.",
    aiProviderNotConfiguredTitle: "لم يتم إعداد مزود الذكاء الاصطناعي",
    aiProviderNotConfiguredDesc: "لاستخدام ميزة مواءمة السيرة الذاتية مع تحليل ذكي حقيقي، يرجى ربط مفتاح OpenAI أو Gemini أو المزود المخصص.",
    aiConfigureProviderBtn: "إعداد مزود الذكاء الاصطناعي",
    aiUseMockModeBtn: "أو استخدام المحاكاة النموذجية السريعة",
    aiAnalyzingState: "جارٍ تحليل سيرتك الذاتية ومطابقتها مع الوظيفة...",
    aiSaveConfigBtn: "حفظ الإعدادات",
    aiConfigSavedToast: "تم حفظ إعدادات مزود الذكاء الاصطناعي بنجاح",
    aiConfigClearedToast: "تم قطع الاتصال بمزود الذكاء الاصطناعي",
  },
};
