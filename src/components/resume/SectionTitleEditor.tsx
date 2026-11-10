import React, { useState } from "react";
import { ResumeData, SectionTitles } from "../../types";
import { Pencil, Check, X, RotateCcw, PenLine, CheckCircle2 } from "lucide-react";

interface SectionHeaderTitleProps {
  sectionKey: keyof SectionTitles;
  defaultTitle: string;
  count?: number;
  isComplete?: boolean;
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
  isRtl: boolean;
}

export const SectionHeaderTitle: React.FC<SectionHeaderTitleProps> = ({
  sectionKey,
  defaultTitle,
  count,
  isComplete,
  data,
  onChange,
  isRtl,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const currentCustom = data.sectionTitles?.[sectionKey];
  const displayTitle = currentCustom || defaultTitle;
  const [tempTitle, setTempTitle] = useState(displayTitle);

  const handleStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setTempTitle(currentCustom || defaultTitle);
    setIsEditing(true);
  };

  const handleSave = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const trimmed = tempTitle.trim();
    onChange({
      ...data,
      sectionTitles: {
        ...data.sectionTitles,
        [sectionKey]: trimmed.length > 0 && trimmed !== defaultTitle ? trimmed : undefined,
      },
    });
    setIsEditing(false);
  };

  const handleCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    setTempTitle(currentCustom || defaultTitle);
    setIsEditing(false);
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange({
      ...data,
      sectionTitles: {
        ...data.sectionTitles,
        [sectionKey]: undefined,
      },
    });
    setTempTitle(defaultTitle);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div
        className="flex items-center gap-1.5 py-0.5"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="text"
          autoFocus
          value={tempTitle}
          onChange={(e) => setTempTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSave();
            } else if (e.key === "Escape") {
              e.preventDefault();
              setIsEditing(false);
            }
          }}
          placeholder={defaultTitle}
          className="px-2 py-0.5 text-xs font-bold text-slate-900 border border-indigo-500 rounded-md bg-white shadow-2xs focus:outline-none focus:ring-1 focus:ring-indigo-500 w-36 sm:w-48"
        />
        <button
          type="button"
          onClick={handleSave}
          className="p-1 rounded bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors cursor-pointer"
          title={isRtl ? "حفظ" : "Save"}
        >
          <Check className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleCancel}
          className="p-1 rounded bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors cursor-pointer"
          title={isRtl ? "إلغاء" : "Cancel"}
        >
          <X className="w-3.5 h-3.5" />
        </button>
        {currentCustom && (
          <button
            type="button"
            onClick={handleReset}
            className="text-[10px] text-slate-400 hover:text-rose-600 underline px-1 transition-colors whitespace-nowrap cursor-pointer"
            title={isRtl ? "استعادة الاسم الافتراضي" : "Reset to default"}
          >
            {isRtl ? "استعادة" : "Reset"}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="text-xs font-bold text-slate-900 flex items-center gap-2 group/title">
      <span className="truncate">{displayTitle}</span>
      {currentCustom && (
        <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-600 font-medium">
          {isRtl ? "مخصص" : "custom"}
        </span>
      )}
      {count !== undefined && (
        <span className="text-[10px] font-normal px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600">
          {count}
        </span>
      )}
      {isComplete && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
      <button
        type="button"
        onClick={handleStart}
        className="opacity-70 group-hover/title:opacity-100 p-0.5 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all cursor-pointer"
        title={isRtl ? "تعديل اسم القسم" : "Rename section"}
      >
        <Pencil className="w-3 h-3" />
      </button>
    </div>
  );
};

interface SectionTitleBannerProps {
  sectionKey: keyof SectionTitles;
  defaultTitle: string;
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
  isRtl: boolean;
}

export const SectionTitleBanner: React.FC<SectionTitleBannerProps> = ({
  sectionKey,
  defaultTitle,
  data,
  onChange,
  isRtl,
}) => {
  const currentCustom = data.sectionTitles?.[sectionKey] || "";

  const handleChange = (val: string) => {
    const trimmed = val.trim();
    onChange({
      ...data,
      sectionTitles: {
        ...data.sectionTitles,
        [sectionKey]: trimmed.length > 0 && trimmed !== defaultTitle ? val : undefined,
      },
    });
  };

  return (
    <div className="pt-2.5 pb-2 px-1 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 mb-3 text-xs">
      <div className="flex items-center gap-2 flex-1 min-w-[200px]">
        <label className="text-slate-500 font-medium whitespace-nowrap flex items-center gap-1.5 text-[11px]">
          <PenLine className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
          <span>{isRtl ? "عنوان القسم في السيرة:" : "Section Title in Resume:"}</span>
        </label>
        <input
          type="text"
          value={currentCustom}
          placeholder={defaultTitle}
          onChange={(e) => handleChange(e.target.value)}
          className="flex-1 max-w-xs px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors"
        />
      </div>
      {Boolean(currentCustom) && (
        <button
          type="button"
          onClick={() => handleChange("")}
          className="text-[11px] text-slate-400 hover:text-indigo-600 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1"
          title={isRtl ? "استعادة الاسم الافتراضي" : "Reset default title"}
        >
          <RotateCcw className="w-3 h-3" />
          <span>{isRtl ? "استعادة الافتراضي" : "Reset default"}</span>
        </button>
      )}
    </div>
  );
};
