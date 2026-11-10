import React from "react";
import { ResumeData, ThemeConfig } from "../../../types";
import { ACCENT_COLOR_MAP } from "../../../data/initialResume";
import { useLanguage } from "../../../context/LanguageContext";

interface TemplateProps {
  data: ResumeData;
  theme: ThemeConfig;
}

export const ExecutiveTemplate: React.FC<TemplateProps> = ({ data, theme }) => {
  const { t, isRtl } = useLanguage();
  const accent = ACCENT_COLOR_MAP[theme.accentColor] || ACCENT_COLOR_MAP.navy;
  const { personalInfo, summary, experience, education, skills, projects, certifications, languages, visibleSections } = data;

  const spacingClass =
    theme.spacing === "compact"
      ? "space-y-3 text-xs"
      : theme.spacing === "spacious"
      ? "space-y-5 text-sm"
      : "space-y-4 text-xs/relaxed";

  const contactItems: { text: string; isLtr?: boolean }[] = [];
  if (personalInfo.location) contactItems.push({ text: personalInfo.location });
  if (personalInfo.phone) contactItems.push({ text: personalInfo.phone, isLtr: true });
  if (personalInfo.email) contactItems.push({ text: personalInfo.email, isLtr: true });
  if (personalInfo.linkedin) contactItems.push({ text: personalInfo.linkedin, isLtr: true });
  if (personalInfo.portfolio) contactItems.push({ text: personalInfo.portfolio, isLtr: true });

  return (
    <div className={`p-12 font-${theme.font} text-slate-900 bg-white h-full text-start ${isRtl ? "font-arabic" : ""}`}>
      {/* Formal Header: Centered, Authoritative */}
      <header className="text-center pb-4 border-b-2 border-slate-900 mb-4">
        <h1 className="text-3xl font-bold tracking-tight uppercase text-slate-950" dir="auto">
          {personalInfo.fullName || (isRtl ? "الاسم الكامل" : "Your Full Name")}
        </h1>
        <p className={`text-sm font-semibold tracking-wider uppercase mt-1 ${accent.textClass}`} dir="auto">
          {personalInfo.jobTitle || (isRtl ? "المسمى المهني والتخصص" : "Your Professional Title")}
        </p>

        {contactItems.length > 0 && (
          <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-1 text-xs text-slate-600 mt-2 font-medium">
            {contactItems.map((item, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-slate-300 mx-1">•</span>}
                <span dir={item.isLtr ? "ltr" : "auto"}>{item.text}</span>
              </React.Fragment>
            ))}
          </div>
        )}
      </header>

      {/* Main Body */}
      <div className={spacingClass}>
        {/* Executive Summary */}
        {summary && (
          <section>
            <div className="border-b border-slate-300 pb-0.5 mb-1.5 flex justify-between items-baseline">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950">
                {data.sectionTitles?.summary || t.summarySectionTitle}
              </h2>
            </div>
            <p className="text-slate-800 leading-relaxed" dir="auto">
              {summary}
            </p>
          </section>
        )}

        {/* Professional Experience */}
        {experience.length > 0 && (
          <section>
            <div className="border-b border-slate-300 pb-0.5 mb-2 flex justify-between items-baseline">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950">
                {data.sectionTitles?.experience || t.experienceSectionTitle}
              </h2>
            </div>
            <div className="space-y-3.5">
              {experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-row items-baseline justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-950 text-sm">
                        <bdi>{exp.company}</bdi>
                      </span>
                      <span className="text-slate-700 italic"> — <bdi>{exp.jobTitle}</bdi></span>
                    </div>
                    <div className="text-xs text-slate-600 font-semibold tabular-nums shrink-0" dir="auto">
                      <bdi>{exp.startDate}</bdi> <span className="mx-0.5">–</span> <bdi>{exp.current ? t.currentPresent : exp.endDate}</bdi>
                      {exp.location && <span className="ms-1.5">| <bdi>{exp.location}</bdi></span>}
                    </div>
                  </div>
                  {exp.bullets && exp.bullets.length > 0 && (
                    <ul className="mt-1 space-y-0.5 text-slate-800">
                      {exp.bullets.filter(b => b.trim()).map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-snug">
                          <span className="text-slate-500 text-xs leading-none mt-1 select-none shrink-0" aria-hidden="true">•</span>
                          <span className="flex-1" dir="auto">{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {education.length > 0 && (
          <section>
            <div className="border-b border-slate-300 pb-0.5 mb-1.5 flex justify-between items-baseline">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950">
                {data.sectionTitles?.education || t.educationSectionTitle}
              </h2>
            </div>
            <div className="space-y-2">
              {education.map((edu) => (
                <div key={edu.id} className="flex flex-row items-baseline justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-950"><bdi>{edu.institution}</bdi></span>
                    <span className="text-slate-700">, <bdi>{edu.degree}</bdi></span>
                    {edu.gpa && <span className="text-xs text-slate-600 font-normal"> (<bdi>{edu.gpa}</bdi>)</span>}
                    {edu.description && (
                      <p className="text-xs text-slate-600 mt-0.5" dir="auto">{edu.description}</p>
                    )}
                  </div>
                  <div className="text-xs text-slate-600 font-medium tabular-nums shrink-0" dir="auto">
                    <bdi>{edu.graduationYear}</bdi>
                    {edu.location && <span className="ms-1.5">| <bdi>{edu.location}</bdi></span>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Core Competencies & Skills */}
        {skills.length > 0 && (
          <section>
            <div className="border-b border-slate-300 pb-0.5 mb-1.5 flex justify-between items-baseline">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950">
                {data.sectionTitles?.skills || t.skillsSectionTitle}
              </h2>
            </div>
            <div className="text-xs text-slate-800 leading-relaxed">
              <span className="font-semibold text-slate-900">
                {isRtl ? "المهارات والخبرات الأساسية: " : "Technical & Leadership Skills: "}
              </span>
              {skills.map((s, idx) => (
                <span key={s.id}>
                  <bdi>{s.name}</bdi>
                  {idx < skills.length - 1 ? " • " : ""}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {visibleSections.projects && projects.length > 0 && (
          <section>
            <div className="border-b border-slate-300 pb-0.5 mb-1.5 flex justify-between items-baseline">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950">
                {data.sectionTitles?.projects || t.projectsSectionTitle}
              </h2>
            </div>
            <div className="space-y-2">
              {projects.map((proj) => (
                <div key={proj.id}>
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-slate-900"><bdi>{proj.name}</bdi></span>
                    {proj.link && (
                      <span className="text-xs text-slate-500" dir="ltr">
                        {proj.link}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-700 mt-0.5" dir="auto">{proj.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certifications & Credentials */}
        {visibleSections.certifications && certifications.length > 0 && (
          <section>
            <div className="border-b border-slate-300 pb-0.5 mb-1.5 flex justify-between items-baseline">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950">
                {data.sectionTitles?.certifications || t.certificationsSectionTitle}
              </h2>
            </div>
            <div className="text-xs text-slate-800 space-y-1">
              {certifications.map((cert) => (
                <div key={cert.id} className="flex justify-between">
                  <span className="font-semibold"><bdi>{cert.name}</bdi> — <bdi>{cert.issuer}</bdi></span>
                  <span className="text-slate-600 tabular-nums" dir="ltr">{cert.issueDate}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Languages */}
        {visibleSections.languages && languages && languages.length > 0 && (
          <section>
            <div className="border-b border-slate-300 pb-0.5 mb-1.5 flex justify-between items-baseline">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950">
                {data.sectionTitles?.languages || t.languagesSectionTitle}
              </h2>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-800">
              {languages.map((l) => {
                const displayLevel =
                  l.proficiency === "Native"
                    ? t.langNative
                    : l.proficiency === "Fluent"
                    ? t.langFluent
                    : l.proficiency === "Proficient"
                    ? t.langProficient
                    : l.proficiency === "Conversational"
                    ? t.langConversational
                    : l.proficiency;

                return (
                  <div key={l.id}>
                    <span className="font-semibold"><bdi>{l.language}</bdi>:</span>{" "}
                    <span className="text-slate-600"><bdi>{displayLevel}</bdi></span>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
