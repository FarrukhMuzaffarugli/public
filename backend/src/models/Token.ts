import { Schema, model, type Document } from "mongoose";

export interface TokenDocument extends Document {
  user_id: string;
  token: string;
  expires_at: Date;
  createdAt: Date;
  updatedAt: Date;
}

const tokenSchema = new Schema<TokenDocument>(
  {
    user_id: { type: String, required: true, index: true },
    token: { type: String, required: true, unique: true },
    expires_at: { type: Date, required: true },
  },
  {
    timestamps: true,
  }
);

export const TokenModel = model<TokenDocument>("Token", tokenSchema);
