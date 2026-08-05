import { Router, type IRouter } from "express";
import { desc, sql } from "drizzle-orm";
import {
  db,
  farmPlotsTable,
  cropDiagnosticsTable,
  cropAdvisoriesTable,
} from "@workspace/db";
import { GetDashboardStatsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats", async (_req, res): Promise<void> => {
  const [
    [plotsCount],
    [diagnosticsCount],
    [advisoriesCount],
    recentDiagnostics,
    recentAdvisories,
    severityRows,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(farmPlotsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(cropDiagnosticsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(cropAdvisoriesTable),
    db
      .select()
      .from(cropDiagnosticsTable)
      .orderBy(desc(cropDiagnosticsTable.createdAt))
      .limit(5),
    db
      .select()
      .from(cropAdvisoriesTable)
      .orderBy(desc(cropAdvisoriesTable.createdAt))
      .limit(5),
    db
      .select({
        severity_level: cropDiagnosticsTable.severityLevel,
        count: sql<number>`count(*)::int`,
      })
      .from(cropDiagnosticsTable)
      .groupBy(cropDiagnosticsTable.severityLevel),
  ]);

  const serializedDiagnostics = recentDiagnostics.map((d) => ({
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

  const serializedAdvisories = recentAdvisories.map((a) => ({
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
    GetDashboardStatsResponse.parse({
      total_plots: plotsCount?.count ?? 0,
      total_diagnostics: diagnosticsCount?.count ?? 0,
      total_advisories: advisoriesCount?.count ?? 0,
      recent_diagnostics: serializedDiagnostics,
      recent_advisories: serializedAdvisories,
      severity_breakdown: severityRows,
    })
  );
});

export default router;
