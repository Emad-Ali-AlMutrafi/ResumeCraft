import React, { useState, useEffect } from "react";
import {
  AIProviderId,
  AIProviderConfig,
  AIConnectionStatus,
  TestConnectionResponse,
} from "../../lib/ai/types";
import { AI_PROVIDERS, maskApiKey } from "../../lib/ai/providersConfig";
import {
  loadAIConfig,
  saveAIConfig,
  clearAIConfig,
  apiTestConnection,
} from "../../lib/ai/aiClient";
import { ProviderSelector } from "./ProviderSelector";
import { APIKeyInput } from "./APIKeyInput";
import { ModelSelector } from "./ModelSelector";
import { ConnectionStatus } from "./ConnectionStatus";
import { TestConnectionButton } from "./TestConnectionButton";
import {
  Bot,
  Sparkles,
  Shield,
  X,
  Trash2,
  Check,
  Globe,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface AISettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigUpdated?: (config: AIProviderConfig | null) => void;
  onShowToast?: (title: string, desc?: string, type?: "success" | "info" | "error") => void;
}

export const AISettingsModal: React.FC<AISettingsModalProps> = ({
  isOpen,
  onClose,
  onConfigUpdated,
  onShowToast,
}) => {
  const { t, isRtl } = useLanguage();

  // Active form state
  const [selectedProvider, setSelectedProvider] = useState<AIProviderId>("openai");
  const [apiKey, setApiKey] = useState<string>("");
  const [model, setModel] = useState<string>("gpt-4o");
  const [baseUrl, setBaseUrl] = useState<string>("");

  // Stored state reference
  const [hasStoredConfig, setHasStoredConfig] = useState<boolean>(false);
  const [connectionStatus, setConnectionStatus] = useState<AIConnectionStatus>("not_configured");
  const [lastTestedAt, setLastTestedAt] = useState<string | undefined>(undefined);

  // Testing state
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    latencyMs?: number;
  } | null>(null);

  // Disconnect confirmation modal/popover
  const [isConfirmingDisconnect, setIsConfirmingDisconnect] = useState<boolean>(false);

  // Initialize or re-sync when modal opens
  useEffect(() => {
    if (isOpen) {
      const stored = loadAIConfig();
      if (stored && stored.apiKey) {
        setSelectedProvider(stored.provider);
        setApiKey(stored.apiKey);
        setModel(stored.model);
        setBaseUrl(stored.baseUrl || "");
        setConnectionStatus(stored.lastStatus || "connected");
        setLastTestedAt(stored.lastTestedAt);
        setHasStoredConfig(true);
      } else {
        // Defaults
        setSelectedProvider("openai");
        setApiKey("");
        setModel(AI_PROVIDERS.openai.defaultModel);
        setBaseUrl("");
        setConnectionStatus("not_configured");
        setLastTestedAt(undefined);
        setHasStoredConfig(false);
      }
      setTestResult(null);
      setIsConfirmingDisconnect(false);
    }
  }, [isOpen]);

  // When provider changes, update default model and baseUrl
  const handleSelectProvider = (provId: AIProviderId) => {
    setSelectedProvider(provId);
    setModel(AI_PROVIDERS[provId].defaultModel);
    if (provId === "custom") {
      setBaseUrl(AI_PROVIDERS.custom.defaultBaseUrl || "");
    }
    setTestResult(null);
  };

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentProviderMeta = AI_PROVIDERS[selectedProvider];

  // Handler: Test Connection
  const handleTestConnection = async () => {
    const cleanKey = apiKey.trim().replace(/^["']|["']$/g, "");
    if (!cleanKey) {
      setTestResult({
        success: false,
        message: isRtl ? "يرجى إدخال مفتاح API أولاً." : "Please enter an API key first.",
      });
      return;
    }

    setIsTesting(true);
    setConnectionStatus("testing");
    setTestResult(null);

    let cleanBaseUrl = baseUrl.trim();
    let cleanModel = model.trim();

    // Auto-normalize if user pasted OpenRouter web settings URL
    if (selectedProvider === "custom" && cleanBaseUrl.includes("openrouter.ai") && !cleanBaseUrl.endsWith("/api/v1")) {
      cleanBaseUrl = "https://openrouter.ai/api/v1";
      setBaseUrl(cleanBaseUrl);
      if (cleanModel === "deepseek-chat") {
        cleanModel = "deepseek/deepseek-chat:free";
        setModel(cleanModel);
      }
    }

    const config: AIProviderConfig = {
      provider: selectedProvider,
      apiKey: cleanKey,
      model: cleanModel || currentProviderMeta.defaultModel,
      baseUrl: selectedProvider === "custom" ? cleanBaseUrl : undefined,
    };

    try {
      const result = await apiTestConnection(config);
      setIsTesting(false);

      if (result.success) {
        const now = new Date().toISOString();
        setConnectionStatus("connected");
        setLastTestedAt(now);
        setTestResult({
          success: true,
          message: t.aiTestSuccessMsg,
          latencyMs: result.latencyMs,
        });
      } else {
        setConnectionStatus("error");
        setTestResult({
          success: false,
          message: result.message || t.aiTestFailedMsg,
          latencyMs: result.latencyMs,
        });
      }
    } catch (err: any) {
      setIsTesting(false);
      setConnectionStatus("error");
      setTestResult({
        success: false,
        message: err?.message ? `Error: ${err.message}` : t.aiTestFailedMsg,
      });
    }
  };

  // Handler: Save Configuration
  const handleSave = () => {
    if (!apiKey.trim()) {
      setTestResult({
        success: false,
        message: isRtl ? "مفتاح API مطلوب للحفظ." : "API key is required to save configuration.",
      });
      return;
    }

    let cleanBaseUrl = baseUrl.trim();
    let cleanModel = model.trim();

    if (selectedProvider === "custom" && cleanBaseUrl.includes("openrouter.ai") && !cleanBaseUrl.endsWith("/api/v1")) {
      cleanBaseUrl = "https://openrouter.ai/api/v1";
      setBaseUrl(cleanBaseUrl);
      if (cleanModel === "deepseek-chat") {
        cleanModel = "deepseek/deepseek-chat";
        setModel(cleanModel);
      }
    }

    const cleanKey = apiKey.trim().replace(/^["']|["']$/g, "");
    const configToSave: AIProviderConfig = {
      provider: selectedProvider,
      apiKey: cleanKey,
      model: cleanModel || currentProviderMeta.defaultModel,
      baseUrl: selectedProvider === "custom" ? cleanBaseUrl : undefined,
      lastStatus: connectionStatus === "testing" ? "connected" : connectionStatus,
      lastTestedAt: lastTestedAt || new Date().toISOString(),
    };

    saveAIConfig(configToSave);
    setHasStoredConfig(true);
    if (onConfigUpdated) {
      onConfigUpdated(configToSave);
    }

    if (onShowToast) {
      onShowToast(
        t.aiConfigSavedToast,
        isRtl
          ? `تم ضبط ${currentProviderMeta.name} بنجاح لميزة مواءمة السيرة الذاتية.`
          : `${currentProviderMeta.name} is now connected for Tailor to Job analysis.`,
        "success"
      );
    }

    onClose();
  };

  // Handler: Disconnect & Clear Key
  const handleDisconnect = () => {
    clearAIConfig();
    setApiKey("");
    setHasStoredConfig(false);
    setConnectionStatus("not_configured");
    setLastTestedAt(undefined);
    setTestResult(null);
    setIsConfirmingDisconnect(false);

    if (onConfigUpdated) {
      onConfigUpdated(null);
    }

    if (onShowToast) {
      onShowToast(
        t.aiConfigClearedToast,
        isRtl
          ? "تم مسح بيانات مزود الذكاء الاصطناعي من المتصفح."
          : "Provider credentials cleared from browser session.",
        "info"
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto"
    >
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200/80 my-auto text-start overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="ai-settings-title" className="text-base font-bold text-slate-900">
                  {t.aiProviderSectionTitle}
                </h2>
                <ConnectionStatus status={connectionStatus} lastTestedAt={lastTestedAt} />
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.aiProviderSectionDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            title={t.cancelBtn}
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body - Scrollable */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* 1. Choose Provider */}
          <section aria-labelledby="section-provider">
            <ProviderSelector
              selectedProvider={selectedProvider}
              onSelectProvider={handleSelectProvider}
            />
          </section>

          {/* 2. Credentials (API Key) */}
          <section aria-labelledby="section-credentials" className="pt-2 border-t border-slate-100">
            <APIKeyInput
              value={apiKey}
              isStored={hasStoredConfig && apiKey === loadAIConfig()?.apiKey}
              onChange={(newKey) => {
                setApiKey(newKey);
                if (hasStoredConfig && newKey !== loadAIConfig()?.apiKey) {
                  setConnectionStatus("not_configured");
                }
              }}
              onClear={() => {
                setApiKey("");
                setConnectionStatus("not_configured");
              }}
              placeholder={currentProviderMeta.keyPlaceholder}
            />

            {currentProviderMeta.docsUrl && (
              <div className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-400">
                <span>{isRtl ? "لا تمتلك مفتاحاً؟" : "Need an API key?"}</span>
                <a
                  href={currentProviderMeta.docsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-600 hover:text-indigo-700 font-medium inline-flex items-center gap-0.5"
                >
                  <span>{isRtl ? `الحصول على مفتاح ${currentProviderMeta.name}` : `Get ${currentProviderMeta.name} key`}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}

            {/* Key format hint & mismatch detection */}
            {selectedProvider === "custom" && apiKey.trim() && (
              <div className="mt-2 space-y-1.5">
                {apiKey.trim().startsWith("sk-") &&
                  !apiKey.trim().startsWith("sk-or-v1-") &&
                  baseUrl.includes("openrouter.ai") && (
                    <div className="p-2 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2 text-[11px] text-amber-800">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <span>
                          {isRtl
                            ? "ملاحظة: مفتاحك يبدأ بـ 'sk-' مما يشير إلى أنه مفتاح DeepSeek مباشر أو OpenAI، بينما الرابط الحالي هو OpenRouter."
                            : "Notice: Your key starts with 'sk-', which is typical for direct DeepSeek or OpenAI accounts, while your URL is set to OpenRouter."}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setBaseUrl("https://api.deepseek.com");
                            setModel("deepseek-chat");
                            setTestResult(null);
                          }}
                          className="mt-0.5 block font-semibold text-indigo-700 hover:text-indigo-900 underline"
                        >
                          {isRtl
                            ? "انقر هنا للتبديل إلى عنوان DeepSeek المباشر (https://api.deepseek.com)"
                            : "Click to switch to DeepSeek Direct (https://api.deepseek.com)"}
                        </button>
                      </div>
                    </div>
                  )}

                {apiKey.trim().startsWith("sk-or-v1-") &&
                  !baseUrl.includes("openrouter.ai") && (
                    <div className="p-2 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2 text-[11px] text-amber-800">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <span>
                          {isRtl
                            ? "ملاحظة: مفتاحك يبدأ بـ 'sk-or-v1-' (مفتاح OpenRouter)، بينما الرابط الحالي مختلف."
                            : "Notice: Your key starts with 'sk-or-v1-' (OpenRouter key), but your URL is not OpenRouter."}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setBaseUrl("https://openrouter.ai/api/v1");
                            setModel("deepseek/deepseek-chat:free");
                            setTestResult(null);
                          }}
                          className="mt-0.5 block font-semibold text-indigo-700 hover:text-indigo-900 underline"
                        >
                          {isRtl
                            ? "انقر هنا لضبط رابط OpenRouter (https://openrouter.ai/api/v1)"
                            : "Click to switch to OpenRouter (https://openrouter.ai/api/v1)"}
                        </button>
                      </div>
                    </div>
                  )}
              </div>
            )}
          </section>

          {/* 3. Base URL (Only for Custom / OpenAI-Compatible) */}
          {currentProviderMeta.requiresBaseUrl && (
            <section aria-labelledby="section-base-url" className="pt-2 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="ai-base-url-input" className="block text-xs font-semibold text-slate-700">
                  {t.aiBaseUrlLabel} <span className="text-rose-500">*</span>
                </label>
                <span className="text-[10px] text-slate-400">
                  {isRtl ? "نقاط نهاية شائعة:" : "Quick presets:"}
                </span>
              </div>

              {/* Quick Endpoint Presets */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  {
                    name: "OpenRouter (Free)",
                    url: "https://openrouter.ai/api/v1",
                    model: "deepseek/deepseek-chat:free",
                  },
                  {
                    name: "OpenRouter (Paid)",
                    url: "https://openrouter.ai/api/v1",
                    model: "deepseek/deepseek-chat",
                  },
                  {
                    name: "DeepSeek Direct",
                    url: "https://api.deepseek.com",
                    model: "deepseek-chat",
                  },
                  {
                    name: "Groq",
                    url: "https://api.groq.com/openai/v1",
                    model: "llama-3.3-70b-versatile",
                  },
                  {
                    name: "Ollama",
                    url: "http://localhost:11434/v1",
                    model: "llama3.2",
                  },
                ].map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setBaseUrl(preset.url);
                      setModel(preset.model);
                      setTestResult(null);
                    }}
                    className={`px-2 py-0.5 text-[10px] font-medium rounded-md border transition-colors ${
                      baseUrl === preset.url && (model === preset.model || !preset.model)
                        ? "bg-indigo-50 border-indigo-300 text-indigo-700 font-semibold"
                        : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600"
                    }`}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Globe className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  id="ai-base-url-input"
                  type="url"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder={currentProviderMeta.baseUrlPlaceholder}
                  className="w-full ps-9 pe-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg text-xs font-mono text-slate-800 transition-all outline-hidden"
                />
              </div>

              {/* Friendly warning if user pasted OpenRouter dashboard webpage */}
              {baseUrl.includes("openrouter.ai") &&
                !baseUrl.trim().endsWith("/api/v1") && (
                  <div className="p-2 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2 text-[11px] text-amber-800">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p>
                        {isRtl
                          ? "يبدو أنك أدخلت عنوان صفحة الويب بدلاً من نقطة نهاية الـ API."
                          : "You entered OpenRouter's dashboard webpage URL instead of the API endpoint."}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setBaseUrl("https://openrouter.ai/api/v1");
                          if (model === "deepseek-chat") {
                            setModel("deepseek/deepseek-chat");
                          }
                        }}
                        className="mt-1 font-semibold text-indigo-700 hover:text-indigo-900 underline block"
                      >
                        {isRtl
                          ? "اضغط هنا للتصحيح التلقائي إلى https://openrouter.ai/api/v1"
                          : "Click to auto-fix to https://openrouter.ai/api/v1"}
                      </button>
                    </div>
                  </div>
                )}

              <p className="text-[11px] text-slate-400 leading-relaxed">
                {t.aiBaseUrlHelp}
              </p>
            </section>
          )}

          {/* 4. Model Selection */}
          <section aria-labelledby="section-model" className="pt-2 border-t border-slate-100">
            <ModelSelector
              provider={selectedProvider}
              selectedModel={model}
              onChangeModel={setModel}
            />
          </section>

          {/* 5. Connection Test */}
          <section aria-labelledby="section-test" className="pt-2 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700">
                {t.aiTestConnectionBtn}
              </label>
              <span className="text-[11px] text-slate-400">
                {isRtl ? "تحقق من صحة الإعدادات قبل الحفظ" : "Verify configuration before saving"}
              </span>
            </div>

            <TestConnectionButton
              isTesting={isTesting}
              testResult={testResult}
              onTest={handleTestConnection}
              disabled={!apiKey.trim()}
            />
          </section>

          {/* 6. Privacy & Credential Security Note */}
          <section className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs flex items-start gap-2.5">
            <Shield className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-slate-600">
              <div className="font-semibold text-slate-800 text-xs">
                {t.aiPrivacyTitle}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {t.aiPrivacyDesc}
              </p>
            </div>
          </section>

          {/* Disconnect Confirmation Alert if requested */}
          {isConfirmingDisconnect && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs space-y-2">
              <div className="flex items-start gap-2 text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <p className="font-medium">
                  {t.aiDisconnectConfirm}
                </p>
              </div>
              <div className="flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsConfirmingDisconnect(false)}
                  className="px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded-md font-medium"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="button"
                  onClick={handleDisconnect}
                  className="px-2.5 py-1 text-xs bg-rose-600 hover:bg-rose-700 text-white rounded-md font-semibold transition-colors shadow-2xs"
                >
                  {isRtl ? "نعم، قطع الاتصال" : "Yes, Disconnect"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Bar */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
          <div>
            {hasStoredConfig && !isConfirmingDisconnect && (
              <button
                type="button"
                onClick={() => setIsConfirmingDisconnect(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                <span>{t.aiDisconnectBtn}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
            >
              {t.cancelBtn}
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={!apiKey.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{t.aiSaveConfigBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
