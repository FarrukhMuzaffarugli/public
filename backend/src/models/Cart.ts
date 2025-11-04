import { Schema, model, type Document } from "mongoose";

export interface CartItem {
  product_id: string;
  qty: number;
  price: number;
}

export interface CartDocument extends Document {
  user_id: string;
  items: CartItem[];
  total: number;
  updated_at: Date;
}

const cartItemSchema = new Schema<CartItem>(
  {
    product_id: { type: String, required: true },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const cartSchema = new Schema<CartDocument>(
  {
    user_id: { type: String, required: true, unique: true, index: true },
    items: { type: [cartItemSchema], default: [] },
    total: { type: Number, default: 0 },
  },
  {
    timestamps: { createdAt: false, updatedAt: "updated_at" },
  }
);

export const CartModel = model<CartDocument>("Cart", cartSchema);
