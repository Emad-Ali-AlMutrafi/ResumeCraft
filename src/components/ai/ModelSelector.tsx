import React, { useState } from "react";
import { AIProviderId } from "../../lib/ai/types";
import { AI_PROVIDERS } from "../../lib/ai/providersConfig";
import { Cpu, ChevronDown, Check, Edit3 } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface ModelSelectorProps {
  provider: AIProviderId;
  selectedModel: string;
  onChangeModel: (model: string) => void;
  disabled?: boolean;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  provider,
  selectedModel,
  onChangeModel,
  disabled = false,
}) => {
  const { t, isRtl } = useLanguage();
  const providerMeta = AI_PROVIDERS[provider];
  const [isCustomMode, setIsCustomMode] = useState<boolean>(() => {
    // If selectedModel is not in the preset list, start in custom input mode
    return !providerMeta.models.some((m) => m.id === selectedModel);
  });

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === "__custom__") {
      setIsCustomMode(true);
    } else {
      setIsCustomMode(false);
      onChangeModel(val);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor="ai-model-selector" className="block text-xs font-semibold text-slate-700">
          {t.aiModelLabel} <span className="text-rose-500">*</span>
        </label>
        <button
          type="button"
          onClick={() => setIsCustomMode(!isCustomMode)}
          className="text-[11px] text-indigo-600 hover:text-indigo-700 font-medium inline-flex items-center gap-1"
        >
          <Edit3 className="w-3 h-3" />
          <span>{isCustomMode ? (isRtl ? "اختيار من القائمة" : "Pick from presets") : (isRtl ? "إدخال يدوي" : "Custom Model")}</span>
        </button>
      </div>

      {!isCustomMode ? (
        <div className="relative">
          <select
            id="ai-model-selector"
            value={selectedModel}
            disabled={disabled}
            onChange={handleSelectChange}
            className="w-full appearance-none ps-3 pe-8 py-2 bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg text-xs font-medium text-slate-800 transition-all outline-hidden cursor-pointer disabled:opacity-60"
          >
            {providerMeta.models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name} {model.badge ? `(${model.badge})` : ""}
              </option>
            ))}
            <option value="__custom__">
              {isRtl ? "✍️ إدخال اسم نموذج مخصص..." : "✍️ Enter custom model ID..."}
            </option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute end-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      ) : (
        <div className="space-y-1">
          <input
            id="ai-model-selector-custom"
            type="text"
            value={selectedModel}
            onChange={(e) => onChangeModel(e.target.value)}
            disabled={disabled}
            placeholder={t.aiModelCustomPlaceholder}
            className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg text-xs font-mono text-slate-800 transition-all outline-hidden"
          />
          <p className="text-[10px] text-slate-400">
            {isRtl
              ? "اكتب معرّف النموذج المدعوم من نقطة نهاية المزود (مثل: deepseek-chat أو llama-3.3-70b)"
              : "Specify any model identifier supported by your endpoint."}
          </p>
        </div>
      )}
    </div>
  );
};
