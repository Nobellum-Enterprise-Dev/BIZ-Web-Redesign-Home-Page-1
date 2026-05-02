import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { db } from "@workspace/db";
import {
  adminUsers,
  adminSessions,
  siteContent,
  galleryImages,
  subscribers,
  insertSubscriberSchema,
  type InsertAdminUser,
  type InsertAdminSession,
  type InsertSiteContent,
  type InsertGalleryImage,
} from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import multer from "multer";
import path from "path";
import fs from "fs";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { logger } from "../lib/logger";

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many login attempts. Please try again in 15 minutes." },
});

const router: IRouter = Router();

router.use(cookieParser() as unknown as (req: Request, res: Response, next: NextFunction) => void);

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

const DEFAULT_CONTENT: Record<string, object> = {
  introduction: {
    heading: "Black Innovation Zone",
    description:
      "A vibrant hub where Black entrepreneurs, innovators, and tech leaders unite to share ideas, collaborate, and forge impactful connections. Our participation in prominent conferences such as Elevate and Collision offers an unparalleled opportunity for networking, securing funding, and fostering growth.",
    ctaLabel: "Join Web Summit 2025",
    ctaHref: "https://websummit.com/",
  },
  partnersShowcase: {
    heading: "What is the Black Innovation Zone?",
    description:
      "The Black Innovation Zone is an exciting collaborative initiative spearheaded by the Federation of Black Canadians (FBC) in partnership with key allies like Nobellum, the Black Founders Network, and the Black Entrepreneur Alliance. Our goal is to forge pathways that empower Black entrepreneurs and innovators, fostering growth within Canada's vibrant tech and business ecosystems.",
    partnershipLabel: "In Partnership with",
  },
  servicesOverview: {
    heading: "What we do",
    services: [
      {
        icon: "Users",
        title: "Networking & Meetups",
        description:
          "Connect with industry leaders, investors, and fellow entrepreneurs at major conferences.",
      },
      {
        icon: "Lightbulb",
        title: "Showcasing Innovation",
        description: "A platform to display groundbreaking ideas and businesses.",
      },
      {
        icon: "TrendingUp",
        title: "Business & Tech Growth",
        description:
          "Access resources, mentorship, and funding opportunities tailored for Black entrepreneurs.",
      },
    ],
  },
  callToAction: {
    badge: "Upcoming Event",
    heading: "Web Summit Vancouver 2025",
    description:
      "Join us this May as we bring Black Innovation to Web Summit Vancouver. Experience groundbreaking presentations, networking opportunities, and innovative showcases.",
    primaryButtonLabel: "Volunteer Now",
    primaryButtonHref: "#",
    secondaryButtonLabel: "View Schedule",
    secondaryButtonHref: "#schedule",
  },
  partnershipCall: {
    badge: "Get Involved",
    heading: "Ready for Web Summit 2025?",
    cards: [
      { title: "Volunteer For Web Summit 2025", buttonLabel: "Volunteer With Us", href: "#" },
      { title: "Get Your Web Summit Ticket", buttonLabel: "Get Your Tickets", href: "#" },
      { title: "Partner with Us for Web Summit 2025", buttonLabel: "Partner With Us", href: "#" },
    ],
  },
  webSummitEvent: {
    heading: "Stay in The Zone",
    description:
      "Get exclusive updates, success stories, and early access to our events right in your inbox.",
    buttonLabel: "JOIN NOW",
  },
  newsletter: {
    copyright: "© 2025 Black Innovation Zone. All rights reserved.",
    socialLinks: [
      { label: "Instagram", href: "#" },
      { label: "Twitter", href: "#" },
      { label: "LinkedIn", href: "#" },
    ],
  },
  partnerLogos: {
    heading: "Meet our partners",
    logos: [],
  },
};

async function seedDefaultContent() {
  for (const [key, value] of Object.entries(DEFAULT_CONTENT)) {
    const existing = await db.select().from(siteContent).where(eq(siteContent.id, key));
    if (existing.length === 0) {
      await db
        .insert(siteContent)
        .values({ id: key, draft: value, published: value })
        .onConflictDoNothing();
    }
  }
  const customBlocks = await db.select().from(siteContent).where(eq(siteContent.id, "customBlocks"));
  if (customBlocks.length === 0) {
    await db
      .insert(siteContent)
      .values({ id: "customBlocks", draft: { blocks: [] }, published: { blocks: [] } })
      .onConflictDoNothing();
  }
}

