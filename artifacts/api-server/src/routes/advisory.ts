import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, farmPlotsTable, cropAdvisoriesTable } from "@workspace/db";
import { RunAdvisoryBody, RunAdvisoryResponse } from "@workspace/api-zod";
import { generateAdvisoryResult } from "../lib/gemini";
import { z } from "zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const AdvisoryAiSchema = z.object({
  irrigation_schedule: z.object({
    frequency_days: z.number(),
    water_volume_liters_per_acre: z.number(),
    best_time_of_day: z.string(),
    notes: z.string(),
  }),
  fertilizer_plan: z.array(
    z.object({
      growth_phase: z.string(),
      fertilizer_type: z.string(),
      quantity_kg_per_acre: z.number(),
      timing_notes: z.string(),
    })
  ),
  climate_risks: z.array(
    z.object({
      risk_factor: z.string(),
      mitigation_strategy: z.string(),
    })
  ),
  yield_optimizations: z.array(z.string()),
});

router.post("/advisory", async (req, res): Promise<void> => {
  const parsed = RunAdvisoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { crop_name, growth_stage, soil_data, field_size_acres, irrigation_method, plot_id } =
    parsed.data;

  // Validate plot exists if provided
  if (plot_id) {
    const [plot] = await db
      .select()
      .from(farmPlotsTable)
      .where(eq(farmPlotsTable.id, plot_id));
    if (!plot) {
      res.status(404).json({ error: "Plot not found" });
      return;
    }
  }

  req.log.info({ crop_name, growth_stage, plot_id }, "Generating crop advisory");

  let rawText: string;
  try {
    rawText = await generateAdvisoryResult({
      cropName: crop_name,
      growthStage: growth_stage,
      nitrogen: soil_data.nitrogen,
      phosphorus: soil_data.phosphorus,
      potassium: soil_data.potassium,
      ph: soil_data.ph,
      sizeAcres: field_size_acres,
      irrigationMethod: irrigation_method ?? undefined,
    });
  } catch (err) {
    req.log.error({ err }, "Gemini API error during advisory generation");
    res.status(500).json({ error: "AI advisory service unavailable. Please try again." });
    return;
  }

  let aiData: z.infer<typeof AdvisoryAiSchema>;
  try {
    const rawJson = JSON.parse(rawText);
    aiData = AdvisoryAiSchema.parse(rawJson);
  } catch (err) {
    logger.error({ err, rawText }, "Failed to parse/validate Gemini advisory response");
    res.status(500).json({ error: "AI returned an invalid response format. Please try again." });
    return;
  }

  const [record] = await db
    .insert(cropAdvisoriesTable)
    .values({
      plotId: plot_id ?? null,
      cropName: crop_name,
      growthStage: growth_stage,
      irrigationSchedule: aiData.irrigation_schedule,
      fertilizerPlan: aiData.fertilizer_plan,
      climateRisks: aiData.climate_risks,
      yieldOptimizations: aiData.yield_optimizations,
    })
    .returning();

  res.status(201).json(
    RunAdvisoryResponse.parse({
      id: record.id,
      plot_id: record.plotId,
      crop_name: record.cropName,
      growth_stage: record.growthStage,
      irrigation_schedule: record.irrigationSchedule,
      fertilizer_plan: record.fertilizerPlan,
      climate_risks: record.climateRisks,
      yield_optimizations: record.yieldOptimizations,
      created_at: record.createdAt.toISOString(),
    })
  );
});

export default router;
