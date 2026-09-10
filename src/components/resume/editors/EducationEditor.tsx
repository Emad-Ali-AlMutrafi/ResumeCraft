import React, { useState } from "react";
import { EducationItem } from "../../../types";
import { Plus, Trash2, Copy, ChevronDown, ChevronUp, MoveUp, MoveDown, GraduationCap } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useLanguage } from "../../../context/LanguageContext";

interface EducationEditorProps {
  items: EducationItem[];
  onChange: (items: EducationItem[]) => void;
}

export const EducationEditor: React.FC<EducationEditorProps> = ({ items, onChange }) => {
  const { t, isRtl } = useLanguage();
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id || null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleUpdateItem = (id: string, field: keyof EducationItem, value: any) => {
    onChange(
      items.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleAddEducation = () => {
    const newItem: EducationItem = {
      id: `edu-${Date.now()}`,
      degree: isRtl ? "بكالوريوس في علوم الحاسوب" : "B.S. in Computer Science",
      institution: isRtl ? "اسم الجامعة أو الكلية" : "University Name",
      location: isRtl ? "المدينة، الدولة" : "City, State",
      graduationYear: "2020",
      gpa: "3.8 / 4.0",
      description: "",
    };
    onChange([...items, newItem]);
    setExpandedId(newItem.id);
  };

  const handleDuplicate = (item: EducationItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const index = items.findIndex((i) => i.id === item.id);
    const duplicated: EducationItem = {
      ...item,
      id: `edu-${Date.now()}`,
      degree: `${item.degree} (${isRtl ? "نسخة" : "Copy"})`,
    };
    const newItems = [...items];
    newItems.splice(index + 1, 0, duplicated);
    onChange(newItems);
    setExpandedId(duplicated.id);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(items.filter((item) => item.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const handleMove = (index: number, direction: "up" | "down", e: React.MouseEvent) => {
    e.stopPropagation();
    const newItems = [...items];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;
    const [moved] = newItems.splice(index, 1);
    newItems.splice(targetIndex, 0, moved);
    onChange(newItems);
  };

  return (
    <div className="space-y-3 pt-1 text-start">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">
          {t.educationSubtitle}
        </p>
        <button
          type="button"
          onClick={handleAddEducation}
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-md transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.addEducationBtn}</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-6 border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
          <GraduationCap className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
          <p className="text-xs text-slate-500 font-medium">{t.noEducationYet}</p>
          <button
            type="button"
            onClick={handleAddEducation}
            className="mt-2 text-xs text-indigo-600 font-semibold hover:underline"
          >
            {t.addFirstEducation}
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {items.map((item, index) => {
              const isExpanded = expandedId === item.id;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="border border-slate-200 rounded-lg bg-white overflow-hidden shadow-2xs"
                >
                  <div
                    onClick={() => toggleExpand(item.id)}
                    className="p-3 bg-white hover:bg-slate-50/60 cursor-pointer flex items-center justify-between transition-colors select-none"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="w-7 h-7 rounded bg-indigo-50 flex items-center justify-center shrink-0 text-indigo-600 font-semibold text-xs">
                        {index + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {item.degree || t.untitledDegree}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {item.institution} {item.graduationYear && `• ${item.graduationYear}`}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 ms-2">
                      <button
                        type="button"
                        title={t.moveUp}
                        disabled={index === 0}
                        onClick={(e) => handleMove(index, "up", e)}
                        className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30 rounded hover:bg-slate-100"
                      >
                        <MoveUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title={t.moveDown}
                        disabled={index === items.length - 1}
                        onClick={(e) => handleMove(index, "down", e)}
                        className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30 rounded hover:bg-slate-100"
                      >
                        <MoveDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title={t.duplicate}
                        onClick={(e) => handleDuplicate(item, e)}
                        className="p-1 text-slate-400 hover:text-slate-600 rounded hover:bg-slate-100"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title={t.deleteItem}
                        onClick={(e) => handleDelete(item.id, e)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <div className="p-1 text-slate-400">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-3.5 pt-1 border-t border-slate-100 bg-slate-50/40 space-y-2.5 text-start">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                            {t.degreeLabel}
                          </label>
                          <input
                            type="text"
                            value={item.degree}
                            onChange={(e) => handleUpdateItem(item.id, "degree", e.target.value)}
                            placeholder={t.degreePlaceholder}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                            {t.institutionLabel}
                          </label>
                          <input
                            type="text"
                            value={item.institution}
                            onChange={(e) => handleUpdateItem(item.id, "institution", e.target.value)}
                            placeholder={t.institutionPlaceholder}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                            {t.eduLocationLabel}
                          </label>
                          <input
                            type="text"
                            value={item.location}
                            onChange={(e) => handleUpdateItem(item.id, "location", e.target.value)}
                            placeholder={t.eduLocationPlaceholder}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                            {t.gradYearLabel}
                          </label>
                          <input
                            type="text"
                            value={item.graduationYear}
                            onChange={(e) => handleUpdateItem(item.id, "graduationYear", e.target.value)}
                            placeholder={t.gradYearPlaceholder}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                            {t.gpaLabel}
                          </label>
                          <input
                            type="text"
                            value={item.gpa || ""}
                            onChange={(e) => handleUpdateItem(item.id, "gpa", e.target.value)}
                            placeholder={t.gpaPlaceholder}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                            {t.honorsLabel}
                          </label>
                          <input
                            type="text"
                            value={item.description || ""}
                            onChange={(e) => handleUpdateItem(item.id, "description", e.target.value)}
                            placeholder={t.honorsPlaceholder}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

