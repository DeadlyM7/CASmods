import React, { useState, useEffect } from "react";
import { UserAccount, ModItem, ModCategory, ReVersion } from "../types";
import { CATEGORY_LABELS, RE_VERSION_LABELS } from "../data";
import { 
  Plus, Users, Package, FileText, CheckCircle2, AlertCircle, 
  Trash2, Shield, UserPlus, ExternalLink
} from "lucide-react";

interface AdminPanelProps {
  currentUser: { username: string; displayName: string; role: "admin" | "uploader" };
  usersList: Array<UserAccount & { password?: string }>;
  modsList: ModItem[];
  onAddUser: (username: string, displayName: string, role: "admin" | "uploader", password?: string) => Promise<boolean>;
  onDeleteUser: (username: string) => void;
  onAddMod: (mod: Omit<ModItem, "id" | "downloadsCount" | "createdAt" | "uploaderName">) => void;
  onUpdateMod: (mod: ModItem) => void;
  onDeleteMod: (id: string) => void;
  editingMod: ModItem | null;
  setEditingMod: (mod: ModItem | null) => void;
  lang: "ar" | "en";
  themeMode: "dark" | "light";
  discordWebhookUrl: string;
  onSaveWebhook: (url: string) => void;
  t: any;
}

export default function AdminPanel({
  currentUser,
  usersList,
  modsList,
  onAddUser,
  onDeleteUser,
  onAddMod,
  onUpdateMod,
  onDeleteMod,
  editingMod,
  setEditingMod,
  lang,
  themeMode,
  discordWebhookUrl,
  onSaveWebhook,
  t
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<"mods" | "users">("mods");

  // Webhook State
  const [webhookUrlInput, setWebhookUrlInput] = useState(discordWebhookUrl);
  const [webhookSavedNotice, setWebhookSavedNotice] = useState(false);

  // Form State - Add User
  const [newUsername, setNewUsername] = useState("");
  const [newDisplayName, setNewDisplayName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [userError, setUserError] = useState("");
  const [userSuccess, setUserSuccess] = useState("");

  // Form State - Add/Edit Mod
  const [modTitle, setModTitle] = useState("");
  const [modDescription, setModDescription] = useState("");
  const [modCategory, setModCategory] = useState<ModCategory>("skins");
  const [modReVersion, setModReVersion] = useState<ReVersion>("remake");
  const [modDownloadUrl, setModDownloadUrl] = useState("");
  const [modThumbnailUrl, setModThumbnailUrl] = useState("");
  const [modFileSize, setModFileSize] = useState("");
  const [modVersion, setModVersion] = useState("1.0");
  const [modError, setModError] = useState("");
  const [modSuccess, setModSuccess] = useState("");

  useEffect(() => {
    setWebhookUrlInput(discordWebhookUrl);
  }, [discordWebhookUrl]);

  // Effect to load editing values when editingMod changes
  useEffect(() => {
    if (editingMod) {
      setModTitle(editingMod.title);
      setModDescription(editingMod.description);
      setModCategory(editingMod.category);
      setModReVersion(editingMod.reVersion);
      setModDownloadUrl(editingMod.downloadUrl);
      setModThumbnailUrl(editingMod.thumbnailUrl);
      setModFileSize(editingMod.fileSize);
      setModVersion(editingMod.version);
      setActiveTab("mods");
      const formElement = document.getElementById("mod-form-anchor");
      if (formElement) {
        formElement.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      clearModForm();
    }
  }, [editingMod]);

  const clearModForm = () => {
    setModTitle("");
    setModDescription("");
    setModCategory("skins");
    setModReVersion("remake");
    setModDownloadUrl("");
    setModThumbnailUrl("");
    setModFileSize("");
    setModVersion("1.0");
  };

  // Webhook handle save
  const handleSaveWebhook = () => {
    onSaveWebhook(webhookUrlInput.trim());
    setWebhookSavedNotice(true);
    setTimeout(() => setWebhookSavedNotice(false), 3000);
  };

  // Handle adding users (Only Admin can do this)
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserError("");
    setUserSuccess("");

    if (!newUsername.trim() || !newDisplayName.trim() || !newPassword.trim()) {
      setUserError(t.requiredError);
      return;
    }

    if (newUsername.trim().length < 3) {
      setUserError(lang === "ar" ? "يجب أن يكون اسم المستخدم 3 أحرف على الأقل." : "Username must be at least 3 characters.");
      return;
    }

    const success = await onAddUser(
      newUsername.trim(),
      newDisplayName.trim(),
      "uploader",
      newPassword.trim()
    );

    if (success) {
      setUserSuccess(t.userAddedSuccess);
      setNewUsername("");
      setNewDisplayName("");
      setNewPassword("");
    } else {
      setUserError(t.userExistsError);
    }
  };

  // Handle saving mods (Create or Update)
  const handleSaveMod = (e: React.FormEvent) => {
    e.preventDefault();
    setModError("");
    setModSuccess("");

    if (!modTitle.trim() || !modDescription.trim() || !modDownloadUrl.trim()) {
      setModError(t.requiredError);
      return;
    }

    const payload = {
      title: modTitle.trim(),
      description: modDescription.trim(),
      category: modCategory,
      reVersion: modReVersion,
      downloadUrl: modDownloadUrl.trim(),
      thumbnailUrl: modThumbnailUrl.trim(),
      fileSize: modFileSize.trim() || "N/A",
      version: modVersion.trim() || "1.0"
    };

    if (editingMod) {
      // Update Mode
      const updatedItem: ModItem = {
        ...editingMod,
        ...payload
      };
      onUpdateMod(updatedItem);
      setModSuccess(t.successUpdated);
      setEditingMod(null);
    } else {
      // Create Mode
      onAddMod(payload);
      setModSuccess(t.successAdded);
    }

    clearModForm();
  };

  // Handle delete click with translation prompt
  const handleDeleteModClick = (id: string) => {
    if (window.confirm(t.confirmDeleteMod)) {
      onDeleteMod(id);
    }
  };

  // Handle delete user click with translation prompt
  const handleDeleteUserClick = (username: string) => {
    if (window.confirm(t.confirmDeleteUser)) {
      onDeleteUser(username);
    }
  };

  // Filter list of mods to show in Admin Panel.
  // Admins see all mods, uploaders see only their own mods.
  const filteredMods = modsList.filter((mod) => {
    if (currentUser.role === "admin") return true;
    return (
      mod.uploaderName === currentUser.displayName ||
      (mod.uploaderName === "ليون_كنيدي" && currentUser.username === "uploader1") ||
      (mod.uploaderName === "إيدا_المحترفة" && currentUser.username === "uploader2") ||
      (mod.uploaderName === "صائد_الزومبي" && currentUser.username === "uploader3")
    );
  });

  const getCategoryLabel = (category: string) => {
    if (lang === "ar") {
      return CATEGORY_LABELS[category] || category;
    }
    const engCategories: Record<string, string> = {
      skins: "Skins & Outfits",
      weapons: "Weapons Mod",
      gameplay: "Gameplay & Audio",
      graphics: "Graphics & Visuals",
      saves: "Save Games",
      other: "Others"
    };
    return engCategories[category] || category;
  };

  return (
    <div className={`rounded-2xl border p-5 sm:p-8 shadow-xl transition-all duration-300 ${
      themeMode === "dark"
        ? "border-purple-950 bg-black/40 text-white"
        : "border-purple-100 bg-white text-gray-900"
    }`} dir={lang === "ar" ? "rtl" : "ltr"}>
      
      {/* Title Header bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-purple-500/10">
        <div>
          <span className="text-xs font-bold text-purple-500 uppercase tracking-widest block mb-1">
            {t.adminRoomTitle}
          </span>
          <h2 className="text-xl sm:text-2xl font-black">
            {t.adminHeader}
          </h2>
          <p className={`text-xs mt-1 ${themeMode === "dark" ? "text-purple-300" : "text-gray-500"}`}>
            {t.adminSub} <span className="font-bold text-purple-500">{currentUser.displayName}</span> ({currentUser.role === "admin" ? t.masterAccess : t.contributor})
          </p>
        </div>

        {/* Tab View Toggles */}
        <div className={`inline-flex p-1 rounded-lg border ${
          themeMode === "dark" ? "bg-purple-950/20 border-purple-500/10" : "bg-purple-50 border-purple-100"
        }`}>
          <button
            onClick={() => setActiveTab("mods")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-bold transition ${
              activeTab === "mods"
                ? "bg-purple-600 text-white shadow-md shadow-purple-500/15"
                : themeMode === "dark" ? "text-purple-300 hover:text-white" : "text-purple-700 hover:bg-purple-100"
            }`}
          >
            <Package className="h-4 w-4" />
            <span>{t.adminTabMods}</span>
          </button>

          {currentUser.role === "admin" && (
            <button
              onClick={() => setActiveTab("users")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-bold transition ${
                activeTab === "users"
                  ? "bg-purple-600 text-white shadow-md shadow-purple-500/15"
                  : themeMode === "dark" ? "text-purple-300 hover:text-white" : "text-purple-700 hover:bg-purple-100"
              }`}
            >
              <Users className="h-4 w-4" />
              <span>{t.adminTabUsers}</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab 1: Mods Catalog management */}
      {activeTab === "mods" && (
        <div className="mt-8 space-y-10 animate-fade-in">
          
          {/* Webhook Settings Section (Admin Only, placed on top for high accessibility) */}
          {currentUser.role === "admin" && (
            <div className={`rounded-xl border p-5 ${
              themeMode === "dark" ? "border-purple-500/20 bg-purple-950/10" : "border-purple-200 bg-purple-50/50 shadow-sm"
            }`}>
              <h3 className="text-sm font-bold flex items-center gap-2 mb-1.5 text-purple-600 dark:text-purple-400">
                <span className="text-lg">💬</span>
                <span>{t.fieldWebhookLabel}</span>
              </h3>
              <p className={`text-xs mb-3.5 ${themeMode === "dark" ? "text-purple-300" : "text-gray-500"}`}>
                {lang === "ar" 
                  ? "سيتم إرسال سجلات وإشعارات تلقائية فائقة التنسيق إلى الديسكورد عبر الويب هوك عند إضافة أو تعديل أو حذف أي مود." 
                  : "Activity logs and beautiful rich-embed announcements will be automatically piped into your Discord channel when mods are published, edited, or removed."}
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="url"
                  value={webhookUrlInput}
                  onChange={(e) => setWebhookUrlInput(e.target.value)}
                  placeholder={t.fieldWebhookPlaceholder}
                  className={`flex-1 rounded-lg border py-2.5 px-3.5 text-xs font-mono outline-none transition-colors ${
                    themeMode === "dark"
                      ? "border-purple-500/20 bg-black/40 text-white placeholder-gray-500 focus:border-purple-500"
                      : "border-purple-200 bg-gray-50 text-gray-900 placeholder-gray-400 focus:border-purple-600"
                  }`}
                  dir="ltr"
                />
                <button
                  onClick={handleSaveWebhook}
                  className="rounded-lg bg-gradient-to-r from-purple-600 to-violet-700 hover:from-purple-500 hover:to-violet-600 px-6 py-2.5 text-xs font-bold text-white transition active:scale-95 shrink-0"
                >
                  {t.fieldWebhookSave}
                </button>
              </div>
              {webhookSavedNotice && (
                <span className="block text-xs font-bold text-emerald-500 mt-2">
                  {t.fieldWebhookSaved}
                </span>
              )}
            </div>
          )}

          {/* Mod Creation / Edit Form */}
          <div id="mod-form-anchor" className={`relative rounded-xl border p-6 transition-all duration-300 ${
            themeMode === "dark" ? "border-purple-900 bg-purple-950/5" : "border-purple-100 bg-purple-50/10 shadow-sm"
          }`}>
            <div className="absolute top-0 right-6 -translate-y-1/2 px-3 py-1 bg-purple-600 rounded-md text-xs font-bold text-white shadow-lg">
              {editingMod ? t.formEditTitle : t.formAddTitle}
            </div>

            <form onSubmit={handleSaveMod} className="space-y-5">
              {modError && (
                <div className="flex items-center gap-2 rounded-lg bg-red-500/10 border border-red-500/20 p-3.5 text-sm text-red-600 dark:text-red-300">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{modError}</span>
                </div>
              )}

              {modSuccess && (
                <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3.5 text-sm text-emerald-600 dark:text-emerald-300">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>{modSuccess}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Title */}
                <div className="col-span-1 md:col-span-2">
                  <label className={`block text-xs font-bold mb-1.5 ${themeMode === "dark" ? "text-purple-200" : "text-gray-700"}`}>
                    {t.fieldTitle} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={modTitle}
                    onChange={(e) => setModTitle(e.target.value)}
                    placeholder={t.fieldTitlePlaceholder}
                    className={`w-full rounded-lg border py-2.5 px-3.5 text-sm outline-none transition-colors ${
                      themeMode === "dark"
                        ? "border-purple-500/20 bg-black/30 text-white focus:border-purple-500"
                        : "border-purple-200 bg-white text-gray-900 focus:border-purple-600 shadow-sm"
                    }`}
                  />
                </div>

                {/* Description */}
                <div className="col-span-1 md:col-span-2">
                  <label className={`block text-xs font-bold mb-1.5 ${themeMode === "dark" ? "text-purple-200" : "text-gray-700"}`}>
                    {t.fieldDesc} <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={modDescription}
                    onChange={(e) => setModDescription(e.target.value)}
                    placeholder={t.fieldDescPlaceholder}
                    className={`w-full rounded-lg border py-2.5 px-3.5 text-sm outline-none transition-colors leading-relaxed ${
                      themeMode === "dark"
                        ? "border-purple-500/20 bg-black/30 text-white focus:border-purple-500"
                        : "border-purple-200 bg-white text-gray-900 focus:border-purple-600 shadow-sm"
                    }`}
                  />
                </div>

                {/* Download URL */}
                <div className="col-span-1 md:col-span-2">
                  <label className={`block text-xs font-bold mb-1.5 ${themeMode === "dark" ? "text-purple-200" : "text-gray-700"}`}>
                    {t.fieldDownloadUrl} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="url"
                    required
                    value={modDownloadUrl}
                    onChange={(e) => setModDownloadUrl(e.target.value)}
                    placeholder="https://www.mediafire.com/file/..."
                    className={`w-full rounded-lg border py-2.5 px-3.5 text-sm outline-none transition-colors font-mono text-left ${
                      themeMode === "dark"
                        ? "border-purple-500/20 bg-black/30 text-white focus:border-purple-500"
                        : "border-purple-200 bg-white text-gray-900 focus:border-purple-600 shadow-sm"
                    }`}
                    dir="ltr"
                  />
                  <span className="text-[10px] text-gray-500 mt-1 block">
                    {lang === "ar" 
                      ? "* يرجى رفع الملف على خادم استضافة خارجي ووضع الرابط المباشر لتسريع التثبيت والتحميل." 
                      : "* Please host the mod files on direct hosting services and paste the URL here."}
                  </span>
                </div>

                {/* Category */}
                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${themeMode === "dark" ? "text-purple-200" : "text-gray-700"}`}>
                    {t.fieldCategory}
                  </label>
                  <select
                    value={modCategory}
                    onChange={(e) => setModCategory(e.target.value as ModCategory)}
                    className={`w-full rounded-lg border py-2.5 px-3.5 text-sm outline-none transition-colors ${
                      themeMode === "dark"
                        ? "border-purple-500/20 bg-purple-950 text-white"
                        : "border-purple-200 bg-white text-gray-900"
                    }`}
                  >
                    {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
                      if (key === "all") return null;
                      return (
                        <option key={key} value={key} className={themeMode === "dark" ? "bg-purple-950 text-white" : "bg-white text-gray-900"}>
                          {getCategoryLabel(key)}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Game Version */}
                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${themeMode === "dark" ? "text-purple-200" : "text-gray-700"}`}>
                    {t.fieldReVersion}
                  </label>
                  <select
                    value={modReVersion}
                    onChange={(e) => setModReVersion(e.target.value as ReVersion)}
                    className={`w-full rounded-lg border py-2.5 px-3.5 text-sm outline-none transition-colors ${
                      themeMode === "dark"
                        ? "border-purple-500/20 bg-purple-950 text-white"
                        : "border-purple-200 bg-white text-gray-900"
                    }`}
                  >
                    {Object.entries(RE_VERSION_LABELS).map(([key, label]) => (
                      <option key={key} value={key} className={themeMode === "dark" ? "bg-purple-950 text-white" : "bg-white text-gray-900"}>
                        {lang === "ar" ? label : key === "classic" ? "Classic RE4 (2005)" : key === "remake" ? "RE4 Remake (2023)" : "Both Versions"}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Thumbnail Cover URL */}
                <div className="col-span-1 md:col-span-2">
                  <label className={`block text-xs font-bold mb-1.5 ${themeMode === "dark" ? "text-purple-200" : "text-gray-700"}`}>
                    {t.fieldCoverUrl}
                  </label>
                  <input
                    type="url"
                    value={modThumbnailUrl}
                    onChange={(e) => setModThumbnailUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/... (Direct Image link)"
                    className={`w-full rounded-lg border py-2.5 px-3.5 text-sm outline-none transition-colors font-mono ${
                      themeMode === "dark"
                        ? "border-purple-500/20 bg-black/30 text-white focus:border-purple-500"
                        : "border-purple-200 bg-white text-gray-900 focus:border-purple-600 shadow-sm"
                    }`}
                    dir="ltr"
                  />
                </div>

                {/* File Size */}
                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${themeMode === "dark" ? "text-purple-200" : "text-gray-700"}`}>
                    {t.fieldSize}
                  </label>
                  <input
                    type="text"
                    value={modFileSize}
                    onChange={(e) => setModFileSize(e.target.value)}
                    placeholder={lang === "ar" ? "مثال: 45 MB أو 2.4 GB" : "e.g., 45 MB or 2.4 GB"}
                    className={`w-full rounded-lg border py-2.5 px-3.5 text-sm outline-none transition-colors ${
                      themeMode === "dark"
                        ? "border-purple-500/20 bg-black/30 text-white focus:border-purple-500"
                        : "border-purple-200 bg-white text-gray-900 focus:border-purple-600 shadow-sm"
                    }`}
                  />
                </div>

                {/* Mod Version */}
                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${themeMode === "dark" ? "text-purple-200" : "text-gray-700"}`}>
                    {t.fieldVersion}
                  </label>
                  <input
                    type="text"
                    value={modVersion}
                    onChange={(e) => setModVersion(e.target.value)}
                    placeholder="e.g., 1.0.0"
                    className={`w-full rounded-lg border py-2.5 px-3.5 text-sm outline-none transition-colors font-mono ${
                      themeMode === "dark"
                        ? "border-purple-500/20 bg-black/30 text-white focus:border-purple-500"
                        : "border-purple-200 bg-white text-gray-900 focus:border-purple-600 shadow-sm"
                    }`}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-purple-500/10">
                {editingMod && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMod(null);
                      clearModForm();
                    }}
                    className={`px-5 py-2.5 rounded-lg border text-sm font-bold transition active:scale-95 ${
                      themeMode === "dark"
                        ? "border-purple-500/20 bg-purple-500/5 text-purple-300 hover:bg-purple-500/15"
                        : "border-purple-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {t.cancelEdit}
                  </button>
                )}
                
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-violet-700 hover:from-purple-500 hover:to-violet-600 px-6 py-2.5 text-sm font-bold text-white transition active:scale-95 shadow-lg shadow-purple-500/10"
                >
                  <Plus className="h-4.5 w-4.5" />
                  <span>{editingMod ? t.publishMod : t.publishModNew}</span>
                </button>
              </div>
            </form>
          </div>

          {/* List of Your Published Mods */}
          <div>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Package className="h-5 w-5 text-purple-500" />
              <span>{t.manageModsTitle} ({filteredMods.length})</span>
            </h3>

            {filteredMods.length === 0 ? (
              <div className={`text-center py-10 rounded-xl border border-dashed ${
                themeMode === "dark" ? "border-purple-900 bg-purple-950/5 text-purple-300" : "border-purple-200 bg-purple-50/50 text-gray-400"
              }`}>
                <FileText className="h-10 w-10 mx-auto opacity-30 mb-2 text-purple-500" />
                <p className="text-sm px-4">{t.noModsFound}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Mobile View: Stack of Cards */}
                <div className="grid grid-cols-1 gap-4 md:hidden">
                  {filteredMods.map((mod) => (
                    <div 
                      key={mod.id} 
                      className={`p-4 rounded-xl border flex flex-col gap-3 transition ${
                        themeMode === "dark" ? "bg-purple-950/10 border-purple-900/25 text-gray-300" : "bg-purple-50/40 border-purple-100 text-gray-800 shadow-sm"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex flex-col">
                          <span className={`font-bold ${themeMode === "dark" ? "text-white" : "text-gray-900"}`}>{mod.title}</span>
                          <span className="text-[10px] text-purple-500/60 font-mono mt-0.5">{mod.id}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 border ${
                          themeMode === "dark" ? "bg-purple-900/20 border-purple-900/40 text-purple-300" : "bg-purple-50 border-purple-100 text-purple-700"
                        }`}>
                          {getCategoryLabel(mod.category)}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center text-xs py-2 border-y border-purple-500/10 font-medium">
                        <div>
                          <span className="block text-[9px] text-gray-400 font-bold mb-0.5">{t.tableVersion}</span>
                          <span className="text-purple-500 text-[11px] font-bold">
                            {mod.reVersion === "classic" && (lang === "ar" ? "كلاسيك" : "Classic")}
                            {mod.reVersion === "remake" && (lang === "ar" ? "ريميك" : "Remake")}
                            {mod.reVersion === "both" && (lang === "ar" ? "النسختين" : "Both")}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[9px] text-gray-400 font-bold mb-0.5">{t.tableSize}</span>
                          <span className="font-mono text-purple-500 text-[11px] font-bold">{mod.fileSize}</span>
                        </div>
                        <div>
                          <span className="block text-[9px] text-gray-400 font-bold mb-0.5">{lang === "ar" ? "تحميل" : "DLs"}</span>
                          <span className="font-mono text-amber-500 text-[11px] font-bold">{mod.downloadsCount}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          onClick={() => setEditingMod(mod)}
                          className="flex-1 py-2.5 rounded border border-amber-500/20 bg-amber-500/5 text-amber-500 text-xs font-bold transition flex items-center justify-center gap-1 active:scale-95"
                        >
                          {t.actionEdit}
                        </button>
                        <button
                          onClick={() => handleDeleteModClick(mod.id)}
                          className="flex-1 py-2.5 rounded border border-red-500/20 bg-red-500/5 text-red-500 text-xs font-bold transition flex items-center justify-center gap-1 active:scale-95"
                        >
                          {t.actionDelete}
                        </button>
                        <a
                          href={mod.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2.5 rounded border border-purple-500/20 bg-purple-500/5 text-purple-500 transition flex items-center justify-center active:scale-95"
                          title="Download"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop View: Dense Table */}
                <div className={`hidden md:block overflow-x-auto rounded-xl border ${
                  themeMode === "dark" ? "border-purple-950 bg-black/40" : "border-purple-100 bg-white shadow-sm"
                }`}>
                  <table className={`w-full text-sm ${lang === "ar" ? "text-right" : "text-left"}`}>
                    <thead className={`text-xs font-bold uppercase tracking-wider border-b ${
                      themeMode === "dark" ? "bg-purple-950/30 text-purple-300 border-purple-950" : "bg-purple-50 text-purple-700 border-purple-100"
                    }`}>
                      <tr>
                        <th className="py-3 px-4">{t.tableModName}</th>
                        <th className="py-3 px-4">{t.tableCategory}</th>
                        <th className="py-3 px-4">{t.tableVersion}</th>
                        <th className="py-3 px-4">{t.tableSize}</th>
                        <th className="py-3 px-4 text-center">{t.tableDownloads}</th>
                        <th className="py-3 px-4 text-center">{t.tableActions}</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${themeMode === "dark" ? "divide-purple-950/40" : "divide-purple-50"}`}>
                      {filteredMods.map((mod) => (
                        <tr key={mod.id} className={`transition ${
                          themeMode === "dark" ? "hover:bg-purple-950/10 text-gray-300" : "hover:bg-purple-50 text-gray-800"
                        }`}>
                          <td className="py-3.5 px-4 font-bold">
                            <div className="flex flex-col">
                              <span className={themeMode === "dark" ? "text-white" : "text-gray-900"}>{mod.title}</span>
                              <span className="text-[10px] text-purple-500/60 font-mono mt-0.5">{mod.id}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-xs border ${
                              themeMode === "dark" ? "bg-purple-900/10 border-purple-900/30 text-purple-300" : "bg-purple-50 border-purple-100 text-purple-700"
                            }`}>
                              {getCategoryLabel(mod.category)}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs font-semibold">
                            {mod.reVersion === "classic" && (lang === "ar" ? "RE4 الكلاسيكية" : "Classic RE4")}
                            {mod.reVersion === "remake" && (lang === "ar" ? "RE4 الريميك" : "RE4 Remake")}
                            {mod.reVersion === "both" && (lang === "ar" ? "النسختين معاً" : "Both Versions")}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs">{mod.fileSize}</td>
                          <td className="py-3.5 px-4 text-center font-mono text-xs font-bold text-amber-500">{mod.downloadsCount}</td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => setEditingMod(mod)}
                                className="text-amber-500 hover:text-amber-400 p-1.5 rounded border border-amber-500/20 bg-amber-500/5 text-xs font-bold transition flex items-center gap-1"
                              >
                                {t.actionEdit}
                              </button>
                              <button
                                onClick={() => handleDeleteModClick(mod.id)}
                                className="text-red-500 hover:text-red-400 p-1.5 rounded border border-red-500/20 bg-red-500/5 text-xs font-bold transition flex items-center gap-1"
                              >
                                {t.actionDelete}
                              </button>
                              <a
                                href={mod.downloadUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-purple-500 hover:text-purple-600 p-1.5 rounded border border-purple-500/20 bg-purple-500/5 text-xs font-bold transition flex items-center justify-center"
                                title="Link"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* Tab 2: Users Management (Admin Only) */}
      {activeTab === "users" && currentUser.role === "admin" && (
        <div className="mt-8 space-y-8 animate-fade-in">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Create New User Form */}
            <div className={`col-span-1 border rounded-xl p-5 ${
              themeMode === "dark" ? "border-purple-900 bg-purple-950/5" : "border-purple-100 bg-purple-50/20 shadow-sm"
            }`}>
              <h3 className="text-md font-bold mb-4 flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-purple-500" />
                <span>{t.addUserTitle}</span>
              </h3>

              <form onSubmit={handleCreateUser} className="space-y-4">
                {userError && (
                  <div className="flex items-center gap-2 rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-xs text-red-600 dark:text-red-300">
                    <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                    <span>{userError}</span>
                  </div>
                )}

                {userSuccess && (
                  <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-600 dark:text-emerald-300">
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                    <span>{userSuccess}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold mb-1.5">{t.usernameCol}</label>
                  <input
                    type="text"
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="e.g., leon_modder"
                    className={`w-full rounded-lg border py-2 px-3 text-xs outline-none transition-colors font-mono text-left ${
                      themeMode === "dark"
                        ? "border-purple-500/20 bg-black/30 text-white focus:border-purple-500"
                        : "border-purple-200 bg-white text-gray-900 focus:border-purple-600"
                    }`}
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1.5">{t.displayNameCol}</label>
                  <input
                    type="text"
                    required
                    value={newDisplayName}
                    onChange={(e) => setNewDisplayName(e.target.value)}
                    placeholder="Leon S. Kennedy"
                    className={`w-full rounded-lg border py-2 px-3 text-xs outline-none transition-colors ${
                      themeMode === "dark"
                        ? "border-purple-500/20 bg-black/30 text-white focus:border-purple-500"
                        : "border-purple-200 bg-white text-gray-900 focus:border-purple-600"
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1.5">{t.passwordCol}</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full rounded-lg border py-2 px-3 text-xs outline-none transition-colors ${
                      themeMode === "dark"
                        ? "border-purple-500/20 bg-black/30 text-white focus:border-purple-500"
                        : "border-purple-200 bg-white text-gray-900 focus:border-purple-600"
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full mt-4 flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-violet-700 hover:from-purple-500 hover:to-violet-600 py-2.5 text-xs font-bold text-white shadow-lg transition active:scale-95"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.addUserBtn}</span>
                </button>
              </form>
            </div>

            {/* List of Active Users / Uploaders */}
            <div className={`col-span-1 lg:col-span-2 border rounded-xl p-5 ${
              themeMode === "dark" ? "border-purple-900 bg-purple-950/5" : "border-purple-100 bg-purple-50/20 shadow-sm"
            }`}>
              <h3 className="text-md font-bold mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-purple-500" />
                <span>{t.usersListTitle}</span>
              </h3>

              <div className="space-y-4">
                {/* Mobile View: User Profile Cards */}
                <div className="grid grid-cols-1 gap-4 sm:hidden">
                  {usersList.map((user) => (
                    <div 
                      key={user.username}
                      className={`p-4 rounded-xl border flex flex-col gap-3 transition ${
                        themeMode === "dark" ? "bg-purple-950/10 border-purple-900/25 text-gray-300" : "bg-purple-50/40 border-purple-100 text-gray-800 shadow-sm"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex flex-col">
                          <span className={`font-bold ${themeMode === "dark" ? "text-white" : "text-gray-900"}`}>{user.displayName}</span>
                          <span className="text-[10px] text-purple-500/60 font-mono mt-0.5">@{user.username}</span>
                        </div>
                        {user.role === "admin" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/20">
                            <Shield className="h-3 w-3" />
                            <span>{t.masterAccess}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                            <span>{t.contributor}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-purple-500/10">
                        <div className="text-xs">
                          <span className="text-gray-400 block text-[9px] uppercase font-bold">{t.passwordCol}</span>
                          <span className="font-mono">{user.role === "admin" ? "••••••••" : (user.password || "••••••••")}</span>
                        </div>
                        
                        <div>
                          {user.role === "admin" ? (
                            <span className="text-[10px] opacity-40">{t.unDeletable}</span>
                          ) : (
                            <button
                              onClick={() => handleDeleteUserClick(user.username)}
                              className="text-red-500 hover:text-red-400 p-2 rounded hover:bg-red-500/10 border border-red-500/10 transition active:scale-95"
                              title={t.deleteUserTooltip}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop View: Clean Grid Table */}
                <div className={`hidden sm:block overflow-x-auto rounded-xl border ${
                  themeMode === "dark" ? "border-purple-950 bg-black/40" : "border-purple-100 bg-white shadow-sm"
                }`}>
                  <table className={`w-full text-xs ${lang === "ar" ? "text-right" : "text-left"}`}>
                    <thead className={`border-b ${
                      themeMode === "dark" ? "bg-purple-950/30 text-purple-300 border-purple-950" : "bg-purple-50 text-purple-700 border-purple-100"
                    }`}>
                      <tr>
                        <th className="py-2.5 px-3.5">{t.displayNameCol}</th>
                        <th className="py-2.5 px-3.5">{t.usernameCol}</th>
                        <th className="py-2.5 px-3.5">{t.passwordCol}</th>
                        <th className="py-2.5 px-3.5">{t.roleCol}</th>
                        <th className="py-2.5 px-3.5 text-center">{t.tableActions}</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${themeMode === "dark" ? "divide-purple-950/40" : "divide-purple-50"}`}>
                      {usersList.map((user) => (
                        <tr key={user.username} className={`transition ${
                          themeMode === "dark" ? "hover:bg-purple-950/10 text-gray-300" : "hover:bg-purple-50 text-gray-800"
                        }`}>
                          <td className="py-3 px-3.5 font-bold">{user.displayName}</td>
                          <td className="py-3 px-3.5 font-mono text-purple-500/75">{user.username}</td>
                          <td className="py-3 px-3.5 font-mono opacity-80">
                            {user.role === "admin" ? "••••••••" : (user.password || "••••••••")}
                          </td>
                          <td className="py-3 px-3.5">
                            {user.role === "admin" ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/20">
                                <Shield className="h-3 w-3" />
                                <span>{t.masterAccess}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                                <span>{t.contributor}</span>
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3.5">
                            <div className="flex items-center justify-center">
                              {user.role === "admin" ? (
                                <span className="text-[10px] opacity-50">{t.unDeletable}</span>
                              ) : (
                                <button
                                  onClick={() => handleDeleteUserClick(user.username)}
                                  className="text-red-500 hover:text-red-400 p-1.5 rounded hover:bg-red-500/10 border border-red-500/10 transition"
                                  title={t.deleteUserTooltip}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
