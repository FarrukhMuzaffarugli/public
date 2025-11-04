import { Schema, model, type Document } from "mongoose";

export interface OrderItem {
  product_id: string;
  name: string;
  qty: number;
  price: number;
  thumbnail: string;
}

export interface OrderDocument extends Document {
  order_id: string;
  user_id: string;
  items: OrderItem[];
  total_amount: number;
  payment_status: "pending" | "paid" | "failed";
  delivery_status: "preparing" | "shipping" | "delivered";
  address: Record<string, unknown>;
  created_at: Date;
}

const orderItemSchema = new Schema<OrderItem>(
  {
    product_id: { type: String, required: true },
    name: { type: String, required: true },
    qty: { type: Number, required: true },
    price: { type: Number, required: true },
    thumbnail: { type: String, required: true },
  },
  { _id: false }
);

const orderSchema = new Schema<OrderDocument>(
  {
    order_id: { type: String, required: true, unique: true, index: true },
    user_id: { type: String, required: true, index: true },
    items: { type: [orderItemSchema], required: true },
    total_amount: { type: Number, required: true },
    payment_status: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
      required: true,
    },
    delivery_status: {
      type: String,
      enum: ["preparing", "shipping", "delivered"],
      default: "preparing",
      required: true,
    },
    address: { type: Schema.Types.Mixed, required: true },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
  }
);

export const OrderModel = model<OrderDocument>("Order", orderSchema);
