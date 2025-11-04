import type { ProductDocument } from "../models/Product";
import type { CategoryDocument } from "../models/Category";
import type { OrderDocument } from "../models/Order";
import type { UserDocument } from "../models/User";
import { cdnUrl } from "./cdn";

export const mapProduct = (doc: ProductDocument) => ({
  product_id: doc.product_id,
  sku: doc.sku,
  name: doc.name,
  brand: doc.brand,
  category_id: doc.category_id,
  price: doc.price,
  stock: doc.stock,
  status: doc.status,
  thumbnail: doc.thumbnail ? cdnUrl(doc.thumbnail) : undefined,
  thumbnail_key: doc.thumbnail,
  images: doc.images.map((key) => cdnUrl(key)),
  image_keys: doc.images,
  description: doc.description,
  sale: doc.sale,
  video_url: doc.video_url,
  created_at: doc.created_at,
  updated_at: doc.updated_at,
});

export const mapCategory = (doc: CategoryDocument) => ({
  category_id: doc.category_id,
  name: doc.name,
  slug: doc.slug,
  parent_id: doc.parent_id,
  icon: doc.icon,
  created_at: doc.created_at,
});

export const mapOrder = (doc: OrderDocument) => ({
  order_id: doc.order_id,
  user_id: doc.user_id,
  items: doc.items,
  total_amount: doc.total_amount,
  payment_status: doc.payment_status,
  delivery_status: doc.delivery_status,
  address: doc.address,
  created_at: doc.created_at,
});

export const mapUser = (doc: UserDocument) => ({
  user_id: doc.user_id,
  name: doc.name,
  email: doc.email,
  phone: doc.phone,
  avatar: doc.avatar ? cdnUrl(doc.avatar) : undefined,
  roles: doc.roles,
  addresses: doc.addresses,
  wishlist: doc.wishlist,
  created_at: doc.created_at,
  updated_at: doc.updated_at,
});
