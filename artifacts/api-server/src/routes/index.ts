import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import storageRouter from "./storage";
import bizRouter from "./biz";
import facesRouter from "./faces";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(storageRouter);
router.use(bizRouter);
router.use(facesRouter);

export default router;
