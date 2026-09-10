import { ResumeData, ThemeConfig, AccentColor } from "../types";

export const initialResumeData: ResumeData = {
  personalInfo: {
    fullName: "Alex Rivera",
    jobTitle: "Senior Full-Stack Engineer",
    email: "alex.rivera@example.com",
    phone: "+1 (415) 892-4102",
    location: "San Francisco, CA",
    linkedin: "linkedin.com/in/alexrivera-tech",
    portfolio: "alexrivera.dev",
  },
  summary:
    "Product-focused Senior Full-Stack Engineer with 7+ years of experience engineering high-throughput web applications, distributed backend services, and scalable design systems. Proven record of accelerating system performance by 35% and mentoring multi-disciplinary engineering teams across high-growth SaaS environments.",
  experience: [
    {
      id: "exp-1",
      jobTitle: "Lead Software Engineer",
      company: "Vantage Cloud Systems",
      location: "San Francisco, CA",
      startDate: "Mar 2022",
      endDate: "Present",
      current: true,
      bullets: [
        "Architected and deployed a multi-tenant analytics engine using React, TypeScript, and Go, reducing query latency by 42% across 1.4M daily active accounts.",
        "Spearheaded company-wide migration to an accessible design system with automated linting, slashing frontend cycle times by 30%.",
        "Mentored 6 software engineers through code reviews and weekly architecture syncs, improving team PR velocity by 25%."
      ],
    },
    {
      id: "exp-2",
      jobTitle: "Senior Frontend Engineer",
      company: "Stratos SaaS Inc.",
      location: "San Jose, CA",
      startDate: "Jan 2019",
      endDate: "Feb 2022",
      current: false,
      bullets: [
        "Engineered real-time collaboration canvas with WebSockets and React, maintaining 60 FPS rendering under heavy concurrent data pipelines.",
        "Optimized client asset bundle payloads from 3.8MB to 820KB through intelligent route splitting and tree-shaking.",
        "Partnered with Product & Design leaders to launch 4 core product modules that drove $2.8M in net new ARR."
      ],
    },
    {
      id: "exp-3",
      jobTitle: "Software Engineer",
      company: "Nexis Interactive",
      location: "Oakland, CA",
      startDate: "Jun 2017",
      endDate: "Dec 2018",
      current: false,
      bullets: [
        "Developed responsive customer-facing web applications using TypeScript and Node.js with 99.95% uptime.",
        "Implemented end-to-end automated testing suites with Playwright, raising regression detection coverage to 88%."
      ],
    },
  ],
  education: [
    {
      id: "edu-1",
      degree: "B.S. in Computer Science",
      institution: "University of California, Berkeley",
      location: "Berkeley, CA",
      graduationYear: "2017",
      gpa: "3.85 / 4.0",
      description: "Dean's Honors List. Coursework: Distributed Systems, Data Structures, Algorithms, UI Design.",
    },
  ],
  skills: [
    { id: "sk-1", name: "TypeScript", level: "expert" },
    { id: "sk-2", name: "React / Next.js", level: "expert" },
    { id: "sk-3", name: "Node.js", level: "advanced" },
    { id: "sk-4", name: "PostgreSQL", level: "advanced" },
    { id: "sk-5", name: "AWS Cloud", level: "advanced" },
    { id: "sk-6", name: "Docker", level: "intermediate" },
    { id: "sk-7", name: "Tailwind CSS", level: "expert" },
    { id: "sk-8", name: "GraphQL", level: "intermediate" },
    { id: "sk-9", name: "System Architecture", level: "advanced" },
    { id: "sk-10", name: "CI/CD & Git", level: "advanced" },
  ],
  projects: [
    {
      id: "proj-1",
      name: "Prism UI Kit",
      role: "Creator & Maintainer",
      link: "github.com/alexrivera/prism-ui",
      technologies: "TypeScript, React, Tailwind",
      description: "Open-source, accessible component primitives with 4.5k+ GitHub stars and over 80k weekly NPM installs.",
    },
    {
      id: "proj-2",
      name: "Pulse Metrics",
      role: "Lead Architect",
      link: "pulsemetrics.io",
      technologies: "Next.js, Go, ClickHouse",
      description: "Serverless telemetry dashboard providing real-time p99 latency alerts for microservices with sub-50ms render response.",
    },
  ],
  certifications: [
    {
      id: "cert-1",
      name: "AWS Certified Solutions Architect – Associate",
      issuer: "Amazon Web Services",
      issueDate: "2023",
      credentialId: "AWS-SAA-849102",
    },
  ],
  languages: [
    { id: "lang-1", language: "English", proficiency: "Native" },
    { id: "lang-2", language: "Spanish", proficiency: "Fluent" },
  ],
  awards: [
    {
      id: "award-1",
      title: "Excellence in Engineering Award",
      issuer: "Vantage Cloud Systems",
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

export const initialThemeConfig: ThemeConfig = {
  templateId: "modern",
  accentColor: "royal",
  font: "inter",
  spacing: "comfortable",
};

export const ACCENT_COLOR_MAP: Record<
  AccentColor,
  {
    name: string;
    hex: string;
    textClass: string;
    bgClass: string;
    borderClass: string;
    badgeBg: string;
    badgeText: string;
    subtleBg: string;
  }
> = {
  navy: {
    name: "Navy",
    hex: "#0F172A",
    textClass: "text-slate-900",
    bgClass: "bg-slate-900",
    borderClass: "border-slate-900",
    badgeBg: "bg-slate-100",
    badgeText: "text-slate-900",
    subtleBg: "bg-slate-50",
  },
  royal: {
    name: "Royal Blue",
    hex: "#4F46E5",
    textClass: "text-indigo-600",
    bgClass: "bg-indigo-600",
    borderClass: "border-indigo-600",
    badgeBg: "bg-indigo-50",
    badgeText: "text-indigo-700",
    subtleBg: "bg-indigo-50/40",
  },
  emerald: {
    name: "Emerald",
    hex: "#059669",
    textClass: "text-emerald-700",
    bgClass: "bg-emerald-700",
    borderClass: "border-emerald-700",
    badgeBg: "bg-emerald-50",
    badgeText: "text-emerald-800",
    subtleBg: "bg-emerald-50/40",
  },
  burgundy: {
    name: "Burgundy",
    hex: "#881337",
    textClass: "text-rose-900",
    bgClass: "bg-rose-900",
    borderClass: "border-rose-900",
    badgeBg: "bg-rose-50",
    badgeText: "text-rose-900",
    subtleBg: "bg-rose-50/40",
  },
  slate: {
    name: "Slate",
    hex: "#475569",
    textClass: "text-slate-700",
    bgClass: "bg-slate-700",
    borderClass: "border-slate-700",
    badgeBg: "bg-slate-100",
    badgeText: "text-slate-800",
    subtleBg: "bg-slate-50",
  },
};

export const SUGGESTED_SKILLS = [
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "Python",
  "SQL",
  "Git",
  "AWS",
  "Docker",
  "Figma",
  "GraphQL",
  "Tailwind CSS",
  "System Architecture",
  "REST APIs",
  "Jest / Vitest",
  "Redis",
];
