import React, { useState } from "react";
import { ExperienceItem } from "../../../types";
import {
  Plus,
  Trash2,
  Copy,
  ChevronDown,
  ChevronUp,
  MoveUp,
  MoveDown,
  Briefcase,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useLanguage } from "../../../context/LanguageContext";

interface ExperienceEditorProps {
  items: ExperienceItem[];
  onChange: (items: ExperienceItem[]) => void;
}

export const ExperienceEditor: React.FC<ExperienceEditorProps> = ({ items, onChange }) => {
  const { t, isRtl } = useLanguage();
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id || null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleUpdateItem = (id: string, field: keyof ExperienceItem, value: any) => {
    onChange(
      items.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleAddExperience = () => {
    const newItem: ExperienceItem = {
      id: `exp-${Date.now()}`,
      jobTitle: isRtl ? "مهندس برمجيات" : "Software Engineer",
      company: isRtl ? "اسم الشركة" : "Company Name",
      location: isRtl ? "المدينة، الدولة" : "City, State",
      startDate: isRtl ? "يناير 2023" : "Jan 2023",
      endDate: isRtl ? "حتى الآن" : "Present",
      current: true,
      bullets: isRtl
        ? [
            "تطوير وتنفيذ ميزات برمجية رئيسية أدت إلى تحسين الأداء بنسبة قابلة للقياس.",
            "التعاون مع الفرق متعددة الوظائف لضمان أعلى معايير الجودة والأمان البرمجي.",
          ]
        : [
            "Delivered core product features resulting in measurable efficiency gains.",
            "Collaborated with cross-functional team members to maintain high code quality standards.",
          ],
    };
    onChange([newItem, ...items]);
    setExpandedId(newItem.id);
  };

  const handleDuplicate = (item: ExperienceItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const index = items.findIndex((i) => i.id === item.id);
    const duplicated: ExperienceItem = {
      ...item,
      id: `exp-${Date.now()}`,
      jobTitle: `${item.jobTitle} (${isRtl ? "نسخة" : "Copy"})`,
    };
    const newItems = [...items];
    newItems.splice(index + 1, 0, duplicated);
    onChange(newItems);
    setExpandedId(duplicated.id);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(items.filter((item) => item.id !== id));
    if (expandedId === id) {
      setExpandedId(null);
    }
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

  // Bullet point actions
  const handleBulletChange = (itemId: string, bulletIndex: number, text: string) => {
    onChange(
      items.map((item) => {
        if (item.id !== itemId) return item;
        const newBullets = [...item.bullets];
        newBullets[bulletIndex] = text;
        return { ...item, bullets: newBullets };
      })
    );
  };

  const handleAddBullet = (itemId: string) => {
    onChange(
      items.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          bullets: [
            ...item.bullets,
            isRtl
              ? "تحقيق إنجاز محدد [س]، تم قياسه بـ [ص]، من خلال تطبيق [ع]."
              : "Accomplished [X], measured by [Y], by doing [Z].",
          ],
        };
      })
    );
  };

  const handleRemoveBullet = (itemId: string, bulletIndex: number) => {
    onChange(
      items.map((item) => {
        if (item.id !== itemId) return item;
        const newBullets = item.bullets.filter((_, idx) => idx !== bulletIndex);
        return { ...item, bullets: newBullets };
      })
    );
  };

  const handleMoveBullet = (itemId: string, bulletIndex: number, direction: "up" | "down") => {
    onChange(
      items.map((item) => {
        if (item.id !== itemId) return item;
        const targetIndex = direction === "up" ? bulletIndex - 1 : bulletIndex + 1;
        if (targetIndex < 0 || targetIndex >= item.bullets.length) return item;
        const newBullets = [...item.bullets];
        const [moved] = newBullets.splice(bulletIndex, 1);
        newBullets.splice(targetIndex, 0, moved);
        return { ...item, bullets: newBullets };
      })
    );
  };

  return (
    <div className="space-y-3 pt-1 text-start">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">
          {t.experienceSubtitle}
        </p>
        <button
          type="button"
          onClick={handleAddExperience}
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-md transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.addExperienceBtn}</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-6 border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
          <Briefcase className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
          <p className="text-xs text-slate-500 font-medium">{t.noExperienceYet}</p>
          <button
            type="button"
            onClick={handleAddExperience}
            className="mt-2 text-xs text-indigo-600 font-semibold hover:underline"
          >
            {t.addFirstPosition}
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
                  {/* Card Summary Header */}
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
                          {item.jobTitle || t.untitledPosition}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate flex items-center gap-1.5">
                          <span>{item.company || (isRtl ? "الشركة" : "Company")}</span>
                          <span>•</span>
                          <span>
                            {item.startDate} – {item.current ? t.presentDate : item.endDate || t.datePlaceholder}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Header Actions */}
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

                  {/* Expanded Form Details */}
                  {isExpanded && (
                    <div className="p-3.5 pt-1 border-t border-slate-100 bg-slate-50/40 space-y-3 text-start">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                            {t.jobTitleLabel}
                          </label>
                          <input
                            type="text"
                            value={item.jobTitle}
                            onChange={(e) => handleUpdateItem(item.id, "jobTitle", e.target.value)}
                            placeholder={t.jobTitlePlaceholder}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                            {isRtl ? "اسم الشركة" : "Company"}
                          </label>
                          <input
                            type="text"
                            value={item.company}
                            onChange={(e) => handleUpdateItem(item.id, "company", e.target.value)}
                            placeholder={t.companyPlaceholder}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                            {t.locationLabel}
                          </label>
                          <input
                            type="text"
                            value={item.location}
                            onChange={(e) => handleUpdateItem(item.id, "location", e.target.value)}
                            placeholder={t.locationPlaceholder}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                            {isRtl ? "تاريخ البدء" : "Start Date"}
                          </label>
                          <input
                            type="text"
                            value={item.startDate}
                            onChange={(e) => handleUpdateItem(item.id, "startDate", e.target.value)}
                            placeholder="e.g. Mar 2021"
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                            {isRtl ? "تاريخ الانتهاء" : "End Date"}
                          </label>
                          <input
                            type="text"
                            disabled={item.current}
                            value={item.current ? t.presentDate : item.endDate}
                            onChange={(e) => handleUpdateItem(item.id, "endDate", e.target.value)}
                            placeholder={t.datePlaceholder}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>

                        <div className="flex items-center pt-4">
                          <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-slate-700 font-medium">
                            <input
                              type="checkbox"
                              checked={item.current}
                              onChange={(e) => handleUpdateItem(item.id, "current", e.target.checked)}
                              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span>{t.currentlyWorkHere}</span>
                          </label>
                        </div>
                      </div>

                      {/* Bullets List */}
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-slate-700">
                            {t.keyAchievements}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAddBullet(item.id)}
                            className="text-[11px] text-indigo-600 font-semibold hover:text-indigo-700 inline-flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> <span>{t.addBulletBtn}</span>
                          </button>
                        </div>

                        <div className="space-y-1.5">
                          {item.bullets.map((bullet, bIdx) => (
                            <div key={bIdx} className="flex items-start gap-1.5 group">
                              <span className="text-slate-400 text-xs mt-1.5 shrink-0">•</span>
                              <textarea
                                rows={2}
                                value={bullet}
                                onChange={(e) => handleBulletChange(item.id, bIdx, e.target.value)}
                                placeholder={t.bulletPlaceholder}
                                className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 leading-snug"
                              />
                              <div className="flex flex-col gap-0.5 pt-0.5 opacity-80 group-hover:opacity-100 shrink-0">
                                <button
                                  type="button"
                                  title={t.moveUp}
                                  disabled={bIdx === 0}
                                  onClick={() => handleMoveBullet(item.id, bIdx, "up")}
                                  className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-20 rounded"
                                >
                                  <MoveUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  title={t.deleteItem}
                                  onClick={() => handleRemoveBullet(item.id, bIdx)}
                                  className="p-1 text-slate-400 hover:text-rose-600 rounded"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}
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

