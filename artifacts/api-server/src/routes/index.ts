import { Router, type IRouter } from "express";
import healthRouter from "./health";
import paymentsRouter from "./payments";
import eventsRouter from "./events";

const router: IRouter = Router();

router.use(healthRouter);
router.use(paymentsRouter);
router.use("/events", eventsRouter);

export default router;
