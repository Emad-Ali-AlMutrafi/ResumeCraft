import React from "react";
import { CheckCircle2, AlertTriangle, CircleDot, RefreshCw } from "lucide-react";
import { AIConnectionStatus } from "../../lib/ai/types";
import { useLanguage } from "../../context/LanguageContext";

interface ConnectionStatusProps {
  status: AIConnectionStatus;
  lastTestedAt?: string;
  className?: string;
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({
  status,
  lastTestedAt,
  className = "",
}) => {
  const { t, isRtl } = useLanguage();

  const getStatusConfig = () => {
    switch (status) {
      case "connected":
        return {
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />,
          label: t.aiStatusConnected,
          badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
          dotClass: "bg-emerald-500",
        };
      case "error":
        return {
          icon: <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" aria-hidden="true" />,
          label: t.aiStatusError,
          badgeClass: "bg-rose-50 text-rose-800 border-rose-200/80",
          dotClass: "bg-rose-500",
        };
      case "testing":
        return {
          icon: <RefreshCw className="w-3.5 h-3.5 text-indigo-600 animate-spin shrink-0" aria-hidden="true" />,
          label: t.aiStatusTesting,
          badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200/80",
          dotClass: "bg-indigo-500 animate-pulse",
        };
      case "not_configured":
      default:
        return {
          icon: <CircleDot className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />,
          label: t.aiStatusNotConnected,
          badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
          dotClass: "bg-slate-400",
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${config.badgeClass} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} />
      {config.icon}
      <span>{config.label}</span>
      {lastTestedAt && status === "connected" && (
        <span className="text-[10px] opacity-75 font-normal ms-1 border-s border-emerald-300 ps-1.5 hidden sm:inline">
          {isRtl ? "تم الفحص" : "Verified"}
        </span>
      )}
    </div>
  );
};
