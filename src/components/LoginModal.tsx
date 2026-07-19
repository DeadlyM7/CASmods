import React, { useState } from "react";
import { X, Lock, User, Key, AlertTriangle } from "lucide-react";
import { UserAccount } from "../types";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (username: string, displayName: string, role: "admin" | "uploader", token: string) => void;
  usersList?: Array<UserAccount & { password?: string }>;
  lang: "ar" | "en";
  themeMode: "dark" | "light";
  t: any;
}

export default function LoginModal({
  isOpen,
  onClose,
  onLoginSuccess,
  usersList = [],
  lang,
  themeMode,
  t
}: LoginModalProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password.trim()) {
      setError(lang === "ar" ? "الرجاء إدخال اسم المستخدم وكلمة المرور." : "Please enter username and password.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: username.trim(),
          password: password.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || t.invalidCredentials);
        setIsLoading(false);
        return;
      }

      onLoginSuccess(data.user.username, data.user.displayName, data.user.role, data.token);
      onClose();
      setUsername("");
      setPassword("");
    } catch (err) {
      console.warn("Login failed via API server, trying static client-side fallback:", err);
      const lowerUser = username.trim().toLowerCase();
      // Match admin credentials: DeadlyM7 / Deadly0076$
      if (lowerUser === "deadlym7" && password === "Deadly0076$") {
        onLoginSuccess("DeadlyM7", "المشرف العام", "admin", "mock-static-token-deadlym7");
        onClose();
        setUsername("");
        setPassword("");
        setIsLoading(false);
        return;
      }
      // Match uploader credentials
      if (lowerUser === "uploader" && password === "uploader123") {
        onLoginSuccess("uploader", "مساهم تجريبي", "uploader", "mock-static-token-uploader");
        onClose();
        setUsername("");
        setPassword("");
        setIsLoading(false);
        return;
      }
      setError(lang === "ar" ? "اسم المستخدم أو كلمة المرور غير صحيحة، أو تعذر الاتصال بالخادم." : "Invalid credentials or server is offline.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      {/* Modal Container */}
      <div 
        className={`relative w-full max-w-md overflow-hidden rounded-xl border p-6 shadow-2xl animate-scale-in transition-all duration-300 ${
          themeMode === "dark"
            ? "border-purple-500/20 bg-purple-950/20 backdrop-blur-xl text-white"
            : "border-purple-100 bg-white text-gray-900"
        }`}
        dir={lang === "ar" ? "rtl" : "ltr"}
      >
        {/* Top laser sight/accent decorative element */}
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-purple-600 shadow-[0_0_12px_rgba(147,51,234,0.6)]" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-4 ${lang === "ar" ? "left-4" : "right-4"} p-1.5 rounded-lg transition-colors ${
            themeMode === "dark"
              ? "text-purple-300 hover:bg-white/10 hover:text-white"
              : "text-purple-700 hover:bg-purple-100"
          }`}
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="text-center mt-2">
          <div className={`inline-flex items-center justify-center h-12 w-12 rounded-full mb-3 animate-pulse ${
            themeMode === "dark" ? "bg-purple-500/10 border border-purple-500/30 text-purple-400" : "bg-purple-50 border border-purple-100 text-purple-600"
          }`}>
            <Lock className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-extrabold tracking-wide">
            {t.loginTitle}
          </h2>
          <p className={`text-xs mt-1.5 ${themeMode === "dark" ? "text-purple-300" : "text-gray-500"}`}>
            {t.loginSub}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-600 dark:text-red-300">
              <AlertTriangle className="h-4.5 w-4.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className={`block text-xs font-semibold mb-1.5 ${lang === "ar" ? "mr-1" : "ml-1"} ${
              themeMode === "dark" ? "text-purple-200" : "text-gray-700"
            }`}>
              {t.usernameLabel}
            </label>
            <div className="relative">
              <span className={`absolute inset-y-0 ${lang === "ar" ? "right-0 pr-3" : "left-0 pl-3"} flex items-center text-purple-400`}>
                <User className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={lang === "ar" ? "أدخل اسم المستخدم" : "Enter username"}
                className={`w-full rounded-lg border py-2.5 pl-3 pr-3 text-sm outline-none transition-colors font-mono ${
                  lang === "ar" ? "pr-10" : "pl-10"
                } ${
                  themeMode === "dark"
                    ? "border-purple-500/20 bg-black/40 text-white placeholder-gray-500 focus:border-purple-500"
                    : "border-purple-200 bg-gray-50 text-gray-900 placeholder-gray-400 focus:border-purple-600"
                }`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-xs font-semibold mb-1.5 ${lang === "ar" ? "mr-1" : "ml-1"} ${
              themeMode === "dark" ? "text-purple-200" : "text-gray-700"
            }`}>
              {t.passwordLabel}
            </label>
            <div className="relative">
              <span className={`absolute inset-y-0 ${lang === "ar" ? "right-0 pr-3" : "left-0 pl-3"} flex items-center text-purple-400`}>
                <Key className="h-4 w-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full rounded-lg border py-2.5 pl-3 pr-3 text-sm outline-none transition-colors ${
                  lang === "ar" ? "pr-10" : "pl-10"
                } ${
                  themeMode === "dark"
                    ? "border-purple-500/20 bg-black/40 text-white placeholder-gray-500 focus:border-purple-500"
                    : "border-purple-200 bg-gray-50 text-gray-900 placeholder-gray-400 focus:border-purple-600"
                }`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-6 rounded-lg bg-gradient-to-r from-purple-600 to-violet-700 hover:from-purple-500 hover:to-violet-600 py-2.5 text-sm font-bold text-white transition-all active:scale-[0.98] shadow-lg shadow-purple-500/10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (lang === "ar" ? "جاري تسجيل الدخول..." : "Logging in...") : t.loginSubmit}
          </button>
        </form>
      </div>
    </div>
  );
}
