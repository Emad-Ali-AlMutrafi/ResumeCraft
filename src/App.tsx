import React, { useState, useEffect, useRef } from "react";
import {
  ResumeData,
  ThemeConfig,
  ZoomLevel,
  SaveStatus,
  ActiveAppView,
  TemplateId,
} from "./types";
import {
  initialResumeData,
  initialThemeConfig,
} from "./data/initialResume";
import { arabicResumeData } from "./data/arabicResume";
import {
  isUntouchedEnglishResume,
  isUntouchedArabicResume,
  isUntouchedDemoResume,
} from "./lib/resumeSafety";
import {
  saveUserResume,
  loadUserResume,
  saveUserTheme,
  loadUserTheme,
  saveUserEditedFlag,
  loadUserEditedFlag,
  purgeAllResumeStorage,
} from "./lib/userStorage";
import { fetchLatestUserResume } from "./lib/supabase";
import { Navbar } from "./components/navigation/Navbar";
import { LandingPage } from "./components/landing/LandingPage";
import { ResumeBuilder } from "./components/resume/ResumeBuilder";
import { JobTailorModal } from "./components/resume/tailor/JobTailorModal";
import { AISettingsModal } from "./components/ai/AISettingsModal";
import { ResumeImportModal } from "./components/resume/import/ResumeImportModal";
import { MyResumesModal } from "./components/resume/MyResumesModal";
import { UserProfileModal } from "./components/auth/UserProfileModal";
import { AuthModal } from "./components/auth/AuthModal";
import { ToastContainer, ToastMessage } from "./components/ui/Toast";
import { ExportPDFModal } from "./components/resume/ExportPDFModal";
import { useLanguage } from "./context/LanguageContext";
import { useAuth } from "./context/AuthContext";
import { exportResumeToPDF, exportVectorPDFViaServer, ExportStep } from "./lib/export/pdfExport";

