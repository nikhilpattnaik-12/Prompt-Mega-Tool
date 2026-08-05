import { pgTable, text, numeric, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const cropDiagnosticsTable = pgTable("crop_diagnostics", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  plotId: text("plot_id"),
  cropName: text("crop_name").notNull(),
  imageUrl: text("image_url"),
  conditionDetected: text("condition_detected").notNull(),
  confidenceScore: numeric("confidence_score", { precision: 5, scale: 2 }).notNull(),
  severityLevel: text("severity_level").notNull(),
  symptoms: jsonb("symptoms").notNull(),
  treatmentChemical: jsonb("treatment_chemical").notNull(),
  treatmentOrganic: jsonb("treatment_organic").notNull(),
  preventativeMeasures: jsonb("preventative_measures").notNull(),
  rawAiResponse: jsonb("raw_ai_response").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCropDiagnosticSchema = createInsertSchema(cropDiagnosticsTable).omit({
  id: true,
  createdAt: true,
});

export type InsertCropDiagnostic = z.infer<typeof insertCropDiagnosticSchema>;
export type CropDiagnostic = typeof cropDiagnosticsTable.$inferSelect;
