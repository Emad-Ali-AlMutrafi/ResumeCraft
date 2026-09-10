import React from "react";
import { TemplateId } from "../../types";
import { ArrowRight, ArrowLeft, Check } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface TemplateShowcaseProps {
  onSelectTemplate: (templateId: TemplateId) => void;
}

export const TemplateShowcase: React.FC<TemplateShowcaseProps> = ({ onSelectTemplate }) => {
  const { t, isRtl } = useLanguage();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const templates: {
    id: TemplateId;
    name: string;
    category: string;
    description: string;
    bestFor: string;
    features: string[];
  }[] = [
    {
      id: "modern",
      name: t.templateModernName,
      category: t.templateModernCategory,
      description: t.templateModernDesc,
      bestFor: t.templateModernBestFor,
      features: [t.templateModernFeat1, t.templateModernFeat2, t.templateModernFeat3],
    },
    {
      id: "minimal",
      name: t.templateMinimalName,
      category: t.templateMinimalCategory,
      description: t.templateMinimalDesc,
      bestFor: t.templateMinimalBestFor,
      features: [t.templateMinimalFeat1, t.templateMinimalFeat2, t.templateMinimalFeat3],
    },
    {
      id: "executive",
      name: t.templateExecutiveName,
      category: t.templateExecutiveCategory,
      description: t.templateExecutiveDesc,
      bestFor: t.templateExecutiveBestFor,
      features: [t.templateExecutiveFeat1, t.templateExecutiveFeat2, t.templateExecutiveFeat3],
    },
  ];

  return (
    <section id="templates" className="py-16 sm:py-24 bg-white border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-2">
            {t.templatesEyebrow}
          </h2>
          <p className="text-3xl font-extrabold text-slate-950 tracking-tight">
            {t.templatesTitle}
          </p>
          <p className="text-slate-600 text-sm sm:text-base mt-3">
            {t.templatesSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-5 hover:border-indigo-300 hover:shadow-lg transition-all group text-start"
            >
              {/* Realistic Miniature Resume Document Card */}
              <div className="w-full bg-white rounded-lg border border-slate-200 shadow-2xs p-4 h-80 flex flex-col justify-between overflow-hidden relative select-none">
                {tpl.id === "modern" && (
                  <div className="space-y-2 text-start">
                    <div className="border-b-2 border-indigo-600 pb-1.5">
                      <div className="font-bold text-slate-900 text-xs tracking-tight">{t.heroSampleName}</div>
                      <div className="text-[10px] font-semibold text-indigo-600">{t.heroSampleTitle}</div>
                      <div className="text-[8px] text-slate-400 mt-0.5" dir={isRtl ? "rtl" : "ltr"}>{t.heroSampleContact}</div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[8px] font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1">
                        <span>{t.heroSampleSummaryTitle}</span>
                        <span className="h-px flex-1 bg-slate-200" />
                      </div>
                      <p className="text-[8px] text-slate-600 leading-snug">
                        {t.heroSampleSummary}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[8px] font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1">
                        <span>{t.heroSampleExpTitle}</span>
                        <span className="h-px flex-1 bg-slate-200" />
                      </div>
                      <div className="flex justify-between text-[8.5px]">
                        <span className="font-bold text-slate-900">{t.heroSampleExpCompany}</span>
                        <span className="text-slate-400 text-[8px]">{t.heroSampleExpDate}</span>
                      </div>
                      <div className="text-[8px] text-slate-600 ps-2 space-y-0.5">
                        <div>• {t.heroSampleExpBullet1}</div>
                        <div>• {t.heroSampleExpBullet2}</div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[8px] font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1">
                        <span>{t.heroSampleSkillsTitle}</span>
                        <span className="h-px flex-1 bg-slate-200" />
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {["TypeScript", "React", "Node.js", "AWS", "Docker"].map((s) => (
                          <span key={s} className="bg-indigo-50 text-indigo-700 text-[7px] px-1 py-0.2 rounded font-medium">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {tpl.id === "minimal" && (
                  <div className="space-y-2.5 text-start p-1">
                    <div>
                      <div className="font-light text-slate-900 text-sm tracking-tight">{t.heroSampleName}</div>
                      <div className="text-[9px] text-slate-500 font-normal">{t.heroSampleTitle}</div>
                      <div className="text-[8px] text-slate-400 mt-1 border-b border-slate-100 pb-1" dir={isRtl ? "rtl" : "ltr"}>
                        {t.heroSampleContact}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[8px] font-semibold text-slate-400 uppercase tracking-widest">
                        {t.heroSampleSummaryTitle}
                      </div>
                      <p className="text-[8px] text-slate-600 font-light leading-snug">
                        {t.heroSampleSummary}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[8px] font-semibold text-slate-400 uppercase tracking-widest">
                        {t.heroSampleExpTitle}
                      </div>
                      <div className="flex justify-between text-[8px]">
                        <span className="font-semibold text-slate-800">{t.heroSampleExpCompany}</span>
                        <span className="text-slate-400">{t.heroSampleExpDate}</span>
                      </div>
                      <div className="text-[8px] text-slate-500 font-light ps-2 space-y-0.5">
                        <div>• {t.heroSampleExpBullet1}</div>
                        <div>• {t.heroSampleExpBullet2}</div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[8px] font-semibold text-slate-400 uppercase tracking-widest">
                        {t.heroSampleSkillsTitle}
                      </div>
                      <div className="text-[8px] text-slate-600 font-light">
                        TypeScript · React · Node.js · PostgreSQL · AWS · Docker · GraphQL
                      </div>
                    </div>
                  </div>
                )}

                {tpl.id === "executive" && (
                  <div className="space-y-2 text-center p-1">
                    <div className="border-b border-slate-900 pb-1">
                      <div className="font-bold text-slate-950 text-xs uppercase tracking-wider">{t.heroSampleName}</div>
                      <div className="text-[9px] font-semibold text-slate-700 uppercase tracking-wide mt-0.5">
                        {t.heroSampleTitle}
                      </div>
                      <div className="text-[7.5px] text-slate-500 mt-0.5" dir={isRtl ? "rtl" : "ltr"}>
                        {t.heroSampleContact}
                      </div>
                    </div>

                    <div className="space-y-1 text-start">
                      <div className="text-[8px] font-bold text-slate-900 uppercase tracking-wider border-b border-slate-300 pb-0.2">
                        {t.heroSampleSummaryTitle}
                      </div>
                      <p className="text-[8px] text-slate-700 leading-snug">
                        {t.heroSampleSummary}
                      </p>
                    </div>

                    <div className="space-y-1 text-start">
                      <div className="text-[8px] font-bold text-slate-900 uppercase tracking-wider border-b border-slate-300 pb-0.2">
                        {t.heroSampleExpTitle}
                      </div>
                      <div className="flex justify-between text-[8px]">
                        <span className="font-bold text-slate-900">{t.heroSampleExpCompany}</span>
                        <span className="text-slate-600 tabular-nums">{t.heroSampleExpDate}</span>
                      </div>
                      <div className="text-[8px] text-slate-700 ps-2 space-y-0.5">
                        <div>• {t.heroSampleExpBullet1}</div>
                        <div>• {t.heroSampleExpBullet2}</div>
                      </div>
                    </div>

                    <div className="space-y-0.5 text-start">
                      <div className="text-[8px] font-bold text-slate-900 uppercase tracking-wider border-b border-slate-300 pb-0.2">
                        {t.heroSampleSkillsTitle}
                      </div>
                      <div className="text-[8px] text-slate-700">
                        System Architecture • TypeScript • React • AWS • Distributed Systems
                      </div>
                    </div>
                  </div>
                )}

                <div className="text-end text-[7px] text-slate-400 border-t border-slate-100 pt-1">
                  {t.a4Standard}
                </div>
              </div>

              {/* Template Meta Info */}
              <div className="mt-5 space-y-2 text-start">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">{tpl.name}</h3>
                  <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                    {tpl.category}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {tpl.description}
                </p>

                <div className="pt-2 space-y-1">
                  {tpl.features.map((feat, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                {/* Primary Template Action */}
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectTemplate(tpl.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors shadow-2xs group-hover:shadow-sm"
                  >
                    <span>{t.useThisTemplate}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

