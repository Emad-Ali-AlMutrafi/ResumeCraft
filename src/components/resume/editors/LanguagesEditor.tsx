import React from "react";
import { LanguageItem } from "../../../types";
import { Plus, Trash2, Languages as LanguagesIcon } from "lucide-react";
import { useLanguage } from "../../../context/LanguageContext";

interface LanguagesEditorProps {
  items: LanguageItem[];
  onChange: (items: LanguageItem[]) => void;
}

export const LanguagesEditor: React.FC<LanguagesEditorProps> = ({ items, onChange }) => {
  const { t, isRtl } = useLanguage();

  const handleAdd = () => {
    const newItem: LanguageItem = {
      id: `lang-${Date.now()}`,
      language: isRtl ? "العربية" : "English",
      proficiency: "Fluent",
    };
    onChange([...items, newItem]);
  };

  const handleUpdate = (id: string, field: keyof LanguageItem, value: any) => {
    onChange(items.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const handleDelete = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-3 pt-1 text-start">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">{t.languagesSubtitle}</p>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-md transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.addLanguageBtn}</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-4 border border-dashed border-slate-200 rounded-lg bg-slate-50/40">
          <LanguagesIcon className="w-5 h-5 text-slate-400 mx-auto mb-1" />
          <p className="text-xs text-slate-500">{t.noLanguagesYet}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-2 p-2 border border-slate-200 rounded-lg bg-white shadow-2xs">
              <input
                type="text"
                value={item.language}
                onChange={(e) => handleUpdate(item.id, "language", e.target.value)}
                placeholder={t.languagePlaceholder}
                className="flex-1 px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <select
                value={item.proficiency}
                onChange={(e) => handleUpdate(item.id, "proficiency", e.target.value)}
                className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="Native">{t.langNative}</option>
                <option value="Fluent">{t.langFluent}</option>
                <option value="Proficient">{t.langProficient}</option>
                <option value="Conversational">{t.langConversational}</option>
              </select>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="text-slate-400 hover:text-rose-600 p-1 rounded"
                title={t.deleteLanguage}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

