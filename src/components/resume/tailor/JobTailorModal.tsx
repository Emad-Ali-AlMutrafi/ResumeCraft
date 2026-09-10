import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  X,
  Check,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  FileText,
  Building2,
  Briefcase,
  ChevronRight,
  SlidersHorizontal,
  PlusCircle,
  Eye,
  Trash2,
  Bot,
  Settings,
} from "lucide-react";
import { ResumeData, JobDescription, JobAnalysis, ResumeSuggestion } from "../../../types";
import { useLanguage } from "../../../context/LanguageContext";
import {
  analyzeJobDescription,
  applySuggestionToResume,
  applyAllApprovedSuggestions,
} from "../../../lib/tailor/analysisEngine";
import { SAMPLE_JOB_EN, SAMPLE_JOB_AR } from "./sampleJd";
import { loadAIConfig, apiAnalyzeJob } from "../../../lib/ai/aiClient";
import { AI_PROVIDERS } from "../../../lib/ai/providersConfig";
import { AIProviderConfig } from "../../../lib/ai/types";

interface JobTailorModalProps {
  isOpen: boolean;
  onClose: () => void;
  resume: ResumeData;
  onUpdateResume: (newResume: ResumeData) => void;
  onShowToast?: (title: string, desc: string, type?: "success" | "info" | "warning") => void;
  onOpenAISettings?: () => void;
}

