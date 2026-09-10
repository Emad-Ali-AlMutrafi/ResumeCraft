import { ResumeData, JobDescription, JobAnalysis, ResumeSuggestion } from "../../types";

export type { ResumeData, JobDescription, JobAnalysis, ResumeSuggestion };

export type AIProviderId = "openai" | "gemini" | "anthropic" | "custom";

export type AIConnectionStatus = "not_configured" | "connected" | "testing" | "error";

export interface AIProviderConfig {
  provider: AIProviderId;
  apiKey: string;
  model: string;
  baseUrl?: string;
  lastTestedAt?: string;
  lastStatus?: AIConnectionStatus;
  lastError?: string;
}

export interface StoredAIConfig {
  provider: AIProviderId;
  maskedKey: string; // e.g. "••••••••••••1a2b"
  model: string;
  baseUrl?: string;
  status: AIConnectionStatus;
  lastTestedAt?: string;
}

export interface ModelOption {
  id: string;
  name: string;
  badge?: string;
  description?: string;
}

export interface AIProviderMeta {
  id: AIProviderId;
  name: string;
  tagline: string;
  description: string;
  defaultModel: string;
  models: ModelOption[];
  requiresBaseUrl: boolean;
  defaultBaseUrl?: string;
  baseUrlPlaceholder?: string;
  keyPlaceholder: string;
  docsUrl?: string;
}

export interface TestConnectionRequest {
  provider: AIProviderId;
  apiKey: string;
  model: string;
  baseUrl?: string;
}

export interface TestConnectionResponse {
  success: boolean;
  message: string;
  modelUsed?: string;
  latencyMs?: number;
  error?: string;
}

export interface AnalyzeJobRequest {
  providerConfig: {
    provider: AIProviderId;
    apiKey: string;
    model: string;
    baseUrl?: string;
  };
  resume: ResumeData;
  job: JobDescription;
  language?: "en" | "ar";
}

export interface AnalyzeJobResponse {
  success: boolean;
  analysis?: JobAnalysis;
  error?: string;
  providerUsed?: string;
  modelUsed?: string;
}

export interface AIProviderService {
  testConnection(config: AIProviderConfig): Promise<TestConnectionResponse>;
  analyzeJobDescription(
    resume: ResumeData,
    job: JobDescription,
    config: AIProviderConfig,
    language?: "en" | "ar"
  ): Promise<JobAnalysis>;
}
