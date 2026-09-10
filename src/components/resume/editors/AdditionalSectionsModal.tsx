import React from "react";
import { FolderGit2, Award, Languages, Trophy, X, Check } from "lucide-react";
import { useLanguage } from "../../../context/LanguageContext";

interface AdditionalSectionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  visibleSections: {
    projects: boolean;
    certifications: boolean;
    languages: boolean;
    awards: boolean;
  };
  onToggleSection: (section: "projects" | "certifications" | "languages" | "awards") => void;
}

export const AdditionalSectionsModal: React.FC<AdditionalSectionsModalProps> = ({
  isOpen,
  onClose,
  visibleSections,
  onToggleSection,
}) => {
  const { t, isRtl } = useLanguage();

  if (!isOpen) return null;

  const sections = [
    {
      id: "projects" as const,
      name: t.sectionProjects,
      desc: isRtl
        ? "مستودعات مفتوحة المصدر، أو تطبيقات للعملاء، أو ملفات أعمال تقنية."
        : "Open source repositories, client applications, or technical portfolios.",
      icon: FolderGit2,
      enabled: visibleSections.projects,
    },
    {
      id: "certifications" as const,
      name: t.sectionCertifications,
      desc: isRtl
        ? "شهادات معتمدة، أو شارات سحابية من AWS/GCP، أو تراخيص مهنية."
        : "Accredited certificates, AWS/GCP badges, or professional licenses.",
      icon: Award,
      enabled: visibleSections.certifications,
    },
    {
      id: "languages" as const,
      name: t.sectionLanguages,
      desc: isRtl
        ? "القدرات اللغوية ومستويات الطلاقة وإتقان اللغات الأجنبية."
        : "Multilingual capabilities and fluency levels.",
      icon: Languages,
      enabled: visibleSections.languages,
    },
    {
      id: "awards" as const,
      name: isRtl ? "الجوائز والتكريمات" : "Awards & Honors",
      desc: isRtl
        ? "أوسمة أكاديمية، أو فوز في هاكاثونات، أو جوائز تميز وظيفية."
        : "Academic distinctions, hackathon wins, or corporate awards.",
      icon: Trophy,
      enabled: visibleSections.awards,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-5 space-y-4 text-start">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">{t.additionalSectionsModalTitle}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.additionalSectionsModalDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
            title={t.closeModal}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          {sections.map((sec) => {
            const Icon = sec.icon;
            return (
              <div
                key={sec.id}
                onClick={() => onToggleSection(sec.id)}
                className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-all ${
                  sec.enabled
                    ? "border-indigo-600 bg-indigo-50/40"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2 rounded-md shrink-0 mt-0.5 ${
                      sec.enabled ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{sec.name}</div>
                    <div className="text-[11px] text-slate-500 leading-snug">{sec.desc}</div>
                  </div>
                </div>

                <div
                  className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border ${
                    sec.enabled
                      ? "bg-indigo-600 border-indigo-600 text-white"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {sec.enabled && <Check className="w-3.5 h-3.5" />}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
          >
            {t.doneModal}
          </button>
        </div>
      </div>
    </div>
  );
};