let seeded = false;
async function ensureSeeded() {
  if (!seeded) {
    await seedDefaultContent();
    seeded = true;
  }
}

interface AdminRequest extends Request {
  adminUserId: string;
}

async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const sessionId = (req as { cookies?: { admin_session?: string } }).cookies?.admin_session;
  if (!sessionId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const sessions = await db.select().from(adminSessions).where(eq(adminSessions.id, sessionId));
  const session = sessions[0];
  if (!session) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  if (session.expiresAt < new Date()) {
    await db.delete(adminSessions).where(eq(adminSessions.id, sessionId));
    res.status(401).json({ message: "Session expired" });
    return;
  }

  (req as AdminRequest).adminUserId = session.userId;
  next();
}

router.use((_req, _res, next) => {
  ensureSeeded().then(() => next()).catch(next);
});

router.use("/uploads", (req: Request, res: Response, next: NextFunction) => {
  const fileName = path.basename(req.path);
  const filePath = path.join(UPLOADS_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    res.status(404).send("Not found");
    return;
  }
  res.sendFile(filePath);
});

router.get("/content/:sectionKey", async (req: Request, res: Response) => {
  const sectionKey = String(req.params.sectionKey);
  const rows = await db.select().from(siteContent).where(eq(siteContent.id, sectionKey));
  const content = rows[0];
  if (!content) {
    const def = DEFAULT_CONTENT[sectionKey];
    if (def) {
      res.json(def);
      return;
    }
    res.status(404).json({ message: "Not found" });
    return;
  }
  res.json(content.published ?? DEFAULT_CONTENT[sectionKey] ?? {});
});

