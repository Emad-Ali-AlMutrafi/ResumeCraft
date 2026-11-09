import React, { useState, useRef, useEffect } from "react";
import {
  ActiveAppView,
  SaveStatus,
  TemplateId,
  ZoomLevel,
} from "../../types";
import {
  FileText,
  Sparkles,
  Download,
  Printer,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
  Check,
  RefreshCw,
  LayoutTemplate,
  FileCode,
  FileSpreadsheet,
  Bot,
  FileUp,
  User as UserIcon,
  LogOut,
  LogIn,
  UserPlus,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";
import { LanguageSwitcher } from "./LanguageSwitcher";

interface NavbarProps {
  currentView: ActiveAppView;
  onSwitchView: (view: ActiveAppView) => void;
  saveStatus?: SaveStatus;
  currentTemplateId?: TemplateId;
  onOpenTemplateModal?: () => void;
  onOpenTailorModal?: () => void;
  onOpenAISettings?: () => void;
  onOpenImportModal?: () => void;
  onOpenMyResumes?: () => void;
  onOpenProfile?: () => void;
  zoom?: ZoomLevel;
  onUpdateZoom?: (zoom: ZoomLevel) => void;
  onExportPDF: () => void;
  onPrintResume: () => void;
  onExportJSON: () => void;
  onExportText: () => void;
  isExporting?: boolean;
  exportStep?: "idle" | "preparing" | "generating" | "downloaded";
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onSwitchView,
  saveStatus = "saved",
  currentTemplateId = "modern",
  onOpenTemplateModal,
  onOpenTailorModal,
  onOpenAISettings,
  onOpenImportModal,
  onOpenMyResumes,
  onOpenProfile,
  zoom = 100,
  onUpdateZoom,
  onExportPDF,
  onPrintResume,
  onExportJSON,
  onExportText,
  isExporting = false,
  exportStep = "idle",
}) => {
  const { t, isRtl } = useLanguage();
  const { user, signOut, openAuthModal } = useAuth();
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsExportMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const templateLabels: Record<TemplateId, string> = {
    modern: `${t.templateModernName}`,
    minimal: `${t.templateMinimalName}`,
    executive: `${t.templateExecutiveName}`,
  };

  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;

  const userDisplayName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";
  const userInitial = (userDisplayName[0] || "U").toUpperCase();

  return (
    <>
      <header className="no-print sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          {/* Left section: Logo & Context */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => onSwitchView("landing")}
              className="flex items-center gap-2 text-start group focus:outline-none"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-2xs group-hover:bg-indigo-700 transition-colors">
                <FileText className="w-4 h-4" />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-extrabold text-slate-900 text-base tracking-tight">
                  {t.brandName}
                </span>
                {currentView === "builder" && (
                  <span className="hidden sm:inline-block text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                    {t.navBuilder}
                  </span>
                )}
              </div>
            </button>

            {/* View Switcher Pill */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-semibold ms-1 sm:ms-2">
              <button
                type="button"
                onClick={() => onSwitchView("landing")}
                className={`px-2 sm:px-2.5 py-1 rounded-md transition-all ${
                  currentView === "landing"
                    ? "bg-white text-slate-900 shadow-2xs font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {isRtl ? "الرئيسية" : "Home"}
              </button>
              {user && (
                <button
                  type="button"
                  onClick={() => onSwitchView("builder")}
                  className={`px-2 sm:px-2.5 py-1 rounded-md transition-all ${
                    currentView === "builder"
                      ? "bg-white text-slate-900 shadow-2xs font-bold text-indigo-600"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {isRtl ? "المحرر" : "Builder"}
                </button>
              )}
            </div>
          </div>

          {/* Center Links (Landing Mode only) */}
          {currentView === "landing" && (
            <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600">
              <a
                href="#features"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="hover:text-slate-900 transition-colors"
              >
                {t.navFeatures}
              </a>
              <a
                href="#templates"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("templates")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="hover:text-slate-900 transition-colors"
              >
                {t.navTemplates}
              </a>
              <a
                href="#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="hover:text-slate-900 transition-colors"
              >
                {t.navHowItWorks}
              </a>
            </nav>
          )}

          {/* Right Section: Language Switcher + Auth + Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Language Switcher - Always Visible */}
            <LanguageSwitcher />

            {/* Auth Section: Logged in vs Logged out */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="inline-flex items-center gap-1.5 p-1 sm:px-2.5 sm:py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-2xs">
                    {userInitial}
                  </div>
                  <span className="hidden md:inline truncate max-w-[110px]">
                    {userDisplayName}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute end-0 mt-1.5 w-56 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-50 text-start animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3.5 py-2.5 border-b border-slate-100">
                      <div className="font-semibold text-xs text-slate-900 truncate">
                        {user.user_metadata?.full_name || userDisplayName}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono truncate" dir="ltr">
                        {user.email}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onOpenMyResumes?.();
                      }}
                      className="w-full px-3.5 py-2 text-start text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{isRtl ? "سيرتي الذاتية" : "My Resumes"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onOpenProfile?.();
                      }}
                      className="w-full px-3.5 py-2 text-start text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-slate-600" />
                      <span>{isRtl ? "الملف الشخصي" : "Profile"}</span>
                    </button>

                    <div className="h-px bg-slate-100 my-1" />

                    <button
                      type="button"
                      onClick={async () => {
                        setIsUserMenuOpen(false);
                        await signOut();
                      }}
                      className="w-full px-3.5 py-2 text-start text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 font-medium cursor-pointer transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{isRtl ? "تسجيل الخروج" : "Sign Out"}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openAuthModal("signin")}
                  className="px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-950 hover:bg-slate-100/80 transition-colors flex items-center gap-1"
                >
                  <LogIn className="w-3.5 h-3.5 sm:hidden text-slate-500" />
                  <span>{isRtl ? "تسجيل الدخول" : "Sign In"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("signup")}
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-2xs transition-colors"
                >
                  <UserPlus className="w-3 h-3 text-slate-300" />
                  <span>{isRtl ? "إنشاء حساب" : "Sign Up"}</span>
                </button>
              </div>
            )}

            {currentView === "landing" ? (
              <button
                type="button"
                onClick={() => onSwitchView("builder")}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-2xs hover:shadow-xs transition-all"
              >
                <span>{t.heroCtaBuild}</span>
                <ForwardArrow className="w-3.5 h-3.5" />
              </button>
            ) : (
              /* Builder Mode Controls */
              <>
                {/* Save Status Indicator */}
                <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium text-slate-600 bg-slate-50 border border-slate-200/80">
                  {saveStatus === "saving" ? (
                    <>
                      <RefreshCw className="w-3 h-3 text-indigo-600 animate-spin" />
                      <span>{t.savingChanges}</span>
                    </>
                  ) : saveStatus === "unsaved" ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      <span className="text-amber-700 font-semibold">{isRtl ? "تعديلات غير محفوظة" : "Unsaved changes"}</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="text-slate-700 font-medium">{t.allChangesSaved}</span>
                    </>
                  )}
                </div>

                {/* Template Selector Button */}
                {onOpenTemplateModal && (
                  <button
                    type="button"
                    onClick={onOpenTemplateModal}
                    className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
                  >
                    <LayoutTemplate className="w-3.5 h-3.5 text-slate-500" />
                    <span>{templateLabels[currentTemplateId] || t.toolbarTemplates}</span>
                  </button>
                )}

                {/* Import Resume Action Button */}
                {onOpenImportModal && (
                  <button
                    type="button"
                    onClick={onOpenImportModal}
                    title={isRtl ? "استيراد سيرة ذاتية من ملف PDF أو Word" : "Import resume from PDF or DOCX"}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all shadow-2xs hover:border-slate-300 active:scale-98"
                  >
                    <FileUp className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{isRtl ? "استيراد سيرة" : "Import Resume"}</span>
                  </button>
                )}

                {/* Tailor to Job Action Button */}
                {onOpenTailorModal && (
                  <button
                    type="button"
                    onClick={onOpenTailorModal}
                    title={t.tailorToJobTooltip}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200/90 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-all shadow-2xs hover:border-indigo-300 active:scale-98"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{t.tailorToJobBtn}</span>
                  </button>
                )}

                {/* AI Provider Settings Action Button */}
                {onOpenAISettings && (
                  <button
                    type="button"
                    onClick={onOpenAISettings}
                    title={t.aiSettingsTooltip}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors shadow-2xs hover:border-slate-300 active:scale-98"
                  >
                    <Bot className="w-3.5 h-3.5 text-slate-600" />
                    <span className="hidden sm:inline">{t.aiSettingsBtn}</span>
                  </button>
                )}

                {/* Primary Action: Download PDF with Dropdown */}
                <div className="relative" ref={menuRef}>
                  <div className="inline-flex rounded-lg shadow-xs">
                    <button
                      type="button"
                      onClick={onExportPDF}
                      disabled={isExporting || exportStep !== "idle"}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-s-lg font-semibold text-xs transition-all disabled:opacity-85 ${
                        exportStep === "downloaded"
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "bg-indigo-600 hover:bg-indigo-700 text-white"
                      }`}
                    >
                      {exportStep === "downloaded" ? (
                        <Check className="w-3.5 h-3.5 text-white" />
                      ) : isExporting || exportStep === "preparing" || exportStep === "generating" ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {exportStep === "preparing"
                          ? isRtl
                            ? "جارٍ تجهيز المستند..."
                            : "Preparing PDF..."
                          : exportStep === "generating"
                          ? isRtl
                            ? "جارٍ إنشاء ملف PDF..."
                            : "Generating PDF..."
                          : exportStep === "downloaded"
                          ? isRtl
                            ? "تم تحميل PDF"
                            : "PDF downloaded"
                          : t.exportPdfBtn}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                      className="px-2 py-1.5 rounded-e-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs border-s border-indigo-500 transition-colors"
                      title={isRtl ? "خيارات التصدير الإضافية" : "More export options"}
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Dropdown Menu */}
                  {isExportMenuOpen && (
                    <div className="absolute end-0 mt-1.5 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setIsExportMenuOpen(false);
                          onExportPDF();
                        }}
                        className="w-full px-3.5 py-2 text-start text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2 font-medium"
                      >
                        <Download className="w-4 h-4 text-indigo-600 shrink-0" />
                        <div>
                          <div className="font-semibold">{t.exportPdfBtn}</div>
                          <div className="text-[10px] text-slate-400">{isRtl ? "تحميل مباشر لملف PDF" : "Direct .pdf file download"}</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsExportMenuOpen(false);
                          onPrintResume();
                        }}
                        className="w-full px-3.5 py-2 text-start text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2 font-medium"
                      >
                        <Printer className="w-4 h-4 text-indigo-600 shrink-0" />
                        <div>
                          <div className="font-semibold text-indigo-900 flex items-center gap-1.5">
                            <span>{isRtl ? "PDF نصي (متوافق مع ATS)" : "Selectable PDF (ATS)"}</span>
                            <span className="text-[9px] bg-emerald-100 text-emerald-700 px-1.5 py-0.2 rounded font-bold">
                              {isRtl ? "موصى به" : "Recommended"}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {isRtl ? "نص حقيقي قابل للتحديد والنسخ 100%" : "100% vector selectable text"}
                          </div>
                        </div>
                      </button>

                      <div className="h-px bg-slate-100 my-1" />

                      <button
                        type="button"
                        onClick={() => {
                          setIsExportMenuOpen(false);
                          onExportJSON();
                        }}
                        className="w-full px-3.5 py-2 text-start text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                      >
                        <FileCode className="w-4 h-4 text-slate-400 shrink-0" />
                        <div>
                          <div>{isRtl ? "تصدير بيانات JSON" : "Export JSON Data"}</div>
                          <div className="text-[10px] text-slate-400">{isRtl ? "نسخ احتياطي للبيانات" : "Backup your resume state"}</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsExportMenuOpen(false);
                          onExportText();
                        }}
                        className="w-full px-3.5 py-2 text-start text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                      >
                        <FileSpreadsheet className="w-4 h-4 text-slate-400 shrink-0" />
                        <div>
                          <div>{isRtl ? "نسخ كنص عادي" : "Copy Plain Text"}</div>
                          <div className="text-[10px] text-slate-400">{isRtl ? "نص لبوابات التوظيف" : "Plain text for job portals"}</div>
                        </div>
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
};

