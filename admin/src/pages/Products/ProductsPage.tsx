import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, extractError } from "../../lib/api";
import type { PaginatedResponse, Product } from "../../types/api";

const fetchProducts = async (params: { q?: string; page: number }): Promise<PaginatedResponse<Product>> => {
  const response = await api.get<PaginatedResponse<Product>>("/products", {
    params: { q: params.q, page: params.page, limit: 10 },
  });
  return response.data;
};

export const ProductsPage = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["products", { search, page }],
    queryFn: () => fetchProducts({ q: search || undefined, page }),
  });

  const handleDelete = async (productId: string) => {
    if (!window.confirm("Remove this product?")) return;
    try {
      await api.delete(`/products/${productId}`);
      await queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (err) {
      const apiError = extractError(err);
      alert(apiError.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-brand.ink">Product Catalog</h2>
          <p className="text-sm text-brand.ink/60">Search, edit, and curate hero products.</p>
        </div>
        <button className="btn-primary" type="button" onClick={() => navigate("/products/new")}>
          Create product
        </button>
      </div>

      <div className="card">
        <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <input
            className="input sm:max-w-xs"
            placeholder="Search by name or SKU"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
          <div className="text-sm text-brand.ink/60">
            {data?.pagination.total ?? 0} results · page {data?.pagination.page ?? 1} of {data?.pagination.pages ?? 1}
          </div>
        </div>

        {isLoading && <p className="text-sm text-brand.ink/60">Loading products…</p>}
        {error && (
          <p className="text-sm text-brand.rose">
            {(error as Error).message}
          </p>
        )}

        {data && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm text-brand.ink/80">
              <thead>
                <tr className="text-xs uppercase tracking-[0.2em] text-brand.rose">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Brand</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((product) => (
                  <tr key={product.product_id} className="border-t border-brand.bg">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {product.thumbnail && (
                          <img src={product.thumbnail} alt={product.name} className="h-14 w-14 rounded-2xl object-cover" />
                        )}
                        <div>
                          <p className="font-medium text-brand.ink">{product.name}</p>
                          <p className="text-xs uppercase tracking-[0.2em] text-brand.ink/40">{product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">{product.brand ?? "—"}</td>
                    <td className="px-4 py-4">${product.price.toFixed(2)}</td>
                    <td className="px-4 py-4">{product.stock}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          product.status === "active"
                            ? "bg-brand.pink text-brand.ink"
                            : product.status === "draft"
                            ? "bg-brand.bg text-brand.ink/70"
                            : "bg-brand.rose/30 text-brand.ink"
                        }`}
                      >
                        {product.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          className="btn-secondary px-3 py-1 text-xs"
                          type="button"
                          onClick={() => navigate(`/products/${product.product_id}`)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn px-3 py-1 text-xs text-brand.ink"
                          type="button"
                          onClick={() => handleDelete(product.product_id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && data.pagination.pages > 1 && (
          <div className="mt-6 flex items-center justify-between text-sm text-brand.ink/70">
            <button
              type="button"
              className="btn-secondary"
              disabled={page === 1}
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            >
              Previous
            </button>
            <span>
              Page {data.pagination.page} of {data.pagination.pages}
            </span>
            <button
              type="button"
              className="btn-secondary"
              disabled={page === data.pagination.pages}
              onClick={() => setPage((prev) => Math.min(prev + 1, data.pagination.pages))}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
