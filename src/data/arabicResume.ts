import { ResumeData } from "../types";

export const arabicResumeData: ResumeData = {
  personalInfo: {
    fullName: "أحمد عبد الله المنصور",
    jobTitle: "مهندس برمجيات أول ومطور نظم سحابية",
    email: "ahmed.almansour@example.com",
    phone: "+966 50 123 4567",
    location: "الرياض، المملكة العربية السعودية",
    linkedin: "linkedin.com/in/ahmed-almansour",
    portfolio: "ahmedalmansour.dev",
  },
  summary:
    "مهندس برمجيات أول يتمتع بخبرة تزيد عن 7 سنوات في بناء وتوسيع المنصات السحابية وتطبيقات الويب عالية التحمل. متخصص في هندسة الأنظمة الموزعة وتطوير واجهات المستخدم المعاصرة، مع سجل حافل في تحسين كفاءة المعالجة بنسبة 35% وقيادة فرق هندسية تقنية في بيئات عمل متسارعة النمو.",
  experience: [
    {
      id: "exp-ar-1",
      jobTitle: "قائد فريق هندسة البرمجيات",
      company: "شركة سحاب للنظم التقنية",
      location: "الرياض، المملكة العربية السعودية",
      startDate: "مارس 2022",
      endDate: "حتى الآن",
      current: true,
      bullets: [
        "بناء وتدشين محرك تحليلي متعدد المستأجرين باستخدام React وTypeScript وGo، مما خفّض زمن استجابة الاستعلامات بنسبة 42% لأكثر من 1.4 مليون حساب نشط يومياً.",
        "قيادة مبادرة توحيد نظام التصميم البرمجي للشركة مع أتمتة الفحص الشامل، مما وفّر 30% من وقت دورة تطوير واجهات المستخدم.",
        "توجيه وإرشاد 6 مهندسي برمجيات عبر المراجعات الدورية ومزامنات بنية النظم، مما رفع سرعة إنجاز المهام البرمجية بنسبة 25%."
      ],
    },
    {
      id: "exp-ar-2",
      jobTitle: "مهندس واجهات أمامية أول",
      company: "مؤسسة مدار السحابية",
      location: "الرياض، المملكة العربية السعودية",
      startDate: "يناير 2019",
      endDate: "فبراير 2022",
      current: false,
      bullets: [
        "تطوير منصة تفاعلية للعمل التعاوني اللحظي بالاعتماد على تقنيات WebSockets وReact، محققاً استقراراً بمعدل 60 إطاراً في الثانية تحت ضغط تدفقات بيانات مكثفة.",
        "تقليص الحجم الإجمالي لحزم البرمجيات للعميل من 3.8 ميجابايت إلى 820 كيلوبايت عبر استراتيجيات التجزئة الذكية والتحميل الانتقائي.",
        "التعاون الوثيق مع مديري المنتجات وفرق التصميم لإطلاق 4 وحدات برمجية رئيسية حققت عوائد سنوية جديدة تجاوزت 2.8 مليون دولار."
      ],
    },
    {
      id: "exp-ar-3",
      jobTitle: "مهندس برمجيات",
      company: "تقنيات الأفق الرقمية",
      location: "الخبر، المملكة العربية السعودية",
      startDate: "يونيو 2017",
      endDate: "ديسمبر 2018",
      current: false,
      bullets: [
        "تطوير واجهات وتطبيقات تفاعلية موثوقة باستخدام TypeScript وNode.js مع تحقيق نسبة استقرار تشغيلي بلغت 99.95%.",
        "تأسيس بيئة اختبارات آلية شاملة رفعت معدل تغطية كشف الأخطاء قبل النشر إلى 88%."
      ],
    },
  ],
  education: [
    {
      id: "edu-ar-1",
      degree: "بكالوريوس في علوم وهندسة الحاسب الآلي",
      institution: "جامعة الملك فهد للبترول والمعادن",
      location: "الظهران، المملكة العربية السعودية",
      graduationYear: "2017",
      gpa: "3.88 / 4.00 (مرتبة الشرف الأولى)",
      description: "قائمة العميد الشرفية للتفوق الأكاديمي. المقررات المتقدمة: النظم الموزعة، هياكل البيانات والخوارزميات، وتصميم تجربة المستخدم.",
    },
  ],
  skills: [
    { id: "sk-ar-1", name: "TypeScript / تايب سكريبت", level: "expert" },
    { id: "sk-ar-2", name: "React / Next.js", level: "expert" },
    { id: "sk-ar-3", name: "Node.js", level: "advanced" },
    { id: "sk-ar-4", name: "PostgreSQL", level: "advanced" },
    { id: "sk-ar-5", name: "AWS Cloud النظم السحابية", level: "advanced" },
    { id: "sk-ar-6", name: "Docker & Kubernetes", level: "intermediate" },
    { id: "sk-ar-7", name: "Tailwind CSS", level: "expert" },
    { id: "sk-ar-8", name: "GraphQL", level: "intermediate" },
    { id: "sk-ar-9", name: "هندسة النظم الموزعة", level: "advanced" },
    { id: "sk-ar-10", name: "CI/CD وأتمتة النشر", level: "advanced" },
  ],
  projects: [
    {
      id: "proj-ar-1",
      name: "منظومة بريزم (Prism UI)",
      role: "المؤسس والمطور الرئيسي",
      link: "github.com/ahmed/prism-ui",
      technologies: "TypeScript, React, Tailwind CSS",
      description: "مكتبة مكونات واجهات مستخدم مفتوحة المصدر وسهلة الوصول، حصدت أكثر من 4,500 نجمة على GitHub وأكثر من 80,000 تنزيل أسبوعي.",
    },
    {
      id: "proj-ar-2",
      name: "منصة نبض التحليلية (Pulse Metrics)",
      role: "مهندس بنية المنصة",
      link: "pulsemetrics.io",
      technologies: "Next.js, Go, ClickHouse",
      description: "لوحة تحكم خادمية تراقب وتنبّه لمعدلات التأخر بزمن استجابة أقل من 50 ميلي ثانية للنظم المصغرة متعددة السيرفرات.",
    },
  ],
  certifications: [
    {
      id: "cert-ar-1",
      name: "AWS Certified Solutions Architect – Associate",
      issuer: "Amazon Web Services",
      issueDate: "2023",
      credentialId: "AWS-SAA-849102",
    },
  ],
  languages: [
    { id: "lang-ar-1", language: "العربية", proficiency: "Native" },
    { id: "lang-ar-2", language: "الإنجليزية", proficiency: "Fluent" },
  ],
  awards: [
    {
      id: "award-ar-1",
      title: "جائزة التميز في الابتكار الهندسي",
      issuer: "شركة سحاب للنظم التقنية",
      year: "2023",
    },
  ],
  visibleSections: {
    projects: true,
    certifications: true,
    languages: true,
    awards: false,
  },
};
