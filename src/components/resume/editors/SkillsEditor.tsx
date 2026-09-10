import React, { useState } from "react";
import { SkillItem, SkillLevel } from "../../../types";
import { SUGGESTED_SKILLS } from "../../../data/initialResume";
import { Plus, X, Sparkles } from "lucide-react";
import { useLanguage } from "../../../context/LanguageContext";

interface SkillsEditorProps {
  items: SkillItem[];
  onChange: (items: SkillItem[]) => void;
}

export const SkillsEditor: React.FC<SkillsEditorProps> = ({ items, onChange }) => {
  const { t, isRtl } = useLanguage();
  const [newSkillText, setNewSkillText] = useState("");
  const [activeLevel, setActiveLevel] = useState<SkillLevel>("advanced");

  const existingNames = new Set(items.map((i) => i.name.toLowerCase()));
  const unselectedSuggestions = SUGGESTED_SKILLS.filter(
    (skill) => !existingNames.has(skill.toLowerCase())
  );

  const handleAddSkill = (name: string, level: SkillLevel = activeLevel) => {
    const trimmed = name.trim();
    if (!trimmed || existingNames.has(trimmed.toLowerCase())) return;

    const newSkill: SkillItem = {
      id: `sk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: trimmed,
      level,
    };
    onChange([...items, newSkill]);
    setNewSkillText("");
  };

  const handleRemoveSkill = (id: string) => {
    onChange(items.filter((i) => i.id !== id));
  };

  const handleLevelChange = (id: string, level: SkillLevel) => {
    onChange(items.map((i) => (i.id === id ? { ...i, level } : i)));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddSkill(newSkillText);
    }
  };

  return (
    <div className="space-y-3.5 pt-1 text-start">
      {/* Input row */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={newSkillText}
            onChange={(e) => setNewSkillText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t.skillInputPlaceholder}
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>

        <select
          value={activeLevel}
          onChange={(e) => setActiveLevel(e.target.value as SkillLevel)}
          className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="beginner">{t.skillBeginner}</option>
          <option value="intermediate">{t.skillIntermediate}</option>
          <option value="advanced">{t.skillAdvanced}</option>
          <option value="expert">{t.skillExpert}</option>
        </select>

        <button
          type="button"
          onClick={() => handleAddSkill(newSkillText)}
          disabled={!newSkillText.trim()}
          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 rounded-lg transition-colors shadow-2xs shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.addSkillBtn}</span>
        </button>
      </div>

      {/* Suggested Skills Pill Clouds */}
      {unselectedSuggestions.length > 0 && (
        <div>
          <div className="text-[11px] font-semibold text-slate-500 mb-1.5 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-indigo-500" />
            <span>{t.quickSuggestions}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pe-1">
            {unselectedSuggestions.slice(0, 10).map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => handleAddSkill(skill)}
                className="text-[11px] font-medium text-slate-600 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 px-2 py-1 rounded-md border border-slate-200/60 transition-colors inline-flex items-center gap-1"
              >
                <span>+</span>
                <span>{skill}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Added Skills Tags with level selector */}
      <div>
        <div className="text-[11px] font-semibold text-slate-700 mb-2 flex items-center justify-between">
          <span>{t.activeSkills} ({items.length})</span>
          <span className="text-[10px] text-slate-400">{t.clickLevelToAdjust}</span>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-4 text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
            {t.noSkillsYet}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {items.map((skill) => (
              <div
                key={skill.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 shadow-2xs text-xs font-medium text-slate-800 group"
              >
                <span>{skill.name}</span>

                <select
                  value={skill.level}
                  onChange={(e) => handleLevelChange(skill.id, e.target.value as SkillLevel)}
                  className="text-[10px] text-indigo-700 bg-indigo-50/70 border-none rounded px-1.5 py-0.5 font-semibold focus:outline-none cursor-pointer"
                >
                  <option value="beginner">{t.skillBeginner}</option>
                  <option value="intermediate">{t.skillIntermediate}</option>
                  <option value="advanced">{t.skillAdvanced}</option>
                  <option value="expert">{t.skillExpert}</option>
                </select>

                <button
                  type="button"
                  title={t.removeSkill}
                  onClick={() => handleRemoveSkill(skill.id)}
                  className="text-slate-400 hover:text-rose-500 rounded p-0.5 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

