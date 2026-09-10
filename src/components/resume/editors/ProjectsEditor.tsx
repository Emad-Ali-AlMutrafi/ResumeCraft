import React from "react";
import { ProjectItem } from "../../../types";
import { Plus, Trash2, FolderGit2 } from "lucide-react";
import { useLanguage } from "../../../context/LanguageContext";

interface ProjectsEditorProps {
  items: ProjectItem[];
  onChange: (items: ProjectItem[]) => void;
}

export const ProjectsEditor: React.FC<ProjectsEditorProps> = ({ items, onChange }) => {
  const { t, isRtl } = useLanguage();

  const handleAdd = () => {
    const newItem: ProjectItem = {
      id: `proj-${Date.now()}`,
      name: isRtl ? "اسم المشروع" : "Project Name",
      role: isRtl ? "المطور الرئيسي" : "Lead Developer",
      link: "github.com/username/project",
      technologies: isRtl ? "React, Node.js, TypeScript" : "React, Node.js",
      description: isRtl
        ? "شرح موجز لأهداف المشروع والتقنيات المستخدمة والنتائج القابلة للقياس."
        : "Briefly explain the project goal, stack, and impact.",
    };
    onChange([...items, newItem]);
  };

  const handleUpdate = (id: string, field: keyof ProjectItem, value: string) => {
    onChange(items.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const handleDelete = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-3 pt-1 text-start">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">{t.projectsSubtitle}</p>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-md transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.addProjectBtn}</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-5 border border-dashed border-slate-200 rounded-lg bg-slate-50/40">
          <FolderGit2 className="w-5 h-5 text-slate-400 mx-auto mb-1" />
          <p className="text-xs text-slate-500">{t.noProjectsYet}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="p-3 border border-slate-200 rounded-lg bg-white space-y-2 relative shadow-2xs">
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="absolute top-2.5 end-2.5 text-slate-400 hover:text-rose-600 p-1"
                title={t.deleteProject}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pe-6">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-0.5">{t.projectNameLabel}</label>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => handleUpdate(item.id, "name", e.target.value)}
                    placeholder={t.projectNamePlaceholder}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-0.5">{t.projectRoleLabel}</label>
                  <input
                    type="text"
                    value={item.role}
                    onChange={(e) => handleUpdate(item.id, "role", e.target.value)}
                    placeholder={t.projectRolePlaceholder}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-0.5">{t.projectUrlLabel}</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={item.link || ""}
                    onChange={(e) => handleUpdate(item.id, "link", e.target.value)}
                    placeholder={t.projectUrlPlaceholder}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-0.5">{t.projectTechLabel}</label>
                  <input
                    type="text"
                    value={item.technologies || ""}
                    onChange={(e) => handleUpdate(item.id, "technologies", e.target.value)}
                    placeholder={t.projectTechPlaceholder}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">{t.projectDescLabel}</label>
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => handleUpdate(item.id, "description", e.target.value)}
                  placeholder={t.projectDescPlaceholder}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

