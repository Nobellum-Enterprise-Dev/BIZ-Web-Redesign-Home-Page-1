import { sql } from "drizzle-orm";
import { pgTable, text, serial, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const persons = pgTable("persons", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPersonSchema = createInsertSchema(persons).pick({ name: true });
export type InsertPerson = z.infer<typeof insertPersonSchema>;
export type Person = typeof persons.$inferSelect;

export const faces = pgTable("faces", {
  id: serial("id").primaryKey(),
  imageSrc: text("image_src").notNull(),
  faceIndex: integer("face_index").notNull(),
  boundingBox: jsonb("bounding_box").notNull(),
  descriptor: jsonb("descriptor").notNull(),
  personId: integer("person_id").references(() => persons.id),
  clusterId: integer("cluster_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertFaceSchema = createInsertSchema(faces).pick({
  imageSrc: true,
  faceIndex: true,
  boundingBox: true,
  descriptor: true,
});
export type InsertFace = z.infer<typeof insertFaceSchema>;
export type Face = typeof faces.$inferSelect;

export const contentItems = pgTable("content_items", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  status: text("status").notNull().default("draft"),
  date: text("date").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertContentItemSchema = createInsertSchema(contentItems).pick({
  type: true,
  title: true,
  body: true,
  status: true,
  date: true,
});
export type InsertContentItem = z.infer<typeof insertContentItemSchema>;
export type ContentItem = typeof contentItems.$inferSelect;

export const rejectedPairs = pgTable("rejected_pairs", {
  id: serial("id").primaryKey(),
  faceIdA: integer("face_id_a").notNull(),
  faceIdB: integer("face_id_b").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export type RejectedPair = typeof rejectedPairs.$inferSelect;
