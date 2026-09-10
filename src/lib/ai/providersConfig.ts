import { AIProviderMeta, AIProviderId } from "./types";

export const AI_PROVIDERS: Record<AIProviderId, AIProviderMeta> = {
  openai: {
    id: "openai",
    name: "OpenAI",
    tagline: "Official OpenAI API",
    description: "Industry-standard models with exceptional instruction following and resume parsing.",
    defaultModel: "gpt-4o",
    models: [
      { id: "gpt-4o", name: "GPT-4o", badge: "Recommended", description: "Flagship intelligence & multi-step analysis" },
      { id: "gpt-4o-mini", name: "GPT-4o Mini", badge: "Fast", description: "Fast and lightweight for quick turnarounds" },
      { id: "gpt-4-turbo", name: "GPT-4 Turbo", description: "Reliable enterprise generation" },
      { id: "o3-mini", name: "o3-mini", badge: "Reasoning", description: "High-reasoning optimization model" },
    ],
    requiresBaseUrl: false,
    keyPlaceholder: "sk-proj-...",
    docsUrl: "https://platform.openai.com/api-keys",
  },
  gemini: {
    id: "gemini",
    name: "Gemini",
    tagline: "Google Gemini API",
    description: "Next-gen multimodal models with huge context windows and fast inference.",
    defaultModel: "gemini-2.5-flash",
    models: [
      { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", badge: "Fast & Smart", description: "Recommended balance of speed and deep analysis" },
      { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", badge: "Deep Analysis", description: "Advanced reasoning for complex career paths" },
      { id: "gemini-2.0-flash", name: "Gemini 2.0 Flash", description: "Standard high-throughput model" },
      { id: "gemini-1.5-flash", name: "Gemini 1.5 Flash", description: "Legacy high-efficiency model" },
    ],
    requiresBaseUrl: false,
    keyPlaceholder: "AIzaSy...",
    docsUrl: "https://aistudio.google.com/app/apikey",
  },
  anthropic: {
    id: "anthropic",
    name: "Anthropic",
    tagline: "Claude API",
    description: "Industry-leading reasoning models renowned for document analysis, nuanced comprehension, and strict formatting.",
    defaultModel: "claude-3-5-sonnet-20241022",
    models: [
      { id: "claude-3-5-sonnet-20241022", name: "Claude 3.5 Sonnet", badge: "Recommended", description: "Most intelligent model, ideal for parsing resumes" },
      { id: "claude-3-5-haiku-20241022", name: "Claude 3.5 Haiku", badge: "Fast", description: "Fastest response times and high efficiency" },
      { id: "claude-3-opus-20240229", name: "Claude 3 Opus", description: "Deep reasoning across extensive documents" },
    ],
    requiresBaseUrl: false,
    keyPlaceholder: "sk-ant-api03-...",
    docsUrl: "https://console.anthropic.com/settings/keys",
  },
  custom: {
    id: "custom",
    name: "Custom / OpenAI-Compatible",
    tagline: "Any OpenAI-Compatible Gateway",
    description: "Connect OpenRouter, DeepSeek, Groq, Together, Local Ollama, or vLLM endpoints.",
    defaultModel: "deepseek/deepseek-chat:free",
    models: [
      { id: "deepseek/deepseek-chat:free", name: "DeepSeek V3 [Free]", badge: "OpenRouter", description: "Free tier on OpenRouter (no credits needed)" },
      { id: "deepseek/deepseek-r1:free", name: "DeepSeek R1 [Free]", badge: "OpenRouter", description: "Free reasoning model on OpenRouter" },
      { id: "meta-llama/llama-3.3-70b-instruct:free", name: "Llama 3.3 70B [Free]", badge: "OpenRouter", description: "Free open-weights model" },
      { id: "deepseek/deepseek-chat", name: "DeepSeek V3 (Chat)", badge: "OpenRouter Paid", description: "DeepSeek V3 on OpenRouter (requires credits)" },
      { id: "deepseek/deepseek-r1", name: "DeepSeek R1", badge: "OpenRouter Paid", description: "DeepSeek R1 reasoning on OpenRouter" },
      { id: "deepseek-chat", name: "DeepSeek Chat (Direct)", badge: "DeepSeek API", description: "Direct api.deepseek.com endpoint" },
      { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B", badge: "Groq", description: "High-performance Groq endpoint" },
      { id: "mistral-large", name: "Mistral Large", description: "Top-tier multilingual performance" },
      { id: "custom", name: "Enter Custom Model...", description: "Type any model ID supported by your endpoint" },
    ],
    requiresBaseUrl: true,
    defaultBaseUrl: "https://openrouter.ai/api/v1",
    baseUrlPlaceholder: "https://openrouter.ai/api/v1",
    keyPlaceholder: "sk-or-v1-... or sk-...",
    docsUrl: "https://openrouter.ai/keys",
  },
};

/**
 * Mask an API key so that only a safe suffix is visible.
 * E.g. "sk-proj-abc123xyz789" -> "••••••••••••y789"
 */
export function maskApiKey(key: string): string {
  if (!key) return "";
  const trimmed = key.trim();
  if (trimmed.length <= 6) {
    return "••••••••";
  }
  const lastFour = trimmed.slice(-4);
  return `••••••••••••${lastFour}`;
}
