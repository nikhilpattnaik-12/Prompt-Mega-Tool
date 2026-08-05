import { pgTable, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const farmPlotsTable = pgTable("farm_plots", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  location: text("location").notNull(),
  sizeAcres: numeric("size_acres", { precision: 10, scale: 2 }).notNull(),
  soilType: text("soil_type").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFarmPlotSchema = createInsertSchema(farmPlotsTable).omit({
  id: true,
  createdAt: true,
});

export type InsertFarmPlot = z.infer<typeof insertFarmPlotSchema>;
export type FarmPlot = typeof farmPlotsTable.$inferSelect;
