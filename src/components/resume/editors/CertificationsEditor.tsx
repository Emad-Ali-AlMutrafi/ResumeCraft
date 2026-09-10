import React from "react";
import { CertificationItem } from "../../../types";
import { Plus, Trash2, Award } from "lucide-react";
import { useLanguage } from "../../../context/LanguageContext";

interface CertificationsEditorProps {
  items: CertificationItem[];
  onChange: (items: CertificationItem[]) => void;
}

export const CertificationsEditor: React.FC<CertificationsEditorProps> = ({ items, onChange }) => {
  const { t, isRtl } = useLanguage();

  const handleAdd = () => {
    const newItem: CertificationItem = {
      id: `cert-${Date.now()}`,
      name: isRtl ? "اسم الشهادة" : "Certification Name",
      issuer: isRtl ? "الجهة المانحة" : "Issuing Organization",
      issueDate: "2023",
      credentialId: "",
    };
    onChange([...items, newItem]);
  };

  const handleUpdate = (id: string, field: keyof CertificationItem, value: string) => {
    onChange(items.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const handleDelete = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-3 pt-1 text-start">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">{t.certificationsSubtitle}</p>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-md transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.addCertBtn}</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-4 border border-dashed border-slate-200 rounded-lg bg-slate-50/40">
          <Award className="w-5 h-5 text-slate-400 mx-auto mb-1" />
          <p className="text-xs text-slate-500">{t.noCertsYet}</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div key={item.id} className="p-3 border border-slate-200 rounded-lg bg-white space-y-2 relative shadow-2xs">
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="absolute top-2.5 end-2.5 text-slate-400 hover:text-rose-600 p-1"
                title={t.deleteCert}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pe-6">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-0.5">{t.certNameLabel}</label>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => handleUpdate(item.id, "name", e.target.value)}
                    placeholder={t.certNamePlaceholder}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-0.5">{t.issuerLabel}</label>
                  <input
                    type="text"
                    value={item.issuer}
                    onChange={(e) => handleUpdate(item.id, "issuer", e.target.value)}
                    placeholder={t.issuerPlaceholder}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-0.5">{t.issueDateLabel}</label>
                  <input
                    type="text"
                    value={item.issueDate}
                    onChange={(e) => handleUpdate(item.id, "issueDate", e.target.value)}
                    placeholder={t.issueDatePlaceholder}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-0.5">{t.credentialIdLabel}</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={item.credentialId || ""}
                    onChange={(e) => handleUpdate(item.id, "credentialId", e.target.value)}
                    placeholder={t.credentialIdPlaceholder}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

