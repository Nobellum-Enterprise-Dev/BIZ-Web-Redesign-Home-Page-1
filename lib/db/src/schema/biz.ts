import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const bizUsers = pgTable("biz_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertBizUserSchema = createInsertSchema(bizUsers).pick({
  username: true,
  password: true,
});
export type InsertBizUser = z.infer<typeof insertBizUserSchema>;
export type BizUser = typeof bizUsers.$inferSelect;

export const adminUsers = pgTable("admin_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
});

export const insertAdminUserSchema = createInsertSchema(adminUsers).pick({
  username: true,
  passwordHash: true,
});
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
export type AdminUser = typeof adminUsers.$inferSelect;

export const siteContent = pgTable("site_content", {
  id: text("id").primaryKey(),
  draft: jsonb("draft"),
  published: jsonb("published"),
});

export const insertSiteContentSchema = createInsertSchema(siteContent);
export type InsertSiteContent = z.infer<typeof insertSiteContentSchema>;
export type SiteContent = typeof siteContent.$inferSelect;

export const galleryImages = pgTable("gallery_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  objectPath: text("object_path"),
  alt: text("alt").notNull().default(""),
  caption: text("caption").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  uploadedAt: timestamp("uploaded_at").notNull().default(sql`now()`),
});

export const insertGalleryImageSchema = createInsertSchema(galleryImages).pick({
  filename: true,
  alt: true,
  caption: true,
  sortOrder: true,
});
export type InsertGalleryImage = z.infer<typeof insertGalleryImageSchema>;
export type GalleryImage = typeof galleryImages.$inferSelect;

export const adminSessions = pgTable("admin_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  expiresAt: timestamp("expires_at").notNull(),
});

export const insertAdminSessionSchema = createInsertSchema(adminSessions).pick({
  userId: true,
  expiresAt: true,
});
export type InsertAdminSession = z.infer<typeof insertAdminSessionSchema>;
export type AdminSession = typeof adminSessions.$inferSelect;

export const subscribers = pgTable("subscribers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  subscribedAt: timestamp("subscribed_at").notNull().default(sql`now()`),
});

export const insertSubscriberSchema = createInsertSchema(subscribers)
  .pick({ email: true })
  .extend({ email: z.string().email() });
export type InsertSubscriber = z.infer<typeof insertSubscriberSchema>;
export type Subscriber = typeof subscribers.$inferSelect;

export const formFieldSchema = z
  .object({
    id: z.string().min(1),
    label: z.string().min(1),
    type: z.enum([
      "short_text",
      "long_text",
      "email",
      "number",
      "single_select",
      "multi_select",
      "checkbox",
    ]),
    required: z.boolean().default(false),
    options: z.array(z.string()).optional(),
  })
  .superRefine((field, ctx) => {
    if (field.type === "single_select" || field.type === "multi_select") {
      if (!field.options || field.options.length === 0) {
        ctx.addIssue({
          code: "custom",
          message: "Select fields require at least one option",
          path: ["options"],
        });
      }
    }
  });
export type FormField = z.infer<typeof formFieldSchema>;

export const formFieldsSchema = z.array(formFieldSchema);

export const forms = pgTable("forms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull().default(""),
  description: text("description").notNull().default(""),
  coverObjectPath: text("cover_object_path"),
  fields: jsonb("fields").notNull().default(sql`'[]'::jsonb`),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

export const formUpsertSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().default(""),
  coverObjectPath: z.string().nullable().optional(),
  fields: formFieldsSchema.default([]),
});
export type FormUpsert = z.infer<typeof formUpsertSchema>;
export type FormRow = typeof forms.$inferSelect;

export const formSubmissions = pgTable("form_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  formId: varchar("form_id")
    .notNull()
    .references(() => forms.id, { onDelete: "cascade" }),
  data: jsonb("data").notNull().default(sql`'{}'::jsonb`),
  submitterEmail: text("submitter_email"),
  submitterIp: text("submitter_ip"),
  submittedAt: timestamp("submitted_at").notNull().default(sql`now()`),
});
export type FormSubmission = typeof formSubmissions.$inferSelect;
