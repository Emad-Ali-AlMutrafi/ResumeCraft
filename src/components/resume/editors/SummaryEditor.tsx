import React, { useState } from "react";
import { Sparkles, Check, RefreshCw } from "lucide-react";
import { useLanguage } from "../../../context/LanguageContext";

interface SummaryEditorProps {
  summary: string;
  onChange: (value: string) => void;
}

export const SummaryEditor: React.FC<SummaryEditorProps> = ({ summary, onChange }) => {
  const { t, isRtl } = useLanguage();
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<string>("action");
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPreview, setAiPreview] = useState<string>("");

  const charCount = summary.length;
  const isOptimalLength = charCount >= 180 && charCount <= 450;

  const aiStyles = isRtl
    ? [
        {
          id: "action",
          name: "إنجازات وأرقام قياسية",
          desc: "يركز على النتائج القابلة للقياس والقيادة التقنية.",
          text: "مهندس برمجيات أول متميز بخبرة تزيد عن 7 سنوات في هندسة منصات السحاب وأنظمة SaaS الحديثة. قاد مبادرات تقنية خفضت زمن استجابة الاستعلامات بنسبة 42% وحققت 2.8 مليون دولار كإيرادات سنوية متكررة.",
        },
        {
          id: "executive",
          name: "قيادي واستراتيجي",
          desc: "نبرة قيادية موجهة للمناصب الإدارية وبناء الفرق متعددة التخصصات.",
          text: "قائد تقني استراتيجي يتمتع بخبرة تزيد عن 7 سنوات في قيادة فرق هندسية رشيقة وبناء بنى تحتية سحابية مرنة. سجل حافل برفع استقرار النظام بنسبة 99.95% وتسريع وقت طرح المنتجات في الأسواق.",
        },
        {
          id: "concise",
          name: "موجز ومطابق للـ ATS",
          desc: "نص مركز ومكثف بالكلمات المفتاحية المعتمدة في أنظمة تتبع المتقدمين.",
          text: "مهندس واجهات وأنظمة متكاملة خبير في TypeScript وReact وNext.js وتصميم الخدمات المصغرة الموزعة. متخصص في رفع كفاءة الأداء وتحسين مسارات النشر المستمر مع سجل قوي في تسليم مشاريع برمجية متقدمة.",
        },
      ]
    : [
        {
          id: "action",
          name: "High-Impact & Metrics",
          desc: "Emphasizes quantifiable achievements, technical leadership, and engineering velocity.",
          text: "Accomplished Senior Software Engineer with 7+ years architecting cloud-native SaaS systems. Led high-performance engineering initiatives that reduced query latency by 42% and delivered $2.8M in ARR. Recognized for translating complex business requirements into resilient, test-driven architectures.",
        },
        {
          id: "executive",
          name: "Executive & Strategic",
          desc: "Strategic tone tailored for Staff/Principal roles, team building, and cross-functional leadership.",
          text: "Strategic engineering leader with over 7 years spearheading cross-functional engineering pods, scalable cloud infrastructure, and modern design systems. Proven record of fostering engineering excellence, optimizing system availability to 99.95%, and accelerating time-to-market across enterprise SaaS portfolios.",
        },
        {
          id: "concise",
          name: "Crisp & ATS-Optimized",
          desc: "Dense, keyword-rich overview optimized for automated applicant tracking systems.",
          text: "Results-driven Full-Stack Engineer specializing in TypeScript, React, Next.js, and distributed microservices. Proven expertise in system architecture, performance optimization, and CI/CD pipelines. Strong track record delivering scalable, accessible web applications with 35% latency reduction.",
        },
      ];

  const handleRunAi = (styleId: string) => {
    setSelectedStyle(styleId);
    setIsGenerating(true);
    setTimeout(() => {
      const match = aiStyles.find((s) => s.id === styleId);
      if (match) {
        setAiPreview(match.text);
      }
      setIsGenerating(false);
    }, 550);
  };

  const handleApplyAi = () => {
    if (aiPreview) {
      onChange(aiPreview);
      setIsAiModalOpen(false);
      setAiPreview("");
    }
  };

  return (
    <div className="space-y-3 pt-1 text-start">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-700">
          {t.summaryLabel}
        </label>
        <button
          type="button"
          onClick={() => {
            setIsAiModalOpen(true);
            handleRunAi(selectedStyle);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 hover:text-indigo-700 px-2.5 py-1 rounded-md transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
          <span>{isRtl ? "تحسين بالذكاء الاصطناعي" : "Improve with AI"}</span>
        </button>
      </div>

      <div className="relative">
        <textarea
          rows={4}
          value={summary}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t.summaryPlaceholder}
          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all leading-relaxed"
        />
      </div>

      {/* Character Guidance and Helper Text */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isOptimalLength
                ? "bg-emerald-500"
                : charCount > 450
                ? "bg-amber-500"
                : "bg-slate-300"
            }`}
          />
          <span>
            {charCount < 180
              ? t.summaryTip
              : isOptimalLength
              ? (isRtl ? "طول مثالي لصفحة سيرة ذاتية واحدة" : "Optimal length for 1-page resume")
              : (isRtl ? "طويل نوعاً ما، يُفضل الاختصار" : "Slightly lengthy, consider trimming")}
          </span>
        </div>
        <span className="font-mono tabular-nums text-slate-400 text-[11px]">
          {charCount} {t.summaryCharCount}
        </span>
      </div>

      {/* AI Assistance Modal / Panel */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full p-5 space-y-4 text-start">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>{isRtl ? "محسّن النبذة المهنية بالذكاء الاصطناعي" : "AI Summary Enhancer"}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isRtl ? "اختر نبرة وأسلوب الصياغة لتناسب وظيفتك المستهدفة." : "Choose a tone style to polish your summary for target positions."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAiModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs px-2 py-1 rounded"
              >
                ✕
              </button>
            </div>

            {/* Tone Selector Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {aiStyles.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => handleRunAi(style.id)}
                  className={`px-2.5 py-2 text-xs font-medium rounded-lg border text-start transition-all ${
                    selectedStyle === style.id
                      ? "border-indigo-600 bg-indigo-50/70 text-indigo-900"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="font-semibold">{style.name}</div>
                </button>
              ))}
            </div>

            {/* Result Preview Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 min-h-[100px] flex flex-col justify-between">
              {isGenerating ? (
                <div className="flex items-center justify-center py-6 text-xs text-indigo-600 gap-2 font-medium">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{isRtl ? "جاري صياغة نبذة مهنية متقدمة..." : "Generating tailored professional copy..."}</span>
                </div>
              ) : (
                <p className="text-xs text-slate-800 leading-relaxed font-normal">
                  {aiPreview || summary}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAiModalOpen(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
              >
                {t.cancelBtn}
              </button>
              <button
                type="button"
                onClick={handleApplyAi}
                disabled={isGenerating || !aiPreview}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-xs disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isRtl ? "تطبيق في السيرة الذاتية" : "Apply to Resume"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

