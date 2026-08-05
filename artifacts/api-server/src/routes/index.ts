import { Router, type IRouter } from "express";
import healthRouter from "./health";
import plotsRouter from "./plots";
import diagnoseRouter from "./diagnose";
import advisoryRouter from "./advisory";
import historyRouter from "./history";
import diagnosticsRouter from "./diagnostics";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(plotsRouter);
router.use(diagnoseRouter);
router.use(advisoryRouter);
router.use(historyRouter);
router.use(diagnosticsRouter);
router.use(statsRouter);

export default router;
