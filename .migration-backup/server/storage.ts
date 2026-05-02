import {
  type User,
  type InsertUser,
  type AdminUser,
  type InsertAdminUser,
  type SiteContent,
  type InsertSiteContent,
  type GalleryImage,
  type InsertGalleryImage,
  type AdminSession,
  type InsertAdminSession,
  users,
  adminUsers,
  siteContent,
  galleryImages,
  adminSessions,
} from "@shared/schema";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getAdminUser(id: string): Promise<AdminUser | undefined>;
  getAdminUserByUsername(username: string): Promise<AdminUser | undefined>;
  createAdminUser(user: InsertAdminUser): Promise<AdminUser>;
  countAdminUsers(): Promise<number>;

  getSiteContent(sectionKey: string): Promise<SiteContent | undefined>;
  upsertSiteContent(content: InsertSiteContent): Promise<SiteContent>;
  getAllSiteContent(): Promise<SiteContent[]>;
  publishSection(sectionKey: string): Promise<void>;
  publishAll(): Promise<void>;

  getGalleryImages(): Promise<GalleryImage[]>;
  createGalleryImage(image: InsertGalleryImage): Promise<GalleryImage>;
  deleteGalleryImage(id: string): Promise<void>;
  updateGalleryImage(id: string, fields: Partial<Pick<GalleryImage, "alt" | "caption" | "sortOrder">>): Promise<GalleryImage | undefined>;

  createAdminSession(session: InsertAdminSession): Promise<AdminSession>;
  getAdminSession(id: string): Promise<AdminSession | undefined>;
  deleteAdminSession(id: string): Promise<void>;
  deleteExpiredSessions(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async getAdminUser(id: string): Promise<AdminUser | undefined> {
    const result = await db.select().from(adminUsers).where(eq(adminUsers.id, id));
    return result[0];
  }

  async getAdminUserByUsername(username: string): Promise<AdminUser | undefined> {
    const result = await db.select().from(adminUsers).where(eq(adminUsers.username, username));
    return result[0];
  }

  async createAdminUser(user: InsertAdminUser): Promise<AdminUser> {
    const result = await db.insert(adminUsers).values(user).returning();
    return result[0];
  }

  async countAdminUsers(): Promise<number> {
    const result = await db.select().from(adminUsers);
    return result.length;
  }

  async getSiteContent(sectionKey: string): Promise<SiteContent | undefined> {
    const result = await db.select().from(siteContent).where(eq(siteContent.id, sectionKey));
    return result[0];
  }

  async upsertSiteContent(content: InsertSiteContent): Promise<SiteContent> {
    const result = await db
      .insert(siteContent)
      .values(content)
      .onConflictDoUpdate({
        target: siteContent.id,
        set: { draft: content.draft, published: content.published },
      })
      .returning();
    return result[0];
  }

  async getAllSiteContent(): Promise<SiteContent[]> {
    return db.select().from(siteContent);
  }

  async publishSection(sectionKey: string): Promise<void> {
    const content = await this.getSiteContent(sectionKey);
    if (!content) return;
    await db
      .update(siteContent)
      .set({ published: content.draft })
      .where(eq(siteContent.id, sectionKey));
  }

  async publishAll(): Promise<void> {
    const all = await this.getAllSiteContent();
    for (const item of all) {
      await db
        .update(siteContent)
        .set({ published: item.draft })
        .where(eq(siteContent.id, item.id));
    }
  }

  async getGalleryImages(): Promise<GalleryImage[]> {
    return db.select().from(galleryImages);
  }

  async createGalleryImage(image: InsertGalleryImage): Promise<GalleryImage> {
    const result = await db.insert(galleryImages).values(image).returning();
    return result[0];
  }

  async deleteGalleryImage(id: string): Promise<void> {
    await db.delete(galleryImages).where(eq(galleryImages.id, id));
  }

  async updateGalleryImage(
    id: string,
    fields: Partial<Pick<GalleryImage, "alt" | "caption" | "sortOrder">>
  ): Promise<GalleryImage | undefined> {
    const result = await db
      .update(galleryImages)
      .set(fields)
      .where(eq(galleryImages.id, id))
      .returning();
    return result[0];
  }

  async createAdminSession(session: InsertAdminSession): Promise<AdminSession> {
    const result = await db.insert(adminSessions).values(session).returning();
    return result[0];
  }

  async getAdminSession(id: string): Promise<AdminSession | undefined> {
    const result = await db.select().from(adminSessions).where(eq(adminSessions.id, id));
    return result[0];
  }

  async deleteAdminSession(id: string): Promise<void> {
    await db.delete(adminSessions).where(eq(adminSessions.id, id));
  }

  async deleteExpiredSessions(): Promise<void> {
    const all = await db.select().from(adminSessions);
    const now = new Date();
    for (const session of all) {
      if (session.expiresAt < now) {
        await db.delete(adminSessions).where(eq(adminSessions.id, session.id));
      }
    }
  }
}

export const storage = new DatabaseStorage();
