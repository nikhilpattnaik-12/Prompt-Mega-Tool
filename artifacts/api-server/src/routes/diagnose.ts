import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, farmPlotsTable, cropDiagnosticsTable } from "@workspace/db";
import { RunDiagnosisBody, RunDiagnosisResponse } from "@workspace/api-zod";
import { generateDiagnosticResult } from "../lib/gemini";
import { z } from "zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const DiagnosticAiSchema = z.object({
  condition_detected: z.string().min(1),
  confidence_score: z.number().min(0).max(1),
  severity_level: z.enum(["Healthy", "Low", "Medium", "High", "Critical"]),
  symptoms: z.array(z.string()),
  treatment_chemical: z.array(
    z.object({
      product_name: z.string(),
      dosage: z.string(),
      application_method: z.string(),
    })
  ),
  treatment_organic: z.array(
    z.object({
      solution_name: z.string(),
      preparation: z.string(),
      frequency: z.string(),
    })
  ),
  preventative_measures: z.array(z.string()),
});

router.post("/diagnose", async (req, res): Promise<void> => {
  const parsed = RunDiagnosisBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { crop_name, image_base64, image_mime_type, notes, plot_id } = parsed.data;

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

  req.log.info({ crop_name, plot_id }, "Running crop diagnosis");

  let rawText: string;
  try {
    rawText = await generateDiagnosticResult(crop_name, image_base64, image_mime_type, notes ?? undefined);
  } catch (err) {
    req.log.error({ err }, "Gemini API error during diagnosis");
    res.status(500).json({ error: "AI diagnostic service unavailable. Please try again." });
    return;
  }

  let aiData: z.infer<typeof DiagnosticAiSchema>;
  try {
    const rawJson = JSON.parse(rawText);
    aiData = DiagnosticAiSchema.parse(rawJson);
  } catch (err) {
    logger.error({ err, rawText }, "Failed to parse/validate Gemini diagnostic response");
    res.status(500).json({ error: "AI returned an invalid response format. Please try again." });
    return;
  }

  const [record] = await db
    .insert(cropDiagnosticsTable)
    .values({
      plotId: plot_id ?? null,
      cropName: crop_name,
      imageUrl: null,
      conditionDetected: aiData.condition_detected,
      confidenceScore: String(aiData.confidence_score),
      severityLevel: aiData.severity_level,
      symptoms: aiData.symptoms,
      treatmentChemical: aiData.treatment_chemical,
      treatmentOrganic: aiData.treatment_organic,
      preventativeMeasures: aiData.preventative_measures,
      rawAiResponse: aiData,
    })
    .returning();

  res.status(201).json(
    RunDiagnosisResponse.parse({
      id: record.id,
      plot_id: record.plotId,
      crop_name: record.cropName,
      image_url: record.imageUrl,
      condition_detected: record.conditionDetected,
      confidence_score: Number(record.confidenceScore),
      severity_level: record.severityLevel,
      symptoms: record.symptoms,
      treatment_chemical: record.treatmentChemical,
      treatment_organic: record.treatmentOrganic,
      preventative_measures: record.preventativeMeasures,
      created_at: record.createdAt.toISOString(),
    })
  );
});

export default router;
