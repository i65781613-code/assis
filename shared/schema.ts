import { pgTable, text, serial, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  role: text("role").notNull(),
  content: text("content").notNull(),
});

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  apiKey: text("api_key").default("").notNull(),
  apiUrl: text("api_url").default("https://api.openai.com/v1").notNull(),
  systemPrompt: text("system_prompt").default("Вы - эксперт по OSINT ресурсам, облачным хранилищам, FTP-серверам и утечкам данных.").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
});

export const insertMessageSchema = createInsertSchema(messages).omit({ id: true });
export const insertSettingsSchema = createInsertSchema(settings).omit({ id: true });

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Settings = typeof settings.$inferSelect;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
