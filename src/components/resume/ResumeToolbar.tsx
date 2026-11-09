import React from "react";
import { ThemeConfig, TemplateId, AccentColor, ResumeFont, SpacingScale, ZoomLevel } from "../../types";
import {
  Type,
  Sliders,
  Check,
  RotateCcw,
  Languages,
  Download,
  RefreshCw,
  FileUp,
  Printer,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface ResumeToolbarProps {
  theme: ThemeConfig;
  onUpdateTheme: (theme: ThemeConfig) => void;
  zoom: ZoomLevel;
  onUpdateZoom: (zoom: ZoomLevel) => void;
  onResetData?: () => void;
  onLoadArabicData?: () => void;
  onExportPDF?: () => void;
  onPrintResume?: () => void;
  isExporting?: boolean;
  exportStep?: "idle" | "preparing" | "generating" | "downloaded";
  onOpenImport?: () => void;
}

export const ResumeToolbar: React.FC<ResumeToolbarProps> = ({
  theme,
  onUpdateTheme,
  zoom,
  onUpdateZoom,
  onResetData,
  onLoadArabicData,
  onExportPDF,
  onPrintResume,
  isExporting = false,
  exportStep = "idle",
  onOpenImport,
}) => {
  const { t, isRtl } = useLanguage();

  const templates: { id: TemplateId; label: string }[] = [
    { id: "modern", label: t.templateModernName },
    { id: "minimal", label: t.templateMinimalName },
    { id: "executive", label: t.templateExecutiveName },
  ];

  const accents: { id: AccentColor; label: string; bg: string }[] = [
    { id: "royal", label: isRtl ? "أزرق ملكي" : "Royal Blue", bg: "bg-[#4F46E5]" },
    { id: "navy", label: isRtl ? "كحلي كلاسيكي" : "Navy", bg: "bg-[#0F172A]" },
    { id: "emerald", label: isRtl ? "أخضر زمردي" : "Emerald", bg: "bg-[#059669]" },
    { id: "burgundy", label: isRtl ? "عنابي" : "Burgundy", bg: "bg-[#881337]" },
    { id: "slate", label: isRtl ? "رمادي حجري" : "Slate", bg: "bg-[#475569]" },
  ];

  const fonts: { id: ResumeFont; label: string }[] = isRtl
    ? [
        { id: "inter", label: "IBM Plex عربي (حديث)" },
        { id: "geist", label: "القاهرة Cairo (عصري)" },
        { id: "source", label: "نسخ احترافي" },
        { id: "georgia", label: "تقليدي كلاسيكي" },
      ]
    : [
        { id: "inter", label: "Inter (Modern)" },
        { id: "geist", label: "Geist (Clean)" },
        { id: "source", label: "Source Sans" },
        { id: "georgia", label: "Georgia (Serif)" },
      ];

  const spacings: { id: SpacingScale; label: string }[] = [
    { id: "compact", label: t.spacingCompact },
    { id: "comfortable", label: t.spacingComfortable },
    { id: "spacious", label: t.spacingSpacious },
  ];

  const zooms: ZoomLevel[] = [75, 100, 125];

  return (
    <div className="no-print bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-xl px-3 py-2 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700">
      {/* Left controls: Template, Color, Font, Spacing */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {/* Template Selector */}
        <div className="flex items-center gap-1 bg-slate-100/80 p-0.5 rounded-lg">
          {templates.map((tmpl) => (
            <button
              key={tmpl.id}
              type="button"
              onClick={() => onUpdateTheme({ ...theme, templateId: tmpl.id })}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                theme.templateId === tmpl.id
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tmpl.label}
            </button>
          ))}
        </div>

        <div className="h-4 w-px bg-slate-200 hidden sm:block" />

        {/* Accent Color Circles */}
        <div className="flex items-center gap-1">
          {accents.map((acc) => (
            <button
              key={acc.id}
              type="button"
              title={acc.label}
              onClick={() => onUpdateTheme({ ...theme, accentColor: acc.id })}
              className={`w-5 h-5 rounded-full ${acc.bg} flex items-center justify-center transition-transform ${
                theme.accentColor === acc.id
                  ? "ring-2 ring-offset-2 ring-indigo-500 scale-110"
                  : "hover:scale-105 opacity-85 hover:opacity-100"
              }`}
            >
              {theme.accentColor === acc.id && (
                <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
              )}
            </button>
          ))}
        </div>

        <div className="h-4 w-px bg-slate-200 hidden sm:block" />

        {/* Font Selector */}
        <div className="flex items-center gap-1">
          <Type className="w-3.5 h-3.5 text-slate-400 hidden md:inline-block" />
          <select
            value={theme.font}
            onChange={(e) => onUpdateTheme({ ...theme, font: e.target.value as ResumeFont })}
            className="bg-slate-100 hover:bg-slate-200/70 text-slate-800 text-[11px] font-medium py-1 px-2 rounded-md border-none focus:outline-none cursor-pointer"
          >
            {fonts.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        {/* Spacing Selector */}
        <div className="flex items-center gap-1">
          <Sliders className="w-3.5 h-3.5 text-slate-400 hidden lg:inline-block" />
          <select
            value={theme.spacing}
            onChange={(e) => onUpdateTheme({ ...theme, spacing: e.target.value as SpacingScale })}
            className="bg-slate-100 hover:bg-slate-200/70 text-slate-800 text-[11px] font-medium py-1 px-2 rounded-md border-none focus:outline-none cursor-pointer"
          >
            {spacings.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Right controls: Zoom and Reset */}
      <div className="flex items-center gap-2 ms-auto">
        <div className="flex items-center bg-slate-100/80 p-0.5 rounded-lg">
          {zooms.map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => onUpdateZoom(z)}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                zoom === z
                  ? "bg-white text-slate-900 shadow-2xs font-bold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {z}%
            </button>
          ))}
        </div>

        {/* Import Resume button */}
        {onOpenImport && (
          <button
            type="button"
            onClick={onOpenImport}
            title={isRtl ? "استيراد سيرة ذاتية من ملف" : "Import resume from PDF/DOCX"}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-md shadow-2xs transition-colors"
          >
            <FileUp className="w-3.5 h-3.5 text-indigo-600" />
            <span className="hidden sm:inline">
              {isRtl ? "استيراد" : "Import"}
            </span>
          </button>
        )}

        {/* PDF Selectable Text (Vector Print) button */}
        {onPrintResume && (
          <button
            type="button"
            onClick={onPrintResume}
            title={isRtl ? "حفظ كـ PDF نصي فائق النقاء (قابل للتحديد ومتوافق مع ATS)" : "Save as Selectable Vector PDF (ATS Friendly)"}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/90 rounded-md shadow-2xs transition-all active:scale-98"
          >
            <Printer className="w-3.5 h-3.5 text-indigo-600" />
            <span className="hidden sm:inline">
              {isRtl ? "PDF نصي (قابل للتحديد)" : "Selectable PDF"}
            </span>
          </button>
        )}

        {/* Direct Download PDF button */}
        {onExportPDF && (
          <button
            type="button"
            onClick={onExportPDF}
            disabled={isExporting || exportStep !== "idle"}
            title={t.exportPdfBtn}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-white rounded-md shadow-2xs transition-all disabled:opacity-85 ${
              exportStep === "downloaded"
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-indigo-600 hover:bg-indigo-700"
            }`}
          >
            {exportStep === "downloaded" ? (
              <Check className="w-3 h-3 text-white" />
            ) : isExporting || exportStep === "preparing" || exportStep === "generating" ? (
              <RefreshCw className="w-3 h-3 animate-spin text-white" />
            ) : (
              <Download className="w-3 h-3" />
            )}
            <span className="hidden sm:inline">
              {exportStep === "preparing"
                ? isRtl
                  ? "جارٍ التجهيز..."
                  : "Preparing PDF..."
                : exportStep === "generating"
                ? isRtl
                  ? "جارٍ الإنشاء..."
                  : "Generating PDF..."
                : exportStep === "downloaded"
                ? isRtl
                  ? "تم التحميل"
                  : "PDF downloaded"
                : t.exportPdfBtn}
            </span>
          </button>
        )}

        {/* Load Arabic sample data button if in Arabic mode */}
        {isRtl && onLoadArabicData && (
          <button
            type="button"
            onClick={onLoadArabicData}
            title="تحميل سيرة ذاتية نموذجية باللغة العربية"
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 rounded-md transition-colors"
          >
            <Languages className="w-3 h-3" />
            <span>نموذج عربي</span>
          </button>
        )}

        {onResetData && (
          <button
            type="button"
            onClick={onResetData}
            title={t.resetToSample}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

