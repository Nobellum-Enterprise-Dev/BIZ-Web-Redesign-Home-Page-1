import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { db } from "@workspace/db";
import { logger } from "../lib/logger";
import {
  siteContent,
  galleryImages,
  subscribers,
  insertSubscriberSchema,
  forms,
  formSubmissions,
  formUpsertSchema,
  type InsertSiteContent,
  type InsertGalleryImage,
  type FormField,
} from "@workspace/db/schema";
import { eq, desc, and, sql as dsql } from "drizzle-orm";
import { z } from "zod/v4";
import path from "path";
import fs from "fs";
import { requireAdmin } from "../middlewares/requireAdmin";
import { publicWriteLimiter } from "../middlewares/rateLimit";
import { ObjectStorageService } from "../lib/objectStorage";

const router: IRouter = Router();

const UPLOADS_DIR = path.resolve(process.cwd(), "public/uploads");
const objectStorageService = new ObjectStorageService();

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

// Legacy custom admin auth (/admin/setup, /admin/login, /admin/logout,
// /admin/me, /admin/setup-needed) has been replaced by Replit Auth.
// See routes/auth.ts: GET /api/login, GET /api/logout, GET /api/auth/user.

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

router.get("/gallery", async (_req: Request, res: Response) => {
  const images = await db.select().from(galleryImages);
  res.json(images.sort((a, b) => a.sortOrder - b.sortOrder));
});

router.get("/admin/gallery", requireAdmin, async (_req: Request, res: Response) => {
  const images = await db.select().from(galleryImages);
  res.json(images.sort((a, b) => a.sortOrder - b.sortOrder));
});

router.post(
  "/admin/gallery",
  requireAdmin,
  async (req: Request, res: Response) => {
    const body = req.body as {
      objectPath?: string;
      filename?: string;
      alt?: string;
      caption?: string;
      sortOrder?: number | string;
    };
    if (!body.objectPath || typeof body.objectPath !== "string") {
      res.status(400).json({ message: "objectPath is required" });
      return;
    }
    const normalized = objectStorageService.normalizeObjectEntityPath(body.objectPath);
    const image = await db
      .insert(galleryImages)
      .values({
        filename: body.filename ?? normalized.split("/").pop() ?? "image",
        objectPath: normalized,
        alt: body.alt ?? "",
        caption: body.caption ?? "",
        sortOrder: parseInt(String(body.sortOrder ?? 0), 10),
      } as InsertGalleryImage)
      .returning();
    res.json(image[0]);
  }
);

router.patch("/admin/gallery/:id", requireAdmin, async (req: Request, res: Response) => {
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

router.delete("/admin/gallery/:id", requireAdmin, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const images = await db.select().from(galleryImages).where(eq(galleryImages.id, id));
  const image = images[0];
  if (!image) {
    res.status(404).json({ message: "Image not found" });
    return;
  }

  if (!image.objectPath) {
    const filePath = path.join(UPLOADS_DIR, image.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  await db.delete(galleryImages).where(eq(galleryImages.id, id));
  res.json({ success: true });
});

router.post("/subscribe", publicWriteLimiter, async (req: Request, res: Response) => {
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

// ---------- Forms ----------

function buildFieldValueSchema(field: FormField): z.ZodTypeAny {
  const required = field.required;
  switch (field.type) {
    case "short_text":
    case "long_text": {
      const s = z.string();
      const base = required ? s.min(1, "Required") : s;
      return required ? base : base.optional().nullable();
    }
    case "email": {
      const s = z.string().email();
      return required ? s : s.optional().nullable();
    }
    case "number": {
      const s = z.preprocess((v) => {
        if (typeof v === "number") return v;
        if (typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v))) {
          return Number(v);
        }
        return v;
      }, z.number());
      return required ? s : s.optional().nullable();
    }
    case "single_select": {
      const s = field.options && field.options.length > 0
        ? z.enum(field.options as [string, ...string[]])
        : z.string().min(1);
      return required ? s : s.optional().nullable();
    }
    case "multi_select": {
      const inner = field.options && field.options.length > 0
        ? z.enum(field.options as [string, ...string[]])
        : z.string();
      const arr = z.array(inner);
      const base = required ? arr.min(1, "Required") : arr;
      return required ? base : base.optional().nullable();
    }
    case "checkbox": {
      if (required) {
        return z.literal(true, { message: "Required" });
      }
      return z.boolean().optional().nullable();
    }
    default:
      return z.unknown();
  }
}

function buildSubmissionSchema(fields: FormField[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of fields) {
    shape[f.id] = buildFieldValueSchema(f);
  }
  return z.object(shape);
}

router.get("/admin/forms", requireAdmin, async (_req: Request, res: Response) => {
  const rows = await db.select().from(forms).orderBy(desc(forms.createdAt));
  // submission counts
  const counts = await db
    .select({
      formId: formSubmissions.formId,
      count: dsql<number>`count(*)::int`,
    })
    .from(formSubmissions)
    .groupBy(formSubmissions.formId);
  const countMap = new Map(counts.map((c) => [c.formId, Number(c.count)]));
  res.json(
    rows.map((r) => ({
      ...r,
      submissionCount: countMap.get(r.id) ?? 0,
    })),
  );
});

router.get("/admin/forms/:id", requireAdmin, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const rows = await db.select().from(forms).where(eq(forms.id, id));
  if (!rows[0]) {
    res.status(404).json({ message: "Form not found" });
    return;
  }
  res.json(rows[0]);
});

function normalizeCover(path: string | null | undefined): string | null {
  if (!path) return null;
  return objectStorageService.normalizeObjectEntityPath(path);
}

router.post("/admin/forms", requireAdmin, async (req: Request, res: Response) => {
  const parsed = formUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid form", issues: parsed.error.issues });
    return;
  }
  const inserted = await db
    .insert(forms)
    .values({
      title: parsed.data.title,
      description: parsed.data.description ?? "",
      coverObjectPath: normalizeCover(parsed.data.coverObjectPath),
      fields: parsed.data.fields,
    })
    .returning();
  res.json(inserted[0]);
});

router.patch("/admin/forms/:id", requireAdmin, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const parsed = formUpsertSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid form", issues: parsed.error.issues });
    return;
  }
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (parsed.data.title !== undefined) updates.title = parsed.data.title;
  if (parsed.data.description !== undefined) updates.description = parsed.data.description;
  if (parsed.data.coverObjectPath !== undefined) updates.coverObjectPath = normalizeCover(parsed.data.coverObjectPath);
  if (parsed.data.fields !== undefined) updates.fields = parsed.data.fields;
  const updated = await db.update(forms).set(updates).where(eq(forms.id, id)).returning();
  if (!updated[0]) {
    res.status(404).json({ message: "Form not found" });
    return;
  }
  res.json(updated[0]);
});

