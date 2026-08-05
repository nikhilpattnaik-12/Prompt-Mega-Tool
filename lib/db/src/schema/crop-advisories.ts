import { pgTable, text, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const cropAdvisoriesTable = pgTable("crop_advisories", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  plotId: text("plot_id"),
  cropName: text("crop_name").notNull(),
  growthStage: text("growth_stage").notNull(),
  irrigationSchedule: jsonb("irrigation_schedule").notNull(),
  fertilizerPlan: jsonb("fertilizer_plan").notNull(),
  climateRisks: jsonb("climate_risks").notNull(),
  yieldOptimizations: jsonb("yield_optimizations").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCropAdvisorySchema = createInsertSchema(cropAdvisoriesTable).omit({
  id: true,
  createdAt: true,
});

export type InsertCropAdvisory = z.infer<typeof insertCropAdvisorySchema>;
export type CropAdvisory = typeof cropAdvisoriesTable.$inferSelect;
