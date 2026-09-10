import React from "react";
import { Play, RefreshCw, CheckCircle2, AlertTriangle } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface TestConnectionButtonProps {
  isTesting: boolean;
  testResult: {
    success: boolean;
    message: string;
    latencyMs?: number;
  } | null;
  onTest: () => void;
  disabled?: boolean;
}

export const TestConnectionButton: React.FC<TestConnectionButtonProps> = ({
  isTesting,
  testResult,
  onTest,
  disabled = false,
}) => {
  const { t, isRtl } = useLanguage();

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onTest}
          disabled={disabled || isTesting}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-800 text-xs font-semibold shadow-2xs transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isTesting ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 text-indigo-600 animate-spin" />
              <span>{t.aiTestingBtn}</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-slate-600" />
              <span>{t.aiTestConnectionBtn}</span>
            </>
          )}
        </button>
      </div>

      {testResult && (
        <div
          role="alert"
          className={`p-2.5 rounded-lg border text-xs flex items-start gap-2 ${
            testResult.success
              ? "bg-emerald-50/80 border-emerald-200 text-emerald-800"
              : "bg-rose-50/80 border-rose-200 text-rose-800"
          }`}
        >
          {testResult.success ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}

          <div className="flex-1">
            <div className="font-semibold text-xs">
              {testResult.success
                ? (t.aiTestSuccessMsg || (isRtl ? "تم الاتصال بنجاح" : "Connection Successful"))
                : (isRtl ? "فشل الاتصال" : "Connection Failed")}
            </div>
            {testResult.latencyMs !== undefined && testResult.success && (
              <div className="text-[11px] text-emerald-600 mt-0.5">
                {isRtl
                  ? `زمن الاستجابة: ${testResult.latencyMs} ملّي ثانية`
                  : `Response latency: ${testResult.latencyMs}ms`}
              </div>
            )}
            {!testResult.success && testResult.message && (
              <div className="text-[11.5px] text-rose-700 mt-1 font-normal leading-relaxed">
                {testResult.message}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
