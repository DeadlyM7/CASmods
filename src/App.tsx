import React, { useState, useEffect } from "react";
import { ModItem, UserAccount, ModCategory, ReVersion } from "./types";
import { INITIAL_MODS, INITIAL_USERS, CATEGORY_LABELS, RE_VERSION_LABELS } from "./data";
import { translations } from "./translations";
import Navbar from "./components/Navbar";
import ModCard from "./components/ModCard";
import LoginModal from "./components/LoginModal";
import AdminPanel from "./components/AdminPanel";
import CasLogo from "./components/CasLogo";
import { 
  Search, SlidersHorizontal, Skull, Info, ShieldAlert
} from "lucide-react";

export default function App() {
  // State for Mods list (loaded from Express backend API)
  const [mods, setMods] = useState<ModItem[]>([]);
  
  // State for Users list (loaded from Express backend API)
  const [users, setUsers] = useState<Array<UserAccount & { password?: string }>>([]);

  // Active logged-in user state
  const [currentUser, setCurrentUser] = useState<{
    username: string;
    displayName: string;
    role: "admin" | "uploader";
  } | null>(null);

  // Session token
  const [token, setToken] = useState<string>(() => sessionStorage.getItem("re4_session_token") || "");

  // Modal control
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  // Navigation: "mods" (Public Catalog) or "dashboard" (Protected Panel)
  const [activeView, setActiveView] = useState<"mods" | "dashboard">("mods");

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedVersion, setSelectedVersion] = useState<string>("all");

  // Editing Mod holder
  const [editingMod, setEditingMod] = useState<ModItem | null>(null);

  // Typewriter Save Notification
  const [showSaveNotice, setShowSaveNotice] = useState(false);

  // 1. Language State
  const [lang, setLang] = useState<"ar" | "en">(() => {
    const saved = localStorage.getItem("re4_mods_lang");
    return (saved === "en" || saved === "ar") ? saved : "ar";
  });

  // 2. Theme Mode State
  const [themeMode, setThemeMode] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("re4_theme_mode");
    return (saved === "light" || saved === "dark") ? saved : "dark";
  });

  // 3. Discord Webhook state
  const [discordWebhookUrl, setDiscordWebhookUrl] = useState<string>("");

  // 4. Ratings state: { [modId: string]: { average: number, count: number, userRated?: number } }
  const [ratings, setRatings] = useState<Record<string, { average: number; count: number; userRated?: number }>>({});

  // Load initial public data
  useEffect(() => {
    // Fetch Mods
    const fetchMods = async () => {
      try {
        const res = await fetch("/api/mods");
        if (res.ok) {
          const data = await res.json();
          setMods(data);
          localStorage.setItem("re4_mods_db_fallback", JSON.stringify(data));
        } else {
          throw new Error("Failed to fetch mods from server");
        }
      } catch (e) {
        console.warn("Using local storage fallback for mods", e);
        const fallback = localStorage.getItem("re4_mods_db_fallback");
        if (fallback) {
          try {
            setMods(JSON.parse(fallback));
          } catch (_) {
            setMods(INITIAL_MODS);
          }
        } else {
          setMods(INITIAL_MODS);
          localStorage.setItem("re4_mods_db_fallback", JSON.stringify(INITIAL_MODS));
        }
      }
    };
    fetchMods();

    // Fetch Ratings
    const fetchRatings = async () => {
      try {
        const res = await fetch("/api/ratings");
        if (res.ok) {
          const data = await res.json();
          setRatings(data);
          localStorage.setItem("re4_ratings_fallback", JSON.stringify(data));
        } else {
          throw new Error("Failed to fetch ratings from server");
        }
      } catch (e) {
        console.warn("Using local storage fallback for ratings", e);
        const fallback = localStorage.getItem("re4_ratings_fallback");
        if (fallback) {
          try {
            setRatings(JSON.parse(fallback));
          } catch (_) {
            setRatings({});
          }
        } else {
          const initialRatings: Record<string, { average: number; count: number }> = {
            "re4-hd-project": { average: 5.0, count: 125 },
            "leon-re2-jacket": { average: 4.8, count: 64 },
            "classic-laser-sight": { average: 4.9, count: 182 },
            "ada-classic-dress": { average: 4.7, count: 91 },
            "re4-unlocked-savegame": { average: 4.9, count: 215 },
            "original-soundtrack-mod": { average: 4.6, count: 73 }
          };
          setRatings(initialRatings);
          localStorage.setItem("re4_ratings_fallback", JSON.stringify(initialRatings));
        }
      }
    };
    fetchRatings();

    // Load session if active
    const savedSession = sessionStorage.getItem("re4_active_session");
    const savedToken = sessionStorage.getItem("re4_session_token");
    if (savedSession && savedToken) {
      try {
        setCurrentUser(JSON.parse(savedSession));
        setToken(savedToken);
      } catch (e) {
        setCurrentUser(null);
        setToken("");
      }
    }
  }, []);

  // Fetch admin and protected data when authenticated
  useEffect(() => {
    if (currentUser?.role === "admin" && token) {
      // Fetch users list
      fetch("/api/users", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      .then(res => res.ok ? res.json() : [])
      .then(data => setUsers(data))
      .catch(e => console.error("Failed to fetch users", e));

      // Fetch webhook URL
      fetch("/api/webhook", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      .then(res => res.ok ? res.json() : { discordWebhookUrl: "" })
      .then(data => setDiscordWebhookUrl(data.discordWebhookUrl))
      .catch(e => console.error("Failed to fetch webhook", e));
    }
  }, [currentUser, token]);

  // Save changes to language or theme
  useEffect(() => {
    localStorage.setItem("re4_mods_lang", lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem("re4_theme_mode", themeMode);
  }, [themeMode]);

  const triggerTypewriterNotice = () => {
    setShowSaveNotice(true);
    setTimeout(() => {
      setShowSaveNotice(false);
    }, 4000);
  };

  // Login handler
  const handleLoginSuccess = (username: string, displayName: string, role: "admin" | "uploader", sessionToken: string) => {
    const sessionData = { username, displayName, role };
    setCurrentUser(sessionData);
    setToken(sessionToken);
    sessionStorage.setItem("re4_active_session", JSON.stringify(sessionData));
    sessionStorage.setItem("re4_session_token", sessionToken);
    setActiveView("dashboard");
  };

  // Logout handler
  const handleLogout = () => {
    if (token) {
      fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      }).catch(e => console.error("Failed to logout on backend", e));
    }
    setCurrentUser(null);
    setToken("");
    sessionStorage.removeItem("re4_active_session");
    sessionStorage.removeItem("re4_session_token");
    setActiveView("mods");
  };

  // Admin add new user/uploader
  const handleAddUser = async (
    username: string,
    displayName: string,
    role: "admin" | "uploader",
    password?: string
  ): Promise<boolean> => {
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ username, displayName, role, password })
      });

      if (!response.ok) {
        return false;
      }

      const newUser = await response.json();
      setUsers((prev) => [...prev, newUser]);
      triggerTypewriterNotice();
      return true;
    } catch (e) {
      console.warn("Failed to add user on server, applying locally for static mode", e);
      const newUser = {
        username,
        displayName,
        role,
        password: password || "user123",
        createdAt: new Date().toISOString().split("T")[0]
      };
      setUsers((prev) => [...prev, newUser]);
      triggerTypewriterNotice();
      return true;
    }
  };

  // Admin delete uploader account
  const handleDeleteUser = async (username: string) => {
    try {
      const response = await fetch(`/api/users/${username}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (response.ok) {
        setUsers((prev) => prev.filter((u) => u.username !== username));
        triggerTypewriterNotice();
      } else {
        throw new Error("API delete failed");
      }
    } catch (e) {
      console.warn("Failed to delete user on server, applying locally", e);
      setUsers((prev) => prev.filter((u) => u.username !== username));
      triggerTypewriterNotice();
    }
  };

  // Save Discord Webhook URL
  const handleSaveWebhook = async (url: string) => {
    try {
      const response = await fetch("/api/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ url })
      });
      if (response.ok) {
        setDiscordWebhookUrl(url);
        triggerTypewriterNotice();
      } else {
        throw new Error("API save webhook failed");
      }
    } catch (e) {
      console.warn("Failed to save webhook on server, applying locally", e);
      setDiscordWebhookUrl(url);
      triggerTypewriterNotice();
    }
  };

  // Discord webhook execution logic
  const sendDiscordNotification = async (
    action: "add" | "update" | "delete",
    mod: ModItem
  ) => {
    if (!discordWebhookUrl) return;

    let actionText = "";
    let color = 10181046; // Purple in decimal

    if (action === "add") {
      actionText = lang === "ar" ? "➕ تم إضافة مود وسكن جديد!" : "➕ New Mod Registered!";
      color = 10181046;
    } else if (action === "update") {
      actionText = lang === "ar" ? "✍️ تم تحديث بيانات المود!" : "✍️ Mod Records Updated!";
      color = 16753920; // Amber
    } else if (action === "delete") {
      actionText = lang === "ar" ? "🗑️ تم إزالة المود نهائياً!" : "🗑️ Mod Removed From Catalog!";
      color = 15548997; // Red
    }

    const payload = {
      embeds: [
        {
          title: mod.title,
          description: mod.description,
          url: mod.downloadUrl,
          color: color,
          fields: [
            {
              name: lang === "ar" ? "📁 التصنيف" : "📁 Category",
              value: mod.category.toUpperCase(),
              inline: true
            },
            {
              name: lang === "ar" ? "💿 الإصدار المتوافق" : "💿 Game Compatibility",
              value: mod.reVersion === "classic" ? "Classic" : mod.reVersion === "remake" ? "Remake" : "Both Versions",
              inline: true
            },
            {
              name: lang === "ar" ? "💾 الحجم" : "💾 Size",
              value: mod.fileSize || "N/A",
              inline: true
            },
            {
              name: lang === "ar" ? "👤 الناشر" : "👤 Published By",
              value: mod.uploaderName,
              inline: true
            },
            {
              name: lang === "ar" ? "🔗 رابط التحميل" : "🔗 Direct Download",
              value: `[${lang === "ar" ? "اضغط هنا للتحميل المباشر" : "Direct Download Link"}](${mod.downloadUrl})`,
              inline: false
            }
          ],
          image: mod.thumbnailUrl ? { url: mod.thumbnailUrl } : undefined,
          footer: {
            text: `C.A.S Mods • Automated Webhook Logger`,
            icon_url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=80&h=80&fit=crop"
          },
          author: {
            name: `${actionText}`
          }
        }
      ]
    };

    try {
      await fetch(discordWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } catch (e) {
      console.error("Failed to send webhook notification:", e);
    }
  };

  // Add new mod item
  const handleAddMod = async (newModPayload: Omit<ModItem, "id" | "downloadsCount" | "createdAt" | "uploaderName">) => {
    try {
      const response = await fetch("/api/mods", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(newModPayload)
      });

      if (response.ok) {
        const newMod = await response.json();
        setMods((prev) => [newMod, ...prev]);
        triggerTypewriterNotice();
        sendDiscordNotification("add", newMod);
      } else {
        throw new Error("API add mod failed");
      }
    } catch (e) {
      console.warn("Failed to add mod on server, applying locally for static mode", e);
      const newMod: ModItem = {
        ...newModPayload,
        id: `mod-${Date.now()}`,
        downloadsCount: Math.floor(Math.random() * 20) + 1,
        createdAt: new Date().toISOString().split("T")[0],
        uploaderName: currentUser ? currentUser.displayName : "عضو مجهول"
      };
      setMods((prev) => {
        const updated = [newMod, ...prev];
        localStorage.setItem("re4_mods_db_fallback", JSON.stringify(updated));
        return updated;
      });
      triggerTypewriterNotice();
      sendDiscordNotification("add", newMod);
    }
  };

  // Update existing mod
  const handleUpdateMod = async (updatedMod: ModItem) => {
    try {
      const response = await fetch(`/api/mods/${updatedMod.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(updatedMod)
      });

      if (response.ok) {
        const data = await response.json();
        setMods((prev) => prev.map((m) => (m.id === data.id ? data : m)));
        triggerTypewriterNotice();
        sendDiscordNotification("update", data);
      } else {
        throw new Error("API update mod failed");
      }
    } catch (e) {
      console.warn("Failed to update mod on server, applying locally for static mode", e);
      setMods((prev) => {
        const updated = prev.map((m) => (m.id === updatedMod.id ? updatedMod : m));
        localStorage.setItem("re4_mods_db_fallback", JSON.stringify(updated));
        return updated;
      });
      triggerTypewriterNotice();
      sendDiscordNotification("update", updatedMod);
    }
  };

  // Delete mod
  const handleDeleteMod = async (id: string) => {
    const targetMod = mods.find(m => m.id === id);
    try {
      const response = await fetch(`/api/mods/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.ok) {
        setMods((prev) => prev.filter((m) => m.id !== id));
        triggerTypewriterNotice();
        if (targetMod) {
          sendDiscordNotification("delete", targetMod);
        }
      } else {
        throw new Error("API delete mod failed");
      }
    } catch (e) {
      console.warn("Failed to delete mod on server, applying locally for static mode", e);
      setMods((prev) => {
        const updated = prev.filter((m) => m.id !== id);
        localStorage.setItem("re4_mods_db_fallback", JSON.stringify(updated));
        return updated;
      });
      triggerTypewriterNotice();
      if (targetMod) {
        sendDiscordNotification("delete", targetMod);
      }
    }
  };

  // Edit Mod callback
  const handleEditModClick = (mod: ModItem) => {
    setEditingMod(mod);
    setActiveView("dashboard");
  };

  // Rating Submit Callback
  const handleRateMod = async (modId: string, stars: number) => {
    const oldRating = ratings[modId]?.userRated;
    try {
      const response = await fetch(`/api/ratings/${modId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ stars, userRated: oldRating })
      });

      if (response.ok) {
        const data = await response.json();
        setRatings((prev) => ({
          ...prev,
          [modId]: {
            average: data.rating.average,
            count: data.rating.count,
            userRated: stars
          }
        }));
        triggerTypewriterNotice();
      } else {
        throw new Error("API rate mod failed");
      }
    } catch (e) {
      console.warn("Failed to rate mod on server, applying locally for static mode", e);
      setRatings((prev) => {
        const current = prev[modId] || { average: 0, count: 0 };
        let newCount = current.count;
        let newAverage = current.average;

        if (oldRating) {
          const totalSum = current.average * current.count - oldRating + stars;
          newAverage = Math.round((totalSum / current.count) * 10) / 10;
        } else {
          newCount += 1;
          const totalSum = current.average * current.count + stars;
          newAverage = Math.round((totalSum / newCount) * 10) / 10;
        }

        const updated = {
          ...prev,
          [modId]: {
            average: newAverage,
            count: newCount,
            userRated: stars
          }
        };
        localStorage.setItem("re4_ratings_fallback", JSON.stringify(updated));
        return updated;
      });
      triggerTypewriterNotice();
    }
  };
  // Filter Catalog logic
  const filteredCatalog = mods.filter((mod) => {
    const matchesSearch =
      mod.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mod.uploaderName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === "all" || mod.category === selectedCategory;
    const matchesVersion = selectedVersion === "all" || mod.reVersion === selectedVersion;

    return matchesSearch && matchesCategory && matchesVersion;
  });

  const t = translations[lang];

  return (
    <div className={`min-h-screen flex flex-col font-sans relative transition-colors duration-300 overflow-x-hidden ${
      themeMode === "dark" ? "bg-[#0d0d11] text-purple-100" : "bg-[#f8f6fc] text-gray-900"
    }`} dir={lang === "ar" ? "rtl" : "ltr"}>
      
      {/* Ambient Blur Orbs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="absolute top-2/3 right-1/4 translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-violet-600/5 rounded-full blur-[140px] pointer-events-none z-0" />
      
      {/* Save Notification */}
      {showSaveNotice && (
        <div className={`fixed bottom-6 ${lang === "ar" ? "left-6" : "right-6"} z-50 flex items-center gap-3 rounded-xl border px-5 py-4 shadow-2xl animate-bounce ${
          themeMode === "dark" ? "border-purple-500/25 bg-[#0f0e13]/90 text-white" : "border-purple-200 bg-white text-gray-900"
        }`}>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-400">
            <span className="font-mono text-sm">💾</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-purple-500">{t.saveNoticeTitle}</span>
            <span className="block text-xs font-bold">{t.saveNoticeDesc}</span>
          </div>
        </div>
      )}

      {/* Main Header Component */}
      <Navbar 
        currentUser={currentUser} 
        onLoginClick={() => setIsLoginOpen(true)} 
        onLogout={handleLogout} 
        activeView={activeView}
        onViewChange={(view) => {
          setActiveView(view);
          if (view !== "dashboard") setEditingMod(null);
        }}
        lang={lang}
        setLang={setLang}
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        t={t}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8 relative z-10">
        
        {/* VIEW 1: Mods Catalog (Public View) */}
        {activeView === "mods" && (
          <div className="space-y-8 animate-fade-in">
            
            {/* Thematic Hero Banner */}
            <div className={`relative rounded-2xl overflow-hidden border p-8 md:p-12 shadow-2xl transition-all duration-300 ${
              themeMode === "dark" 
                ? "border-purple-500/10 bg-purple-950/5 backdrop-blur-md text-white" 
                : "border-purple-200/60 bg-white/80 shadow-md text-gray-900"
            }`}>
              
              <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-purple-500/5 via-transparent to-transparent pointer-events-none" />
              
              <div className="relative z-10 max-w-2xl space-y-4">
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold ${
                  themeMode === "dark" ? "bg-purple-900/10 border-purple-800/40 text-purple-300" : "bg-purple-50 border-purple-200 text-purple-700"
                }`}>
                  <span className="h-2 w-2 rounded-full bg-purple-500 animate-ping" />
                  <span>{lang === "ar" ? "المستودع الأكبر لرزدنت ايفل 4" : "The Ultimate RE4 Repository"}</span>
                </div>
                
                <h1 className="text-3xl md:text-5xl font-black leading-tight">
                  {lang === "ar" ? "مستودع مودات" : "Mods & Skins Catalog"}{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-purple-600 to-indigo-500 font-extrabold uppercase tracking-wide">
                    {t.heroTitle}
                  </span>
                </h1>
                
                <p className={`text-xs md:text-sm leading-relaxed ${themeMode === "dark" ? "text-purple-100/70" : "text-gray-600"}`}>
                  {t.heroDesc}
                </p>

                <div className="pt-3 flex flex-wrap gap-3">
                  <div className={`flex items-center gap-2 text-xs border rounded-lg px-3.5 py-2 ${
                    themeMode === "dark" ? "bg-white/5 border-white/10 text-purple-200" : "bg-purple-50 border-purple-100 text-purple-700 font-bold"
                  }`}>
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{t.secureAndOfficial}</span>
                  </div>
                  <div className={`flex items-center gap-2 text-xs border rounded-lg px-3.5 py-2 ${
                    themeMode === "dark" ? "bg-white/5 border-white/10 text-purple-200" : "bg-purple-50 border-purple-100 text-purple-700 font-bold"
                  }`}>
                    <span className="h-2 w-2 rounded-full bg-purple-500" />
                    <span>{t.continuousUpdate}</span>
                  </div>
                  <div className={`flex items-center gap-2 text-xs border rounded-lg px-3.5 py-2 ${
                    themeMode === "dark" ? "bg-white/5 border-white/10 text-purple-200" : "bg-purple-50 border-purple-100 text-purple-700 font-bold"
                  }`}>
                    <span className="h-2 w-2 rounded-full bg-indigo-500" />
                    <span>{t.flexibleDashboard}</span>
                  </div>
                </div>
              </div>

              {/* Hosting Notice Box */}
              <div className={`mt-8 flex items-start gap-3 rounded-lg border p-4 text-xs ${
                themeMode === "dark" ? "border-purple-500/10 bg-purple-950/10 text-purple-300" : "border-purple-200 bg-purple-50/50 text-purple-900"
              }`}>
                <Info className="h-5 w-5 shrink-0 text-purple-500" />
                <div className="space-y-1">
                  <span className="font-bold block text-purple-600 dark:text-purple-400">{t.howToUploadTitle}</span>
                  <span>{t.howToUploadText}</span>
                </div>
              </div>
            </div>

            {/* Filter Section & Search Engine */}
            <div className={`rounded-2xl border p-5 sm:p-6 shadow-xl transition-colors duration-300 ${
              themeMode === "dark" ? "border-purple-950 bg-black/30 backdrop-blur-md" : "border-purple-100 bg-white"
            }`}>
              <div className="flex flex-col gap-4">
                
                {/* Search input and game filters */}
                <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
                  {/* Search Bar */}
                  <div className="relative flex-1">
                    <Search className={`absolute ${lang === "ar" ? "right-3.5" : "left-3.5"} top-1/2 -translate-y-1/2 h-5 w-5 text-purple-500`} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className={`w-full rounded-lg border py-3 text-sm outline-none transition-all ${
                        lang === "ar" ? "pr-11 pl-4" : "pl-11 pr-4"
                      } ${
                        themeMode === "dark"
                          ? "border-purple-500/20 bg-black/30 text-white placeholder-gray-500 focus:border-purple-500"
                          : "border-purple-200 bg-gray-50 text-gray-900 placeholder-gray-400 focus:border-purple-600"
                      }`}
                    />
                  </div>

                  {/* Filter by RE4 Version */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold shrink-0">{t.gameVersionLabel}</span>
                    <div className={`flex gap-1 p-1 rounded-lg border ${
                      themeMode === "dark" ? "bg-black/30 border-purple-500/10" : "bg-purple-50 border-purple-100"
                    }`}>
                      <button
                        onClick={() => setSelectedVersion("all")}
                        className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                          selectedVersion === "all"
                            ? "bg-purple-600 text-white shadow-sm"
                            : themeMode === "dark" ? "text-gray-400 hover:text-white" : "text-purple-600 hover:bg-purple-100"
                        }`}
                      >
                        {t.all}
                      </button>
                      <button
                        onClick={() => setSelectedVersion("remake")}
                        className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                          selectedVersion === "remake"
                            ? "bg-purple-600 text-white shadow-sm"
                            : themeMode === "dark" ? "text-gray-400 hover:text-white" : "text-purple-600 hover:bg-purple-100"
                        }`}
                      >
                        {t.remakeLabel}
                      </button>
                      <button
                        onClick={() => setSelectedVersion("classic")}
                        className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                          selectedVersion === "classic"
                            ? "bg-purple-600 text-white shadow-sm"
                            : themeMode === "dark" ? "text-gray-400 hover:text-white" : "text-purple-600 hover:bg-purple-100"
                        }`}
                      >
                        {t.classicLabel}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Categories Tabs Scrollable */}
                <div className={`border-t pt-3 ${themeMode === "dark" ? "border-purple-950/40" : "border-purple-50"}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <SlidersHorizontal className="h-4 w-4 text-purple-500" />
                    <span className="text-xs font-bold">{t.customCategories}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      onClick={() => setSelectedCategory("all")}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                        selectedCategory === "all"
                          ? "bg-purple-600 text-white border-purple-600 shadow-md"
                          : themeMode === "dark"
                            ? "bg-purple-950/30 text-purple-300 border-purple-500/10 hover:border-purple-500/20"
                            : "bg-purple-50 text-purple-700 border-purple-100 hover:border-purple-200"
                      }`}
                    >
                      {t.all} ({mods.length})
                    </button>
                    {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
                      if (key === "all") return null;
                      const count = mods.filter((m) => m.category === key).length;
                      
                      // Category labels translated
                      let displayLabel = label;
                      if (lang === "en") {
                        const engLabels: Record<string, string> = {
                          skins: "Skins & Outfits",
                          weapons: "Weapons Mod",
                          gameplay: "Gameplay & Audio",
                          graphics: "Graphics & Visuals",
                          saves: "Save Games",
                          other: "Others"
                        };
                        displayLabel = engLabels[key] || label;
                      }

                      return (
                        <button
                          key={key}
                          onClick={() => setSelectedCategory(key)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                            selectedCategory === key
                              ? "bg-purple-600 text-white border-purple-600 shadow-md"
                              : themeMode === "dark"
                                ? "bg-purple-950/30 text-purple-300 border-purple-500/10 hover:border-purple-500/20"
                                : "bg-purple-50 text-purple-700 border-purple-100 hover:border-purple-200"
                          }`}
                        >
                          {displayLabel} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>

            {/* Results Counters */}
            <div className="flex items-center justify-between text-xs text-gray-500 px-1">
              <span>
                {lang === "ar" ? "يظهر الآن:" : "Showing:"} <span className="font-bold text-purple-500 font-mono">{filteredCatalog.length}</span> {lang === "ar" ? "مود وسكن مخصص" : "mods and skins cataloged"}
              </span>
              {searchQuery && (
                <span>
                  {lang === "ar" ? "نتيجة البحث عن:" : "Searching for:"} &quot;<span className="font-bold text-purple-500">{searchQuery}</span>&quot;
                </span>
              )}
            </div>

            {/* Mods Grid Display */}
            {filteredCatalog.length === 0 ? (
              <div className={`text-center py-20 rounded-2xl border ${
                themeMode === "dark" ? "border-purple-500/10 bg-purple-950/5 text-white" : "border-purple-100 bg-white"
              }`}>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-500 mb-3">
                  <Skull className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold">{t.noResults}</h3>
                <p className={`text-xs mt-1 max-w-sm mx-auto ${themeMode === "dark" ? "text-purple-300" : "text-gray-500"}`}>
                  {t.noResultsDesc}
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                    setSelectedVersion("all");
                  }}
                  className="mt-4 px-4 py-1.5 rounded bg-purple-600 hover:bg-purple-700 text-white text-xs transition active:scale-95 shadow-md shadow-purple-500/10"
                >
                  {t.resetFilters}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCatalog.map((mod) => (
                  <ModCard
                    key={mod.id}
                    mod={mod}
                    currentUsername={currentUser?.username}
                    currentUserRole={currentUser?.role}
                    onEdit={handleEditModClick}
                    onDelete={handleDeleteMod}
                    lang={lang}
                    themeMode={themeMode}
                    rating={ratings[mod.id] || { average: 0, count: 0 }}
                    onRate={handleRateMod}
                    t={t}
                  />
                ))}
              </div>
            )}

            {/* Discord Server Invitation Block */}
            <div className={`mt-12 rounded-xl border p-6 flex flex-col md:flex-row items-center justify-between gap-5 transition-all ${
              themeMode === "dark"
                ? "border-purple-500/15 bg-purple-950/10"
                : "border-purple-100 bg-purple-50/50 shadow-sm"
            }`}>
              <div className="flex items-center gap-4">
                <CasLogo className="h-16 w-16 shrink-0" />
                <div>
                  <h4 className="text-base font-extrabold text-purple-600 dark:text-purple-400">
                    {lang === "ar" ? "سيرفر الديسكورد الخاص بنا" : "Join Our Support Discord"}
                  </h4>
                  <p className={`text-xs mt-0.5 ${themeMode === "dark" ? "text-purple-300" : "text-gray-500"}`}>
                    {t.joinDiscordText}
                  </p>
                </div>
              </div>
              <a
                href="https://discord.gg/example"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-violet-700 hover:from-purple-500 hover:to-violet-600 px-6 py-2.5 text-xs font-bold text-white transition active:scale-95 shadow-lg shadow-purple-500/20 shrink-0"
              >
                <span>{t.joinDiscordBtn}</span>
              </a>
            </div>

          </div>
        )}

        {/* VIEW 2: Control Panel / Admin Dashboard (Protected View) */}
        {activeView === "dashboard" && currentUser && (
          <div className="animate-fade-in space-y-6">
            
            {currentUser.role === "admin" && users.length <= 1 && (
              <div className="flex items-start gap-3 rounded-lg border border-purple-500/20 bg-purple-950/10 p-4 text-xs text-purple-400">
                <ShieldAlert className="h-5 w-5 shrink-0 text-purple-500" />
                <div>
                  <span className="font-bold block text-sm">⚠️ {lang === "ar" ? "مرحباً بك كمسؤول نظام!" : "Welcome, Administrator!"}</span>
                  <span className="block mt-1 leading-relaxed">
                    {lang === "ar"
                      ? "لم تقم بإضافة أي مستخدمين آخرين حتى الآن ليرفعوا الملفات. يمكنك استخدام علامة التبويب إدارة صلاحيات الأعضاء لتسجيل مستخدمين جدد ومنحهم صلاحيات رفع وتحديث المودات فوراً!"
                      : "You haven't created secondary contributor accounts yet. Go to 'Manage Member Accounts' to register uploaders and grant them immediate publishing permissions."}
                  </span>
                </div>
              </div>
            )}

            <AdminPanel
              currentUser={currentUser}
              usersList={users}
              modsList={mods}
              onAddUser={handleAddUser}
              onDeleteUser={handleDeleteUser}
              onAddMod={handleAddMod}
              onUpdateMod={handleUpdateMod}
              onDeleteMod={handleDeleteMod}
              editingMod={editingMod}
              setEditingMod={setEditingMod}
              lang={lang}
              themeMode={themeMode}
              discordWebhookUrl={discordWebhookUrl}
              onSaveWebhook={handleSaveWebhook}
              t={t}
            />
          </div>
        )}

      </main>

      {/* Resident Evil Theme Footer */}
      <footer className={`mt-16 border-t py-8 text-center text-xs transition-colors duration-300 ${
        themeMode === "dark" ? "bg-black/50 border-purple-950 text-purple-300" : "bg-purple-50 border-purple-100 text-gray-500"
      }`} dir={lang === "ar" ? "rtl" : "ltr"}>
        <div className="max-w-7xl mx-auto px-4 space-y-3">
          <div className="flex justify-center gap-2 items-center">
            <span className="font-extrabold text-purple-500">C.A.S Mods</span>
            <span>•</span>
            <span>{t.subTitle}</span>
          </div>
          <p className="max-w-md mx-auto leading-relaxed text-[10px] opacity-80">
            {lang === "ar"
              ? "جميع المودات المدرجة في هذا الموقع مملوكة لأصحابها ومصمميها الأصليين. نحن نقدم خدمة فهرسة وتنظيم للروابط الخارجية لتسهيل عثور اللاعبين على إضافاتهم المفضلة."
              : "All mods listed are property of their respective creators. We provide simple external catalog indexation so players can easily locate and install their favorite visual modifications."}
          </p>
          <div className="pt-2 text-[9px] opacity-60">
            <span>{lang === "ar" ? "تم التطوير باستخدام React ونظام الحفظ بالمتصفح" : "Powered by React and browser storage persistence"}</span>
          </div>
        </div>
      </footer>

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        usersList={users}
        lang={lang}
        themeMode={themeMode}
        t={t}
      />

    </div>
  );
}
