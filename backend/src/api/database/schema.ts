import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

/**
 * You can write your custom database schema here.
 * Use this file for also re-exporting any generated schema for drizzle to generate proper migrations.
 */

// Example: Saved analyses table if you want to store scans in the future
export const analyses = sqliteTable("analyses", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand"),
  category: text("category"),
  score: real("score"),
  verdict: text("verdict"),
  imageUrl: text("image_url"),
  createdAt: integer("created_at").notNull(),
});
