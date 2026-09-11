import React from "react";
import { ResumeData, ThemeConfig, ZoomLevel } from "../../types";
import { TemplateRenderer } from "./TemplateRenderer";
import { useLanguage } from "../../context/LanguageContext";

interface ResumePreviewProps {
  data: ResumeData;
  theme: ThemeConfig;
  zoom: ZoomLevel;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({ data, theme, zoom }) => {
  const { dir, isRtl } = useLanguage();
  // Zoom scale factor
  const scale = zoom / 100;

  return (
    <div className="w-full h-full flex flex-col items-center justify-start overflow-auto p-4 sm:p-8 bg-slate-100/70 select-text print:!p-0 print:!m-0 print:!bg-white print:!overflow-visible print:!block">
      {/* Scaled wrapper to handle dynamic zoom preview */}
      <div
        style={{
          transform: `scale(${scale})`,
          transformOrigin: "top center",
          transition: "transform 0.15s ease-out",
        }}
        className="resume-zoom-wrapper my-auto pb-12 print:!m-0 print:!p-0 print:!transform-none print:!block"
      >
        {/*
          A4 Resume Document:
          Width: 210mm (approx 794px at 96 DPI)
          Min-Height: 297mm (approx 1123px at 96 DPI)
        */}
        <div
          id="printable-resume"
          dir={dir}
          className={`w-[210mm] min-w-[210mm] max-w-[210mm] shrink-0 min-h-[297mm] bg-white text-slate-900 shadow-xl shadow-slate-900/10 border border-slate-200/80 rounded-xs mx-auto overflow-hidden relative print:!border-none print:!shadow-none print:!m-0 print:!overflow-visible print:!w-[210mm] print:!min-h-[297mm] ${
            isRtl ? "text-start font-arabic" : "text-start"
          }`}
        >
          <TemplateRenderer data={data} theme={theme} />
        </div>
      </div>
    </div>
  );
};

