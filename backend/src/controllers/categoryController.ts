import type { Request, Response, NextFunction } from "express";
import createHttpError from "http-errors";
import { z } from "zod";
import { CategoryModel } from "../models/Category";
import { createId } from "../utils/id";
import { mapCategory } from "../utils/mappers";

const createCategorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  parent_id: z.string().nullable().optional().default(null),
  icon: z.string().nullable().optional().default(null),
});

export const listCategories = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await CategoryModel.find().sort({ created_at: -1 });
    res.json(categories.map(mapCategory));
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = createCategorySchema.parse(req.body);

    const existing = await CategoryModel.findOne({ slug: payload.slug });
    if (existing) {
      throw createHttpError(409, "Category slug already exists");
    }

    const category = await CategoryModel.create({
      category_id: createId(),
      name: payload.name,
      slug: payload.slug,
      parent_id: payload.parent_id ?? null,
      icon: payload.icon ?? null,
    });

    res.status(201).json(mapCategory(category));
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = await CategoryModel.findOneAndDelete({ category_id: req.params.id });
    if (!category) {
      throw createHttpError(404, "Category not found");
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
