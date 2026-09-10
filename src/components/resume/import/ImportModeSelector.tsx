import React from "react";
import { PlusCircle, GitMerge, Replace, Check } from "lucide-react";
import { ImportMode } from "../../../services/resume-import/types";
import { ImportTranslations } from "../../../services/resume-import/importI18n";

interface ImportModeSelectorProps {
  mode: ImportMode;
  onChangeMode: (mode: ImportMode) => void;
  t: ImportTranslations;
  isRtl: boolean;
}

export const ImportModeSelector: React.FC<ImportModeSelectorProps> = ({
  mode,
  onChangeMode,
  t,
  isRtl,
}) => {
  const options: {
    id: ImportMode;
    title: string;
    description: string;
    icon: React.ElementType;
    badge?: string;
  }[] = [
    {
      id: "new",
      title: t.modeNewTitle,
      description: t.modeNewDesc,
      icon: PlusCircle,
      badge: "Default / Safe",
    },
    {
      id: "merge",
      title: t.modeMergeTitle,
      description: t.modeMergeDesc,
      icon: GitMerge,
      badge: "Smart Deduplication",
    },
    {
      id: "replace",
      title: t.modeReplaceTitle,
      description: t.modeReplaceDesc,
      icon: Replace,
    },
  ];

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-semibold text-slate-700">
        {t.modeSectionTitle}
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {options.map((opt) => {
          const isSelected = mode === opt.id;
          const Icon = opt.icon;

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeMode(opt.id)}
              className={`text-start p-3 rounded-xl border transition-all relative flex flex-col justify-between ${
                isSelected
                  ? "border-indigo-600 bg-indigo-50/50 shadow-2xs ring-2 ring-indigo-500/20"
                  : "border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/50"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1.5 mb-1.5">
                  <div className="flex items-center gap-2">
                    <Icon
                      className={`w-4 h-4 ${
                        isSelected ? "text-indigo-600" : "text-slate-500"
                      }`}
                    />
                    <span className="text-xs font-bold text-slate-900">
                      {opt.title}
                    </span>
                  </div>
                  {isSelected && (
                    <div className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {opt.description}
                </p>
              </div>

              {opt.badge && (
                <div className="mt-2.5">
                  <span
                    className={`inline-block text-[9px] font-semibold px-1.5 py-0.5 rounded ${
                      isSelected
                        ? "bg-indigo-100/70 text-indigo-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {opt.badge}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
