import express, { type Express, type Request, type Response, type NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { defaultContent } from "./defaultContent";
import bcrypt from "bcryptjs";
import multer from "multer";
import path from "path";
import fs from "fs";
import cookieParser from "cookie-parser";

interface AdminRequest extends Request {
  adminUserId: string;
}

const UPLOADS_DIR = path.resolve(process.cwd(), "public/uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed"));
  },
});

async function seedDefaultContent() {
  for (const [key, value] of Object.entries(defaultContent)) {
    const existing = await storage.getSiteContent(key);
    if (!existing) {
      await storage.upsertSiteContent({ id: key, draft: value, published: value });
    }
  }
  // Ensure customBlocks section exists
  const customBlocks = await storage.getSiteContent("customBlocks");
  if (!customBlocks) {
    await storage.upsertSiteContent({ id: "customBlocks", draft: { blocks: [] }, published: { blocks: [] } });
  }
}

async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const sessionId = req.cookies?.admin_session as string | undefined;
  if (!sessionId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const session = await storage.getAdminSession(sessionId);
  if (!session) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  if (session.expiresAt < new Date()) {
    await storage.deleteAdminSession(sessionId);
    res.status(401).json({ message: "Session expired" });
    return;
  }

  (req as AdminRequest).adminUserId = session.userId;
  next();
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  app.use(cookieParser());

  await seedDefaultContent();

  // Serve uploaded files statically
  app.use("/uploads", express.static(UPLOADS_DIR));

  // ─── Public content routes ───────────────────────────────────────────────
  app.get("/api/content/:sectionKey", async (req: Request, res: Response) => {
    const { sectionKey } = req.params;
    const content = await storage.getSiteContent(sectionKey);
    if (!content) {
      const def = defaultContent[sectionKey];
      if (def) return res.json(def);
      return res.status(404).json({ message: "Not found" });
    }
    return res.json(content.published ?? defaultContent[sectionKey] ?? {});
  });

  // ─── Admin auth routes ───────────────────────────────────────────────────
  app.post("/api/admin/setup", async (req: Request, res: Response) => {
    const count = await storage.countAdminUsers();
    if (count > 0) return res.status(403).json({ message: "Setup already completed" });

    const { username, password } = req.body as { username: string; password: string };
    if (!username || !password) return res.status(400).json({ message: "Username and password required" });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await storage.createAdminUser({ username, passwordHash });
    return res.json({ id: user.id, username: user.username });
  });

  app.post("/api/admin/login", async (req: Request, res: Response) => {
    const { username, password } = req.body as { username: string; password: string };
    if (!username || !password) return res.status(400).json({ message: "Username and password required" });

    const user = await storage.getAdminUserByUsername(username);
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ message: "Invalid credentials" });

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const session = await storage.createAdminSession({ userId: user.id, expiresAt });

    res.cookie("admin_session", session.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      expires: expiresAt,
    });

    return res.json({ id: user.id, username: user.username });
  });

  app.post("/api/admin/logout", requireAdmin, async (req: Request, res: Response) => {
    const sessionId = req.cookies?.admin_session as string | undefined;
    if (sessionId) await storage.deleteAdminSession(sessionId);
    res.clearCookie("admin_session");
    return res.json({ success: true });
  });

  app.get("/api/admin/me", async (req: Request, res: Response) => {
    const sessionId = req.cookies?.admin_session as string | undefined;
    if (!sessionId) return res.status(401).json({ message: "Unauthorized" });

    const session = await storage.getAdminSession(sessionId);
    if (!session || session.expiresAt < new Date()) return res.status(401).json({ message: "Unauthorized" });

    const user = await storage.getAdminUser(session.userId);
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    return res.json({ id: user.id, username: user.username });
  });

  app.get("/api/admin/setup-needed", async (_req: Request, res: Response) => {
    const count = await storage.countAdminUsers();
    return res.json({ setupNeeded: count === 0 });
  });

  // ─── Admin content routes ────────────────────────────────────────────────
  app.get("/api/admin/content/:sectionKey", requireAdmin, async (req: Request, res: Response) => {
    const { sectionKey } = req.params;
    const content = await storage.getSiteContent(sectionKey);
    if (!content) return res.json(defaultContent[sectionKey] ?? {});
    return res.json(content.draft ?? content.published ?? {});
  });

  app.put("/api/admin/content/:sectionKey", requireAdmin, async (req: Request, res: Response) => {
    const { sectionKey } = req.params;
    const existing = await storage.getSiteContent(sectionKey);
    const published = existing?.published ?? (defaultContent[sectionKey] as object) ?? {};
    // Merge-patch: shallow-merge incoming fields into existing draft so partial updates never drop other fields
    const existingDraft = (existing?.draft ?? defaultContent[sectionKey] ?? {}) as object;
    const merged = { ...existingDraft, ...(req.body as object) };
    await storage.upsertSiteContent({ id: sectionKey, draft: merged, published });
    return res.json({ success: true });
  });

  app.post("/api/admin/content/:sectionKey/publish", requireAdmin, async (req: Request, res: Response) => {
    await storage.publishSection(req.params.sectionKey);
    return res.json({ success: true });
  });

  app.post("/api/admin/publish-all", requireAdmin, async (_req: Request, res: Response) => {
    await storage.publishAll();
    return res.json({ success: true });
  });

  // ─── Admin gallery routes ────────────────────────────────────────────────
  app.get("/api/admin/gallery", async (_req: Request, res: Response) => {
    const images = await storage.getGalleryImages();
    return res.json(images.sort((a, b) => a.sortOrder - b.sortOrder));
  });

  app.post(
    "/api/admin/gallery",
    requireAdmin,
    upload.single("image"),
    async (req: Request, res: Response) => {
      if (!req.file) return res.status(400).json({ message: "No file uploaded" });
      const body = req.body as { alt?: string; caption?: string; sortOrder?: string };
      const image = await storage.createGalleryImage({
        filename: req.file.filename,
        alt: body.alt ?? "",
        caption: body.caption ?? "",
        sortOrder: parseInt(body.sortOrder ?? "0", 10),
      });
      return res.json(image);
    }
  );

  app.patch("/api/admin/gallery/:id", requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const body = req.body as { alt?: string; caption?: string; sortOrder?: string | number };
    const updated = await storage.updateGalleryImage(id, {
      ...(body.alt !== undefined ? { alt: body.alt } : {}),
      ...(body.caption !== undefined ? { caption: body.caption } : {}),
      ...(body.sortOrder !== undefined ? { sortOrder: parseInt(String(body.sortOrder), 10) } : {}),
    });
    if (!updated) return res.status(404).json({ message: "Image not found" });
    return res.json(updated);
  });

  app.delete("/api/admin/gallery/:id", requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const images = await storage.getGalleryImages();
    const image = images.find((i) => i.id === id);
    if (!image) return res.status(404).json({ message: "Image not found" });

    const filePath = path.join(UPLOADS_DIR, image.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await storage.deleteGalleryImage(id);
    return res.json({ success: true });
  });

  return httpServer;
}