router.delete("/admin/forms/:id", requireAdmin, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  await db.delete(formSubmissions).where(eq(formSubmissions.formId, id));
  await db.delete(forms).where(eq(forms.id, id));
  res.json({ success: true });
});

router.get("/admin/forms/:id/submissions", requireAdmin, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const rows = await db
    .select()
    .from(formSubmissions)
    .where(eq(formSubmissions.formId, id))
    .orderBy(desc(formSubmissions.submittedAt));
  res.json(rows);
});

router.delete(
  "/admin/forms/:id/submissions/:submissionId",
  requireAdmin,
  async (req: Request, res: Response) => {
    const formId = String(req.params.id);
    const submissionId = String(req.params.submissionId);
    const deleted = await db
      .delete(formSubmissions)
      .where(
        and(
          eq(formSubmissions.id, submissionId),
          eq(formSubmissions.formId, formId),
        ),
      )
      .returning();
    if (deleted.length === 0) {
      res.status(404).json({ message: "Submission not found" });
      return;
    }
    res.json({ success: true });
  },
);

router.post(
  "/forms/:id/submissions",
  publicWriteLimiter,
  async (req: Request, res: Response) => {
    const id = String(req.params.id);
    try {
      const rows = await db.select().from(forms).where(eq(forms.id, id));
      const form = rows[0];
      if (!form) {
        res.status(404).json({ message: "Form not found" });
        return;
      }
      const fields = (form.fields as FormField[]) ?? [];
      const schema = buildSubmissionSchema(fields);
      const body = (req.body ?? {}) as Record<string, unknown>;
      const parsed = schema.safeParse(body.data ?? body);
      if (!parsed.success) {
        res.status(400).json({ message: "Invalid submission", issues: parsed.error.issues });
        return;
      }
      const submitterEmailParsed = z
        .string()
        .email()
        .optional()
        .nullable()
        .safeParse(body.submitterEmail);
      if (!submitterEmailParsed.success) {
        res.status(400).json({ message: "Invalid submitter email" });
        return;
      }
      const submitterEmail = submitterEmailParsed.data ?? null;
      const ip =
        req.headers["x-forwarded-for"]?.toString().split(",")[0].trim() ||
        req.socket.remoteAddress ||
        null;
      const inserted = await db
        .insert(formSubmissions)
        .values({
          formId: id,
          data: parsed.data,
          submitterEmail,
          submitterIp: ip,
        })
        .returning();
      res.json({ success: true, id: inserted[0]?.id });
    } catch (err) {
      req.log.error({ err, formId: id }, "Failed to record form submission");
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  },
);

export default router;
