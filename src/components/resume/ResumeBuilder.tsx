import React, { useState } from "react";
import { ResumeData, ThemeConfig, ZoomLevel } from "../../types";
import { ResumeForm } from "./ResumeForm";
import { ResumeToolbar } from "./ResumeToolbar";
import { ResumePreview } from "./ResumePreview";
import { TemplateSelectorModal } from "./TemplateSelectorModal";
import { Edit3, Eye, Sparkles, Bot, FileUp } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface ResumeBuilderProps {
  data: ResumeData;
  onChangeData: (data: ResumeData) => void;
  theme: ThemeConfig;
  onChangeTheme: (theme: ThemeConfig) => void;
  zoom: ZoomLevel;
  onChangeZoom: (zoom: ZoomLevel) => void;
  onResetData: () => void;
  onLoadArabicData?: () => void;
  isTemplateModalOpen: boolean;
  onCloseTemplateModal: () => void;
  onOpenTailorModal?: () => void;
  onOpenAISettings?: () => void;
  onOpenImportModal?: () => void;
  onExportPDF?: () => void;
  onPrintResume?: () => void;
  isExporting?: boolean;
  exportStep?: "idle" | "preparing" | "generating" | "downloaded";
}

export const ResumeBuilder: React.FC<ResumeBuilderProps> = ({
  data,
  onChangeData,
  theme,
  onChangeTheme,
  zoom,
  onChangeZoom,
  onResetData,
  onLoadArabicData,
  isTemplateModalOpen,
  onCloseTemplateModal,
  onOpenTailorModal,
  onOpenAISettings,
  onOpenImportModal,
  onExportPDF,
  onPrintResume,
  isExporting = false,
  exportStep = "idle",
}) => {
  const { t, isRtl } = useLanguage();
  // Mobile / Tablet segmented tab toggle: "edit" or "preview"
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");

  // Ensure preview is visible whenever export is active so DOM is unclipped & measurable
  React.useEffect(() => {
    if (isExporting && mobileTab !== "preview") {
      setMobileTab("preview");
    }
  }, [isExporting, mobileTab]);

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-3.5rem)] overflow-hidden bg-slate-100 print:!h-auto print:!overflow-visible print:!bg-white">
      {/* Mobile Segmented View Control (visible on screens < lg) */}
      <div className="no-print lg:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-semibold w-full max-w-xs mx-auto">
          <button
            type="button"
            onClick={() => setMobileTab("edit")}
            className={`flex-1 py-1.5 rounded-md flex items-center justify-center gap-1.5 transition-all ${
              mobileTab === "edit"
                ? "bg-white text-slate-900 shadow-2xs font-bold"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{t.editorTab}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("preview")}
            className={`flex-1 py-1.5 rounded-md flex items-center justify-center gap-1.5 transition-all ${
              mobileTab === "preview"
                ? "bg-white text-indigo-600 shadow-2xs font-bold"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{t.previewTab}</span>
          </button>
        </div>
      </div>

      {/* Main Split-Pane Workspace */}
      <div className="flex-1 flex overflow-hidden relative print:!h-auto print:!overflow-visible print:!block">
        {/*
          Left Pane: Resume Editor Panel
          Desktop: ~46% width, full height scrollable
          Mobile: full width when mobileTab === 'edit', hidden when 'preview'
        */}
        <section
          aria-label="Resume Form Editor"
          className={`no-print ${
            mobileTab === "edit" ? "flex" : "hidden"
          } lg:flex flex-col w-full lg:w-[46%] xl:w-[44%] border-e border-slate-200/80 bg-white h-full overflow-y-auto`}
        >
          {/* Editor Header Bar */}
          <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs px-5 py-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                {t.documentSections}
              </h2>
              <p className="text-[11px] text-slate-400">
                {t.documentSectionsSubtitle}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {onOpenImportModal && (
                <button
                  type="button"
                  onClick={onOpenImportModal}
                  title={isRtl ? "استيراد سيرة ذاتية" : "Import resume from PDF/Word"}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all shadow-2xs hover:border-slate-300"
                >
                  <FileUp className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{isRtl ? "استيراد سيرة" : "Import Resume"}</span>
                </button>
              )}
              {onOpenTailorModal && (
                <button
                  type="button"
                  onClick={onOpenTailorModal}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-indigo-200 bg-indigo-50/80 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-all shadow-2xs hover:border-indigo-300"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{t.tailorToJobBtn}</span>
                </button>
              )}
              {onOpenAISettings && (
                <button
                  type="button"
                  onClick={onOpenAISettings}
                  title={t.aiSettingsTooltip}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-all shadow-2xs hover:border-slate-300"
                >
                  <Bot className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden sm:inline">{t.aiSettingsBtn}</span>
                </button>
              )}
              <div className="text-[11px] font-medium text-slate-500 hidden md:block">
                {t.liveSynchronized}
              </div>
            </div>
          </div>

          <div className="flex-1 py-2">
            <ResumeForm data={data} onChange={onChangeData} onOpenImport={onOpenImportModal} />
          </div>
        </section>

        {/*
          Right Pane: Live Resume Workspace & Preview
          Desktop: ~54% width, workspace with floating toolbar and centered A4 sheet
          Mobile: full width when mobileTab === 'preview', hidden when 'edit'
        */}
        <section
          aria-label="Resume Preview Canvas"
          className={`${
            mobileTab === "preview" || isExporting ? "flex" : "hidden"
          } lg:flex flex-col flex-1 h-full bg-slate-200/50 overflow-hidden relative print:!flex print:!w-full print:!h-auto print:!overflow-visible print:!bg-white print:!p-0 print:!m-0`}
        >
          {/* Floating Toolbar positioned neatly above the document workspace */}
          <div className="no-print p-3 sm:px-6 sm:pt-4 sm:pb-2 shrink-0 max-w-4xl w-full mx-auto">
            <ResumeToolbar
              theme={theme}
              onUpdateTheme={onChangeTheme}
              zoom={zoom}
              onUpdateZoom={onChangeZoom}
              onResetData={onResetData}
              onLoadArabicData={onLoadArabicData}
              onExportPDF={onExportPDF}
              onPrintResume={onPrintResume}
              isExporting={isExporting}
              exportStep={exportStep}
              onOpenImport={onOpenImportModal}
            />
          </div>

          {/* Printable & Interactive Live A4 Document Container */}
          <div className="flex-1 overflow-auto print:!overflow-visible print:!h-auto print:!p-0 print:!m-0">
            <ResumePreview data={data} theme={theme} zoom={zoom} />
          </div>
        </section>
      </div>

      {/* Template Selector Modal */}
      <TemplateSelectorModal
        isOpen={isTemplateModalOpen}
        onClose={onCloseTemplateModal}
        currentTemplateId={theme.templateId}
        onSelectTemplate={(templateId) => onChangeTheme({ ...theme, templateId })}
      />
    </div>
  );
};

