import { Router } from "express";
import { listUsers } from "../controllers/userController";
import { requireAuth } from "../middleware/requireAuth";
import { requireRole } from "../middleware/requireRole";

const router = Router();

router.get("/", requireAuth, requireRole("admin"), listUsers);

export default router;
