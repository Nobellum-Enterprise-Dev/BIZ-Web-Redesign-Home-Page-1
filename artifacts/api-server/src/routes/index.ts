import { Router, type IRouter } from "express";
import healthRouter from "./health";
import bizRouter from "./biz";
import facesRouter from "./faces";

const router: IRouter = Router();

router.use(healthRouter);
router.use(bizRouter);
router.use(facesRouter);

export default router;
