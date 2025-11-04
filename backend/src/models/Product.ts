import { Schema, model, type Document } from "mongoose";

export interface ProductSale {
  on: boolean;
  price?: number;
  starts_at?: Date;
  ends_at?: Date;
}

export interface ProductDocument extends Document {
  product_id: string;
  sku: string;
  name: string;
  brand?: string;
  category_id: string[];
  price: number;
  stock: number;
  status: "active" | "draft" | "archived";
  thumbnail?: string;
  images: string[];
  description?: string;
  sale: ProductSale;
  video_url?: string | null;
  created_at: Date;
  updated_at: Date;
}

const saleSchema = new Schema<ProductSale>(
  {
    on: { type: Boolean, default: false },
    price: { type: Number },
    starts_at: { type: Date },
    ends_at: { type: Date },
  },
  { _id: false }
);

const productSchema = new Schema<ProductDocument>(
  {
    product_id: { type: String, required: true, unique: true, index: true },
    sku: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    brand: { type: String },
    category_id: { type: [String], default: [] },
    price: { type: Number, required: true },
    stock: { type: Number, required: true },
    status: {
      type: String,
      required: true,
      enum: ["active", "draft", "archived"],
      default: "draft",
    },
    thumbnail: { type: String },
    images: { type: [String], default: [] },
    description: { type: String },
    sale: { type: saleSchema, default: () => ({ on: false }) },
    video_url: { type: String, default: null },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

export const ProductModel = model<ProductDocument>("Product", productSchema);
