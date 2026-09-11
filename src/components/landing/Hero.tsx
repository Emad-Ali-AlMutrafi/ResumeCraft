import React from "react";
import { ArrowRight, ArrowLeft, CheckCircle2, Sparkles, FileUp } from "lucide-react";
import { TemplateId } from "../../types";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";

interface HeroProps {
  onStartBuilding: (templateId?: TemplateId) => void;
  onExploreTemplates: () => void;
  onOpenImportModal?: () => void;
  onOpenAuthModal?: (mode: "signin" | "signup") => void;
}

export const Hero: React.FC<HeroProps> = ({
  onStartBuilding,
  onExploreTemplates,
  onOpenImportModal,
  onOpenAuthModal,
}) => {
  const { t, isRtl } = useLanguage();
  const { user, openAuthModal } = useAuth();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const handleBuildMyResume = () => {
    if (!user) {
      if (onOpenAuthModal) {
        onOpenAuthModal("signin");
      } else {
        openAuthModal("signin");
      }
      return;
    }
    onStartBuilding();
  };

  const handleImportResume = () => {
    if (!user) {
      if (onOpenAuthModal) {
        onOpenAuthModal("signin");
      } else {
        openAuthModal("signin");
      }
      return;
    }
    onOpenImportModal?.();
  };

  return (
    <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24 bg-gradient-to-b from-slate-50 via-white to-slate-50 border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Copy & CTAs */}
          <div className="lg:col-span-6 space-y-6 text-start">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-xs font-semibold text-indigo-700">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span>{t.heroBadge}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 tracking-tight leading-[1.1]">
              {t.heroTitlePrefix}{" "}
              <span className="text-indigo-600 underline decoration-indigo-200 decoration-wavy decoration-2">
                {t.heroTitleHighlight}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              {t.heroDescription}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleBuildMyResume}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>{t.heroCtaBuild}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onExploreTemplates}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm border border-slate-200 shadow-2xs transition-all cursor-pointer"
              >
                <span>{t.heroCtaExplore}</span>
              </button>

              {onOpenImportModal && (
                <button
                  type="button"
                  onClick={handleImportResume}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-indigo-50/80 hover:bg-indigo-100 text-indigo-700 font-semibold text-sm border border-indigo-200 shadow-2xs transition-all active:scale-[0.98] cursor-pointer"
                >
                  <FileUp className="w-4 h-4 text-indigo-600" />
                  <span>{isRtl ? "استيراد سيرة" : "Import Resume"}</span>
                </button>
              )}

              {!user && onOpenAuthModal && (
                <button
                  type="button"
                  onClick={() => onOpenAuthModal("signup")}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-semibold text-sm transition-all cursor-pointer"
                >
                  <span>{isRtl ? "إنشاء حساب مجاني" : "Sign Up Free"}</span>
                </button>
              )}
            </div>

            {/* Trust points */}
            <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t.heroAtsVerified}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t.heroPdfReady}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t.heroNoCard}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Realistic Product Preview */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              {/* Product Frame */}
              <div className="rounded-2xl bg-slate-900/5 p-2 sm:p-3 border border-slate-200 shadow-2xl backdrop-blur-sm">
                <div className="rounded-xl bg-white border border-slate-200 overflow-hidden shadow-xs">
                  {/* Browser Bar Mock */}
                  <div className="h-9 bg-slate-100/90 border-b border-slate-200 flex items-center justify-between px-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                      <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                      <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200" dir="ltr">
                      {t.heroBrowserBar}
                    </div>
                    <div className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      {t.heroLiveSync}
                    </div>
                  </div>

                  {/* Split Workspace Mock */}
                  <div className="grid grid-cols-12 h-80 sm:h-96 text-start">
                    {/* Left Pane: Form Accordion Preview */}
                    <div className="col-span-5 border-e border-slate-200 bg-slate-50/50 p-2.5 space-y-2 overflow-hidden text-[10px]">
                      <div className="p-2 rounded-lg bg-white border border-indigo-200 shadow-2xs">
                        <div className="font-bold text-slate-800 flex items-center justify-between">
                          <span>{t.sectionContact}</span>
                          <span className="text-emerald-500 text-[9px]">✓</span>
                        </div>
                        <div className="mt-1.5 space-y-1">
                          <div className="h-4 bg-slate-100 rounded px-1.5 flex items-center text-slate-700 font-medium text-[9px]">
                            {t.heroSampleName}
                          </div>
                          <div className="h-4 bg-slate-100 rounded px-1.5 flex items-center text-slate-500 text-[9px]">
                            {t.heroSampleTitle}
                          </div>
                        </div>
                      </div>

                      <div className="p-2 rounded-lg bg-white border border-slate-200">
                        <div className="font-semibold text-slate-700">{t.sectionExperience} (3)</div>
                        <div className="mt-1 text-slate-500 truncate">{t.heroSampleExpCompany}</div>
                      </div>

                      <div className="p-2 rounded-lg bg-white border border-slate-200">
                        <div className="font-semibold text-slate-700">{t.sectionSkills} (10)</div>
                        <div className="mt-1 flex gap-1">
                          <span className="bg-indigo-50 text-indigo-700 px-1 rounded text-[8px]">TypeScript</span>
                          <span className="bg-indigo-50 text-indigo-700 px-1 rounded text-[8px]">React</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Pane: Miniature A4 Page Preview */}
                    <div className="col-span-7 bg-slate-200/60 p-3 flex flex-col items-center justify-center relative">
                      {/* Floating mini toolbar */}
                      <div className="absolute top-2 bg-white/95 rounded-md px-2 py-0.5 border border-slate-200 text-[9px] font-semibold text-slate-700 shadow-xs flex items-center gap-2">
                        <span>{t.templateModernName}</span>
                        <span className="w-2 h-2 rounded-full bg-indigo-600" />
                        <span>A4 100%</span>
                      </div>

                      {/* Mini A4 Sheet */}
                      <div className="w-52 h-72 bg-white rounded-xs shadow-md border border-slate-300 p-3 flex flex-col justify-between text-[7px] leading-tight select-none">
                        <div>
                          <div className="border-b border-indigo-600 pb-1 mb-1.5">
                            <div className="font-bold text-slate-950 text-[9px]">{t.heroSampleName}</div>
                            <div className="text-indigo-600 font-medium text-[8px]">{t.heroSampleTitle}</div>
                            <div className="text-slate-400 mt-0.5" dir={isRtl ? "rtl" : "ltr"}>{t.heroSampleContact}</div>
                          </div>

                          <div className="space-y-1 text-slate-600">
                            <div>
                              <div className="font-bold text-indigo-700 uppercase text-[6px]">{t.heroSampleSummaryTitle}</div>
                              <p className="text-[6.5px] text-slate-500 leading-snug">
                                {t.heroSampleSummary}
                              </p>
                            </div>

                            <div>
                              <div className="font-bold text-indigo-700 uppercase text-[6px]">{t.heroSampleExpTitle}</div>
                              <div className="font-semibold text-slate-900">{t.heroSampleExpCompany}</div>
                              <div className="text-slate-400 text-[6px]">{t.heroSampleExpDate}</div>
                              <div className="text-slate-600 ps-1.5">• {t.heroSampleExpBullet1}</div>
                              <div className="text-slate-600 ps-1.5">• {t.heroSampleExpBullet2}</div>
                            </div>

                            <div>
                              <div className="font-bold text-indigo-700 uppercase text-[6px]">{t.heroSampleSkillsTitle}</div>
                              <div className="text-slate-700">TypeScript • React • Node.js • AWS • PostgreSQL</div>
                            </div>
                          </div>
                        </div>

                        <div className="text-end text-[6px] text-slate-400">
                          {t.heroSamplePageNum}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

