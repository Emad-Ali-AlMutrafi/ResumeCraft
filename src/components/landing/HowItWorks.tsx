import React from "react";
import { UserPlus, Sliders, ArrowDownToLine, ArrowRight, ArrowLeft } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

export const HowItWorks: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const steps = [
    {
      number: t.step1Num,
      title: t.step1Title,
      description: t.step1Desc,
      icon: UserPlus,
    },
    {
      number: t.step2Num,
      title: t.step2Title,
      description: t.step2Desc,
      icon: Sliders,
    },
    {
      number: t.step3Num,
      title: t.step3Title,
      description: t.step3Desc,
      icon: ArrowDownToLine,
    },
  ];

  return (
    <section id="how-it-works" className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-2">
            {t.howItWorksEyebrow}
          </h2>
          <p className="text-3xl font-extrabold text-slate-950 tracking-tight">
            {t.howItWorksTitle}
          </p>
          <p className="text-slate-600 text-sm sm:text-base mt-3">
            {t.howItWorksSubtitle}
          </p>
        </div>

        {/* Horizontal on desktop, vertical on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="relative bg-white p-7 rounded-xl border border-slate-200 shadow-2xs hover:shadow-sm transition-all text-start"
              >
                {/* Step pill */}
                <div className="flex items-center justify-between mb-5">
                  <span className="text-2xl font-black text-indigo-600 font-mono">
                    {step.number}
                  </span>
                  <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                    <Icon className="w-5 h-5 shrink-0" />
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>

                {/* Connecting arrow for desktop between 01 and 02, 02 and 03 */}
                {idx < 2 && (
                  <div className="hidden md:block absolute top-1/2 -translate-y-1/2 z-10 text-slate-300 -end-4">
                    <ArrowIcon className="w-6 h-6" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

