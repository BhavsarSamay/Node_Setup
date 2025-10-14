import express from "express";
import adminRoutes from "./admin.routes.js";
import cmsRoutes from "./cms.routes.js";

const router = express.Router();

router.use("/", adminRoutes);
router.use("/cms", cmsRoutes);

export default router;