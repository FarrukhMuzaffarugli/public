import { Router } from "express";
import { addToCart, getCart, removeFromCart } from "../controllers/cartController";
import { requireAuth } from "../middleware/requireAuth";

const router = Router();

router.get("/", requireAuth, getCart);
router.post("/add", requireAuth, addToCart);
router.post("/remove", requireAuth, removeFromCart);

export default router;
