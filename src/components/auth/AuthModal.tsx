import React, { useState, useEffect } from "react";
import {
  X,
  Lock,
  Mail,
  User as UserIcon,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";

interface AuthModalProps {
  onSuccess?: () => void;
  onShowToast?: (title: string, desc: string, type?: "success" | "error" | "info") => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onSuccess, onShowToast }) => {
  const {
    isAuthModalOpen,
    authModalMode,
    openAuthModal,
    closeAuthModal,
    signIn,
    signUp,
    user,
  } = useAuth();
  const { language, isRtl } = useLanguage();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [mode, setMode] = useState<"signin" | "signup">(authModalMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setMode(authModalMode);
    setError(null);
    setSuccessMessage(null);
  }, [authModalMode, isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!email.trim() || !password.trim()) {
      setError(isRtl ? "يرجى تعبئة كافة الحقول المطلوبة." : "Please fill in all required fields.");
      return;
    }

    if (mode === "signup") {
      if (password.length < 6) {
        setError(isRtl ? "يجب أن تكون كلمة المرور 6 خانات على الأقل." : "Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError(isRtl ? "كلمتا المرور غير متطابقتين." : "Passwords do not match.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (mode === "signin") {
        const result = await signIn(email.trim(), password);
        if (result.error) {
          const rawErr = result.error.toLowerCase();
          if (isRtl) {
            if (rawErr.includes("invalid login credentials")) {
              setError("بيانات الدخول غير مطابقة. كلمة المرور التي أدخلتها غير صحيحة، يرجى التحقق من كلمة المرور.");
            } else if (rawErr.includes("email not confirmed")) {
              setError("البريد الإلكتروني لم يتم تأكيده بعد. يرجى تفعيل الرابط المرسل إلى بريدك أو مراجعة إعدادات Supabase.");
            } else {
              setError(result.error);
            }
          } else {
            setError(result.error);
          }
        } else {
          onShowToast?.(
            isRtl ? "تم تسجيل الدخول" : "Signed In",
            isRtl ? "مرحباً بعودتك! تم تسجيل دخولك بنجاح." : "Welcome back! You have successfully signed in.",
            "success"
          );
          onSuccess?.();
          closeAuthModal();
        }
      } else {
        const result = await signUp(email.trim(), password, fullName.trim());
        if (result.error) {
          const rawErr = result.error.toLowerCase();
          if (isRtl && rawErr.includes("user already registered")) {
            setError("هذا البريد مسجل مسبقاً، يمكنك تسجيل الدخول مباشرة.");
          } else {
            setError(result.error);
          }
        } else {
          setSuccessMessage(
            result.message ||
              (isRtl
                ? "تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول."
                : "Account created! Please check your email or proceed to sign in.")
          );
          onShowToast?.(
            isRtl ? "تم إنشاء الحساب" : "Account Created",
            result.message || "Your account has been registered with Supabase.",
            "success"
          );
          setTimeout(() => {
            setMode("signin");
            setSuccessMessage(null);
          }, 2000);
        }
      }
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 w-full max-w-md overflow-hidden text-start"
        dir={isRtl ? "rtl" : "ltr"}
      >
        {/* Header with Branding */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-2xs">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {mode === "signin"
                  ? isRtl
                    ? "تسجيل الدخول إلى سيرتك"
                    : "Sign In to Seeratuk"
                  : isRtl
                  ? "إنشاء حساب جديد في سيرتك"
                  : "Create an Account"}
              </h3>
              <p className="text-[11px] text-slate-500">
                {isRtl
                  ? "مزامنة سحابية آمنة عبر Supabase"
                  : "Secure cloud sync powered by Supabase"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeAuthModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-2 p-1.5 m-5 mb-0 bg-slate-100 rounded-xl text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`py-2 rounded-lg transition-all ${
              mode === "signin"
                ? "bg-white text-indigo-600 shadow-2xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {isRtl ? "تسجيل الدخول" : "Sign In"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`py-2 rounded-lg transition-all ${
              mode === "signup"
                ? "bg-white text-indigo-600 shadow-2xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {isRtl ? "إنشاء حساب" : "Sign Up"}
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200/80 text-red-700 text-xs flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs flex items-start gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {mode === "signup" && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                {isRtl ? "الاسم الكامل" : "Full Name"}
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isRtl ? "محمد أحمد" : "Sarah Jenkins"}
                  className="w-full ps-9 pe-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              {isRtl ? "البريد الإلكتروني" : "Email Address"}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full ps-9 pe-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              {isRtl ? "كلمة المرور" : "Password"}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full ps-9 pe-10 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute end-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mode === "signup" && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                {isRtl ? "تأكيد كلمة المرور" : "Confirm Password"}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full ps-9 pe-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>{isRtl ? "جارٍ المعالجة..." : "Processing..."}</span>
              </>
            ) : (
              <>
                <span>{mode === "signin" ? (isRtl ? "تسجيل الدخول" : "Sign In") : (isRtl ? "إنشاء الحساب" : "Create Account")}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Supabase Auth</span>
          </span>

          <button
            type="button"
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setError(null);
            }}
            className="text-indigo-600 hover:text-indigo-800 font-semibold transition-colors"
          >
            {mode === "signin"
              ? isRtl
                ? "ليس لديك حساب؟ اشترك الآن"
                : "Need an account? Sign up"
              : isRtl
              ? "لديك حساب بالفعل؟ سجّل دخولك"
              : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
};
