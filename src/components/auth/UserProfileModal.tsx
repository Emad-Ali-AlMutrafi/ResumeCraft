import React from "react";
import { X, User as UserIcon, Mail, Calendar, ShieldCheck, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenMyResumes?: () => void;
  onShowToast?: (title: string, desc: string, type?: "success" | "error" | "info") => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  onOpenMyResumes,
  onShowToast,
}) => {
  const { user, signOut } = useAuth();
  const { language, isRtl } = useLanguage();

  if (!isOpen || !user) return null;

  const displayName =
    user.user_metadata?.full_name || user.email?.split("@")[0] || "User";
  const userInitial = (displayName[0] || "U").toUpperCase();

  const memberSince = user.created_at
    ? new Date(user.created_at).toLocaleDateString(
        language === "ar" ? "ar-EG" : "en-US",
        { year: "numeric", month: "long", day: "numeric" }
      )
    : "";

  const handleSignOut = async () => {
    onClose();
    await signOut();
    onShowToast?.(
      isRtl ? "تم تسجيل الخروج" : "Signed Out",
      isRtl ? "تم تسجيل خروجك بنجاح." : "You have been signed out.",
      "info"
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 w-full max-w-md overflow-hidden text-start"
        dir={isRtl ? "rtl" : "ltr"}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold shadow-2xs">
              <UserIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isRtl ? "الملف الشخصي" : "User Profile"}
              </h3>
              <p className="text-xs text-slate-500">
                {isRtl ? "تفاصيل الحساب السحابي" : "Account details & settings"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Avatar and Name */}
          <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-xl font-bold shadow-sm shrink-0">
              {userInitial}
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-slate-900 truncate">
                {displayName}
              </h4>
              <p className="text-xs text-slate-500 font-mono truncate" dir="ltr">
                {user.email}
              </p>
              <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{isRtl ? "حساب معتمد ومفعّل" : "Active Verified Account"}</span>
              </div>
            </div>
          </div>

          {/* Account Details */}
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{isRtl ? "البريد الإلكتروني" : "Email"}</span>
              </span>
              <span className="font-semibold text-slate-800 font-mono" dir="ltr">
                {user.email}
              </span>
            </div>

            {memberSince && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{isRtl ? "تاريخ الانضمام" : "Member Since"}</span>
                </span>
                <span className="font-semibold text-slate-800">
                  {memberSince}
                </span>
              </div>
            )}
          </div>

          {/* Cloud Resumes Shortcut */}
          {onOpenMyResumes && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenMyResumes();
              }}
              className="w-full py-2.5 px-4 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <span>{isRtl ? "عرض السير الذاتية المحفوظة" : "View Saved Resumes"}</span>
            </button>
          )}

          {/* Sign Out Button */}
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full py-2.5 px-4 rounded-xl border border-red-200 bg-red-50/60 hover:bg-red-100 text-red-600 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isRtl ? "تسجيل الخروج من الحساب" : "Sign Out"}</span>
          </button>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/70 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-medium text-xs transition-colors"
          >
            {isRtl ? "إغلاق" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
};
