import type { Request, Response, NextFunction } from "express";
import createHttpError from "http-errors";
import { z } from "zod";
import { CartModel } from "../models/Cart";
import { OrderModel } from "../models/Order";
import { ProductModel } from "../models/Product";
import { createId } from "../utils/id";
import { mapOrder } from "../utils/mappers";
import { cdnUrl } from "../utils/cdn";

const createOrderSchema = z.object({
  address: z.record(z.string(), z.unknown()),
});

const updateOrderSchema = z.object({
  payment_status: z.enum(["pending", "paid", "failed"]).optional(),
  delivery_status: z.enum(["preparing", "shipping", "delivered"]).optional(),
});

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.auth?.id;
    if (!userId) {
      throw createHttpError(401, "Unauthorized");
    }

    const { address } = createOrderSchema.parse(req.body);

    const cart = await CartModel.findOne({ user_id: userId });
    if (!cart || cart.items.length === 0) {
      throw createHttpError(400, "Cart is empty");
    }

    const productIds = cart.items.map((item) => item.product_id);
    const products = await ProductModel.find({ product_id: { $in: productIds } });
    const productMap = new Map(products.map((product) => [product.product_id, product]));

    const orderItems = cart.items.map((item) => {
      const product = productMap.get(item.product_id);
      if (!product) {
        throw createHttpError(400, `Product ${item.product_id} no longer available`);
      }

      return {
        product_id: product.product_id,
        name: product.name,
        qty: item.qty,
        price: item.price,
        thumbnail: product.thumbnail ? cdnUrl(product.thumbnail) : "",
      };
    });

    const total = cart.items.reduce((sum, item) => sum + item.price * item.qty, 0);

    const order = await OrderModel.create({
      order_id: createId(),
      user_id: userId,
      items: orderItems,
      total_amount: total,
      payment_status: "pending",
      delivery_status: "preparing",
      address,
    });

    await CartModel.deleteOne({ user_id: userId });

    res.status(201).json(mapOrder(order));
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.auth?.id;
    if (!userId) {
      throw createHttpError(401, "Unauthorized");
    }

    const orders = await OrderModel.find({ user_id: userId }).sort({ created_at: -1 });
    res.json(orders.map(mapOrder));
  } catch (error) {
    next(error);
  }
};

export const listOrders = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const orders = await OrderModel.find().sort({ created_at: -1 });
    res.json(orders.map(mapOrder));
  } catch (error) {
    next(error);
  }
};

export const updateOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = updateOrderSchema.parse(req.body);

    if (!payload.payment_status && !payload.delivery_status) {
      throw createHttpError(400, "No fields to update");
    }

    const order = await OrderModel.findOneAndUpdate(
      { order_id: req.params.id },
      payload,
      { new: true }
    );

    if (!order) {
      throw createHttpError(404, "Order not found");
    }

    res.json(mapOrder(order));
  } catch (error) {
    next(error);
  }
};
