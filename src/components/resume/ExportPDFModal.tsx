import React from "react";
import { X, FileText, Download, CheckCircle2, Sparkles, Printer, ShieldCheck } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface ExportPDFModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExportSelectableText: () => void;
  onExportDirectDownload: () => void;
  isDirectExporting?: boolean;
}

export const ExportPDFModal: React.FC<ExportPDFModalProps> = ({
  isOpen,
  onClose,
  onExportSelectableText,
  onExportDirectDownload,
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
          {/* Option 1: Vector / Selectable Text PDF (Recommended) */}
          <div className="p-4 rounded-xl border-2 border-indigo-500/80 bg-indigo-50/40 relative hover:border-indigo-600 transition-all shadow-xs">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Printer className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    {isRtl
                      ? "PDF نصي فائق النقاء (قابل للتحديد ومتوافق مع ATS)"
                      : "Selectable Vector PDF (ATS-Friendly)"}
                  </h4>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full mt-0.5">
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>{isRtl ? "موصى به للتقديم على الوظائف" : "Recommended for job applications"}</span>
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-600 mb-3 leading-relaxed">
              {isRtl
                ? "ملف متكامل يحتوي على نصوص حقيقية يمكن تحديدها ونسخها والبحث فيها بالكامل. يتيح لأنظمة التوظيف الذكية (ATS) ومسؤولي التوظيف قراءة سيرتك الذاتية وتحديد بياناتك دون أي مشاكل."
                : "Real selectable, searchable vector text that can be copied and parsed by Applicant Tracking Systems (ATS) and recruiters."}
            </p>

            <ul className="text-[11px] text-slate-600 space-y-1 mb-4">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{isRtl ? "نصوص عربية وإنجليزية حقيقية 100% قابلة للتحديد والنسخ" : "100% real selectable and copyable text"}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{isRtl ? "جودة خطوط متجهة فائقة النقاء (Vector) بدون تشويش" : "Crisp vector typography with infinite zoom clarity"}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{isRtl ? "روابط تفاعلية نشطة (LinkedIn، الهاتف، البريد)" : "Active clickable links (LinkedIn, email, phone)"}</span>
              </li>
            </ul>

            <button
              type="button"
              onClick={onExportSelectableText}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{isRtl ? "حفظ كـ PDF نصي (موصى به)" : "Save as Selectable PDF (Recommended)"}</span>
            </button>
          </div>

          {/* Option 2: Direct File Download */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all">
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <Download className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  {isRtl ? "تحميل فوري مباشر" : "Direct Download"}
                </h4>
                <p className="text-[11px] text-slate-500">
                  {isRtl
                    ? "تنزيل فوري لملف الـ PDF بنقرة واحدة إلى مجلد التنزيلات بجهازك"
                    : "Direct single-click file download directly to your downloads folder"}
                </p>
              </div>
            </div>

            <div className="mt-3">
              <button
                type="button"
                onClick={onExportDirectDownload}
                disabled={isDirectExporting}
                className="w-full py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isRtl ? "تحميل فوري مباشر" : "Direct File Download"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer info note */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/70 flex items-center gap-2 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          <span>
            {isRtl
              ? "نصيحة مهنية: يفضل دائماً استخدام الـ PDF النصي عند التقديم على الشركات لتتمكن أنظمة الـ ATS من فحص سيرتك الذاتية."
              : "Professional tip: Always prefer selectable text PDFs so recruitment ATS systems can scan your experience."}
          </span>
        </div>
      </div>
    </div>
  );
};
