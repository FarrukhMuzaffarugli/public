import { Router } from "express";
import { presign } from "../controllers/uploadController";
import { requireAuth } from "../middleware/requireAuth";
import { requireRole } from "../middleware/requireRole";

const router = Router();

router.post("/presign", requireAuth, requireRole("admin"), presign);

export default router;
