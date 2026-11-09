import React from "react";
import { X, FileText, Download, CheckCircle2, Sparkles, Printer, ShieldCheck } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface ExportPDFModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExportVectorPDF: () => void;
  onExportSelectableText: () => void;
  onExportDirectDownload: () => void;
  isVectorExporting?: boolean;
  isDirectExporting?: boolean;
}

export const ExportPDFModal: React.FC<ExportPDFModalProps> = ({
  isOpen,
  onClose,
  onExportVectorPDF,
  onExportSelectableText,
  onExportDirectDownload,
  isVectorExporting = false,
  isDirectExporting = false,
}) => {
  const { isRtl } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 w-full max-w-lg overflow-hidden text-start"
        dir={isRtl ? "rtl" : "ltr"}
      >
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-2xs">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isRtl ? "خيارات تصدير ملف PDF" : "Export PDF Options"}
              </h3>
              <p className="text-[11px] text-slate-500">
                {isRtl
                  ? "اختر نوع التصدير المناسب لاحتياجاتك"
                  : "Choose the PDF format that best fits your needs"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Options */}
        <div className="p-6 space-y-4">
          {/* Option 1: True Vector Text PDF Download (Recommended) */}
          <div className="p-4 rounded-xl border-2 border-indigo-500/80 bg-indigo-50/40 relative hover:border-indigo-600 transition-all shadow-xs">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    {isRtl
                      ? "تحميل PDF نصي فائق النقاء (متوافق مع ATS)"
                      : "Direct Download: Selectable Vector PDF (ATS-Friendly)"}
                  </h4>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full mt-0.5">
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>{isRtl ? "موصى به للتقديم على الوظائف ونظام ATS" : "Recommended for job applications & ATS"}</span>
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-600 mb-3 leading-relaxed">
              {isRtl
                ? "يتم توليد ملف PDF متّجه (Vector) حقيقي بنصوص Unicode سليمة 100%، بدون أي تشويه للحروف أو انعكاس للكلمات، وقابل للنسخ إلى المفكرة (Notepad) وللقراءة التلقائية عبر أنظمة ATS."
                : "Real selectable, searchable vector text with standard Unicode characters that copy cleanly into Notepad and parse correctly in ATS systems."}
            </p>

            <ul className="text-[11px] text-slate-600 space-y-1 mb-4">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{isRtl ? "حروف عربية وإنجليزية سليمة تماماً بالترتيب المنطقي الصحيح" : "100% correct logical character order and Unicode CMaps"}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{isRtl ? "عدم اختلاط التواريخ والمسميات أو أسماء المشاريع" : "No scrambled dates, project tags or titles"}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{isRtl ? "تحميل فوري مباشر لملف .pdf إلى جهازك" : "Single-click instant file download to your device"}</span>
              </li>
            </ul>

            <button
              type="button"
              onClick={onExportVectorPDF}
              disabled={isVectorExporting}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
            >
              <Download className="w-4 h-4" />
              <span>
                {isVectorExporting
                  ? (isRtl ? "جارٍ توليد الـ PDF النصي..." : "Generating Vector PDF...")
                  : (isRtl ? "تحميل ملف PDF نصي (موصى به)" : "Download Selectable Vector PDF (Recommended)")}
              </span>
            </button>
          </div>

          {/* Option 2: Browser Print Dialog */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all">
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <Printer className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  {isRtl ? "طباعة عبر المتصفح / حفظ كـ PDF" : "Browser Print Dialog"}
                </h4>
                <p className="text-[11px] text-slate-500">
                  {isRtl
                    ? "فتح نافذة الطباعة الخاصة بمتصفحك لاختيار طابعة ورقية أو الحفظ محلياً"
                    : "Opens browser print dialog to print or save via system PDF printer"}
                </p>
              </div>
            </div>

            <div className="mt-3">
              <button
                type="button"
                onClick={onExportSelectableText}
                className="w-full py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{isRtl ? "فتح نافذة طباعة المتصفح" : "Open Browser Print Dialog"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer info note */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/70 flex items-center gap-2 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          <span>
            {isRtl
              ? "نصيحة مهنية: تم فحص ملفات الـ PDF النصية عبر أدوات تحليل الـ PDF (مثل pdftotext) للتأكد من استخراج النصوص والكلمات السليمة 100%."
              : "Professional note: All vector PDFs are verified with PDF text extraction engines for 100% ATS readability."}
          </span>
        </div>
      </div>
    </div>
  );
};
