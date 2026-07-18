export type ReVersion = "classic" | "remake" | "both";

export type ModCategory = "skins" | "weapons" | "gameplay" | "graphics" | "saves" | "other";

export interface ModItem {
  id: string;
  title: string;
  description: string;
  category: ModCategory;
  reVersion: ReVersion;
  downloadUrl: string;
  thumbnailUrl: string;
  uploaderName: string;
  downloadsCount: number;
  createdAt: string;
  fileSize: string;
  version: string;
  isFeatured?: boolean;
}

export interface UserAccount {
  username: string;
  displayName: string;
  role: "admin" | "uploader";
  createdAt: string;
}
