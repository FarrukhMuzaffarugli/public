import { Schema, model, type Document } from "mongoose";

export interface CategoryDocument extends Document {
  category_id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  icon: string | null;
  created_at: Date;
}

const categorySchema = new Schema<CategoryDocument>(
  {
    category_id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    parent_id: { type: String, default: null },
    icon: { type: String, default: null },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
  }
);

export const CategoryModel = model<CategoryDocument>("Category", categorySchema);