export default function App() {
  const { language, isRtl, t } = useLanguage();
  const { user, openAuthModal, isLoading } = useAuth();

  // Current view: default to "landing" so visitors see the landing page first
  const [currentView, setCurrentView] = useState<ActiveAppView>("landing");

  // Helper to detect if current URL targets the builder route
  const isBuilderUrl = () => {
    if (typeof window === "undefined") return false;
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    return (
      path.startsWith("/builder") ||
      hash === "#builder" ||
      hash.startsWith("#builder") ||
      params.get("view") === "builder" ||
      params.get("tab") === "builder"
    );
  };

  // Guarded view switcher: enforces Supabase authentication before accessing the Builder
  const handleSwitchView = (view: ActiveAppView) => {
    if (view === "builder") {
      if (!user) {
        openAuthModal("signin");
        addToast({
          type: "info",
          title: isRtl ? "تسجيل الدخول مطلوب" : "Sign In Required",
          description: isRtl
            ? "يرجى تسجيل الدخول أو إنشاء حساب للوصول إلى محرر السيرة الذاتية."
            : "Please sign in or create an account to access the resume builder.",
        });
        return;
      }
      setCurrentView("builder");
      window.history.replaceState(null, "", "#builder");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setCurrentView("landing");
      window.history.replaceState(null, "", window.location.pathname.startsWith("/builder") ? "/" : "#");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Route Protection: Prevent unauthorized direct URL access to Builder
  useEffect(() => {
    if (isLoading) return;

    if (isBuilderUrl()) {
      if (user) {
        setCurrentView("builder");
      } else {
        // Unauthenticated access attempt: force landing page, clear URL and trigger auth modal
        setCurrentView("landing");
        window.history.replaceState(null, "", window.location.pathname.startsWith("/builder") ? "/" : "#");
        openAuthModal("signin");
        addToast({
          type: "info",
          title: isRtl ? "تسجيل الدخول مطلوب" : "Sign In Required",
          description: isRtl
            ? "يرجى تسجيل الدخول للوصول إلى محرر السيرة الذاتية."
            : "Please sign in to access the resume builder.",
        });
      }
    } else if (!user && currentView === "builder") {
      // User signed out while active in builder
      setCurrentView("landing");
      window.history.replaceState(null, "", window.location.pathname.startsWith("/builder") ? "/" : "#");
    }
  }, [user, isLoading, isRtl]);

  // Listen to browser navigation changes (back/forward or address bar)
  useEffect(() => {
    const handleUrlChange = () => {
      if (isBuilderUrl()) {
        if (!isLoading) {
          if (user) {
            setCurrentView("builder");
          } else {
            setCurrentView("landing");
            window.history.replaceState(null, "", window.location.pathname.startsWith("/builder") ? "/" : "#");
            openAuthModal("signin");
            addToast({
              type: "info",
              title: isRtl ? "تسجيل الدخول مطلوب" : "Sign In Required",
              description: isRtl
                ? "يرجى تسجيل الدخول للوصول إلى محرر السيرة الذاتية."
                : "Please sign in to access the resume builder.",
            });
          }
        }
      } else {
        setCurrentView("landing");
      }
    };

    window.addEventListener("hashchange", handleUrlChange);
    window.addEventListener("popstate", handleUrlChange);
    return () => {
      window.removeEventListener("hashchange", handleUrlChange);
      window.removeEventListener("popstate", handleUrlChange);
    };
  }, [user, isLoading, isRtl]);

  // Track whether the user has made any custom edits to the resume
  const [hasUserEdited, setHasUserEdited] = useState<boolean>(false);

  // Resume Data State (initialized cleanly without shared fallback)
  const [resumeData, setResumeData] = useState<ResumeData>(() => {
    const savedLang = typeof window !== "undefined" ? localStorage.getItem("resumecraft_language") : null;
    return savedLang === "ar" ? arabicResumeData : initialResumeData;
  });

  // Theme configuration
  const [theme, setTheme] = useState<ThemeConfig>(initialThemeConfig);

  // Synchronize resume builder state whenever the active authenticated user ID changes
  const previousUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (isLoading) return;

    const currentUserId = user?.id || null;
    const prevUserId = previousUserIdRef.current;

    if (prevUserId !== currentUserId) {
      previousUserIdRef.current = currentUserId;

      if (!currentUserId) {
        // User logged out: purge all resume storage and reset state completely
        purgeAllResumeStorage();
        const defaultSeed = language === "ar" ? arabicResumeData : initialResumeData;
        setResumeData(defaultSeed);
        setTheme(initialThemeConfig);
        setHasUserEdited(false);
        setCurrentView("landing");
      } else {
        // Active user ID changed or user logged in:
        // Reset state immediately so no previous user's data is visible
        const defaultSeed = language === "ar" ? arabicResumeData : initialResumeData;

        // 1. Check user-namespaced local storage strictly for this user ID
        const cachedResume = loadUserResume(currentUserId);
        const cachedTheme = loadUserTheme(currentUserId);
        const cachedEdited = loadUserEditedFlag(currentUserId);

        if (cachedResume) {
          setResumeData(cachedResume);
          if (cachedTheme) setTheme(cachedTheme);
          setHasUserEdited(cachedEdited);
        } else {
          // 2. No local cached state for this user yet - reset and fetch strictly from cloud database
          setResumeData(defaultSeed);
          setTheme(initialThemeConfig);
          setHasUserEdited(false);

          fetchLatestUserResume(currentUserId)
            .then((cloudRecord) => {
              // Ensure user did not switch accounts while query was pending
              if (previousUserIdRef.current === currentUserId && cloudRecord?.resume_data) {
                setResumeData(cloudRecord.resume_data);
                if (cloudRecord.theme_config) {
                  setTheme(cloudRecord.theme_config);
                }
                setHasUserEdited(true);
                saveUserResume(currentUserId, cloudRecord.resume_data);
                if (cloudRecord.theme_config) {
                  saveUserTheme(currentUserId, cloudRecord.theme_config);
                }
                saveUserEditedFlag(currentUserId, true);
              }
            })
            .catch(() => {
              // Retain clean default seed on error or empty table
            });
        }
      }
    }
  }, [user?.id, isLoading, language]);

  // Language switch watcher - Strictly enforces the Data Safety Rule:
  // "Never overwrite, reset, or translate the user's existing resume content automatically when switching between English and Arabic.
  // Only use the predefined Arabic seed resume when the user is still using the untouched initial demo resume. Once the user has made any edits, preserve their exact resume data across language switches."
  const prevLanguageRef = useRef(language);

  useEffect(() => {
    const prevLang = prevLanguageRef.current;
    if (prevLang !== language) {
      prevLanguageRef.current = language;

      // Only swap seed data if user has NOT edited and is still using untouched initial demo resume
      if (!hasUserEdited) {
        if (prevLang === "en" && language === "ar" && isUntouchedEnglishResume(resumeData)) {
          setResumeData(arabicResumeData);
          if (user?.id) {
            saveUserResume(user.id, arabicResumeData);
          }
          addToast({
            type: "info",
            title: "النموذج العربي التوضيحي",
            description: "تم تحميل سيرة ذاتية نموذجية باللغة العربية تلقائياً.",
          });
        } else if (prevLang === "ar" && language === "en" && isUntouchedArabicResume(resumeData)) {
          setResumeData(initialResumeData);
          if (user?.id) {
            saveUserResume(user.id, initialResumeData);
          }
          addToast({
            type: "info",
            title: "English Sample Profile",
            description: "Loaded initial English demo resume.",
          });
        }
      }
      // If hasUserEdited is true, we strictly preserve the exact resume data across language switches.
    }
  }, [language, hasUserEdited, resumeData, user?.id]);

  // Zoom control
  const [zoom, setZoom] = useState<ZoomLevel>(100);

  // Save status state: "saved" | "saving" | "unsaved"
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Template modal state
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

  // Tailor to Job modal state
  const [isTailorModalOpen, setIsTailorModalOpen] = useState(false);

  // AI Provider Settings modal state
  const [isAISettingsModalOpen, setIsAISettingsModalOpen] = useState(false);

  // Import Resume modal state
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Cloud Saved Resumes modal state
  const [isMyResumesModalOpen, setIsMyResumesModalOpen] = useState(false);

  // User Profile modal state
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // PDF Export progressive loading states: idle | preparing | generating | downloaded
  const [exportStep, setExportStep] = useState<ExportStep>("idle");
  const isExporting = exportStep !== "idle";

  // PDF Export Options modal state (Choose vector selectable text or direct download)
  const [isExportPDFModalOpen, setIsExportPDFModalOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Autosave handler with debounce and edit tracking (strictly namespaced to current authenticated user)
  const handleUpdateResumeData = (newData: ResumeData) => {
    setResumeData(newData);
    setSaveStatus("saving");

    // Mark as user-edited if it deviates from demo resumes
    if (!hasUserEdited) {
      if (!isUntouchedDemoResume(newData)) {
        setHasUserEdited(true);
        if (user?.id) {
          saveUserEditedFlag(user.id, true);
        }
      }
    }

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      try {
        if (user?.id) {
          saveUserResume(user.id, newData);
        }
        setSaveStatus("saved");
      } catch (err) {
        console.error("Failed to save resume data", err);
        setSaveStatus("unsaved");
      }
    }, 600);
  };

  // Theme update handler (strictly namespaced to current authenticated user)
  const handleUpdateTheme = (newTheme: ThemeConfig) => {
    setTheme(newTheme);
    try {
      if (user?.id) {
        saveUserTheme(user.id, newTheme);
      }
    } catch (err) {
      console.error("Failed to save theme", err);
    }
  };

  // Reset to initial sample data (language-aware)
  const handleResetData = () => {
    const isArabic = language === "ar";
    const confirmMsg = isArabic
      ? "هل تريد بالتأكيد استعادة النموذج التوضيحي المبدئي؟ سيتم استبدال أي تعديلات قمت بها."
      : "Reset resume to original sample profile? Any custom edits will be replaced.";

    if (window.confirm(confirmMsg)) {
      const targetData = isArabic ? arabicResumeData : initialResumeData;
      setResumeData(targetData);
      setTheme(initialThemeConfig);
      setHasUserEdited(false);
      if (user?.id) {
        saveUserResume(user.id, targetData);
        saveUserTheme(user.id, initialThemeConfig);
        saveUserEditedFlag(user.id, false);
      }
      addToast({
        type: "info",
        title: isArabic ? "تمت استعادة النموذج التجريبي" : "Sample profile restored",
        description: isArabic
          ? "تمت استعادة النموذج النموذجي لمهندس برمجيات أول."
          : "Pre-populated with Senior Software Engineer data.",
      });
    }
  };

  // Explicit action: Load Arabic seed profile on demand
  const handleLoadArabicData = () => {
    const confirmMsg = hasUserEdited
      ? "هل تريد بالتأكيد تحميل النموذج العربي التوضيحي؟ سيتم استبدال المحتوى المكتوب حالياً."
      : "هل تريد تحميل النموذج العربي التوضيحي الآن؟";

    if (window.confirm(confirmMsg)) {
      setResumeData(arabicResumeData);
      setHasUserEdited(false);
      if (user?.id) {
        saveUserResume(user.id, arabicResumeData);
        saveUserEditedFlag(user.id, false);
      }
      addToast({
        type: "success",
        title: "تم تحميل النموذج العربي بنجاح",
        description: "يمكنك الآن تعديل وتخصيص البيانات بكل سهولة.",
      });
    }
  };

  // Action: Open PDF export choice dialog
  const handleOpenExportPDFModal = async () => {
    // If on landing page, ensure builder view is mounted first
    if (currentView !== "builder") {
      setCurrentView("builder");
      await new Promise((r) => setTimeout(r, 200));
    }
    setIsExportPDFModalOpen(true);
  };

  // Action: Direct vector-quality PDF file download with jsPDF & html2canvas
  const handleDirectDownloadPDF = async () => {
    setIsExportPDFModalOpen(false);

    // Prevent multiple simultaneous export operations
    if (exportStep !== "idle") return;

    // If on landing page, ensure builder view is mounted so resume element exists
    if (currentView !== "builder") {
      setCurrentView("builder");
      await new Promise((r) => setTimeout(r, 250));
    }

    setExportStep("preparing");

    try {
      const result = await exportResumeToPDF({
        resumeData,
        isRtl,
        onProgress: (step) => {
          setExportStep(step);
        },
      });

      if (result.success) {
        setExportStep("downloaded");
        addToast({
          type: "success",
          title: isRtl ? "تم تحميل ملف PDF بنجاح" : "PDF downloaded",
          description: isRtl
            ? `تم حفظ ملف ${resumeData.personalInfo.fullName || "السيرة الذاتية"} في مجلد التنزيلات.`
            : `Saved ${resumeData.personalInfo.fullName || "Resume"} to your downloads folder.`,
        });

        // Keep "PDF downloaded" state visible for 2.5 seconds before resetting to idle
        setTimeout(() => {
          setExportStep("idle");
        }, 2500);
      } else {
        setExportStep("idle");
        addToast({
          type: "error",
          title: isRtl ? "تعذر إنشاء ملف PDF" : "PDF Export Issue",
          description:
            result.error ||
            (isRtl
              ? "تعذر إنشاء ملف PDF. يرجى استخدام خيار حفظ كـ PDF نصي (موصى به)."
              : "Couldn't generate the PDF. Please try the vector print option."),
        });
      }
    } catch (err) {
      console.error("PDF Export error:", err);
      setExportStep("idle");
      addToast({
        type: "error",
        title: isRtl ? "تعذر إنشاء ملف PDF" : "PDF Export Failed",
        description: isRtl
          ? "حدث خطأ أثناء إنشاء الملف، يرجى استخدام خيار حفظ كـ PDF نصي."
          : "Couldn't generate the PDF. Please try again.",
      });
    }
  };

  // Action: Direct download of 100% Vector PDF with true Unicode selectable text (ATS-friendly)
  const handleExportVectorPDF = async () => {
    setIsExportPDFModalOpen(false);

    if (exportStep !== "idle") return;

    if (currentView !== "builder") {
      setCurrentView("builder");
      await new Promise((r) => setTimeout(r, 250));
    }

    setExportStep("preparing");

    try {
      const result = await exportVectorPDFViaServer({
        resumeData,
        isRtl,
        onProgress: (step) => {
          setExportStep(step);
        },
      });

      if (result.success) {
        setExportStep("downloaded");
        addToast({
          type: "success",
          title: isRtl ? "تم تحميل ملف PDF النصي بنجاح" : "Vector PDF Downloaded",
          description: isRtl
            ? `تم حفظ ملف PDF نصي عالي النقاء متوافق مع أنظمة التوظيف ATS لـ ${resumeData.personalInfo.fullName || "السيرة الذاتية"}.`
            : `Saved selectable vector ATS-friendly PDF to your downloads folder.`,
        });

        setTimeout(() => {
          setExportStep("idle");
        }, 2500);
      } else {
        // Fallback gracefully to direct client export if server endpoint encountered issues
        console.warn("Server vector PDF failed, falling back to client export:", result.error);
        await handleDirectDownloadPDF();
      }
    } catch (err) {
      console.error("Vector PDF Export error:", err);
      await handleDirectDownloadPDF();
    }
  };

  // Action: Save as 100% vector selectable text PDF (via browser print engine)
  const handlePrintResume = async () => {
    setIsExportPDFModalOpen(false);

    if (currentView !== "builder") {
      setCurrentView("builder");
      await new Promise((r) => setTimeout(r, 200));
    }

    // Set page title so browser proposes a beautiful filename (e.g. سيرة_ذاتية_عماد_علي_المطرفي.pdf)
    const prevTitle = document.title;
    const cleanName = (resumeData.personalInfo.fullName || (isRtl ? "السيرة_الذاتية" : "Resume"))
      .trim()
      .replace(/[\/\?<>\\:\*\|":]/g, "_")
      .replace(/\s+/g, "_");
    const suggestedFileName = isRtl ? `سيرة_ذاتية_${cleanName}` : `Resume_${cleanName}`;
    document.title = suggestedFileName;

    addToast({
      type: "info",
      title: isRtl ? "تصدير PDF نصي عالي النقاء" : "Saving Selectable Vector PDF",
      description: isRtl
        ? 'في نافذة الطباعة، اختر الوجهة: "حفظ بتنسيق PDF" (Save as PDF) ثم اضغط حفظ.'
        : 'In the print dialog, select Destination: "Save as PDF" and click Save.',
    });

    try {
      // Small timeout to allow toast and title update to complete before opening print dialog
      setTimeout(() => {
        window.print();
        setTimeout(() => {
          document.title = prevTitle;
        }, 1000);
      }, 300);
    } catch {
      document.title = prevTitle;
      handleDirectDownloadPDF();
    }
  };

  // Action: Export JSON
  const handleExportJSON = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(resumeData, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `Resume-${resumeData.personalInfo.fullName.replace(/\s+/g, "_") || "ResumeCraft"}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      addToast({
        type: "success",
        title: "JSON Data Exported",
        description: "Your raw resume state has been downloaded.",
      });
    } catch (e) {
      addToast({
        type: "error",
        title: "Export Failed",
        description: "Could not generate JSON backup.",
      });
    }
  };

  // Action: Export Plain Text
  const handleExportText = () => {
    const lines: string[] = [];
    const info = resumeData.personalInfo;
    lines.push(info.fullName);
    lines.push(info.jobTitle);
    lines.push([info.email, info.phone, info.location, info.linkedin, info.portfolio].filter(Boolean).join(" | "));
    lines.push("\n" + "=".repeat(40) + "\n");

    if (resumeData.summary) {
      lines.push(t.summarySectionTitle);
      lines.push(resumeData.summary);
      lines.push("\n");
    }

    if (resumeData.experience.length > 0) {
      lines.push(t.experienceSectionTitle);
      resumeData.experience.forEach((exp) => {
        lines.push(`${exp.jobTitle} - ${exp.company} (${exp.startDate} - ${exp.current ? t.currentPresent : exp.endDate})`);
        exp.bullets.forEach((b) => lines.push(`* ${b}`));
        lines.push("");
      });
    }

    if (resumeData.skills.length > 0) {
      lines.push(t.skillsSectionTitle);
      lines.push(resumeData.skills.map((s) => `${s.name} (${s.level})`).join(", "));
      lines.push("\n");
    }

    if (resumeData.education.length > 0) {
      lines.push(t.educationSectionTitle);
      resumeData.education.forEach((edu) => {
        lines.push(`${edu.degree} - ${edu.institution} (${edu.graduationYear})`);
        if (edu.description) lines.push(edu.description);
        lines.push("");
      });
    }

    const fullText = lines.join("\n");
    navigator.clipboard.writeText(fullText);

    addToast({
      type: "success",
      title: language === "ar" ? "تم نسخ النص بنجاح" : "Plain Text Copied",
      description: language === "ar" ? "تم نسخ محتوى السيرة الذاتية إلى الحافظة." : "Formatted resume text copied to clipboard for direct portal submission.",
    });
  };

  // Switch view from Landing to Builder with optional template pre-selected (guarded by auth)
  const handleStartBuilding = (templateId?: TemplateId) => {
    if (!user) {
      openAuthModal("signin");
      addToast({
        type: "info",
        title: isRtl ? "تسجيل الدخول مطلوب" : "Sign In Required",
        description: isRtl
          ? "يرجى تسجيل الدخول أو إنشاء حساب للوصول إلى محرر السيرة الذاتية."
          : "Please sign in or create an account to access the resume builder.",
      });
      return;
    }
    if (templateId) {
      handleUpdateTheme({ ...theme, templateId });
    }
    handleSwitchView("builder");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-indigo-500 selection:text-white print:!min-h-0 print:!h-auto print:!bg-white print:!overflow-visible">
      {/* Top Application Bar */}
      <Navbar
        currentView={currentView}
        onSwitchView={handleSwitchView}
        saveStatus={saveStatus}
        currentTemplateId={theme.templateId}
        onOpenTemplateModal={() => setIsTemplateModalOpen(true)}
        onOpenTailorModal={() => setIsTailorModalOpen(true)}
        onOpenAISettings={() => setIsAISettingsModalOpen(true)}
        onOpenImportModal={() => setIsImportModalOpen(true)}
        onOpenMyResumes={() => setIsMyResumesModalOpen(true)}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        zoom={zoom}
        onUpdateZoom={setZoom}
        onExportPDF={handleOpenExportPDFModal}
        onPrintResume={handlePrintResume}
        onExportJSON={handleExportJSON}
        onExportText={handleExportText}
        isExporting={isExporting}
        exportStep={exportStep}
      />

      {/* Main View Router: Landing Page vs Interactive Builder */}
      <main className="flex-1 flex flex-col print:!h-auto print:!overflow-visible">
        {currentView === "landing" ? (
          <LandingPage
            onStartBuilding={handleStartBuilding}
            onOpenImportModal={() => {
              if (!user) {
                openAuthModal("signin");
                addToast({
                  type: "info",
                  title: isRtl ? "تسجيل الدخول مطلوب" : "Sign In Required",
                  description: isRtl
                    ? "يرجى تسجيل الدخول أو إنشاء حساب لاستيراد السيرة الذاتية."
                    : "Please sign in or create an account to import your resume.",
                });
                return;
              }
              handleSwitchView("builder");
              setIsImportModalOpen(true);
            }}
            onOpenAuthModal={(mode) => openAuthModal(mode)}
          />
        ) : (
          <ResumeBuilder
            data={resumeData}
            onChangeData={handleUpdateResumeData}
            theme={theme}
            onChangeTheme={handleUpdateTheme}
            zoom={zoom}
            onChangeZoom={setZoom}
            onResetData={handleResetData}
            onLoadArabicData={handleLoadArabicData}
            isTemplateModalOpen={isTemplateModalOpen}
            onCloseTemplateModal={() => setIsTemplateModalOpen(false)}
            onOpenTailorModal={() => setIsTailorModalOpen(true)}
            onOpenAISettings={() => setIsAISettingsModalOpen(true)}
            onOpenImportModal={() => setIsImportModalOpen(true)}
            onExportPDF={handleOpenExportPDFModal}
            onPrintResume={handlePrintResume}
            isExporting={isExporting}
            exportStep={exportStep}
          />
        )}
      </main>

      {/* Import Resume Modal */}
      <ResumeImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        currentResume={resumeData}
        onImportSuccess={(newData, message) => {
          handleUpdateResumeData(newData);
          addToast({
            type: "success",
            title: language === "ar" ? "تم استيراد السيرة الذاتية" : "Resume Imported",
            description: message,
          });
        }}
        onOpenAISettings={() => setIsAISettingsModalOpen(true)}
      />

      {/* Tailor to Job AI Modal */}
      <JobTailorModal
        isOpen={isTailorModalOpen}
        onClose={() => setIsTailorModalOpen(false)}
        resume={resumeData}
        onUpdateResume={handleUpdateResumeData}
        onShowToast={(title, desc, type) =>
          addToast({ title, description: desc, type: type || "success" })
        }
        onOpenAISettings={() => setIsAISettingsModalOpen(true)}
      />

      {/* AI Provider / Bring Your Own Key Settings Modal */}
      <AISettingsModal
        isOpen={isAISettingsModalOpen}
        onClose={() => setIsAISettingsModalOpen(false)}
        onShowToast={(title, desc, type) =>
          addToast({ title, description: desc, type: type || "info" })
        }
      />

      {/* Cloud-Saved Resumes Modal */}
      <MyResumesModal
        isOpen={isMyResumesModalOpen}
        onClose={() => setIsMyResumesModalOpen(false)}
        currentResume={resumeData}
        currentTheme={theme}
        onLoadResume={(loadedData, loadedTheme) => {
          handleUpdateResumeData(loadedData);
          if (loadedTheme) handleUpdateTheme(loadedTheme);
        }}
        onShowToast={(title, desc, type) =>
          addToast({ title, description: desc, type: type || "info" })
        }
      />

      {/* User Profile Modal */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onOpenMyResumes={() => setIsMyResumesModalOpen(true)}
        onShowToast={(title, desc, type) =>
          addToast({ title, description: desc, type: type || "info" })
        }
      />

      {/* Supabase Authentication Modal (Sign In / Sign Up) */}
      <AuthModal
        onShowToast={(title, desc, type) =>
          addToast({ title, description: desc, type: type || "info" })
        }
      />

      {/* PDF Export Choice Modal (Selectable Text Vector PDF vs Direct Download) */}
      <ExportPDFModal
        isOpen={isExportPDFModalOpen}
        onClose={() => setIsExportPDFModalOpen(false)}
        onExportVectorPDF={handleExportVectorPDF}
        onExportSelectableText={handlePrintResume}
        onExportDirectDownload={handleDirectDownloadPDF}
        isVectorExporting={exportStep === "generating" || exportStep === "preparing"}
        isDirectExporting={isExporting}
      />

      {/* Toast Notification Layer */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
