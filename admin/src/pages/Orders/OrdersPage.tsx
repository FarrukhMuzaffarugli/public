import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, extractError } from "../../lib/api";
import type { Order } from "../../types/api";

const fetchOrders = async () => {
  const response = await api.get<Order[]>("/orders");
  return response.data;
};

const paymentStatuses = ["pending", "paid", "failed"] as const;
const deliveryStatuses = ["preparing", "shipping", "delivered"] as const;

export const OrdersPage = () => {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<string | null>(null);

  const ordersQuery = useQuery({ queryKey: ["orders"], queryFn: fetchOrders });

  const updateOrder = useMutation({
    mutationFn: async (payload: { id: string; payment_status?: string; delivery_status?: string }) => {
      const response = await api.put<Order>(`/orders/${payload.id}`, {
        payment_status: payload.payment_status,
        delivery_status: payload.delivery_status,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      setMessage("Order updated");
    },
    onError: (err) => {
      const apiError = extractError(err);
      setMessage(apiError.message);
    },
  });

  const orders = useMemo(() => ordersQuery.data ?? [], [ordersQuery.data]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-brand.ink">Orders</h2>
        <p className="text-sm text-brand.ink/60">Track payments and fulfillment progress.</p>
      </div>

      {message && <div className="rounded-2xl bg-brand.pink/40 px-4 py-3 text-sm text-brand.ink">{message}</div>}

      <div className="card">
        <h3 className="text-lg font-semibold text-brand.ink">Order list</h3>
        {ordersQuery.isLoading && <p className="text-sm text-brand.ink/60">Loading orders…</p>}
        {orders.length === 0 && !ordersQuery.isLoading && (
          <p className="text-sm text-brand.ink/60">No orders placed yet.</p>
        )}
        {orders.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm text-brand.ink/80">
              <thead>
                <tr className="text-xs uppercase tracking-[0.2em] text-brand.rose">
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Delivery</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.order_id} className="border-t border-brand.bg">
                    <td className="px-4 py-3">
                      <div className="font-medium text-brand.ink">{order.order_id}</div>
                      <div className="text-xs text-brand.ink/40">{new Date(order.created_at).toLocaleString()}</div>
                    </td>
                    <td className="px-4 py-3">{order.user_id}</td>
                    <td className="px-4 py-3">{order.items.length}</td>
                    <td className="px-4 py-3">
                      {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
                        order.total_amount
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        className="input"
                        value={order.payment_status}
                        onChange={(event) =>
                          updateOrder.mutate({ id: order.order_id, payment_status: event.target.value })
                        }
                      >
                        {paymentStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        className="input"
                        value={order.delivery_status}
                        onChange={(event) =>
                          updateOrder.mutate({ id: order.order_id, delivery_status: event.target.value })
                        }
                      >
                        {deliveryStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
