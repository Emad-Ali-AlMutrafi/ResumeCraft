import React from "react";
import { ResumeData, ThemeConfig } from "../../../types";
import { ACCENT_COLOR_MAP } from "../../../data/initialResume";
import { Mail, Phone, MapPin, Globe, Linkedin } from "lucide-react";
import { useLanguage } from "../../../context/LanguageContext";

interface TemplateProps {
  data: ResumeData;
  theme: ThemeConfig;
}

export const ModernTemplate: React.FC<TemplateProps> = ({ data, theme }) => {
  const { t, isRtl } = useLanguage();
  const accent = ACCENT_COLOR_MAP[theme.accentColor] || ACCENT_COLOR_MAP.royal;
  const { personalInfo, summary, experience, education, skills, projects, certifications, languages, visibleSections } = data;

  const spacingClass =
    theme.spacing === "compact"
      ? "space-y-4 text-xs"
      : theme.spacing === "spacious"
      ? "space-y-6 text-sm"
      : "space-y-5 text-xs/relaxed";

  const sectionMargin =
    theme.spacing === "compact" ? "mb-3" : theme.spacing === "spacious" ? "mb-4" : "mb-3.5";

  return (
    <div className={`p-10 font-${theme.font} text-slate-800 bg-white h-full text-start ${isRtl ? "font-arabic" : ""}`}>
      {/* Header */}
      <header className={`border-b-2 ${accent.borderClass} pb-4 ${sectionMargin}`}>
        <div className="flex flex-row items-baseline justify-between gap-2">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-950" dir="auto">
              {personalInfo.fullName || (isRtl ? "الاسم الكامل" : "Your Full Name")}
            </h1>
            <p className={`text-base font-semibold mt-0.5 ${accent.textClass}`} dir="auto">
              {personalInfo.jobTitle || (isRtl ? "المسمى المهني والتخصص" : "Your Professional Title")}
            </p>
          </div>
        </div>

        {/* Contact Strip */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-slate-600 font-medium">
          {personalInfo.email && (
            <span className="inline-flex items-center gap-1.5 me-3 mb-1">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span dir="ltr">{personalInfo.email}</span>
            </span>
          )}
          {personalInfo.phone && (
            <span className="inline-flex items-center gap-1.5 me-3 mb-1">
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span dir="ltr">{personalInfo.phone}</span>
            </span>
          )}
          {personalInfo.location && (
            <span className="inline-flex items-center gap-1.5 me-3 mb-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span dir="auto">{personalInfo.location}</span>
            </span>
          )}
          {personalInfo.linkedin && (
            <span className="inline-flex items-center gap-1.5 me-3 mb-1">
              <Linkedin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span dir="ltr">{personalInfo.linkedin}</span>
            </span>
          )}
          {personalInfo.portfolio && (
            <span className="inline-flex items-center gap-1.5 me-3 mb-1">
              <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span dir="ltr">{personalInfo.portfolio}</span>
            </span>
          )}
        </div>
      </header>

      {/* Main Body */}
      <div className={spacingClass}>
        {/* Professional Summary */}
        {summary && (
          <section>
            <h2 className={`text-xs font-bold uppercase tracking-wider ${accent.textClass} mb-1.5 flex items-center gap-2`}>
              {isRtl && <span className={`w-1.5 h-3.5 rounded-full ${accent.bgClass} opacity-90 shrink-0`} />}
              <span>{data.sectionTitles?.summary || t.summarySectionTitle}</span>
              <span className="h-px flex-1 bg-slate-200"></span>
            </h2>
            <p className="text-slate-700 leading-relaxed" dir="auto">
              {summary}
            </p>
          </section>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <section>
            <h2 className={`text-xs font-bold uppercase tracking-wider ${accent.textClass} mb-2.5 flex items-center gap-2`}>
              {isRtl && <span className={`w-1.5 h-3.5 rounded-full ${accent.bgClass} opacity-90 shrink-0`} />}
              <span>{data.sectionTitles?.experience || t.experienceSectionTitle}</span>
              <span className="h-px flex-1 bg-slate-200"></span>
            </h2>
            <div className="space-y-3.5">
              {experience.map((exp) => (
                <div key={exp.id} className="relative">
                  <div className="flex flex-row items-baseline justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900 text-sm">
                        <bdi>{exp.jobTitle}</bdi>
                      </span>
                      <span className="text-slate-600 font-medium"> — <bdi>{exp.company}</bdi></span>
                    </div>
                    <div className="text-xs text-slate-500 font-medium tabular-nums shrink-0" dir="auto">
                      <bdi>{exp.startDate}</bdi> <span className="mx-0.5">–</span> <bdi>{exp.current ? t.currentPresent : exp.endDate}</bdi>
                      {exp.location && <span className="ms-1.5">• <bdi>{exp.location}</bdi></span>}
                    </div>
                  </div>
                  {exp.bullets && exp.bullets.length > 0 && (
                    <ul className="mt-1.5 space-y-1 text-slate-700">
                      {exp.bullets.filter(b => b.trim()).map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-snug">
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
            <h2 className={`text-xs font-bold uppercase tracking-wider ${accent.textClass} mb-2 flex items-center gap-2`}>
              {isRtl && <span className={`w-1.5 h-3.5 rounded-full ${accent.bgClass} opacity-90 shrink-0`} />}
              <span>{data.sectionTitles?.skills || t.skillsSectionTitle}</span>
              <span className="h-px flex-1 bg-slate-200"></span>
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((skill) => (
                <span
                  key={skill.id}
                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${accent.badgeBg} ${accent.badgeText} border border-slate-200/60 me-1.5 mb-1.5`}
                >
                  <bdi>{skill.name}</bdi>
                  {skill.level && (
                    <span className="ms-1 text-[10px] opacity-75 capitalize font-normal">
                      (<bdi>{skill.level}</bdi>)
                    </span>
                  )}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {education.length > 0 && (
          <section>
            <h2 className={`text-xs font-bold uppercase tracking-wider ${accent.textClass} mb-2 flex items-center gap-2`}>
              {isRtl && <span className={`w-1.5 h-3.5 rounded-full ${accent.bgClass} opacity-90 shrink-0`} />}
              <span>{data.sectionTitles?.education || t.educationSectionTitle}</span>
              <span className="h-px flex-1 bg-slate-200"></span>
            </h2>
            <div className="space-y-2">
              {education.map((edu) => (
                <div key={edu.id} className="flex flex-row items-baseline justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-900 text-sm"><bdi>{edu.degree}</bdi></span>
                    <span className="text-slate-600 font-medium">, <bdi>{edu.institution}</bdi></span>
                    {edu.gpa && <span className="text-xs text-slate-500 font-normal"> (<bdi>{edu.gpa}</bdi>)</span>}
                    {edu.description && (
                      <p className="text-xs text-slate-600 mt-0.5" dir="auto">{edu.description}</p>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 font-medium tabular-nums shrink-0" dir="auto">
                    <bdi>{edu.graduationYear}</bdi>
                    {edu.location && <span className="ms-1.5">• <bdi>{edu.location}</bdi></span>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {visibleSections.projects && projects.length > 0 && (
          <section>
            <h2 className={`text-xs font-bold uppercase tracking-wider ${accent.textClass} mb-2 flex items-center gap-2`}>
              {isRtl && <span className={`w-1.5 h-3.5 rounded-full ${accent.bgClass} opacity-90 shrink-0`} />}
              <span>{data.sectionTitles?.projects || t.projectsSectionTitle}</span>
              <span className="h-px flex-1 bg-slate-200"></span>
            </h2>
            <div className="space-y-2.5">
              {projects.map((proj) => (
                <div key={proj.id} className="break-inside-avoid">
                  <div className="flex flex-row items-baseline justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900"><bdi>{proj.name}</bdi></span>
                      {proj.role && <span className="text-slate-600 font-medium"> — <bdi>{proj.role}</bdi></span>}
                      {proj.technologies && (
                        <bdi className="text-xs text-slate-500 ms-1.5 font-normal" dir="ltr">
                          [{proj.technologies}]
                        </bdi>
                      )}
                    </div>
                    {proj.link && (
                      <span className={`text-xs font-medium shrink-0 ${accent.textClass}`} dir="ltr">
                        {proj.link}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-700 mt-1 leading-relaxed" dir="auto">{proj.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certifications & Languages 2-column if both present */}
        <div className="grid grid-cols-2 gap-4">
          {visibleSections.certifications && certifications.length > 0 && (
            <section>
              <h2 className={`text-xs font-bold uppercase tracking-wider ${accent.textClass} mb-1.5 flex items-center gap-2`}>
                {isRtl && <span className={`w-1.5 h-3.5 rounded-full ${accent.bgClass} opacity-90 shrink-0`} />}
                <span>{data.sectionTitles?.certifications || t.certificationsSectionTitle}</span>
                <span className="h-px flex-1 bg-slate-200"></span>
              </h2>
              <div className="space-y-1.5">
                {certifications.map((cert) => (
                  <div key={cert.id} className="text-xs">
                    <div className="font-semibold text-slate-900"><bdi>{cert.name}</bdi></div>
                    <div className="text-slate-500 text-[11px]" dir="auto">
                      <bdi>{cert.issuer}</bdi> • <span className="tabular-nums" dir="ltr">{cert.issueDate}</span>
                      {cert.credentialId && <span className="ms-1 font-mono" dir="ltr">• ID: {cert.credentialId}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {visibleSections.languages && languages.length > 0 && (
            <section>
              <h2 className={`text-xs font-bold uppercase tracking-wider ${accent.textClass} mb-1.5 flex items-center gap-2`}>
                {isRtl && <span className={`w-1.5 h-3.5 rounded-full ${accent.bgClass} opacity-90 shrink-0`} />}
                <span>{data.sectionTitles?.languages || t.languagesSectionTitle}</span>
                <span className="h-px flex-1 bg-slate-200"></span>
              </h2>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                {languages.map((lang) => {
                  const displayLevel =
                    lang.proficiency === "Native"
                      ? t.langNative
                      : lang.proficiency === "Fluent"
                      ? t.langFluent
                      : lang.proficiency === "Proficient"
                      ? t.langProficient
                      : lang.proficiency === "Conversational"
                      ? t.langConversational
                      : lang.proficiency;

                  return (
                    <div key={lang.id} className="text-slate-800">
                      <span className="font-semibold"><bdi>{lang.language}</bdi>:</span>{" "}
                      <span className="text-slate-600"><bdi>{displayLevel}</bdi></span>
                    </div>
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
