import React from "react";
import { Hero } from "./Hero";
import { Features } from "./Features";
import { HowItWorks } from "./HowItWorks";
import { TemplateShowcase } from "./TemplateShowcase";
import { Footer } from "./Footer";
import { TemplateId } from "../../types";
import { ArrowRight, ArrowLeft, Sparkles, CheckCircle2 } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface LandingPageProps {
  onStartBuilding: (templateId?: TemplateId) => void;
  onOpenImportModal?: () => void;
  onOpenAuthModal?: (mode: "signin" | "signup") => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartBuilding,
  onOpenImportModal,
  onOpenAuthModal,
}) => {
  const { t, isRtl } = useLanguage();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* 1. Hero Section */}
      <Hero
        onStartBuilding={onStartBuilding}
        onExploreTemplates={() => scrollToSection("templates")}
        onOpenImportModal={onOpenImportModal}
        onOpenAuthModal={onOpenAuthModal}
      />

      {/* 2. Features Section */}
      <Features />

      {/* 3. How It Works Section */}
      <HowItWorks />

      {/* 4. Template Showcase */}
      <TemplateShowcase onSelectTemplate={(tpl) => onStartBuilding(tpl)} />

      {/* 5. Final Strong CTA */}
      <section className="py-20 bg-slate-900 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:24px_24px] opacity-15" />
        <div className="max-w-4xl mx-auto px-4 relative z-10 space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-indigo-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{t.ctaBadge}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            {t.ctaTitle}
          </h2>

          <p className="text-slate-300 text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
            {t.ctaDesc}
          </p>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onStartBuilding()}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm sm:text-base shadow-xl hover:shadow-indigo-500/25 transition-all active:scale-[0.98]"
            >
              <span>{t.ctaButton}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> {t.ctaFree}
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> {t.ctaInstant}
            </span>
          </div>
        </div>
      </section>

      {/* 6. Footer */}
      <Footer
        onGoToBuilder={() => onStartBuilding()}
        onScrollToSection={scrollToSection}
      />
    </div>
  );
};

