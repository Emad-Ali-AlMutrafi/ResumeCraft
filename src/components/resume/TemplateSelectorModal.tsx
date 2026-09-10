import React, { useState } from "react";
import { TemplateId } from "../../types";
import { Check, X, Sparkles } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface TemplateSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTemplateId: TemplateId;
  onSelectTemplate: (id: TemplateId) => void;
}

export const TemplateSelectorModal: React.FC<TemplateSelectorModalProps> = ({
  isOpen,
  onClose,
  currentTemplateId,
  onSelectTemplate,
}) => {
  const { t, isRtl } = useLanguage();
  const [selected, setSelected] = useState<TemplateId>(currentTemplateId);

  if (!isOpen) return null;

  const templates: {
    id: TemplateId;
    name: string;
    tagline: string;
    description: string;
    badge: string;
  }[] = [
    {
      id: "modern",
      name: t.templateModernName,
      tagline: t.templateModernTagline,
      description: t.templateModernDesc,
      badge: isRtl ? "الأكثر طلباً" : "Most Popular",
    },
    {
      id: "minimal",
      name: t.templateMinimalName,
      tagline: t.templateMinimalTagline,
      description: t.templateMinimalDesc,
      badge: isRtl ? "أنيق وبسيط" : "Clean & Sleek",
    },
    {
      id: "executive",
      name: t.templateExecutiveName,
      tagline: t.templateExecutiveTagline,
      description: t.templateExecutiveDesc,
      badge: isRtl ? "معيار قيادي" : "Corporate Standard",
    },
  ];

  const handleApply = () => {
    onSelectTemplate(selected);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-5 text-start">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>{t.chooseTemplate}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.chooseTemplateSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancelBtn}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Template Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {templates.map((tpl) => {
            const isChosen = selected === tpl.id;
            return (
              <div
                key={tpl.id}
                onClick={() => setSelected(tpl.id)}
                className={`cursor-pointer rounded-xl border p-3.5 flex flex-col justify-between transition-all ${
                  isChosen
                    ? "border-indigo-600 ring-2 ring-indigo-500/20 bg-indigo-50/20 shadow-xs"
                    : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/60"
                }`}
              >
                <div>
                  {/* Visual Miniature Wireframe Mockup */}
                  <div className="w-full h-32 bg-slate-50 border border-slate-200 rounded-lg p-2.5 mb-3 flex flex-col justify-between overflow-hidden shadow-2xs">
                    {tpl.id === "modern" && (
                      <div className="space-y-1.5">
                        <div className="border-b-2 border-indigo-500 pb-1">
                          <div className="h-2.5 w-16 bg-slate-900 rounded-xs" />
                          <div className="h-1.5 w-10 bg-indigo-500 rounded-xs mt-0.5" />
                        </div>
                        <div className="space-y-1 pt-1">
                          <div className="h-1.5 w-full bg-slate-200 rounded-xs" />
                          <div className="h-1.5 w-5/6 bg-slate-200 rounded-xs" />
                        </div>
                        <div className="space-y-1 pt-1">
                          <div className="h-1.5 w-12 bg-indigo-600 rounded-xs" />
                          <div className="h-1.5 w-full bg-slate-200 rounded-xs" />
                          <div className="h-1.5 w-4/5 bg-slate-200 rounded-xs" />
                        </div>
                      </div>
                    )}

                    {tpl.id === "minimal" && (
                      <div className="space-y-2 p-1">
                        <div>
                          <div className="h-2 w-20 bg-slate-800 rounded-xs" />
                          <div className="h-1 w-12 bg-slate-400 rounded-xs mt-1" />
                        </div>
                        <div className="space-y-1">
                          <div className="h-1 w-10 bg-slate-400 rounded-xs uppercase" />
                          <div className="h-1 w-full bg-slate-200 rounded-xs" />
                          <div className="h-1 w-5/6 bg-slate-200 rounded-xs" />
                        </div>
                        <div className="space-y-1">
                          <div className="h-1 w-10 bg-slate-400 rounded-xs uppercase" />
                          <div className="h-1 w-full bg-slate-200 rounded-xs" />
                        </div>
                      </div>
                    )}

                    {tpl.id === "executive" && (
                      <div className="space-y-1.5 text-center">
                        <div className="border-b border-slate-800 pb-1 flex flex-col items-center">
                          <div className="h-2.5 w-20 bg-slate-950 rounded-xs" />
                          <div className="h-1.5 w-12 bg-slate-600 rounded-xs mt-0.5" />
                        </div>
                        <div className="space-y-1 pt-0.5 text-start">
                          <div className="h-1.5 w-14 bg-slate-900 rounded-xs border-b border-slate-300" />
                          <div className="h-1 w-full bg-slate-200 rounded-xs" />
                          <div className="h-1 w-4/5 bg-slate-200 rounded-xs" />
                        </div>
                        <div className="space-y-1 pt-0.5 text-start">
                          <div className="h-1.5 w-14 bg-slate-900 rounded-xs border-b border-slate-300" />
                          <div className="h-1 w-full bg-slate-200 rounded-xs" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-bold text-slate-900">{tpl.name}</h4>
                    <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                      {tpl.badge}
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600 mb-1.5">
                    {tpl.tagline}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {tpl.description}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500">
                    {isChosen
                      ? (isRtl ? "محدد حالياً" : "Currently selected")
                      : (isRtl ? "اضغط للاختيار" : "Click to select")}
                  </span>
                  <div
                    className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                      isChosen
                        ? "bg-indigo-600 border-indigo-600 text-white"
                        : "border-slate-300"
                    }`}
                  >
                    {isChosen && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
          >
            {t.cancelBtn}
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-xs"
          >
            <Check className="w-4 h-4" />
            {t.applyTemplateBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

