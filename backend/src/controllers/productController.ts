import type { Request, Response, NextFunction } from "express";
import createHttpError from "http-errors";
import { z } from "zod";
import { ProductModel } from "../models/Product";
import { createId } from "../utils/id";
import { mapProduct } from "../utils/mappers";

const productSaleSchema = z
  .object({
    on: z.boolean(),
    price: z.number().positive().optional(),
    starts_at: z.string().datetime().optional(),
    ends_at: z.string().datetime().optional(),
  })
  .partial({ price: true, starts_at: true, ends_at: true })
  .refine((sale) => sale.on === false || sale.price !== undefined, {
    message: "Sale price is required when sale is on",
    path: ["price"],
  });

type ProductSaleInput = z.infer<typeof productSaleSchema> | undefined;

const normalizeSale = (sale: ProductSaleInput) => {
  if (!sale) {
    return { on: false };
  }

  return {
    ...sale,
    starts_at: sale.starts_at ? new Date(sale.starts_at) : undefined,
    ends_at: sale.ends_at ? new Date(sale.ends_at) : undefined,
  };
};

const createProductSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  brand: z.string().optional(),
  category_id: z.array(z.string()).default([]),
  price: z.number().nonnegative(),
  stock: z.number().int().nonnegative(),
  status: z.enum(["active", "draft", "archived"]).default("draft"),
  thumbnail: z.string().optional(),
  images: z.array(z.string()).default([]),
  description: z.string().optional(),
  sale: productSaleSchema.default({ on: false }),
  video_url: z.string().url().nullable().optional(),
});

const updateProductSchema = createProductSchema.partial();

export const listProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q, brand, cat, page = "1", limit = "12" } = req.query;
    const filters: Record<string, unknown> = {};

    if (q && typeof q === "string") {
      filters.name = { $regex: q, $options: "i" };
    }

    if (brand && typeof brand === "string") {
      filters.brand = brand;
    }

    if (cat && typeof cat === "string") {
      filters.category_id = cat;
    }

    const pageNumber = Math.max(Number(page) || 1, 1);
    const limitNumber = Math.max(Number(limit) || 12, 1);

    const [items, count] = await Promise.all([
      ProductModel.find(filters)
        .sort({ created_at: -1 })
        .skip((pageNumber - 1) * limitNumber)
        .limit(limitNumber),
      ProductModel.countDocuments(filters),
    ]);

    res.json({
      data: items.map(mapProduct),
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total: count,
        pages: Math.ceil(count / limitNumber) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await ProductModel.findOne({ product_id: req.params.id });
    if (!product) {
      throw createHttpError(404, "Product not found");
    }
    res.json(mapProduct(product));
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = createProductSchema.parse(req.body);

    const existingSku = await ProductModel.findOne({ sku: payload.sku });
    if (existingSku) {
      throw createHttpError(409, "SKU already in use");
    }

    const product = await ProductModel.create({
      ...payload,
      images: payload.images ?? [],
      product_id: createId(),
      sale: normalizeSale(payload.sale),
    });

    res.status(201).json(mapProduct(product));
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = updateProductSchema.parse(req.body);

    if (payload.sku) {
      const existing = await ProductModel.findOne({
        sku: payload.sku,
        product_id: { $ne: req.params.id },
      });
      if (existing) {
        throw createHttpError(409, "SKU already in use");
      }
    }

    const updateData: Record<string, unknown> = Object.fromEntries(
      Object.entries(payload).filter(([, value]) => value !== undefined)
    );
    if (payload.sale !== undefined) {
      updateData.sale = normalizeSale(payload.sale);
    }

    const product = await ProductModel.findOneAndUpdate(
      { product_id: req.params.id },
      updateData,
      { new: true }
    );

    if (!product) {
      throw createHttpError(404, "Product not found");
    }

    res.json(mapProduct(product));
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await ProductModel.findOneAndDelete({ product_id: req.params.id });
    if (!product) {
      throw createHttpError(404, "Product not found");
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
