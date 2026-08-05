import { Router, type IRouter } from "express";
import { desc } from "drizzle-orm";
import { db, cropDiagnosticsTable } from "@workspace/db";
import { ListDiagnosticsQueryParams, ListDiagnosticsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/diagnostics", async (req, res): Promise<void> => {
  const queryParsed = ListDiagnosticsQueryParams.safeParse(req.query);
  const limit = queryParsed.success && queryParsed.data.limit ? Number(queryParsed.data.limit) : 20;

  const diagnostics = await db
    .select()
    .from(cropDiagnosticsTable)
    .orderBy(desc(cropDiagnosticsTable.createdAt))
    .limit(limit);

  const serialized = diagnostics.map((d) => ({
    id: d.id,
    plot_id: d.plotId,
    crop_name: d.cropName,
    image_url: d.imageUrl,
    condition_detected: d.conditionDetected,
    confidence_score: Number(d.confidenceScore),
    severity_level: d.severityLevel,
    symptoms: d.symptoms,
    treatment_chemical: d.treatmentChemical,
    treatment_organic: d.treatmentOrganic,
    preventative_measures: d.preventativeMeasures,
    created_at: d.createdAt.toISOString(),
  }));

  res.json(ListDiagnosticsResponse.parse(serialized));
});

export default router;
