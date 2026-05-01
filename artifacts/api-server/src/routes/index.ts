import { Router, type IRouter } from "express";
import healthRouter from "./health";
import paymentsRouter from "./payments";
import eventsRouter from "./events";
import adminAuthRouter from "./admin-auth";

const router: IRouter = Router();

router.use(healthRouter);
router.use(paymentsRouter);
router.use("/events", eventsRouter);
router.use("/admin/auth", adminAuthRouter);

export default router;
