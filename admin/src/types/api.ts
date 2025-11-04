export type UserAddress = {
  address_id: string;
  label?: string;
  full_name?: string;
  phone?: string;
  city?: string;
  district?: string;
  street?: string;
  is_default?: boolean;
};

export type User = {
  user_id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  roles: string[];
  addresses: UserAddress[];
  wishlist: string[];
  created_at: string;
  updated_at: string;
};

export type Category = {
  category_id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  icon: string | null;
  created_at: string;
};

export type ProductSale = {
  on: boolean;
  price?: number;
  starts_at?: string;
  ends_at?: string;
};

export type Product = {
  product_id: string;
  sku: string;
  name: string;
  brand?: string;
  category_id: string[];
  price: number;
  stock: number;
  status: "active" | "draft" | "archived";
  thumbnail?: string;
  thumbnail_key?: string;
  images: string[];
  image_keys?: string[];
  description?: string;
  sale: ProductSale;
  video_url?: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  product_id: string;
  name: string;
  qty: number;
  price: number;
  thumbnail: string;
};

export type Order = {
  order_id: string;
  user_id: string;
  items: OrderItem[];
  total_amount: number;
  payment_status: "pending" | "paid" | "failed";
  delivery_status: "preparing" | "shipping" | "delivered";
  address: Record<string, unknown>;
  created_at: string;
};

export type PaginatedResponse<T> = {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};
