import React from "react";
import { Layout, Eye, Edit3, Palette, CheckCircle, Download } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

export const Features: React.FC = () => {
  const { t } = useLanguage();

  const features = [
    {
      icon: Layout,
      title: t.featTemplatesTitle,
      description: t.featTemplatesDesc,
    },
    {
      icon: Eye,
      title: t.featPreviewTitle,
      description: t.featPreviewDesc,
    },
    {
      icon: Edit3,
      title: t.featEditingTitle,
      description: t.featEditingDesc,
    },
    {
      icon: Palette,
      title: t.featThemesTitle,
      description: t.featThemesDesc,
    },
    {
      icon: CheckCircle,
      title: t.featAtsTitle,
      description: t.featAtsDesc,
    },
    {
      icon: Download,
      title: t.featExportTitle,
      description: t.featExportDesc,
    },
  ];

  return (
    <section id="features" className="py-16 sm:py-20 bg-white border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-2">
            {t.featuresEyebrow}
          </h2>
          <p className="text-3xl font-extrabold text-slate-950 tracking-tight">
            {t.featuresTitle}
          </p>
          <p className="text-slate-600 text-sm sm:text-base mt-3 leading-relaxed">
            {t.featuresSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-xl border border-slate-200/90 bg-white hover:border-indigo-200 hover:shadow-md transition-all duration-200 flex flex-col justify-between text-start"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-100/80 flex items-center justify-center text-indigo-600 mb-4">
                    <Icon className="w-5 h-5 shrink-0" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

