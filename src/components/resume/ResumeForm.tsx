import React, { useState } from "react";
import { ResumeData } from "../../types";
import { HeaderEditor } from "./editors/HeaderEditor";
import { SummaryEditor } from "./editors/SummaryEditor";
import { ExperienceEditor } from "./editors/ExperienceEditor";
import { EducationEditor } from "./editors/EducationEditor";
import { SkillsEditor } from "./editors/SkillsEditor";
import { ProjectsEditor } from "./editors/ProjectsEditor";
import { CertificationsEditor } from "./editors/CertificationsEditor";
import { LanguagesEditor } from "./editors/LanguagesEditor";
import { AdditionalSectionsModal } from "./editors/AdditionalSectionsModal";
import { SectionHeaderTitle, SectionTitleBanner } from "./SectionTitleEditor";
import {
  User,
  FileText,
  Briefcase,
  GraduationCap,
  Sparkles,
  FolderGit2,
  Award,
  Languages,
  Plus,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  FileUp,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useLanguage } from "../../context/LanguageContext";

interface ResumeFormProps {
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
  onOpenImport?: () => void;
}

export const ResumeForm: React.FC<ResumeFormProps> = ({ data, onChange, onOpenImport }) => {
  const { t, isRtl } = useLanguage();
  const [openSection, setOpenSection] = useState<string>("header");
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false);

  const toggleSection = (sectionId: string) => {
    setOpenSection(openSection === sectionId ? "" : sectionId);
  };

  // Section completion calculations
  const isHeaderComplete = Boolean(data.personalInfo.fullName && data.personalInfo.email);
  const isSummaryComplete = Boolean(data.summary.trim().length > 20);
  const isExperienceComplete = data.experience.length > 0;
  const isEducationComplete = data.education.length > 0;
  const isSkillsComplete = data.skills.length >= 3;

  const handleToggleSectionVisibility = (
    section: "projects" | "certifications" | "languages" | "awards"
  ) => {
    onChange({
      ...data,
      visibleSections: {
        ...data.visibleSections,
        [section]: !data.visibleSections[section],
      },
    });
  };

  return (
    <div className="p-4 sm:p-6 space-y-3 max-w-2xl mx-auto">
      {/* Import Resume Callout / Quick Action */}
      {onOpenImport && (
        <div className="p-3 sm:p-3.5 rounded-xl bg-gradient-to-r from-indigo-50/70 via-slate-50 to-indigo-50/40 border border-indigo-100 flex items-center justify-between gap-3 text-xs shadow-2xs mb-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FileUp className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-slate-900 block truncate">
                {isRtl ? "هل لديك سيرة ذاتية جاهزة؟" : "Have an existing resume?"}
              </span>
              <span className="text-[11px] text-slate-500 block truncate">
                {isRtl
                  ? "ارفع ملف PDF أو Word لاستخراج بياناتك تلقائياً"
                  : "Upload PDF or Word to auto-fill your details"}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenImport}
            className="px-3 py-1.5 rounded-lg bg-white border border-indigo-200 hover:border-indigo-300 hover:bg-indigo-50/60 text-indigo-700 font-bold text-xs shadow-2xs transition-all shrink-0 cursor-pointer"
          >
            {isRtl ? "استيراد سيرة" : "Import Resume"}
          </button>
        </div>
      )}

      {/* 1. Header & Contact Section */}
      <div className="border border-slate-200 rounded-xl bg-white shadow-2xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection("header")}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors text-start select-none"
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg shrink-0 ${isHeaderComplete ? "bg-indigo-50 text-indigo-600" : "bg-slate-100 text-slate-500"}`}>
              <User className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                <span>{t.sectionContact}</span>
                {isHeaderComplete && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {data.personalInfo.fullName || (isRtl ? "الاسم" : "Name")}, {data.personalInfo.jobTitle || (isRtl ? "المسمى الوظيفي" : "Title")}
              </p>
            </div>
          </div>
          <div className="text-slate-400 shrink-0">
            {openSection === "header" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        <AnimatePresence initial={false}>
          {openSection === "header" && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="px-4 pb-4 border-t border-slate-100"
            >
              <HeaderEditor
                data={data.personalInfo}
                onChange={(personalInfo) => onChange({ ...data, personalInfo })}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. Professional Summary */}
      <div className="border border-slate-200 rounded-xl bg-white shadow-2xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection("summary")}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors text-start select-none"
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg shrink-0 ${isSummaryComplete ? "bg-indigo-50 text-indigo-600" : "bg-slate-100 text-slate-500"}`}>
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <SectionHeaderTitle
                sectionKey="summary"
                defaultTitle={t.sectionSummary}
                isComplete={isSummaryComplete}
                data={data}
                onChange={onChange}
                isRtl={isRtl}
              />
              <p className="text-[11px] text-slate-500 mt-0.5">
                {t.summarySubtitle}
              </p>
            </div>
          </div>
          <div className="text-slate-400 shrink-0">
            {openSection === "summary" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        <AnimatePresence initial={false}>
          {openSection === "summary" && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="px-4 pb-4 border-t border-slate-100"
            >
              <SectionTitleBanner
                sectionKey="summary"
                defaultTitle={t.sectionSummary}
                data={data}
                onChange={onChange}
                isRtl={isRtl}
              />
              <SummaryEditor
                summary={data.summary}
                onChange={(summary) => onChange({ ...data, summary })}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3. Work Experience */}
      <div className="border border-slate-200 rounded-xl bg-white shadow-2xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection("experience")}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors text-start select-none"
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg shrink-0 ${isExperienceComplete ? "bg-indigo-50 text-indigo-600" : "bg-slate-100 text-slate-500"}`}>
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <SectionHeaderTitle
                sectionKey="experience"
                defaultTitle={t.sectionExperience}
                count={data.experience.length}
                isComplete={isExperienceComplete}
                data={data}
                onChange={onChange}
                isRtl={isRtl}
              />
              <p className="text-[11px] text-slate-500 mt-0.5">
                {t.experienceSubtitle}
              </p>
            </div>
          </div>
          <div className="text-slate-400 shrink-0">
            {openSection === "experience" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        <AnimatePresence initial={false}>
          {openSection === "experience" && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="px-4 pb-4 border-t border-slate-100"
            >
              <SectionTitleBanner
                sectionKey="experience"
                defaultTitle={t.sectionExperience}
                data={data}
                onChange={onChange}
                isRtl={isRtl}
              />
              <ExperienceEditor
                items={data.experience}
                onChange={(experience) => onChange({ ...data, experience })}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. Education */}
      <div className="border border-slate-200 rounded-xl bg-white shadow-2xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection("education")}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors text-start select-none"
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg shrink-0 ${isEducationComplete ? "bg-indigo-50 text-indigo-600" : "bg-slate-100 text-slate-500"}`}>
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <SectionHeaderTitle
                sectionKey="education"
                defaultTitle={t.sectionEducation}
                count={data.education.length}
                isComplete={isEducationComplete}
                data={data}
                onChange={onChange}
                isRtl={isRtl}
              />
              <p className="text-[11px] text-slate-500 mt-0.5">
                {t.educationSubtitle}
              </p>
            </div>
          </div>
          <div className="text-slate-400 shrink-0">
            {openSection === "education" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        <AnimatePresence initial={false}>
          {openSection === "education" && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="px-4 pb-4 border-t border-slate-100"
            >
              <SectionTitleBanner
                sectionKey="education"
                defaultTitle={t.sectionEducation}
                data={data}
                onChange={onChange}
                isRtl={isRtl}
              />
              <EducationEditor
                items={data.education}
                onChange={(education) => onChange({ ...data, education })}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 5. Skills */}
      <div className="border border-slate-200 rounded-xl bg-white shadow-2xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection("skills")}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors text-start select-none"
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg shrink-0 ${isSkillsComplete ? "bg-indigo-50 text-indigo-600" : "bg-slate-100 text-slate-500"}`}>
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <SectionHeaderTitle
                sectionKey="skills"
                defaultTitle={t.sectionSkills}
                count={data.skills.length}
                isComplete={isSkillsComplete}
                data={data}
                onChange={onChange}
                isRtl={isRtl}
              />
              <p className="text-[11px] text-slate-500 mt-0.5">
                {isRtl ? "اللغات البرمجية، المكتبات، المنصات السحابية ومستوى الكفاءة" : "Languages, libraries, cloud platforms, and proficiency"}
              </p>
            </div>
          </div>
          <div className="text-slate-400 shrink-0">
            {openSection === "skills" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        <AnimatePresence initial={false}>
          {openSection === "skills" && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="px-4 pb-4 border-t border-slate-100"
            >
              <SectionTitleBanner
                sectionKey="skills"
                defaultTitle={t.sectionSkills}
                data={data}
                onChange={onChange}
                isRtl={isRtl}
              />
              <SkillsEditor
                items={data.skills}
                onChange={(skills) => onChange({ ...data, skills })}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Optional: Projects */}
      {data.visibleSections.projects && (
        <div className="border border-slate-200 rounded-xl bg-white shadow-2xs overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => toggleSection("projects")}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors text-start select-none"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
                <FolderGit2 className="w-4 h-4" />
              </div>
              <div>
                <SectionHeaderTitle
                  sectionKey="projects"
                  defaultTitle={t.sectionProjects}
                  count={data.projects.length}
                  data={data}
                  onChange={onChange}
                  isRtl={isRtl}
                />
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {t.projectsSubtitle}
                </p>
              </div>
            </div>
            <div className="text-slate-400 shrink-0">
              {openSection === "projects" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          <AnimatePresence initial={false}>
            {openSection === "projects" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="px-4 pb-4 border-t border-slate-100"
              >
                <SectionTitleBanner
                  sectionKey="projects"
                  defaultTitle={t.sectionProjects}
                  data={data}
                  onChange={onChange}
                  isRtl={isRtl}
                />
                <ProjectsEditor
                  items={data.projects}
                  onChange={(projects) => onChange({ ...data, projects })}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Optional: Certifications */}
      {data.visibleSections.certifications && (
        <div className="border border-slate-200 rounded-xl bg-white shadow-2xs overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => toggleSection("certifications")}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors text-start select-none"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <SectionHeaderTitle
                  sectionKey="certifications"
                  defaultTitle={t.sectionCertifications}
                  count={data.certifications.length}
                  data={data}
                  onChange={onChange}
                  isRtl={isRtl}
                />
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {t.certificationsSubtitle}
                </p>
              </div>
            </div>
            <div className="text-slate-400 shrink-0">
              {openSection === "certifications" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          <AnimatePresence initial={false}>
            {openSection === "certifications" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="px-4 pb-4 border-t border-slate-100"
              >
                <SectionTitleBanner
                  sectionKey="certifications"
                  defaultTitle={t.sectionCertifications}
                  data={data}
                  onChange={onChange}
                  isRtl={isRtl}
                />
                <CertificationsEditor
                  items={data.certifications}
                  onChange={(certifications) => onChange({ ...data, certifications })}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Optional: Languages */}
      {data.visibleSections.languages && (
        <div className="border border-slate-200 rounded-xl bg-white shadow-2xs overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => toggleSection("languages")}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors text-start select-none"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
                <Languages className="w-4 h-4" />
              </div>
              <div>
                <SectionHeaderTitle
                  sectionKey="languages"
                  defaultTitle={t.sectionLanguages}
                  count={data.languages.length}
                  data={data}
                  onChange={onChange}
                  isRtl={isRtl}
                />
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {t.languagesSubtitle}
                </p>
              </div>
            </div>
            <div className="text-slate-400 shrink-0">
              {openSection === "languages" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          <AnimatePresence initial={false}>
            {openSection === "languages" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="px-4 pb-4 border-t border-slate-100"
              >
                <SectionTitleBanner
                  sectionKey="languages"
                  defaultTitle={t.sectionLanguages}
                  data={data}
                  onChange={onChange}
                  isRtl={isRtl}
                />
                <LanguagesEditor
                  items={data.languages}
                  onChange={(languages) => onChange({ ...data, languages })}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Add More Sections Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setIsAddSectionOpen(true)}
          className="w-full py-2.5 px-4 border border-dashed border-slate-300 hover:border-indigo-400 rounded-xl text-xs font-semibold text-slate-600 hover:text-indigo-600 bg-white hover:bg-indigo-50/30 flex items-center justify-center gap-1.5 transition-all shadow-2xs"
        >
          <Plus className="w-4 h-4" />
          {t.addSectionBtn}
        </button>
      </div>

      {/* Additional Sections Modal */}
      <AdditionalSectionsModal
        isOpen={isAddSectionOpen}
        onClose={() => setIsAddSectionOpen(false)}
        visibleSections={data.visibleSections}
        onToggleSection={handleToggleSectionVisibility}
      />
    </div>
  );
};

