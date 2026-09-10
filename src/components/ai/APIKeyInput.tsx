import React, { useState } from "react";
import { Eye, EyeOff, X, KeyRound, Check, Edit2, ShieldAlert } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { maskApiKey } from "../../lib/ai/providersConfig";

interface APIKeyInputProps {
  value: string; // The current raw key or newly entered key
  isStored: boolean; // Whether a key is already safely saved in session
  onChange: (newValue: string) => void;
  onClear: () => void;
  placeholder?: string;
  disabled?: boolean;
}

export const APIKeyInput: React.FC<APIKeyInputProps> = ({
  value,
  isStored,
  onChange,
  onClear,
  placeholder,
  disabled = false,
}) => {
  const { t, isRtl } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);
  const [isEditingStored, setIsEditingStored] = useState(!isStored);

  // If a key is stored and the user hasn't explicitly clicked "Change", show the safe masked view
  if (isStored && !isEditingStored) {
    const safeDisplay = maskApiKey(value);

    return (
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-slate-700">
          {t.aiApiKeyLabel}
        </label>
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center justify-between px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-700">
            <div className="flex items-center gap-2">
              <KeyRound className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="tracking-wider">{safeDisplay}</span>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-sans font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
              <Check className="w-3 h-3" />
              {isRtl ? "مخزن محلياً" : "Saved"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsEditingStored(true)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
            title={t.aiApiKeyChange}
          >
            <Edit2 className="w-3 h-3 text-slate-500" />
            <span>{t.aiApiKeyChange}</span>
          </button>

          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center justify-center p-2 rounded-lg border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-600 transition-colors"
            title={t.aiApiKeyClear}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[11px] text-slate-400">
          {t.aiApiKeyMaskedNotice}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor="ai-api-key-input" className="block text-xs font-semibold text-slate-700">
          {t.aiApiKeyLabel} <span className="text-rose-500">*</span>
        </label>
        {isStored && (
          <button
            type="button"
            onClick={() => setIsEditingStored(false)}
            className="text-[11px] text-indigo-600 hover:text-indigo-700 font-medium underline"
          >
            {isRtl ? "إلغاء التعديل والاحتفاظ بالمفتاح الحالي" : "Cancel & keep saved key"}
          </button>
        )}
      </div>

      <div className="relative flex items-center">
        <input
          id="ai-api-key-input"
          type={isVisible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || t.aiApiKeyPlaceholder}
          disabled={disabled}
          autoComplete="off"
          spellCheck="false"
          className="w-full ps-3 pe-20 py-2 bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg text-xs font-mono placeholder:text-slate-400 placeholder:font-sans text-slate-800 transition-all outline-hidden"
        />

        <div className="absolute end-1.5 flex items-center gap-1">
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors"
              title={t.aiApiKeyClear}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsVisible(!isVisible)}
            className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors"
            title={isVisible ? t.aiApiKeyHide : t.aiApiKeyShow}
          >
            {isVisible ? (
              <EyeOff className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      <p className="text-[11px] text-slate-400">
        {t.aiApiKeyMaskedNotice}
      </p>
    </div>
  );
};
