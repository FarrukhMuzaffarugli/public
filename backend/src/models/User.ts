import { Schema, model, type Document } from "mongoose";

export interface Address {
  address_id: string;
  label?: string;
  full_name?: string;
  phone?: string;
  city?: string;
  district?: string;
  street?: string;
  is_default?: boolean;
}

export interface UserDocument extends Document {
  user_id: string;
  name: string;
  email: string;
  password: string;
  phone?: string;
  avatar?: string;
  roles: string[];
  addresses: Address[];
  wishlist: string[];
  created_at: Date;
  updated_at: Date;
}

const addressSchema = new Schema<Address>(
  {
    address_id: { type: String, required: true },
    label: { type: String },
    full_name: { type: String },
    phone: { type: String },
    city: { type: String },
    district: { type: String },
    street: { type: String },
    is_default: { type: Boolean, default: false },
  },
  { _id: false }
);

const userSchema = new Schema<UserDocument>(
  {
    user_id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    password: { type: String, required: true },
    phone: { type: String },
    avatar: { type: String },
    roles: { type: [String], default: ["user"], index: true },
    addresses: { type: [addressSchema], default: [] },
    wishlist: { type: [String], default: [] },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

export const UserModel = model<UserDocument>("User", userSchema);
