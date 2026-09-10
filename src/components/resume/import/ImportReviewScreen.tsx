import React, { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  FileText,
  User,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderGit2,
  Award,
  Globe,
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Eye,
  Edit3,
} from "lucide-react";
import { ResumeData, SkillLevel } from "../../../types";
import { ExtractedResumePayload, ImportMode, ConfidenceLevel } from "../../../services/resume-import/types";
import { ImportTranslations } from "../../../services/resume-import/importI18n";
import { ImportModeSelector } from "./ImportModeSelector";

interface ImportReviewScreenProps {
  extracted: ExtractedResumePayload;
  existingResume: ResumeData;
  hasExistingContent: boolean;
  mode: ImportMode;
  onChangeMode: (mode: ImportMode) => void;
  onConfirmImport: (data: ResumeData) => void;
  onStartOver: () => void;
  onCancel: () => void;
  t: ImportTranslations;
  isRtl: boolean;
}

export const ImportReviewScreen: React.FC<ImportReviewScreenProps> = ({
  extracted,
  existingResume,
  hasExistingContent,
  mode,
  onChangeMode,
  onConfirmImport,
  onStartOver,
  onCancel,
  t,
  isRtl,
}) => {
  // Working copy of the extracted data that the user can edit in real time
  const [workingData, setWorkingData] = useState<ResumeData>(() => ({
    ...extracted.resumeData,
  }));

  // Mobile navigation tab
  const [activeTab, setActiveTab] = useState<"review" | "edit" | "original">("review");

  // Show/hide source text on desktop
  const [showOriginalText, setShowOriginalText] = useState(false);

  // Active accordion section in editor
  const [activeEditSection, setActiveEditSection] = useState<string>("personal");

  const getConfidenceBadge = (key: string) => {
    const item = extracted.confidenceMap[key];
    const level: ConfidenceLevel = item?.level || "high";

    if (level === "high") {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          {t.confidenceHigh}
        </span>
      );
    }
    if (level === "medium") {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200/60">
          <Sparkles className="w-3 h-3 text-blue-500" />
          {t.confidenceMedium}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-300/80">
        <AlertTriangle className="w-3 h-3 text-amber-600" />
        {t.confidenceNeedsReview}
      </span>
    );
  };

  // Updaters for workingData
  const updatePersonalInfo = (field: keyof ResumeData["personalInfo"], val: string) => {
    setWorkingData((prev) => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: val },
    }));
  };

  const updateSummary = (val: string) => {
    setWorkingData((prev) => ({ ...prev, summary: val }));
  };

  const updateExperience = (idx: number, field: string, val: any) => {
    setWorkingData((prev) => {
      const copy = [...prev.experience];
      copy[idx] = { ...copy[idx], [field]: val };
      return { ...prev, experience: copy };
    });
  };

  const updateEducation = (idx: number, field: string, val: any) => {
    setWorkingData((prev) => {
      const copy = [...prev.education];
      copy[idx] = { ...copy[idx], [field]: val };
      return { ...prev, education: copy };
    });
  };

  const updateSkillsString = (str: string) => {
    const rawNames = str.split(",").map((s) => s.trim()).filter(Boolean);
    const validLevels: SkillLevel[] = ["beginner", "intermediate", "advanced", "expert"];

    setWorkingData((prev) => ({
      ...prev,
      skills: rawNames.map((name, i) => {
        const existing = prev.skills.find((s) => s.name.toLowerCase() === name.toLowerCase());
        return {
          id: existing?.id || `sk-edit-${i}-${Date.now()}`,
          name,
          level: existing?.level || "intermediate",
        };
      }),
    }));
  };

  return (
    <div className="flex flex-col h-full max-h-[85vh]">
      {/* Mobile Tab Bar */}
      <div className="lg:hidden flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-4 py-2 shrink-0">
        <div className="flex bg-slate-200/70 p-0.5 rounded-lg text-xs font-semibold w-full">
          <button
            type="button"
            onClick={() => setActiveTab("review")}
            className={`flex-1 py-1.5 rounded-md transition-all ${
              activeTab === "review"
                ? "bg-white text-indigo-700 shadow-2xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t.tabExtracted}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("edit")}
            className={`flex-1 py-1.5 rounded-md transition-all ${
              activeTab === "edit"
                ? "bg-white text-indigo-700 shadow-2xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t.tabEdit}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("original")}
            className={`flex-1 py-1.5 rounded-md transition-all ${
              activeTab === "original"
                ? "bg-white text-indigo-700 shadow-2xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t.tabOriginal}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {/* Warnings Banner if any */}
        {extracted.warnings.length > 0 && (
          <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold">{t.warningsTitle}:</span>
              <ul className="list-disc list-inside space-y-0.5 text-amber-800">
                {extracted.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Desktop Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Extracted Overview & Confidence Badges (shown on desktop or when activeTab === "review") */}
          <div
            className={`lg:col-span-5 space-y-4 ${
              activeTab !== "review" ? "hidden lg:block" : "block"
            }`}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t.tabExtracted}
              </h4>
              <button
                type="button"
                onClick={() => setShowOriginalText(!showOriginalText)}
                className="hidden lg:inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-700 font-medium"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showOriginalText ? "Hide Source" : t.tabOriginal}</span>
              </button>
            </div>

            {/* Profile Summary Card */}
            <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 truncate">
                      {workingData.personalInfo.fullName || "No Name Extracted"}
                    </h3>
                  </div>
                  <p className="text-xs text-indigo-600 font-medium mt-0.5">
                    {workingData.personalInfo.jobTitle || "No Title Specified"}
                  </p>
                </div>
                {getConfidenceBadge("personalInfo.fullName")}
              </div>

              {/* Contact metadata */}
              <div className="pt-2 border-t border-slate-200/70 text-xs text-slate-600 space-y-1.5">
                {workingData.personalInfo.email && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">{workingData.personalInfo.email}</span>
                    {getConfidenceBadge("personalInfo.email")}
                  </div>
                )}
                {workingData.personalInfo.phone && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">{workingData.personalInfo.phone}</span>
                    {getConfidenceBadge("personalInfo.phone")}
                  </div>
                )}
                {workingData.personalInfo.location && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">{workingData.personalInfo.location}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Extracted Sections Summary */}
            <div className="space-y-2">
              {/* Experience summary */}
              <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Briefcase className="w-4 h-4 text-slate-500" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      {t.experienceSection}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {workingData.experience.length} position{workingData.experience.length === 1 ? "" : "s"} identified
                    </div>
                  </div>
                </div>
                {getConfidenceBadge("experience")}
              </div>

              {/* Education summary */}
              <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="w-4 h-4 text-slate-500" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      {t.educationSection}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {workingData.education.length} credential{workingData.education.length === 1 ? "" : "s"} identified
                    </div>
                  </div>
                </div>
                {getConfidenceBadge("education")}
              </div>

              {/* Skills summary */}
              <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Wrench className="w-4 h-4 text-slate-500" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      {t.skillsSection}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {workingData.skills.length} skills extracted
                    </div>
                  </div>
                </div>
                {getConfidenceBadge("skills")}
              </div>

              {/* Projects summary */}
              {workingData.projects.length > 0 && (
                <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <FolderGit2 className="w-4 h-4 text-slate-500" />
                    <div className="text-xs font-semibold text-slate-900">
                      {t.projectsSection} ({workingData.projects.length})
                    </div>
                  </div>
                </div>
              )}

              {/* Certifications summary */}
              {workingData.certifications.length > 0 && (
                <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <BadgeCheck className="w-4 h-4 text-slate-500" />
                    <div className="text-xs font-semibold text-slate-900">
                      {t.certificationsSection} ({workingData.certifications.length})
                    </div>
                  </div>
                </div>
              )}

              {/* Languages summary */}
              {workingData.languages.length > 0 && (
                <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 text-slate-500" />
                    <div className="text-xs font-semibold text-slate-900">
                      {t.languagesSection} ({workingData.languages.length})
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Source Text Drawer / Box (Desktop toggled) */}
            {showOriginalText && (
              <div className="mt-4 p-3 bg-slate-900 text-slate-100 rounded-xl text-[11px] font-mono max-h-64 overflow-y-auto leading-relaxed whitespace-pre-wrap">
                <div className="text-slate-400 font-bold mb-1 pb-1 border-b border-slate-800 flex items-center justify-between">
                  <span>{extracted.fileName}</span>
                  <span>{extracted.rawTextPreview.length} chars</span>
                </div>
                {extracted.rawTextPreview || t.noTextExtracted}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Interactive Corrections & Edits (shown on desktop or when activeTab === "edit") */}
          <div
            className={`lg:col-span-7 space-y-5 ${
              activeTab !== "edit" ? "hidden lg:block" : "block"
            }`}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t.tabEdit}
              </h4>
              <span className="text-[11px] text-slate-400">
                Edit any field before applying
              </span>
            </div>

            {/* Editable Sections Accordion */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-2xs divide-y divide-slate-100">
              {/* Section 1: Personal Information */}
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-indigo-600" />
                    {t.personalInfoSection}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={workingData.personalInfo.fullName}
                      onChange={(e) => updatePersonalInfo("fullName", e.target.value)}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Job Title
                    </label>
                    <input
                      type="text"
                      value={workingData.personalInfo.jobTitle}
                      onChange={(e) => updatePersonalInfo("jobTitle", e.target.value)}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={workingData.personalInfo.email}
                      onChange={(e) => updatePersonalInfo("email", e.target.value)}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Phone
                    </label>
                    <input
                      type="text"
                      value={workingData.personalInfo.phone}
                      onChange={(e) => updatePersonalInfo("phone", e.target.value)}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={workingData.personalInfo.location}
                      onChange={(e) => updatePersonalInfo("location", e.target.value)}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Summary */}
              <div className="p-4 space-y-2">
                <label className="block text-xs font-bold text-slate-900">
                  {t.summarySection}
                </label>
                <textarea
                  rows={3}
                  value={workingData.summary}
                  onChange={(e) => updateSummary(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 leading-relaxed"
                />
              </div>

              {/* Section 3: Work Experience entries */}
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
                    {t.experienceSection} ({workingData.experience.length})
                  </span>
                </div>

                <div className="space-y-3">
                  {workingData.experience.map((exp, idx) => (
                    <div
                      key={exp.id || idx}
                      className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-2"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={exp.jobTitle}
                          onChange={(e) => updateExperience(idx, "jobTitle", e.target.value)}
                          placeholder="Job Title"
                          className="px-2.5 py-1 text-xs rounded border border-slate-200 bg-white font-semibold"
                        />
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => updateExperience(idx, "company", e.target.value)}
                          placeholder="Company"
                          className="px-2.5 py-1 text-xs rounded border border-slate-200 bg-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-slate-500 text-[11px]">
                        <input
                          type="text"
                          value={exp.startDate}
                          onChange={(e) => updateExperience(idx, "startDate", e.target.value)}
                          placeholder="Start Date (e.g. 2021)"
                          className="px-2.5 py-1 text-xs rounded border border-slate-200 bg-white"
                        />
                        <input
                          type="text"
                          value={exp.endDate}
                          onChange={(e) => updateExperience(idx, "endDate", e.target.value)}
                          placeholder="End Date (e.g. Present)"
                          className="px-2.5 py-1 text-xs rounded border border-slate-200 bg-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 4: Skills Editor */}
              <div className="p-4 space-y-2">
                <label className="block text-xs font-bold text-slate-900">
                  {t.skillsSection} (Comma Separated)
                </label>
                <textarea
                  rows={2}
                  value={workingData.skills.map((s) => s.name).join(", ")}
                  onChange={(e) => updateSkillsString(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 leading-relaxed font-mono"
                />
              </div>
            </div>

            {/* Import Mode Selector (if existing resume has content) */}
            {hasExistingContent && (
              <div className="pt-2">
                <ImportModeSelector
                  mode={mode}
                  onChangeMode={onChangeMode}
                  t={t}
                  isRtl={isRtl}
                />
              </div>
            )}
          </div>

          {/* MOBILE ONLY: Original source tab */}
          {activeTab === "original" && (
            <div className="lg:hidden col-span-1 p-4 bg-slate-900 text-slate-100 rounded-xl text-xs font-mono whitespace-pre-wrap leading-relaxed">
              {extracted.rawTextPreview || t.noTextExtracted}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Actions */}
      <div className="border-t border-slate-200 bg-slate-50/80 px-4 sm:px-6 py-3 shrink-0 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onStartOver}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.actionStartOver}</span>
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
          >
            {t.actionCancel}
          </button>
        </div>

        <button
          type="button"
          onClick={() => onConfirmImport(workingData)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all hover:shadow-lg"
        >
          <span>{t.actionImport}</span>
          <ArrowRight className={`w-4 h-4 ${isRtl ? "rotate-180" : ""}`} />
        </button>
      </div>
    </div>
  );
};
