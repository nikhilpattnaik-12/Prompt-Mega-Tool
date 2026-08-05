import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, farmPlotsTable, cropDiagnosticsTable, cropAdvisoriesTable } from "@workspace/db";
import { GetPlotHistoryParams, GetPlotHistoryResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/history/:plotId", async (req, res): Promise<void> => {
  const params = GetPlotHistoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [plot] = await db
    .select()
    .from(farmPlotsTable)
    .where(eq(farmPlotsTable.id, params.data.plotId));

  if (!plot) {
    res.status(404).json({ error: "Plot not found" });
    return;
  }

  const [diagnostics, advisories] = await Promise.all([
    db
      .select()
      .from(cropDiagnosticsTable)
      .where(eq(cropDiagnosticsTable.plotId, params.data.plotId))
      .orderBy(desc(cropDiagnosticsTable.createdAt)),
    db
      .select()
      .from(cropAdvisoriesTable)
      .where(eq(cropAdvisoriesTable.plotId, params.data.plotId))
      .orderBy(desc(cropAdvisoriesTable.createdAt)),
  ]);

  const serializedPlot = {
    ...plot,
    size_acres: Number(plot.sizeAcres),
    created_at: plot.createdAt.toISOString(),
  };

  const serializedDiagnostics = diagnostics.map((d) => ({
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

  const serializedAdvisories = advisories.map((a) => ({
    id: a.id,
    plot_id: a.plotId,
    crop_name: a.cropName,
    growth_stage: a.growthStage,
    irrigation_schedule: a.irrigationSchedule,
    fertilizer_plan: a.fertilizerPlan,
    climate_risks: a.climateRisks,
    yield_optimizations: a.yieldOptimizations,
    created_at: a.createdAt.toISOString(),
  }));

  res.json(
    GetPlotHistoryResponse.parse({
      plot: serializedPlot,
      diagnostics: serializedDiagnostics,
      advisories: serializedAdvisories,
    })
  );
});

export default router;
