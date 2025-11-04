import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { api } from "../lib/api";
import type { Category, Order, PaginatedResponse, Product, User } from "../types/api";
import { StatCard } from "../components/StatCard";

type DashboardData = {
  products: PaginatedResponse<Product>;
  orders: Order[];
  categories: Category[];
  users: User[];
};

const formatCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const fetchDashboardData = async (): Promise<DashboardData> => {
  const [products, orders, categories, users] = await Promise.all([
    api.get<PaginatedResponse<Product>>("/products", { params: { limit: 5 } }),
    api.get<Order[]>("/orders"),
    api.get<Category[]>("/categories"),
    api.get<User[]>("/users"),
  ]);

  return {
    products: products.data,
    orders: orders.data,
    categories: categories.data,
    users: users.data,
  };
};

export const DashboardPage = () => {
  const { data, isLoading } = useQuery({ queryKey: ["dashboard"], queryFn: fetchDashboardData });

  if (isLoading || !data) {
    return <div className="card">Loading insights…</div>;
  }

  const { products, orders, categories, users } = data;
  const latestOrders = orders.slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Products" value={products.pagination.total} subtitle="Active catalog SKUs" />
        <StatCard title="Orders" value={orders.length} subtitle="Lifetime" />
        <StatCard title="Categories" value={categories.length} subtitle="Curated groupings" />
        <StatCard title="Customers" value={users.length} subtitle="Registered shoppers" />
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-brand.ink">Recent Orders</h3>
        <div className="mt-4 divide-y divide-brand.bg">
          {latestOrders.length === 0 && <p className="text-sm text-brand.ink/60">No orders yet.</p>}
          {latestOrders.map((order) => (
            <div key={order.order_id} className="flex items-center justify-between py-3 text-sm">
              <div>
                <p className="font-medium text-brand.ink">Order {order.order_id}</p>
                <p className="text-brand.ink/60">
                  {order.items.length} items · {dayjs(order.created_at).format("MMM D, YYYY")}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-brand.ink">{formatCurrency.format(order.total_amount)}</p>
                <p className="text-brand.rose">{order.delivery_status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-brand.ink">New Arrivals</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {products.data.map((product) => (
            <div key={product.product_id} className="rounded-2xl border border-brand.bg p-4">
              <p className="text-sm uppercase tracking-[0.2em] text-brand.rose">{product.brand}</p>
              <h4 className="mt-2 text-lg font-semibold text-brand.ink">{product.name}</h4>
              <p className="mt-1 text-sm text-brand.ink/60">SKU · {product.sku}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
