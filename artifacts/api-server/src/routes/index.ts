import { Router, type IRouter } from "express";
import healthRouter from "./health";
import bizRouter from "./biz";

const router: IRouter = Router();

router.use(healthRouter);
router.use(bizRouter);

export default router;
