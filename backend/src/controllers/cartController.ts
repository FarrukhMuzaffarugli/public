import type { Request, Response, NextFunction } from "express";
import createHttpError from "http-errors";
import { z } from "zod";
import { CartModel } from "../models/Cart";
import { ProductModel } from "../models/Product";

const cartModifySchema = z.object({
  product_id: z.string().min(1),
  qty: z.number().int().positive().optional(),
});

const mapCart = (
  cart: {
    user_id: string;
    items: { product_id: string; qty: number; price: number }[];
    total: number;
    updated_at?: Date;
  }
) => ({
  user_id: cart.user_id,
  items: cart.items,
  total: cart.total,
  updated_at: cart.updated_at ?? new Date(),
});

const computeTotal = (items: { price: number; qty: number }[]) =>
  items.reduce((sum, item) => sum + item.price * item.qty, 0);

export const getCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.auth?.id;
    if (!userId) {
      throw createHttpError(401, "Unauthorized");
    }

    const cart = await CartModel.findOne({ user_id: userId });
    if (!cart) {
      return res.json({ user_id: userId, items: [], total: 0 });
    }

    res.json(mapCart(cart));
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.auth?.id;
    if (!userId) {
      throw createHttpError(401, "Unauthorized");
    }

    const { product_id, qty = 1 } = cartModifySchema.parse(req.body);

    const product = await ProductModel.findOne({ product_id });
    if (!product) {
      throw createHttpError(404, "Product not found");
    }

    const cart = await CartModel.findOne({ user_id: userId });

    const existingQty = cart?.items.find((item) => item.product_id === product_id)?.qty ?? 0;

    if (product.stock < qty + existingQty) {
      throw createHttpError(400, "Insufficient stock");
    }

    const price = product.sale?.on && product.sale.price ? product.sale.price : product.price;

    if (!cart) {
      const newCart = await CartModel.create({
        user_id: userId,
        items: [{ product_id, qty, price }],
        total: price * qty,
      });
      return res.status(201).json(mapCart(newCart));
    }

    const itemIndex = cart.items.findIndex((item) => item.product_id === product_id);
    if (itemIndex >= 0) {
      cart.items[itemIndex].qty += qty;
      cart.items[itemIndex].price = price;
    } else {
      cart.items.push({ product_id, qty, price });
    }

    cart.total = computeTotal(cart.items);
    await cart.save();

    res.json(mapCart(cart));
  } catch (error) {
    next(error);
  }
};

export const removeFromCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.auth?.id;
    if (!userId) {
      throw createHttpError(401, "Unauthorized");
    }

    const { product_id } = cartModifySchema.parse(req.body);

    const cart = await CartModel.findOne({ user_id: userId });
    if (!cart) {
      throw createHttpError(404, "Cart not found");
    }

    cart.items = cart.items.filter((item) => item.product_id !== product_id);
    cart.total = computeTotal(cart.items);
    await cart.save();

    res.json(mapCart(cart));
  } catch (error) {
    next(error);
  }
};
