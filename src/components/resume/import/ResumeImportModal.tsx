import React, { useState, useEffect } from "react";
import { X, FileUp, Sparkles, Key, AlertCircle, ShieldCheck } from "lucide-react";
import { ResumeData } from "../../../types";
import { ExtractedResumePayload, ImportMode, ProcessingStepId } from "../../../services/resume-import/types";
import { uploadAndParseResume } from "../../../services/resume-import/clientApi";
import { applyImportedResume, isResumeDataEmpty } from "../../../services/resume-import/mergeLogic";
import { importTranslations, ImportTranslations } from "../../../services/resume-import/importI18n";
import { loadAIConfig } from "../../../lib/ai/aiClient";
import { isUntouchedDemoResume } from "../../../lib/resumeSafety";
import { useLanguage } from "../../../context/LanguageContext";
import { ResumeDropzone } from "./ResumeDropzone";
import { ImportProcessingState } from "./ImportProcessingState";
import { ImportReviewScreen } from "./ImportReviewScreen";

interface ResumeImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingResume?: ResumeData;
  currentResume?: ResumeData;
  onImportSuccess: (data: ResumeData, message: string) => void;
  onOpenAISettings: () => void;
  language?: "en" | "ar";
  isRtl?: boolean;
}

export const ResumeImportModal: React.FC<ResumeImportModalProps> = ({
  isOpen,
  onClose,
  existingResume,
  currentResume,
  onImportSuccess,
  onOpenAISettings,
  language: propLanguage,
  isRtl: propIsRtl,
}) => {
  const langContext = useLanguage();
  const language = propLanguage || (langContext.language as "en" | "ar") || "en";
  const isRtl = propIsRtl !== undefined ? propIsRtl : langContext.isRtl;
  const activeExistingResume = existingResume || currentResume!;
  const t: ImportTranslations = importTranslations[language] || importTranslations.en;

  // Modal Steps: "upload" | "processing" | "review"
  const [step, setStep] = useState<"upload" | "processing" | "review">("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [processingStep, setProcessingStep] = useState<ProcessingStepId>("reading");
  const [extractedData, setExtractedData] = useState<ExtractedResumePayload | null>(null);
  const [importMode, setImportMode] = useState<ImportMode>("new");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Check if existing resume has actual user content
  const hasExistingContent = Boolean(activeExistingResume && !isResumeDataEmpty(activeExistingResume) && !isUntouchedDemoResume(activeExistingResume));

  // Reset state whenever modal is opened
  useEffect(() => {
    if (isOpen) {
      setStep("upload");
      setSelectedFile(null);
      setProcessingStep("reading");
      setExtractedData(null);
      setErrorMessage(null);
      setImportMode(hasExistingContent ? "new" : "replace");
    }
  }, [isOpen, hasExistingContent]);

  if (!isOpen) return null;

  const currentAIConfig = loadAIConfig();
  const hasAIConfig = Boolean(currentAIConfig?.apiKey && currentAIConfig.apiKey.trim());

  // Handle file processing execution
  const handleStartExtraction = async () => {
    if (!selectedFile) return;
    if (!currentAIConfig || !hasAIConfig) {
      setErrorMessage(t.missingProviderDesc);
      return;
    }

    setErrorMessage(null);
    setStep("processing");
    setProcessingStep("reading");

    // Realistic visual stage progression
    setTimeout(() => {
      setProcessingStep("extracting");
    }, 450);

    setTimeout(() => {
      setProcessingStep("structuring");
    }, 900);

    try {
      const response = await uploadAndParseResume(
        selectedFile,
        currentAIConfig,
        language
      );

      if (!response.success || !response.data) {
        setStep("upload");
        setErrorMessage(
          response.error || "Failed to extract information from the resume."
        );
        return;
      }

      setProcessingStep("preparing");

      setTimeout(() => {
        setExtractedData(response.data!);
        setStep("review");
      }, 400);
    } catch (err: any) {
      console.error("Extraction error:", err);
      setStep("upload");
      setErrorMessage(err?.message || "An unexpected error occurred during extraction.");
    }
  };

  // Final confirmation to apply data to workspace
  const handleConfirmImport = (finalData: ResumeData) => {
    const merged = applyImportedResume(activeExistingResume, finalData, importMode);
    const successMsg =
      language === "ar"
        ? "تم استيراد بيانات السيرة الذاتية بنجاح وتحديث مساحة العمل."
        : "Resume data imported successfully and workspace updated.";

    onImportSuccess(merged, successMsg);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <div
        className={`bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200/80 w-full overflow-hidden flex flex-col transition-all duration-300 ${
          step === "review" ? "max-w-5xl h-[90vh]" : "max-w-xl max-h-[90vh]"
        }`}
      >
        {/* Header Bar */}
        <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 shrink-0">
              <FileUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">
                {step === "review" ? t.reviewTitle : t.modalTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {step === "review" ? t.reviewSubtitle : t.modalSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto">
          {/* STEP 1: Upload Step */}
          {step === "upload" && (
            <div className="p-6 space-y-6">
              {/* Missing Provider Alert */}
              {!hasAIConfig && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 space-y-3">
                  <div className="flex items-start gap-3">
                    <Key className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-xs space-y-1">
                      <p className="font-bold text-amber-950">
                        {t.missingProviderTitle}
                      </p>
                      <p className="text-amber-800 leading-relaxed">
                        {t.missingProviderDesc}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAISettings();
                    }}
                    className="w-full py-2 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors shadow-2xs"
                  >
                    {t.openAISettings}
                  </button>
                </div>
              )}

              {/* Error banner */}
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="flex-1">{errorMessage}</div>
                </div>
              )}

              {/* Dropzone Area */}
              <ResumeDropzone
                onFileSelected={(file) => {
                  setSelectedFile(file);
                  setErrorMessage(null);
                }}
                selectedFile={selectedFile}
                onClearFile={() => setSelectedFile(null)}
                t={t}
                isRtl={isRtl}
              />

              {/* Privacy Notice */}
              <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200/60">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t.privacyNotice}</span>
              </div>
            </div>
          )}

          {/* STEP 2: Processing Step */}
          {step === "processing" && (
            <div className="py-6">
              <ImportProcessingState
                currentStep={processingStep}
                fileName={selectedFile?.name || "resume.pdf"}
                t={t}
                isRtl={isRtl}
              />
            </div>
          )}

          {/* STEP 3: Review Step */}
          {step === "review" && extractedData && (
            <ImportReviewScreen
              extracted={extractedData}
              existingResume={activeExistingResume}
              hasExistingContent={hasExistingContent}
              mode={importMode}
              onChangeMode={setImportMode}
              onConfirmImport={handleConfirmImport}
              onStartOver={() => {
                setStep("upload");
                setExtractedData(null);
                setSelectedFile(null);
              }}
              onCancel={onClose}
              t={t}
              isRtl={isRtl}
            />
          )}
        </div>

        {/* Footer for Upload Step */}
        {step === "upload" && (
          <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
            >
              {t.actionCancel}
            </button>

            <button
              type="button"
              disabled={!selectedFile || !hasAIConfig}
              onClick={handleStartExtraction}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold shadow-md shadow-indigo-600/20 disabled:shadow-none transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.importButton}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
