import React from "react";
import { Check, Loader2, Sparkles, FileText, AlertTriangle } from "lucide-react";
import { ProcessingStepId } from "../../../services/resume-import/types";
import { ImportTranslations } from "../../../services/resume-import/importI18n";

interface ImportProcessingStateProps {
  currentStep: ProcessingStepId;
  fileName: string;
  isScanned?: boolean;
  t: ImportTranslations;
  isRtl: boolean;
}

export const ImportProcessingState: React.FC<ImportProcessingStateProps> = ({
  currentStep,
  fileName,
  isScanned = false,
  t,
  isRtl,
}) => {
  const stepList: { id: ProcessingStepId; label: string }[] = [
    { id: "reading", label: t.stepReading },
    { id: "extracting", label: t.stepExtracting },
    { id: "structuring", label: t.stepStructuring },
    { id: "preparing", label: t.stepPreparing },
  ];

  const currentIdx = stepList.findIndex((s) => s.id === currentStep);

  return (
    <div className="py-8 px-4 sm:px-8 max-w-md mx-auto text-center">
      {/* Animated Glowing Icon Header */}
      <div className="relative w-16 h-16 mx-auto mb-5 flex items-center justify-center">
        <div className="absolute inset-0 rounded-2xl bg-indigo-500/10 animate-ping opacity-75" />
        <div className="relative w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20">
          <Sparkles className="w-8 h-8 animate-pulse" />
        </div>
      </div>

      <h3 className="text-lg font-bold text-slate-900 mb-1">
        {t.analyzingTitle}
      </h3>
      <p className="text-xs text-slate-500 max-w-xs mx-auto mb-6">
        {fileName}
      </p>

      {/* Indeterminate Progress Bar */}
      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mb-8 relative">
        <div className="bg-indigo-600 h-full w-1/3 rounded-full animate-indeterminate" />
      </div>

      {/* Scanned Document Notice */}
      {isScanned && (
        <div className="mb-6 p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-start flex items-start gap-2.5 text-xs text-amber-800">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p>{t.scannedNotice}</p>
        </div>
      )}

      {/* Clean Sequential Progress Steps */}
      <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-4 text-start space-y-3">
        {stepList.map((step, idx) => {
          const isDone = idx < currentIdx;
          const isCurrent = idx === currentIdx;
          const isPending = idx > currentIdx;

          return (
            <div
              key={step.id}
              className={`flex items-center gap-3 transition-opacity duration-300 ${
                isPending ? "opacity-40" : "opacity-100"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-colors ${
                  isDone
                    ? "bg-emerald-600 text-white"
                    : isCurrent
                    ? "bg-indigo-600 text-white shadow-2xs"
                    : "bg-slate-200 text-slate-500"
                }`}
              >
                {isDone ? (
                  <Check className="w-3 h-3 stroke-[2.5]" />
                ) : isCurrent ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                )}
              </div>

              <span
                className={`text-xs font-medium ${
                  isCurrent
                    ? "text-indigo-900 font-semibold"
                    : isDone
                    ? "text-slate-700"
                    : "text-slate-400"
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
