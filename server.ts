import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { INITIAL_MODS, INITIAL_USERS } from "./src/data";
import { ModItem } from "./src/types";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db.json");

app.use(express.json());

// In-memory sessions store mapping Token -> User Info
const activeSessions = new Map<string, { username: string; displayName: string; role: "admin" | "uploader" }>();

// Initial Database Structure
interface DbSchema {
  mods: ModItem[];
  users: any[];
  ratings: Record<string, { average: number; count: number }>;
  discordWebhookUrl: string;
}

// Read database
function readDb(): DbSchema {
  if (!fs.existsSync(DB_FILE)) {
    // Write defaults
    const defaultDb: DbSchema = {
      mods: INITIAL_MODS,
      users: INITIAL_USERS,
      ratings: {
        "re4-hd-project": { average: 5.0, count: 125 },
        "leon-re2-jacket": { average: 4.8, count: 64 },
        "classic-laser-sight": { average: 4.9, count: 182 },
        "ada-classic-dress": { average: 4.7, count: 91 },
        "re4-unlocked-savegame": { average: 4.9, count: 215 },
        "original-soundtrack-mod": { average: 4.6, count: 73 }
      },
      discordWebhookUrl: ""
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultDb, null, 2), "utf-8");
    return defaultDb;
  }
  try {
    const content = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    console.error("Error reading database:", error);
    return { mods: [], users: [], ratings: {}, discordWebhookUrl: "" };
  }
}

// Write database
function writeDb(data: DbSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing database:", error);
  }
}

// Auth Middleware
function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: Missing token" });
  }
  const token = authHeader.substring(7);
  const session = activeSessions.get(token);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized: Invalid or expired token" });
  }
  (req as any).user = session;
  next();
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  requireAuth(req, res, () => {
    if ((req as any).user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden: Admin role required" });
    }
    next();
  });
}

// --- Endpoints ---

// Login
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }

  const db = readDb();
  const user = db.users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" });
  }

  // Generate a random session token
  const token = "session-" + Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);
  const sessionData = {
    username: user.username,
    displayName: user.displayName,
    role: user.role as "admin" | "uploader",
  };
  activeSessions.set(token, sessionData);

  res.json({
    token,
    user: sessionData
  });
});

// Logout
app.post("/api/auth/logout", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    activeSessions.delete(token);
  }
  res.json({ success: true });
});

// Validate Session Token
app.get("/api/auth/session", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No session active" });
  }
  const token = authHeader.substring(7);
  const session = activeSessions.get(token);
  if (!session) {
    return res.status(401).json({ error: "Session expired" });
  }
  res.json({ user: session });
});

// Get Mods
app.get("/api/mods", (req, res) => {
  const db = readDb();
  res.json(db.mods);
});

// Add Mod
app.post("/api/mods", requireAuth, (req, res) => {
  const user = (req as any).user;
  const db = readDb();

  const newModPayload = req.body;
  const newMod: ModItem = {
    ...newModPayload,
    id: `mod-${Date.now()}`,
    downloadsCount: Math.floor(Math.random() * 20) + 1,
    createdAt: new Date().toISOString().split("T")[0],
    uploaderName: user.displayName
  };

  db.mods.unshift(newMod);
  writeDb(db);

  res.status(201).json(newMod);
});

// Update Mod
app.put("/api/mods/:id", requireAuth, (req, res) => {
  const { id } = req.params;
  const user = (req as any).user;
  const db = readDb();

  const modIndex = db.mods.findIndex((m) => m.id === id);
  if (modIndex === -1) {
    return res.status(404).json({ error: "Mod not found" });
  }

  const existingMod = db.mods[modIndex];

  // Security check: only admin or the actual uploader can edit
  if (user.role !== "admin" && existingMod.uploaderName !== user.displayName) {
    return res.status(403).json({ error: "Forbidden: You cannot edit other people's mods" });
  }

  const updatedMod = {
    ...existingMod,
    ...req.body,
    id: existingMod.id, // Ensure ID does not change
    uploaderName: existingMod.uploaderName // Keep original uploader
  };

  db.mods[modIndex] = updatedMod;
  writeDb(db);

  res.json(updatedMod);
});