export const JobTailorModal: React.FC<JobTailorModalProps> = ({
  isOpen,
  onClose,
  resume,
  onUpdateResume,
  onShowToast,
  onOpenAISettings,
}) => {
  const { t, isRtl, language } = useLanguage();

  // Active AI Configuration (BYOK)
  const [aiConfig, setAiConfig] = useState<AIProviderConfig | null>(null);

  // Form State
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [analysis, setAnalysis] = useState<JobAnalysis | null>(null);
  const [usedProviderName, setUsedProviderName] = useState<string | null>(null);

  // Active Category Filter for Results
  const [activeCategory, setActiveCategory] = useState<"all" | "summary" | "experience" | "skills">("all");

  // Sync AI configuration when modal opens
  useEffect(() => {
    if (isOpen) {
      const cfg = loadAIConfig();
      setAiConfig(cfg && cfg.apiKey ? cfg : null);
    }
  }, [isOpen]);

  // Reset form when modal opens if needed or keep existing analysis
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isAnalyzing) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isAnalyzing, onClose]);

  // Handle Loading Step Messages
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isAnalyzing) {
      setAnalysisStep(0);
      timer = setInterval(() => {
        setAnalysisStep((prev) => (prev < 2 ? prev + 1 : prev));
      }, 400);
    }
    return () => clearInterval(timer);
  }, [isAnalyzing]);

  if (!isOpen) return null;

  const handlePasteSample = () => {
    const sample = language === "ar" ? SAMPLE_JOB_AR : SAMPLE_JOB_EN;
    setJobTitle(sample.title);
    setCompany(sample.company);
    setDescription(sample.description);
    setFormError(null);
  };

  const handleClearForm = () => {
    setJobTitle("");
    setCompany("");
    setDescription("");
    setFormError(null);
  };

  const handleStartAnalysis = async (forceSampleSimulation: boolean = false) => {
    const trimmed = description.trim();
    if (!trimmed) {
      setFormError(t.jdEmptyError);
      return;
    }
    if (trimmed.length < 40) {
      setFormError(t.jdTooShortError);
      return;
    }

    const currentConfig = loadAIConfig();
    const hasConfiguredAI = !!(currentConfig && currentConfig.apiKey && currentConfig.apiKey.trim());

    if (!hasConfiguredAI && !forceSampleSimulation) {
      setFormError("AI_NOT_CONFIGURED");
      return;
    }

    setFormError(null);
    setIsAnalyzing(true);

    try {
      const jobInput: JobDescription = {
        title: jobTitle.trim() || undefined,
        company: company.trim() || undefined,
        description: trimmed,
      };

      if (hasConfiguredAI && !forceSampleSimulation && currentConfig) {
        const provMeta = AI_PROVIDERS[currentConfig.provider];
        setUsedProviderName(`${provMeta?.name || currentConfig.provider} (${currentConfig.model})`);
        const result = await apiAnalyzeJob(resume, jobInput, currentConfig, language);
        setAnalysis(result);
      } else {
        setUsedProviderName(isRtl ? "محاكاة نموذجية سريعة" : "Sample Demo Simulation");
        const result = await analyzeJobDescription(jobInput, resume, isRtl);
        setAnalysis(result);
      }
    } catch (err: any) {
      console.error("AI Analysis error:", err);
      const friendlyMsg = err?.message || t.analysisError;
      setFormError(friendlyMsg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Apply a single suggestion
  const handleApplySuggestion = (suggestion: ResumeSuggestion) => {
    if (!analysis) return;

    // Apply change to resume data
    const updated = applySuggestionToResume(resume, suggestion);
    onUpdateResume(updated);

    // Mark suggestion as applied in modal local state
    setAnalysis({
      ...analysis,
      suggestions: analysis.suggestions.map((s) =>
        s.id === suggestion.id ? { ...s, status: "applied" } : s
      ),
    });

    if (onShowToast) {
      onShowToast(
        isRtl ? "تم تطبيق التعديل" : "Suggestion Applied",
        isRtl
          ? "تم تحديث محتوى سيرتك الذاتية وتطبيق التغيير فوراً."
          : "Your resume has been updated with the approved revision.",
        "success"
      );
    }
  };

  // Dismiss a single suggestion
  const handleDismissSuggestion = (suggestionId: string) => {
    if (!analysis) return;
    setAnalysis({
      ...analysis,
      suggestions: analysis.suggestions.map((s) =>
        s.id === suggestionId ? { ...s, status: "dismissed" } : s
      ),
    });
  };

  // Apply all pending suggestions
  const handleApplyAllApproved = () => {
    if (!analysis) return;

    const pendingSuggestions = analysis.suggestions.filter(
      (s) => s.status === "pending" && !s.isMissingRequirement
    );

    if (pendingSuggestions.length === 0) return;

    const { updatedResume, appliedCount } = applyAllApprovedSuggestions(
      resume,
      analysis.suggestions
    );

    onUpdateResume(updatedResume);

    // Update state to reflect all applied
    setAnalysis({
      ...analysis,
      suggestions: analysis.suggestions.map((s) =>
        s.status === "pending" && !s.isMissingRequirement
          ? { ...s, status: "applied" }
          : s
      ),
    });

    if (onShowToast) {
      onShowToast(
        isRtl ? "تم تطبيق كافة التعديلات" : "All Approved Changes Applied",
        isRtl
          ? `تم تحديث سيرتك الذاتية بنجاح وتطبيق ${appliedCount} مقترحاً.`
          : `Applied ${appliedCount} suggestions directly to your resume.`,
        "success"
      );
    }
  };

  const handleReAnalyze = () => {
    setAnalysis(null);
    setFormError(null);
  };

  // Filtered suggestions list
  const filteredSuggestions = analysis
    ? analysis.suggestions.filter((s) =>
        activeCategory === "all" ? true : s.category === activeCategory
      )
    : [];

  const pendingActionableCount = analysis
    ? analysis.suggestions.filter((s) => s.status === "pending" && !s.isMissingRequirement).length
    : 0;

  const appliedCount = analysis
    ? analysis.suggestions.filter((s) => s.status === "applied").length
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tailor-modal-title"
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => !isAnalyzing && onClose()}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Dialog Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="relative bg-white rounded-2xl shadow-2xl border border-slate-200/90 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden z-10"
      >
        {/* Sticky Header */}
        <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 shadow-2xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="tailor-modal-title"
                  className="text-base sm:text-lg font-bold text-slate-900 tracking-tight"
                >
                  {t.tailorModalTitle}
                </h2>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                  AI Match
                </span>
              </div>
              <p className="text-xs text-slate-500 line-clamp-1 sm:line-clamp-none mt-0.5">
                {t.tailorModalDesc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {aiConfig && aiConfig.apiKey ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAISettings?.();
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 transition-colors"
                title={t.aiSettingsTooltip}
              >
                <Bot className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>{AI_PROVIDERS[aiConfig.provider]?.name || "AI"}</span>
                <span className="text-slate-400">·</span>
                <span className="font-mono text-[10px]">{aiConfig.model}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              </button>
            ) : (
              onOpenAISettings && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAISettings();
                  }}
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100 transition-colors"
                >
                  <Bot className="w-3.5 h-3.5 text-amber-600" />
                  <span>{t.aiConfigureProviderBtn}</span>
                </button>
              )
            )}

            <button
              type="button"
              onClick={onClose}
              disabled={isAnalyzing}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-50"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6 space-y-6">
          {!analysis ? (
            /* ================= VIEW 1: JOB DESCRIPTION INPUT ================= */
            <div className="space-y-5">
              {/* Context Info Banner */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-600 space-y-1">
                  <p className="font-semibold text-slate-800">
                    {isRtl ? "مطابقة ذكية مع الحفاظ التام على الحقيقة" : "Smart Matching with High Data Integrity"}
                  </p>
                  <p className="leading-relaxed">
                    {t.dataIntegrityNotice}
                  </p>
                </div>
              </div>

              {/* Optional Job Title & Company Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    <span>{t.jobTitleOptionalLabel}</span>
                  </label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder={t.jobTitleOptionalPlaceholder}
                    disabled={isAnalyzing}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>{t.companyOptionalLabel}</span>
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={t.companyOptionalPlaceholder}
                    disabled={isAnalyzing}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Job Description Textarea */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    <span>{t.jobDescriptionLabel}</span>
                    <span className="text-rose-500 font-bold">*</span>
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePasteSample}
                      disabled={isAnalyzing}
                      className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800 hover:underline transition-colors"
                    >
                      {t.pasteSampleJdBtn}
                    </button>
                    {description.length > 0 && (
                      <>
                        <span className="text-slate-300">•</span>
                        <button
                          type="button"
                          onClick={handleClearForm}
                          disabled={isAnalyzing}
                          className="text-[11px] font-medium text-slate-400 hover:text-rose-600 transition-colors"
                        >
                          {t.clearJdBtn}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="relative">
                  <textarea
                    rows={8}
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder={t.jobDescriptionPlaceholder}
                    disabled={isAnalyzing}
                    dir="auto"
                    className="w-full text-xs leading-relaxed p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white placeholder:text-slate-400 font-mono resize-y"
                  />
                  <div className="absolute bottom-2.5 end-3 text-[10px] text-slate-400 pointer-events-none bg-white/90 px-1 rounded">
                    {description.length} {t.charactersCount}
                  </div>
                </div>

                {/* AI Provider Not Configured Warning Banner */}
                {(!aiConfig || !aiConfig.apiKey || formError === "AI_NOT_CONFIGURED") && (
                  <div className="p-4 rounded-xl border border-amber-200/90 bg-amber-50/70 text-xs text-amber-900 space-y-2.5">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <div className="font-bold text-xs text-amber-950">
                          {t.aiProviderNotConfiguredTitle}
                        </div>
                        <p className="text-[11px] text-amber-800 leading-relaxed">
                          {t.aiProviderNotConfiguredDesc}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1 ps-6.5">
                      {onOpenAISettings && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenAISettings();
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors shadow-2xs"
                        >
                          <Bot className="w-3.5 h-3.5" />
                          <span>{t.aiConfigureProviderBtn}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleStartAnalysis(true)}
                        disabled={isAnalyzing}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100/60 text-amber-900 text-xs font-medium transition-colors"
                      >
                        <span>{t.aiUseMockModeBtn}</span>
                      </button>
                    </div>
                  </div>
                )}

                {formError && formError !== "AI_NOT_CONFIGURED" && (
                  <div className="mt-2 p-3 rounded-xl border border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold">{isRtl ? "فشل التحليل" : "Analysis Error"}</div>
                        <div className="text-[11px] text-rose-700 mt-0.5">{formError}</div>
                      </div>
                    </div>
                    {onOpenAISettings && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAISettings();
                        }}
                        className="text-[11px] font-semibold text-rose-800 underline hover:text-rose-950 shrink-0"
                      >
                        {t.aiSettingsBtn}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* ================= VIEW 2: ANALYSIS RESULTS ================= */
            <div className="space-y-6">
              {/* Header Match Score Summary */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-slate-50 to-indigo-50/40 border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {t.resumeMatchScore}
                    </span>
                    {analysis.jobInfo.title && (
                      <span className="text-xs text-slate-600 font-medium">
                        — <bdi>{analysis.jobInfo.title}</bdi>
                        {analysis.jobInfo.company ? ` (${analysis.jobInfo.company})` : ""}
                      </span>
                    )}
                    {usedProviderName && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                        <Bot className="w-3 h-3 text-indigo-600" />
                        <span>{usedProviderName}</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600">
                    {isRtl
                      ? `تم فحص وتدقيق سيرتك الذاتية مقابل متطلبات الدور الوظيفي.`
                      : `Evaluated against job requirements and technical keywords.`}
                  </p>
                </div>

                {/* Match Score Badge */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-end">
                    <div className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                      {analysis.matchScore}%
                    </div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
                      {t.matchScoreLabel}
                    </div>
                  </div>

                  {/* Progress Bar Circle / Pill */}
                  <div className="w-16 h-2 bg-slate-200 rounded-full overflow-hidden hidden sm:block">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all duration-700"
                      style={{ width: `${analysis.matchScore}%` }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleReAnalyze}
                    className="ms-2 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-white text-slate-600 text-xs font-medium transition-colors"
                  >
                    {t.reAnalyzeBtn}
                  </button>
                </div>
              </div>

              {/* Keyword Analysis: Matched vs Missing */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Matched Keywords */}
                <div className="p-3.5 rounded-xl border border-emerald-100 bg-emerald-50/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <h4 className="text-xs font-bold text-emerald-950">
                        {t.matchingSkillsTitle}
                      </h4>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                      {analysis.matchingKeywords.length}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    {t.matchingSkillsSubtitle}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {analysis.matchingKeywords.length > 0 ? (
                      analysis.matchingKeywords.map((kw, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-white border border-emerald-200 text-emerald-800 shadow-2xs"
                        >
                          <Check className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                          <bdi>{kw}</bdi>
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400 italic">
                        {isRtl ? "لم يتم رصد كلمات مفتاحية شائعة متطابقة." : "No explicit keyword overlap detected."}
                      </span>
                    )}
                  </div>
                </div>

                {/* Missing / Underrepresented Keywords */}
                <div className="p-3.5 rounded-xl border border-amber-200/70 bg-amber-50/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                      <h4 className="text-xs font-bold text-amber-950">
                        {t.missingKeywordsTitle}
                      </h4>
                    </div>
                    <span className="text-[11px] font-bold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-full">
                      {analysis.missingKeywords.length}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    {t.missingKeywordsSubtitle}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {analysis.missingKeywords.length > 0 ? (
                      analysis.missingKeywords.slice(0, 8).map((kw, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-white border border-amber-200 text-amber-800 shadow-2xs"
                        >
                          <bdi>{kw}</bdi>
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-emerald-600 font-medium">
                        {isRtl ? "تغطية ممتازة لكافة متطلبات الوظيفة!" : "Great coverage of all major role keywords!"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Suggested Improvements Section */}
              <div className="space-y-3 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <span>{t.suggestedImprovementsTitle}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200/60">
                        {analysis.suggestions.length}
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {t.suggestedImprovementsSubtitle}
                    </p>
                  </div>

                  {/* Category Filter Tabs */}
                  <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => setActiveCategory("all")}
                      className={`px-2 py-1 rounded-md transition-all ${
                        activeCategory === "all"
                          ? "bg-white text-slate-900 shadow-2xs font-bold"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {isRtl ? "الكل" : "All"} ({analysis.suggestions.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveCategory("summary")}
                      className={`px-2 py-1 rounded-md transition-all ${
                        activeCategory === "summary"
                          ? "bg-white text-slate-900 shadow-2xs font-bold"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {t.categorySummary}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveCategory("experience")}
                      className={`px-2 py-1 rounded-md transition-all ${
                        activeCategory === "experience"
                          ? "bg-white text-slate-900 shadow-2xs font-bold"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {t.categoryExperience}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveCategory("skills")}
                      className={`px-2 py-1 rounded-md transition-all ${
                        activeCategory === "skills"
                          ? "bg-white text-slate-900 shadow-2xs font-bold"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {t.categorySkills}
                    </button>
                  </div>
                </div>

                {/* Suggestions List */}
                <div className="space-y-3.5">
                  {filteredSuggestions.length > 0 ? (
                    filteredSuggestions.map((sug) => {
                      const isApplied = sug.status === "applied";
                      const isDismissed = sug.status === "dismissed";

                      return (
                        <div
                          key={sug.id}
                          className={`p-4 rounded-xl border transition-all ${
                            isApplied
                              ? "bg-emerald-50/30 border-emerald-200"
                              : isDismissed
                              ? "bg-slate-50/60 border-slate-200 opacity-60"
                              : "bg-white border-slate-200/90 shadow-2xs hover:border-slate-300"
                          }`}
                        >
                          {/* Card Top Meta */}
                          <div className="flex items-center justify-between gap-2 mb-2.5">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                {sug.category === "summary"
                                  ? t.categorySummary
                                  : sug.category === "experience"
                                  ? t.categoryExperience
                                  : t.categorySkills}
                              </span>

                              {sug.requiresVerification && (
                                <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full">
                                  {t.verifyBeforeAddingLabel}
                                </span>
                              )}

                              {sug.isMissingRequirement && (
                                <span className="text-[10px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                                  {t.notCurrentlyFoundLabel}
                                </span>
                              )}
                            </div>

                            {/* Status Badge */}
                            <div>
                              {isApplied && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                                  <Check className="w-3 h-3 stroke-[3]" />
                                  <span>{t.appliedBadge}</span>
                                </span>
                              )}
                              {isDismissed && (
                                <span className="text-[11px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                                  {t.dismissedBadge}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Reason / Context */}
                          <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                            {sug.reason}
                          </p>

                          {/* Comparison Box (if currentText exists) */}
                          {sug.currentText && (
                            <div className="space-y-2 mb-3.5">
                              {/* Current text */}
                              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                  {t.currentVersionLabel}:
                                </div>
                                <div className="line-through decoration-slate-400/80 opacity-80 leading-relaxed">
                                  <bdi>{sug.currentText}</bdi>
                                </div>
                              </div>

                              {/* Suggested text */}
                              <div className="p-2.5 rounded-lg bg-indigo-50/50 border border-indigo-200/80 text-xs text-indigo-950 font-medium">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 mb-1">
                                  {t.suggestedVersionLabel}:
                                </div>
                                <div className="leading-relaxed">
                                  <bdi>{sug.suggestedText}</bdi>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* For Skills addition without prior text */}
                          {!sug.currentText && !sug.isMissingRequirement && (
                            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 font-semibold mb-3 flex items-center justify-between">
                              <span className="text-slate-500 font-normal">
                                {isRtl ? "المهارة المقترحة:" : "Suggested skill to add:"}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold">
                                <bdi>{sug.suggestedText}</bdi>
                              </span>
                            </div>
                          )}

                          {/* Action Buttons for this card */}
                          {!isApplied && !isDismissed && !sug.isMissingRequirement && (
                            <div className="flex items-center gap-2 justify-end pt-1">
                              <button
                                type="button"
                                onClick={() => handleDismissSuggestion(sug.id)}
                                className="px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                              >
                                {t.dismissSuggestionBtn}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleApplySuggestion(sug)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-2xs"
                              >
                                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                <span>{t.applySuggestionBtn}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      {t.noSuggestionsLeftMsg}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="px-5 py-3.5 sm:px-6 sm:py-4 bg-slate-50 border-t border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          {!analysis ? (
            /* Input View Footer */
            <div className="flex items-center justify-between w-full">
              <button
                type="button"
                onClick={onClose}
                disabled={isAnalyzing}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-200/60 transition-colors"
              >
                {t.cancelBtn}
              </button>

              <button
                type="button"
                onClick={() => handleStartAnalysis(false)}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-sm hover:shadow disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>{t.aiAnalyzingState}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>{t.analyzeJobBtn}</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            /* Results View Footer */
            <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-3">
              <div className="text-xs text-slate-500">
                {pendingActionableCount > 0 ? (
                  <span>
                    {pendingActionableCount} {isRtl ? "مقترحات بانتظار الاعتماد" : "pending revisions"}
                  </span>
                ) : (
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t.allChangesAppliedMsg}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 ms-auto">
                {pendingActionableCount > 0 && (
                  <button
                    type="button"
                    onClick={handleApplyAllApproved}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-sm hover:shadow"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>{t.applyAllApprovedBtn}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  {t.doneBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
