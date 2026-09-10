import React from "react";
import { ResumeData, ThemeConfig } from "../../types";
import { ModernTemplate } from "./templates/ModernTemplate";
import { MinimalTemplate } from "./templates/MinimalTemplate";
import { ExecutiveTemplate } from "./templates/ExecutiveTemplate";

interface TemplateRendererProps {
  data: ResumeData;
  theme: ThemeConfig;
}

export const TemplateRenderer: React.FC<TemplateRendererProps> = ({ data, theme }) => {
  switch (theme.templateId) {
    case "minimal":
      return <MinimalTemplate data={data} theme={theme} />;
    case "executive":
      return <ExecutiveTemplate data={data} theme={theme} />;
    case "modern":
    default:
      return <ModernTemplate data={data} theme={theme} />;
  }
};