// Delete Mod
app.delete("/api/mods/:id", requireAuth, (req, res) => {
  const { id } = req.params;
  const user = (req as any).user;
  const db = readDb();

  const modIndex = db.mods.findIndex((m) => m.id === id);
  if (modIndex === -1) {
    return res.status(404).json({ error: "Mod not found" });
  }

  const existingMod = db.mods[modIndex];

  // Security check: only admin or the actual uploader can delete
  if (user.role !== "admin" && existingMod.uploaderName !== user.displayName) {
    return res.status(403).json({ error: "Forbidden: You cannot delete other people's mods" });
  }

  db.mods.splice(modIndex, 1);
  writeDb(db);

  res.json({ success: true, deletedMod: existingMod });
});

// Increment Download Count
app.post("/api/mods/:id/download", (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const mod = db.mods.find((m) => m.id === id);
  if (mod) {
    mod.downloadsCount = (mod.downloadsCount || 0) + 1;
    writeDb(db);
    return res.json({ success: true, downloadsCount: mod.downloadsCount });
  }
  res.status(404).json({ error: "Mod not found" });
});

// Get Users (Admin Only)
app.get("/api/users", requireAdmin, (req, res) => {
  const db = readDb();
  const publicUsers = db.users.map((u) => ({
    username: u.username,
    displayName: u.displayName,
    role: u.role,
    createdAt: u.createdAt
  }));
  res.json(publicUsers);
});

// Add User (Admin Only)
app.post("/api/users", requireAdmin, (req, res) => {
  const { username, displayName, role, password } = req.body;
  if (!username || !displayName || !role || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const db = readDb();
  const exists = db.users.some((u) => u.username.toLowerCase() === username.toLowerCase());
  if (exists) {
    return res.status(400).json({ error: "اسم المستخدم موجود بالفعل" });
  }

  const newUser = {
    username,
    displayName,
    role,
    password,
    createdAt: new Date().toISOString().split("T")[0]
  };

  db.users.push(newUser);
  writeDb(db);

  res.status(201).json({
    username: newUser.username,
    displayName: newUser.displayName,
    role: newUser.role,
    createdAt: newUser.createdAt
  });
});

// Delete User (Admin Only)
app.delete("/api/users/:username", requireAdmin, (req, res) => {
  const { username } = req.params;
  const db = readDb();

  if (username.toLowerCase() === "deadlym7") {
    return res.status(400).json({ error: "لا يمكن حذف الحساب الرئيسي للمشرف" });
  }

  const userIndex = db.users.findIndex((u) => u.username.toLowerCase() === username.toLowerCase());
  if (userIndex === -1) {
    return res.status(404).json({ error: "User not found" });
  }

  db.users.splice(userIndex, 1);
  writeDb(db);

  res.json({ success: true });
});

// Get Ratings
app.get("/api/ratings", (req, res) => {
  const db = readDb();
  res.json(db.ratings || {});
});

// Rate Mod
app.post("/api/ratings/:id", (req, res) => {
  const { id } = req.params;
  const { stars, userRated } = req.body;

  if (typeof stars !== "number" || stars < 1 || stars > 5) {
    return res.status(400).json({ error: "Rating stars must be between 1 and 5" });
  }

  const db = readDb();
  if (!db.ratings) db.ratings = {};

  const current = db.ratings[id] || { average: 0, count: 0 };
  let newCount = current.count;
  let newAverage = current.average;

  if (userRated) {
    const totalSum = current.average * current.count - userRated + stars;
    newAverage = Math.round((totalSum / current.count) * 10) / 10;
  } else {
    newCount += 1;
    const totalSum = current.average * current.count + stars;
    newAverage = Math.round((totalSum / newCount) * 10) / 10;
  }

  db.ratings[id] = {
    average: newAverage,
    count: newCount
  };

  writeDb(db);
  res.json({ id, rating: db.ratings[id] });
});

// Get Webhook URL (Admin Only)
app.get("/api/webhook", requireAdmin, (req, res) => {
  const db = readDb();
  res.json({ discordWebhookUrl: db.discordWebhookUrl || "" });
});

// Update Webhook URL (Admin Only)
app.post("/api/webhook", requireAdmin, (req, res) => {
  const { url } = req.body;
  const db = readDb();
  db.discordWebhookUrl = url || "";
  writeDb(db);
  res.json({ success: true, discordWebhookUrl: db.discordWebhookUrl });
});

// --- Server Startup & Vite Integration ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
