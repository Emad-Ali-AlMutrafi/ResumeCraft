import React, { useState, useEffect } from "react";
import {
  X,
  FileText,
  Clock,
  Trash2,
  FolderOpen,
  Plus,
  RefreshCw,
  AlertCircle,
  LogIn,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import {
  saveResumeToCloud,
  fetchResumesFromCloud,
  deleteResumeFromCloud,
  CloudResumeRecord,
} from "../../lib/supabase";
import { ResumeData, ThemeConfig } from "../../types";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";

interface MyResumesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentResume: ResumeData;
  currentTheme: ThemeConfig;
  onLoadResume: (data: ResumeData, theme?: ThemeConfig) => void;
  onShowToast: (title: string, description: string, type?: "success" | "error" | "info") => void;
}

export const MyResumesModal: React.FC<MyResumesModalProps> = ({
  isOpen,
  onClose,
  currentResume,
  currentTheme,
  onLoadResume,
  onShowToast,
}) => {
  const { language, isRtl } = useLanguage();
  const { user, openAuthModal } = useAuth();

  const [resumes, setResumes] = useState<CloudResumeRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [resumeTitle, setResumeTitle] = useState<string>(
    currentResume.personalInfo.fullName
      ? `${currentResume.personalInfo.fullName} - Resume`
      : "My Resume"
  );

  useEffect(() => {
    if (isOpen) {
      if (user) {
        loadResumes();
      } else {
        setResumes([]);
      }
      setResumeTitle(
        currentResume.personalInfo.fullName
          ? `${currentResume.personalInfo.fullName} - Resume`
          : "My Resume"
      );
    } else {
      if (!user) {
        setResumes([]);
      }
    }
  }, [isOpen, user]);

  const loadResumes = async () => {
    if (!user) {
      setResumes([]);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchResumesFromCloud(user.id);
      if (result.success) {
        setResumes(result.resumes);
      } else {
        setError(result.error || "Unable to load saved resumes at this time.");
      }
    } catch {
      setError(isRtl ? "تعذر تحميل السير الذاتية المحفوظة حالياً." : "Unable to load cloud resumes.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveCurrent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeTitle.trim()) return;

    setIsSaving(true);
    setError(null);
    try {
      const result = await saveResumeToCloud(
        resumeTitle.trim(),
        currentResume,
        currentTheme,
        language
      );

      if (result.success) {
        onShowToast(
          isRtl ? "تم الحفظ بنجاح" : "Resume Saved",
          isRtl ? "تم حفظ نسختك الحالية في حسابك بنجاح." : "Your resume has been saved to your account.",
          "success"
        );
        await loadResumes();
      } else {
        setError(isRtl ? "تعذر حفظ السيرة الذاتية. يرجى المحاولة مرة أخرى." : "Could not save resume. Please try again.");
      }
    } catch {
      setError(isRtl ? "حدث خطأ غير متوقع أثناء الحفظ." : "Unexpected error while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmed = window.confirm(
      isRtl
        ? "هل أنت متأكد من حذف هذه السيرة الذاتية؟"
        : "Are you sure you want to delete this saved resume?"
    );
    if (!confirmed) return;

    try {
      const result = await deleteResumeFromCloud(id);
      if (result.success) {
        setResumes((prev) => prev.filter((r) => r.id !== id));
        onShowToast(
          isRtl ? "تم الحذف" : "Resume Deleted",
          isRtl ? "تم حذف السيرة الذاتية بنجاح." : "Resume deleted successfully.",
          "info"
        );
      } else {
        onShowToast(
          isRtl ? "فشل الحذف" : "Delete Failed",
          result.error || "Could not delete resume.",
          "error"
        );
      }
    } catch {
      onShowToast(
        isRtl ? "خطأ" : "Error",
        isRtl ? "تعذر إتمام عملية الحذف." : "Could not complete deletion.",
        "error"
      );
    }
  };

  const handleLoad = (record: CloudResumeRecord) => {
    onLoadResume(record.resume_data, record.theme_config || undefined);
    onShowToast(
      isRtl ? "تم فتح السيرة الذاتية" : "Resume Loaded",
      isRtl
        ? `تم تحميل "${record.title}" إلى المحرر بنجاح.`
        : `Loaded "${record.title}" into the editor.`,
      "success"
    );
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden text-start"
        dir={isRtl ? "rtl" : "ltr"}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shadow-2xs">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isRtl ? "سيرتي الذاتية المحفوظة" : "My Resumes"}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isRtl
                  ? "إدارة وتحميل النسخ المحفوظة لسيرتك الذاتية"
                  : "Access and manage your cloud-saved resumes"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!user ? (
            /* Logged Out Prompt */
            <div className="text-center py-8 px-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto shadow-2xs">
                <LogIn className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">
                {isRtl ? "سجّل دخولك للوصول إلى سيرك المحفوظة" : "Sign in to access your saved resumes"}
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {isRtl
                  ? "قم بتسجيل الدخول أو إنشاء حساب جديد لحفظ سيرتك الذاتية في السحابة واسترجاعها في أي وقت ومن أي جهاز."
                  : "Create an account or sign in to save and access your resumes anytime from any device."}
              </p>
              <div className="pt-2 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openAuthModal("signin");
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors shadow-2xs"
                >
                  {isRtl ? "تسجيل الدخول" : "Sign In"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openAuthModal("signup");
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors"
                >
                  {isRtl ? "إنشاء حساب" : "Create Account"}
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Save Current Draft Section */}
              <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/90 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    {isRtl ? "حفظ النسخة الحالية إلى السحابة" : "Save Current Resume"}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {isRtl ? "سيتم حفظ البيانات والتنسيق المختار" : "Includes all sections & formatting"}
                  </span>
                </div>

                <form onSubmit={handleSaveCurrent} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={resumeTitle}
                    onChange={(e) => setResumeTitle(e.target.value)}
                    placeholder={isRtl ? "اسم السيرة الذاتية (مثال: سيرة مهندس برمجيات)" : "Resume title (e.g. Senior Software Engineer)"}
                    className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                  <button
                    type="submit"
                    disabled={isSaving || !resumeTitle.trim()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer shrink-0"
                  >
                    {isSaving ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>{isRtl ? "جارٍ الحفظ..." : "Saving..."}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>{isRtl ? "حفظ السيرة" : "Save Resume"}</span>
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Error Notice */}
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                  <button
                    type="button"
                    onClick={loadResumes}
                    className="underline text-red-800 font-semibold hover:text-red-950 ms-2"
                  >
                    {isRtl ? "إعادة المحاولة" : "Retry"}
                  </button>
                </div>
              )}

              {/* Resumes List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    {isRtl ? "السير المحفوظة" : "Saved Resumes"}
                  </h4>
                  <button
                    type="button"
                    onClick={loadResumes}
                    disabled={isLoading}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-medium inline-flex items-center gap-1 transition-colors"
                  >
                    <RefreshCw className={`w-3 h-3 ${isLoading ? "animate-spin" : ""}`} />
                    <span>{isRtl ? "تحديث" : "Refresh"}</span>
                  </button>
                </div>

                {isLoading ? (
                  <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-2">
                    <RefreshCw className="w-6 h-6 animate-spin text-indigo-600" />
                    <span className="text-xs">{isRtl ? "جارٍ جلب السير الذاتية..." : "Loading resumes..."}</span>
                  </div>
                ) : resumes.length === 0 ? (
                  <div className="py-10 text-center border-2 border-dashed border-slate-200 rounded-2xl p-6">
                    <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-700">
                      {isRtl ? "لا توجد سير ذاتية محفوظة بعد" : "No saved resumes found"}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1 max-w-xs mx-auto">
                      {isRtl
                        ? "استخدم حقل الحفظ أعلاه لتخزين نسختك الحالية في السحابة."
                        : "Use the box above to save your current resume and keep it safely backed up."}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5">
                    {resumes.map((record) => {
                      const templateName = record.theme_config?.templateId || "modern";
                      const dateStr = record.updated_at
                        ? new Date(record.updated_at).toLocaleDateString(
                            language === "ar" ? "ar-EG" : "en-US",
                            { year: "numeric", month: "short", day: "numeric" }
                          )
                        : "";

                      return (
                        <div
                          key={record.id}
                          className="p-3.5 rounded-xl border border-slate-200 hover:border-indigo-200 hover:bg-slate-50/60 transition-all flex items-center justify-between gap-3 group"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h5 className="font-semibold text-xs text-slate-900 truncate">
                                {record.title}
                              </h5>
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 capitalize">
                                {templateName}
                              </span>
                              {record.language && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-50 text-indigo-700 uppercase">
                                  {record.language}
                                </span>
                              )}
                            </div>
                            {dateStr && (
                              <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-1">
                                <Clock className="w-3 h-3" />
                                <span>
                                  {isRtl ? `آخر تحديث: ${dateStr}` : `Updated: ${dateStr}`}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleLoad(record)}
                              title={isRtl ? "فتح في المحرر" : "Load into Editor"}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-2xs transition-colors"
                            >
                              <FolderOpen className="w-3.5 h-3.5" />
                              <span>{isRtl ? "فتح" : "Open"}</span>
                            </button>

                            <button
                              type="button"
                              onClick={(e) => handleDelete(record.id, e)}
                              title={isRtl ? "حذف" : "Delete"}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between text-xs text-slate-500">
          <span>
            {user && (
              <>
                {isRtl
                  ? `${resumes.length} سيرة ذاتية محفوظة`
                  : `${resumes.length} saved resume${resumes.length === 1 ? "" : "s"}`}
              </>
            )}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-medium transition-colors"
          >
            {isRtl ? "إغلاق" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
};
