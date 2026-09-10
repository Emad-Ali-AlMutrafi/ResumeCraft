import React from "react";
import { AIProviderId } from "../../lib/ai/types";
import { AI_PROVIDERS } from "../../lib/ai/providersConfig";
import { Sparkles, Bot, Globe, Cpu } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface ProviderSelectorProps {
  selectedProvider: AIProviderId;
  onSelectProvider: (provider: AIProviderId) => void;
  disabled?: boolean;
}

export const ProviderSelector: React.FC<ProviderSelectorProps> = ({
  selectedProvider,
  onSelectProvider,
  disabled = false,
}) => {
  const { t } = useLanguage();

  const getProviderIcon = (id: AIProviderId) => {
    switch (id) {
      case "openai":
        return <Bot className="w-4 h-4 text-emerald-600 shrink-0" />;
      case "gemini":
        return <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />;
      case "custom":
        return <Globe className="w-4 h-4 text-amber-600 shrink-0" />;
    }
  };

  const getProviderLabel = (id: AIProviderId) => {
    switch (id) {
      case "openai":
        return t.aiOpenAiLabel;
      case "gemini":
        return t.aiGeminiLabel;
      case "custom":
        return t.aiCustomLabel;
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700">
        {t.aiProviderSelectLabel}
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {(Object.keys(AI_PROVIDERS) as AIProviderId[]).map((id) => {
          const providerMeta = AI_PROVIDERS[id];
          const isSelected = selectedProvider === id;

          return (
            <button
              key={id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectProvider(id)}
              className={`p-3 rounded-xl border text-start transition-all relative flex flex-col justify-between ${
                isSelected
                  ? "border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20 shadow-xs"
                  : "border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300"
              } ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                    isSelected ? "bg-white shadow-2xs border border-indigo-100" : "bg-slate-100"
                  }`}>
                    {getProviderIcon(id)}
                  </div>
                  <span className="text-xs font-bold text-slate-900">
                    {getProviderLabel(id)}
                  </span>
                </div>

                {isSelected && (
                  <span className="w-2 h-2 rounded-full bg-indigo-600" />
                )}
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                {providerMeta.tagline}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
