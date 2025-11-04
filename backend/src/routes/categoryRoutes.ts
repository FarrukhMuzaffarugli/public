import { Router } from "express";
import {
  createCategory,
  deleteCategory,
  listCategories,
} from "../controllers/categoryController";
import { requireAuth } from "../middleware/requireAuth";
import { requireRole } from "../middleware/requireRole";

const router = Router();

router.get("/", listCategories);
router.post("/", requireAuth, requireRole("admin"), createCategory);
router.delete("/:id", requireAuth, requireRole("admin"), deleteCategory);

export default router;
