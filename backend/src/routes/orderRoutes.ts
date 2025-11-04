import { Router } from "express";
import { createOrder, getMyOrders, listOrders, updateOrder } from "../controllers/orderController";
import { requireAuth } from "../middleware/requireAuth";
import { requireRole } from "../middleware/requireRole";

const router = Router();

router.get("/", requireAuth, requireRole("admin"), listOrders);
router.post("/", requireAuth, createOrder);
router.get("/me", requireAuth, getMyOrders);
router.put("/:id", requireAuth, requireRole("admin"), updateOrder);

export default router;
