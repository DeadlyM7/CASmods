import React from "react";
import { ModItem } from "../types";
import { CATEGORY_LABELS, RE_VERSION_LABELS } from "../data";
import { Download, Edit2, Trash2, User, Layers, FileDown } from "lucide-react";

interface ModCardProps {
  key?: string;
  mod: ModItem;
  currentUsername?: string;
  currentUserRole?: "admin" | "uploader";
  onEdit?: (mod: ModItem) => void;
  onDelete?: (id: string) => void;
  lang: "ar" | "en";
  themeMode: "dark" | "light";
  rating: { average: number; count: number; userRated?: number };
  onRate: (modId: string, stars: number) => void;
  t: any;
}

export default function ModCard({
  mod,
  currentUsername,
  currentUserRole,
  onEdit,
  onDelete,
  lang,
  themeMode,
  rating,
  onRate,
  t
}: ModCardProps) {
  // Determine if user can manage this mod (Admin can edit/delete everything, uploaders can manage their own mods)
  const canManage =
    currentUserRole === "admin" ||
    (currentUserRole === "uploader" && mod.uploaderName === currentUsername) ||
    (currentUserRole === "uploader" && mod.uploaderName === "ليون_كنيدي" && currentUsername === "uploader1") ||
    (currentUserRole === "uploader" && mod.uploaderName === "إيدا_المحترفة" && currentUsername === "uploader2") ||
    (currentUserRole === "uploader" && mod.uploaderName === "صائد_الزومبي" && currentUsername === "uploader3");

  const getCategoryLabel = (category: string) => {
    if (lang === "ar") {
      return CATEGORY_LABELS[category] || category;
    }
    // Simple English translation for categories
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

  const getVersionBadge = (version: string) => {
    let label = "";
    if (version === "classic") {
      label = lang === "ar" ? RE_VERSION_LABELS.classic : "Classic RE4 (2005)";
    } else if (version === "remake") {
      label = lang === "ar" ? RE_VERSION_LABELS.remake : "RE4 Remake (2023)";
    } else {
      label = lang === "ar" ? RE_VERSION_LABELS.both : "Both Versions";
    }

    switch (version) {
      case "classic":
        return (
          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20 shadow-sm">
            {label}
          </span>
        );
      case "remake":
        return (
          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/20 shadow-sm">
            {label}
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 shadow-sm">
            {label}
          </span>
        );
    }
  };

  return (
    <div className={`group relative flex flex-col overflow-hidden rounded-xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${
      themeMode === "dark"
        ? "border-purple-950 bg-purple-950/5 backdrop-blur-md hover:border-purple-500/40 hover:shadow-purple-500/5 text-white"
        : "border-purple-100 bg-white hover:border-purple-300 hover:shadow-purple-500/10 text-gray-900"
    }`}>
      
      {/* Decorative Purple Laser Pointer Accent on hover */}
      <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-0 transition-all duration-500 group-hover:opacity-100 shadow-[0_0_12px_rgba(147,51,234,0.8)]" />

      {/* Card Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden bg-black/40">
        <img
          src={mod.thumbnailUrl || "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800"}
          alt={mod.title}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-75 transition-transform duration-700 group-hover:scale-105 group-hover:opacity-90"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800";
          }}
        />
        
        {/* Shadow Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

        {/* Floating Game Version Badge */}
        <div className={`absolute top-3 ${lang === "ar" ? "right-3" : "left-3"} flex flex-col gap-2`}>
          {getVersionBadge(mod.reVersion)}
        </div>

        {/* Floating Category Tag */}
        <div className={`absolute bottom-3 ${lang === "ar" ? "right-3" : "left-3"}`}>
          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-purple-900/60 text-purple-100 border border-purple-700/40 backdrop-blur-sm">
            {getCategoryLabel(mod.category)}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className={`line-clamp-2 text-base font-extrabold transition-colors duration-200 leading-snug ${
          themeMode === "dark" ? "group-hover:text-purple-300" : "group-hover:text-purple-700"
        }`}>
          {mod.title}
        </h3>

        <p className={`mt-2.5 line-clamp-3 text-xs leading-relaxed ${
          themeMode === "dark" ? "text-purple-100/70" : "text-gray-600"
        }`}>
          {mod.description}
        </p>

        {/* Technical metadata grid */}
        <div className={`mt-4 grid grid-cols-2 gap-2 border-y py-3 text-xs ${
          themeMode === "dark" ? "border-purple-950/40 text-purple-300/80" : "border-purple-100 text-gray-500"
        }`}>
          <div className="flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 opacity-60 text-purple-500" />
            <span>{t.modVersion} <span className={`font-mono font-bold ${themeMode === "dark" ? "text-white" : "text-gray-800"}`}>{mod.version}</span></span>
          </div>
          <div className="flex items-center gap-1.5">
            <FileDown className="h-3.5 w-3.5 opacity-60 text-purple-500" />
            <span>{t.modSize} <span className={`font-mono font-bold ${themeMode === "dark" ? "text-white" : "text-gray-800"}`}>{mod.fileSize}</span></span>
          </div>
          <div className="flex items-center gap-1.5 col-span-2">
            <User className="h-3.5 w-3.5 opacity-60 text-purple-500" />
            <span>{t.byUploader} <span className="font-bold text-purple-500">{mod.uploaderName}</span></span>
          </div>
        </div>

        {/* Star Rating Section */}
        <div className={`mt-4 flex flex-col gap-1 border-b pb-3 ${
          themeMode === "dark" ? "border-purple-950/40" : "border-purple-100"
        }`}>
          <div className="flex items-center justify-between text-xs">
            <span className={themeMode === "dark" ? "text-purple-300" : "text-gray-500"}>
              {t.guestRating} <span className="font-bold text-amber-500 font-mono">{rating.average}</span> <span className="text-gray-400">({rating.count})</span>
            </span>
            {rating.userRated && (
              <span className="text-[10px] font-bold text-purple-500 flex items-center gap-0.5">
                {t.yourRating} <span className="font-bold font-mono">{rating.userRated}★</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((stars) => {
              const isStarred = (rating.userRated && stars <= rating.userRated) || (!rating.userRated && stars <= Math.round(rating.average));
              return (
                <button
                  key={stars}
                  onClick={() => onRate(mod.id, stars)}
                  className={`transition-all duration-150 transform hover:scale-125 focus:outline-none ${
                    isStarred
                      ? "text-amber-500"
                      : themeMode === "dark" ? "text-purple-900" : "text-gray-200"
                  }`}
                  title={`${t.rateThisMod} ${stars}`}
                >
                  <svg
                    className="h-4.5 w-4.5 fill-current"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>

        {/* Card Footer Actions */}
        <div className="mt-4 flex items-center justify-between gap-2 pt-1">
          {/* Download Link */}
          <a
            href={mod.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              fetch(`/api/mods/${mod.id}/download`, { method: "POST" })
                .catch(e => console.error("Failed to increment download count:", e));
            }}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg py-2 px-3 text-xs font-bold text-white transition-all duration-200 active:scale-95 shadow-md bg-gradient-to-r from-purple-600 to-violet-700 hover:from-purple-500 hover:to-violet-600"
          >
            <Download className="h-4 w-4 text-white" />
            <span>{t.downloadMod}</span>
          </a>

          {/* Controls */}
          {canManage ? (
            <div className="flex items-center gap-1">
              <button
                onClick={() => onEdit && onEdit(mod)}
                title={t.actionEdit}
                className={`rounded-lg border p-2 transition-all duration-200 active:scale-95 ${
                  themeMode === "dark"
                    ? "border-purple-500/20 bg-purple-500/5 text-purple-300 hover:border-purple-500 hover:text-white"
                    : "border-purple-200 bg-purple-50 text-purple-700 hover:border-purple-600 hover:text-purple-900"
                }`}
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onDelete && onDelete(mod.id)}
                title={t.actionDelete}
                className={`rounded-lg border p-2 transition-all duration-200 active:scale-95 ${
                  themeMode === "dark"
                    ? "border-purple-500/20 bg-purple-500/5 text-red-400 hover:border-red-500 hover:text-white"
                    : "border-purple-200 bg-purple-50 text-red-500 hover:border-red-600 hover:text-red-700"
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className={`text-right text-[10px] font-bold font-mono shrink-0 px-2 py-1 rounded bg-purple-500/5 border ${
              themeMode === "dark" ? "border-purple-950 text-purple-300" : "border-purple-100 text-purple-700"
            }`}>
              <span>{mod.downloadsCount} {t.downloads}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
