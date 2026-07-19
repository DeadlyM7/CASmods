import React from "react";
import { LogIn, LogOut, Shield, LayoutDashboard, Compass, Skull, User, Globe, Sun, Moon } from "lucide-react";
import CasLogo from "./CasLogo";

interface NavbarProps {
  currentUser: { username: string; displayName: string; role: "admin" | "uploader" } | null;
  onLoginClick: () => void;
  onLogout: () => void;
  activeView: "mods" | "dashboard";
  onViewChange: (view: "mods" | "dashboard") => void;
  lang: "ar" | "en";
  setLang: (lang: "ar" | "en") => void;
  themeMode: "dark" | "light";
  setThemeMode: (theme: "dark" | "light") => void;
  t: any;
}

export default function Navbar({
  currentUser,
  onLoginClick,
  onLogout,
  activeView,
  onViewChange,
  lang,
  setLang,
  themeMode,
  setThemeMode,
  t
}: NavbarProps) {
  return (
    <header className={`sticky top-0 z-40 w-full border-b transition-colors duration-300 ${
      themeMode === "dark" 
        ? "border-purple-950/40 bg-black/40 backdrop-blur-xl" 
        : "border-purple-100 bg-white/70 backdrop-blur-xl shadow-sm"
    }`}>
      {/* Purple theme top accent bar */}
      <div className="h-[3px] w-full bg-gradient-to-r from-purple-600 via-violet-800 to-fuchsia-600 shadow-[0_0_15px_rgba(147,51,234,0.5)]" />
      
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Logo and Title section */}
          <div className="flex items-center gap-3">
            <div 
              onClick={() => onViewChange("mods")}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border transition-all active:scale-95 overflow-hidden ${
                themeMode === "dark"
                  ? "border-purple-500/20 bg-purple-500/5 text-purple-400 hover:border-purple-500 hover:bg-purple-500/20 hover:shadow-lg hover:shadow-purple-500/20"
                  : "border-purple-200 bg-purple-50 text-purple-600 hover:border-purple-600 hover:bg-purple-100"
              }`}
            >
              <CasLogo className="h-8.5 w-8.5" />
            </div>
            
            <div className="flex flex-col text-right">
              <span 
                onClick={() => onViewChange("mods")}
                className={`cursor-pointer text-lg font-extrabold tracking-wider transition-colors ${
                  themeMode === "dark" ? "text-white hover:text-purple-400" : "text-gray-900 hover:text-purple-600"
                }`}
              >
                C.A.S <span className={themeMode === "dark" ? "text-purple-400" : "text-purple-600"}>Mods</span>
              </span>
              <span className={`text-[9px] font-bold -mt-1 tracking-widest ${
                themeMode === "dark" ? "text-purple-500/80" : "text-purple-600"
              }`}>
                {t.subTitle}
              </span>
            </div>
          </div>

          {/* Navigation View Toggles */}
          <nav className={`hidden md:flex items-center gap-1.5 p-1 rounded-lg border ${
            themeMode === "dark" ? "bg-black/30 border-white/5" : "bg-purple-50 border-purple-100"
          }`}>
            <button
              onClick={() => onViewChange("mods")}
              className={`flex items-center gap-2 px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
                activeView === "mods"
                  ? themeMode === "dark"
                    ? "bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow-sm"
                    : "bg-white text-purple-700 border border-purple-200 shadow-sm"
                  : themeMode === "dark"
                    ? "text-gray-400 hover:text-white hover:bg-white/5"
                    : "text-gray-600 hover:text-purple-700 hover:bg-purple-100"
              }`}
            >
              <Compass className="h-4 w-4" />
              <span>{t.modsCatalog}</span>
            </button>

            {currentUser && (
              <button
                onClick={() => onViewChange("dashboard")}
                className={`flex items-center gap-2 px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
                  activeView === "dashboard"
                    ? themeMode === "dark"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow-sm"
                      : "bg-white text-purple-700 border border-purple-200 shadow-sm"
                    : themeMode === "dark"
                      ? "text-gray-400 hover:text-white hover:bg-white/5"
                      : "text-gray-600 hover:text-purple-700 hover:bg-purple-100"
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>{t.controlPanel}</span>
              </button>
            )}
          </nav>

          {/* Settings (Lang, Theme) and Login Profile */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={() => setThemeMode(themeMode === "dark" ? "light" : "dark")}
              className={`p-2 rounded-lg border transition-colors ${
                themeMode === "dark"
                  ? "border-purple-900 bg-purple-950/20 text-purple-400 hover:bg-purple-950/50"
                  : "border-purple-100 bg-purple-50 text-purple-600 hover:bg-purple-100"
              }`}
              title={t.themeLabel}
            >
              {themeMode === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Language Toggle Button */}
            <button
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-bold transition-colors ${
                themeMode === "dark"
                  ? "border-purple-900 bg-purple-950/20 text-purple-400 hover:bg-purple-950/50"
                  : "border-purple-100 bg-purple-50 text-purple-600 hover:bg-purple-100"
              }`}
              title={t.languageLabel}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{lang === "ar" ? "English" : "العربية"}</span>
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2">
                {/* User Info Badge */}
                <div className={`flex items-center gap-2 rounded-lg border py-1.5 px-3 ${
                  themeMode === "dark" 
                    ? "border-purple-500/20 bg-purple-500/5" 
                    : "border-purple-100 bg-purple-50"
                }`}>
                  <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-mono border ${
                    themeMode === "dark" ? "bg-black/40 border-purple-500/20 text-purple-400" : "bg-white border-purple-200 text-purple-600"
                  }`}>
                    {currentUser.role === "admin" ? (
                      <Shield className="h-3.5 w-3.5 text-purple-500" />
                    ) : (
                      <User className="h-3.5 w-3.5 text-purple-500" />
                    )}
                  </div>
                  <div className="hidden sm:flex flex-col text-right">
                    <span className={`text-xs font-bold ${themeMode === "dark" ? "text-white" : "text-gray-900"}`}>
                      {currentUser.displayName}
                    </span>
                    <span className="text-[8px] -mt-0.5 font-bold uppercase tracking-wider text-purple-500">
                      {currentUser.role === "admin" ? t.masterAccess : t.contributor}
                    </span>
                  </div>
                </div>

                {/* Mobile view Control Panel button */}
                <button
                  onClick={() => onViewChange(activeView === "dashboard" ? "mods" : "dashboard")}
                  className={`flex md:hidden h-9 w-9 items-center justify-center rounded-lg border ${
                    themeMode === "dark"
                      ? "border-purple-500/20 bg-purple-500/5 text-purple-400"
                      : "border-purple-200 bg-purple-50 text-purple-600"
                  }`}
                  title={t.controlPanel}
                >
                  <LayoutDashboard className="h-4.5 w-4.5" />
                </button>

                {/* Logout Button */}
                <button
                  onClick={onLogout}
                  className={`flex items-center gap-1.5 rounded-lg border py-2 px-3 text-xs font-bold transition active:scale-95 ${
                    themeMode === "dark"
                      ? "border-purple-500/20 bg-purple-500/5 text-purple-400 hover:bg-purple-500/15"
                      : "border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100"
                  }`}
                  title={t.logout}
                >
                  <LogOut className="h-4 w-4 text-purple-500" />
                  <span className="hidden sm:inline">{t.logout}</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-violet-700 hover:from-purple-500 hover:to-violet-600 text-white py-2 px-4 text-xs font-bold transition active:scale-95 shadow-lg shadow-purple-500/10"
              >
                <LogIn className="h-4 w-4" />
                <span>{t.loginBtn}</span>
              </button>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