router.post("/admin/setup", async (req: Request, res: Response) => {
  const count = await db.select().from(adminUsers);
  if (count.length > 0) {
    res.status(403).json({ message: "Setup already completed" });
    return;
  }

  const { username, password } = req.body as { username: string; password: string };
  if (!username || !password) {
    res.status(400).json({ message: "Username and password required" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await db
    .insert(adminUsers)
    .values({ username, passwordHash } as InsertAdminUser)
    .returning();
  res.json({ id: user[0].id, username: user[0].username });
});

router.post("/admin/login", loginRateLimiter, async (req: Request, res: Response) => {
  const { username, password } = req.body as { username: string; password: string };
  const clientIp = req.ip ?? "unknown";
  if (!username || !password) {
    res.status(400).json({ message: "Username and password required" });
    return;
  }

  const users = await db.select().from(adminUsers).where(eq(adminUsers.username, username));
  const user = users[0];
  if (!user) {
    logger.warn({ username, ip: clientIp }, "Failed admin login: unknown username");
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    logger.warn({ username, ip: clientIp }, "Failed admin login: invalid password");
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const session = await db
    .insert(adminSessions)
    .values({ userId: user.id, expiresAt } as InsertAdminSession)
    .returning();

  res.cookie("admin_session", session[0].id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
  });

  res.json({ id: user.id, username: user.username });
});

router.post("/admin/logout", requireAdmin, async (req: Request, res: Response) => {
  const sessionId = (req as { cookies?: { admin_session?: string } }).cookies?.admin_session;
  if (sessionId) {
    await db.delete(adminSessions).where(eq(adminSessions.id, sessionId));
  }
  res.clearCookie("admin_session");
  res.json({ success: true });
});

router.get("/admin/me", async (req: Request, res: Response) => {
  const sessionId = (req as { cookies?: { admin_session?: string } }).cookies?.admin_session;
  if (!sessionId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const sessions = await db.select().from(adminSessions).where(eq(adminSessions.id, sessionId));
  const session = sessions[0];
  if (!session || session.expiresAt < new Date()) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const users = await db.select().from(adminUsers).where(eq(adminUsers.id, session.userId));
  const user = users[0];
  if (!user) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  res.json({ id: user.id, username: user.username });
});

router.get("/admin/setup-needed", async (_req: Request, res: Response) => {
  const count = await db.select().from(adminUsers);
  res.json({ setupNeeded: count.length === 0 });
});

router.get("/admin/content/:sectionKey", requireAdmin, async (req: Request, res: Response) => {
  const sectionKey = String(req.params.sectionKey);
  const rows = await db.select().from(siteContent).where(eq(siteContent.id, sectionKey));
  const content = rows[0];
  if (!content) {
    res.json(DEFAULT_CONTENT[sectionKey] ?? {});
    return;
  }
  res.json(content.draft ?? content.published ?? {});
});

router.put("/admin/content/:sectionKey", requireAdmin, async (req: Request, res: Response) => {
  const sectionKey = String(req.params.sectionKey);
  const rows = await db.select().from(siteContent).where(eq(siteContent.id, sectionKey));
  const existing = rows[0];
  const published = existing?.published ?? (DEFAULT_CONTENT[sectionKey] as object) ?? {};
  const existingDraft = (existing?.draft ?? DEFAULT_CONTENT[sectionKey] ?? {}) as object;
  const merged = { ...existingDraft, ...(req.body as object) };
  await db
    .insert(siteContent)
    .values({ id: sectionKey, draft: merged, published } as InsertSiteContent)
    .onConflictDoUpdate({
      target: siteContent.id,
      set: { draft: merged },
    });
  res.json({ success: true });
});

router.post("/admin/content/:sectionKey/publish", requireAdmin, async (req: Request, res: Response) => {
  const sectionKey = String(req.params.sectionKey);
  const rows = await db.select().from(siteContent).where(eq(siteContent.id, sectionKey));
  const content = rows[0];
  if (content) {
    await db.update(siteContent).set({ published: content.draft }).where(eq(siteContent.id, sectionKey));
  }
  res.json({ success: true });
});

router.post("/admin/publish-all", requireAdmin, async (_req: Request, res: Response) => {
  const all = await db.select().from(siteContent);
  for (const item of all) {
    await db.update(siteContent).set({ published: item.draft }).where(eq(siteContent.id, item.id));
  }
  res.json({ success: true });
});

router.get("/admin/gallery", async (_req: Request, res: Response) => {
  const images = await db.select().from(galleryImages);
  res.json(images.sort((a, b) => a.sortOrder - b.sortOrder));
});

router.post(
  "/admin/gallery",
  upload.single("image"),
  async (req: Request, res: Response) => {
    if (!req.file) {
      res.status(400).json({ message: "No file uploaded" });
      return;
    }
    const body = req.body as { alt?: string; caption?: string; sortOrder?: string };
    const image = await db
      .insert(galleryImages)
      .values({
        filename: req.file.filename,
        alt: body.alt ?? "",
        caption: body.caption ?? "",
        sortOrder: parseInt(body.sortOrder ?? "0", 10),
      } as InsertGalleryImage)
      .returning();
    res.json(image[0]);
  }
);

router.patch("/admin/gallery/:id", async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const body = req.body as { alt?: string; caption?: string; sortOrder?: string | number };
  const fields: Partial<{ alt: string; caption: string; sortOrder: number }> = {};
  if (body.alt !== undefined) fields.alt = body.alt;
  if (body.caption !== undefined) fields.caption = body.caption;
  if (body.sortOrder !== undefined) fields.sortOrder = parseInt(String(body.sortOrder), 10);

  const updated = await db
    .update(galleryImages)
    .set(fields)
    .where(eq(galleryImages.id, id))
    .returning();
  if (!updated[0]) {
    res.status(404).json({ message: "Image not found" });
    return;
  }
  res.json(updated[0]);
});

router.delete("/admin/gallery/:id", async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const images = await db.select().from(galleryImages).where(eq(galleryImages.id, id));
  const image = images[0];
  if (!image) {
    res.status(404).json({ message: "Image not found" });
    return;
  }

  const filePath = path.join(UPLOADS_DIR, image.filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  await db.delete(galleryImages).where(eq(galleryImages.id, id));
  res.json({ success: true });
});

router.post("/subscribe", async (req: Request, res: Response) => {
  const parsed = insertSubscriberSchema.safeParse({
    email: typeof (req.body as { email?: unknown }).email === "string"
      ? (req.body as { email: string }).email.trim().toLowerCase()
      : "",
  });
  if (!parsed.success) {
    res.status(400).json({ message: "A valid email address is required." });
    return;
  }
  try {
    await db.insert(subscribers).values(parsed.data).onConflictDoNothing();
    res.json({ success: true });
  } catch (err) {
    logger.error({ err }, "Failed to insert subscriber");
    res.status(500).json({ message: "Something went wrong. Please try again." });
  }
});

router.get("/admin/subscribers", requireAdmin, async (_req: Request, res: Response) => {
  const rows = await db
    .select()
    .from(subscribers)
    .orderBy(subscribers.subscribedAt);
  res.json(rows);
});

router.delete("/admin/subscribers/:id", requireAdmin, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  await db.delete(subscribers).where(eq(subscribers.id, id));
  res.json({ success: true });
});

export default router;
