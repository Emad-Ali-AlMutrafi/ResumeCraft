import React from "react";
import { FileText } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";

interface FooterProps {
  onGoToBuilder: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onGoToBuilder, onScrollToSection }) => {
  const { t } = useLanguage();
  const { user } = useAuth();

  return (
    <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <span className="text-white font-bold text-base tracking-tight">{t.brandName}</span>
            <span className="text-[11px] text-slate-500 ms-2">{t.footerTagline}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-medium">
            <button
              type="button"
              onClick={() => onScrollToSection("templates")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {t.navTemplates}
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection("features")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {t.navFeatures}
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection("how-it-works")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {t.navHowItWorks}
            </button>
            {user && (
              <button
                type="button"
                onClick={onGoToBuilder}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {t.navBuilder}
              </button>
            )}
            <a href="#help" className="hover:text-white transition-colors">
              {t.footerHelp}
            </a>
            <a href="#privacy" className="hover:text-white transition-colors">
              {t.footerPrivacy}
            </a>
            <a href="#terms" className="hover:text-white transition-colors">
              {t.footerTerms}
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-[11px]">
          <p>© {new Date().getFullYear()} {t.brandName} Technologies, Inc. {t.footerRights}</p>
          <p>{t.footerDesigned}</p>
        </div>
      </div>
    </footer>
  );
};

