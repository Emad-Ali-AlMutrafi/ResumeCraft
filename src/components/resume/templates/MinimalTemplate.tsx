import React from "react";
import { ResumeData, ThemeConfig } from "../../../types";
import { ACCENT_COLOR_MAP } from "../../../data/initialResume";
import { useLanguage } from "../../../context/LanguageContext";

interface TemplateProps {
  data: ResumeData;
  theme: ThemeConfig;
}

export const MinimalTemplate: React.FC<TemplateProps> = ({ data, theme }) => {
  const { t, isRtl } = useLanguage();
  const accent = ACCENT_COLOR_MAP[theme.accentColor] || ACCENT_COLOR_MAP.royal;
  const { personalInfo, summary, experience, education, skills, projects, certifications, languages, visibleSections } = data;

  const spacingClass =
    theme.spacing === "compact"
      ? "space-y-4 text-xs"
      : theme.spacing === "spacious"
      ? "space-y-6 text-sm"
      : "space-y-5 text-xs/relaxed";

  // Build clean contact list
  const contactParts: { text: string; isLtr?: boolean }[] = [];
  if (personalInfo.email) contactParts.push({ text: personalInfo.email, isLtr: true });
  if (personalInfo.phone) contactParts.push({ text: personalInfo.phone, isLtr: true });
  if (personalInfo.location) contactParts.push({ text: personalInfo.location });
  if (personalInfo.linkedin) contactParts.push({ text: personalInfo.linkedin, isLtr: true });
  if (personalInfo.portfolio) contactParts.push({ text: personalInfo.portfolio, isLtr: true });

  return (
    <div className={`p-12 font-${theme.font} text-slate-800 bg-white h-full text-start ${isRtl ? "font-arabic" : ""}`}>
      {/* Header - Minimalist */}
      <header className="mb-6">
        <h1 className="text-3xl font-light tracking-tight text-slate-950" dir="auto">
          {personalInfo.fullName || (isRtl ? "الاسم الكامل" : "Your Full Name")}
        </h1>
        <div className="flex flex-row items-baseline justify-between gap-1 mt-1">
          <p className="text-sm font-normal tracking-wide text-slate-600" dir="auto">
            {personalInfo.jobTitle || (isRtl ? "المسمى المهني والتخصص" : "Your Professional Title")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500 font-normal tracking-wide mt-2 border-b border-slate-100 pb-3">
          {contactParts.map((item, idx) => (
            <React.Fragment key={idx}>
              <span dir={item.isLtr ? "ltr" : "auto"}>{item.text}</span>
              {idx < contactParts.length - 1 && <span className="text-slate-300 mx-1">•</span>}
            </React.Fragment>
          ))}
        </div>
      </header>

      {/* Main Body */}
      <div className={spacingClass}>
        {/* Summary */}
        {summary && (
          <section>
            <h2 className={`text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-2 ${isRtl ? "font-bold text-xs tracking-normal text-slate-500 border-b border-slate-100 pb-1" : ""}`}>
              {data.sectionTitles?.summary || t.summarySectionTitle}
            </h2>
            <p className="text-slate-700 leading-relaxed font-light" dir="auto">
              {summary}
            </p>
          </section>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <section>
            <h2 className={`text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-3 ${isRtl ? "font-bold text-xs tracking-normal text-slate-500 border-b border-slate-100 pb-1" : ""}`}>
              {data.sectionTitles?.experience || t.experienceSectionTitle}
            </h2>
            <div className="space-y-4">
              {experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-row items-baseline justify-between gap-2">
                    <div>
                      <span className="font-semibold text-slate-900 text-sm">
                        <bdi>{exp.jobTitle}</bdi>
                      </span>
                      <span className="text-slate-500">, <bdi>{exp.company}</bdi></span>
                    </div>
                    <div className="text-[11px] text-slate-400 tabular-nums shrink-0" dir="auto">
                      <bdi>{exp.startDate}</bdi> <span className="mx-0.5">–</span> <bdi>{exp.current ? t.currentPresent : exp.endDate}</bdi>
                      {exp.location && <span className="ms-1.5">| <bdi>{exp.location}</bdi></span>}
                    </div>
                  </div>
                  {exp.bullets && exp.bullets.length > 0 && (
                    <ul className="mt-1.5 space-y-1 text-slate-600 font-light">
                      {exp.bullets.filter(b => b.trim()).map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <span className="text-slate-400 text-xs leading-none mt-1 select-none shrink-0" aria-hidden="true">•</span>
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

        {/* Skills */}
        {skills.length > 0 && (
          <section>
            <h2 className={`text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-2 ${isRtl ? "font-bold text-xs tracking-normal text-slate-500 border-b border-slate-100 pb-1" : ""}`}>
              {data.sectionTitles?.skills || t.skillsSectionTitle}
            </h2>
            <p className="text-slate-700 leading-relaxed font-light">
              {skills.map((s, i) => (
                <span key={s.id}>
                  <span className="font-medium text-slate-900"><bdi>{s.name}</bdi></span>
                  {i < skills.length - 1 ? "  ·  " : ""}
                </span>
              ))}
            </p>
          </section>
        )}

        {/* Education */}
        {education.length > 0 && (
          <section>
            <h2 className={`text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-2 ${isRtl ? "font-bold text-xs tracking-normal text-slate-500 border-b border-slate-100 pb-1" : ""}`}>
              {data.sectionTitles?.education || t.educationSectionTitle}
            </h2>
            <div className="space-y-2">
              {education.map((edu) => (
                <div key={edu.id} className="flex flex-row items-baseline justify-between gap-2">
                  <div>
                    <span className="font-medium text-slate-900"><bdi>{edu.degree}</bdi></span>
                    <span className="text-slate-500">, <bdi>{edu.institution}</bdi></span>
                    {edu.gpa && <span className="text-slate-400 text-xs"> — <bdi>{edu.gpa}</bdi></span>}
                    {edu.description && (
                      <p className="text-xs text-slate-500 mt-0.5 font-light" dir="auto">{edu.description}</p>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 tabular-nums shrink-0" dir="auto">
                    <bdi>{edu.graduationYear}</bdi>
                    {edu.location && <span className="ms-1.5">| <bdi>{edu.location}</bdi></span>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {visibleSections.projects && projects.length > 0 && (
          <section>
            <h2 className={`text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-2 ${isRtl ? "font-bold text-xs tracking-normal text-slate-500 border-b border-slate-100 pb-1" : ""}`}>
              {data.sectionTitles?.projects || t.projectsSectionTitle}
            </h2>
            <div className="space-y-2.5">
              {projects.map((proj) => (
                <div key={proj.id}>
                  <div className="flex flex-row items-baseline justify-between gap-2">
                    <div>
                      <span className="font-medium text-slate-900"><bdi>{proj.name}</bdi></span>
                      {proj.role && <span className="text-slate-500 text-xs"> — <bdi>{proj.role}</bdi></span>}
                    </div>
                    {proj.link && (
                      <span className={`text-[11px] font-normal shrink-0 ${accent.textClass}`} dir="ltr">
                        {proj.link}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 font-light mt-0.5" dir="auto">{proj.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Additional: Certifications & Languages */}
        <div className="grid grid-cols-2 gap-4">
          {visibleSections.certifications && certifications.length > 0 && (
            <section>
              <h2 className={`text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-1.5 ${isRtl ? "font-bold text-xs tracking-normal text-slate-500 border-b border-slate-100 pb-1" : ""}`}>
                {data.sectionTitles?.certifications || t.certificationsSectionTitle}
              </h2>
              <div className="space-y-1">
                {certifications.map((cert) => (
                  <div key={cert.id} className="text-xs">
                    <span className="font-medium text-slate-900"><bdi>{cert.name}</bdi></span>
                    <span className="text-slate-400 text-[11px]"> (<bdi>{cert.issuer}</bdi>, <span dir="ltr">{cert.issueDate}</span>)</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {visibleSections.languages && languages.length > 0 && (
            <section>
              <h2 className={`text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-1.5 ${isRtl ? "font-bold text-xs tracking-normal text-slate-500 border-b border-slate-100 pb-1" : ""}`}>
                {data.sectionTitles?.languages || t.languagesSectionTitle}
              </h2>
              <div className="text-xs text-slate-600 font-light">
                {languages.map((l, i) => {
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
                    <span key={l.id}>
                      <span className="font-medium text-slate-900"><bdi>{l.language}</bdi></span> (<bdi>{displayLevel}</bdi>)
                      {i < languages.length - 1 ? ", " : ""}
                    </span>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
