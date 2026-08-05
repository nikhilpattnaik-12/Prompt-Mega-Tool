import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, farmPlotsTable } from "@workspace/db";
import {
  CreatePlotBody,
  GetPlotParams,
  GetPlotResponse,
  CreatePlotResponse,
  ListPlotsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/plots", async (_req, res): Promise<void> => {
  const plots = await db
    .select()
    .from(farmPlotsTable)
    .orderBy(farmPlotsTable.createdAt);

  const serialized = plots.map((p) => ({
    ...p,
    size_acres: Number(p.sizeAcres),
    created_at: p.createdAt.toISOString(),
  }));

  res.json(ListPlotsResponse.parse(serialized));
});

router.post("/plots", async (req, res): Promise<void> => {
  const parsed = CreatePlotBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { name, location, size_acres, soil_type } = parsed.data;

  const [plot] = await db
    .insert(farmPlotsTable)
    .values({ name, location, sizeAcres: String(size_acres), soilType: soil_type })
    .returning();

  res.status(201).json(
    CreatePlotResponse.parse({
      ...plot,
      size_acres: Number(plot.sizeAcres),
      created_at: plot.createdAt.toISOString(),
    })
  );
});

router.get("/plots/:plotId", async (req, res): Promise<void> => {
  const params = GetPlotParams.safeParse(req.params);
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

  res.json(
    GetPlotResponse.parse({
      ...plot,
      size_acres: Number(plot.sizeAcres),
      created_at: plot.createdAt.toISOString(),
    })
  );
});

export default router;
