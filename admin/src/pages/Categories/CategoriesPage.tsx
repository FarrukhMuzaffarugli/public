import { useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, extractError } from "../../lib/api";
import type { Category } from "../../types/api";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required"),
});

type FormValues = z.infer<typeof schema>;

const fetchCategories = async () => {
  const response = await api.get<Category[]>("/categories");
  return response.data;
};

export const CategoriesPage = () => {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", slug: "" },
  });

  const categoriesQuery = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

  const createCategory = useMutation({
    mutationFn: async (values: FormValues) => {
      const response = await api.post<Category>("/categories", values);
      return response.data;
    },
    onSuccess: () => {
      reset();
      setMessage("Category added");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err) => {
      const apiError = extractError(err);
      setMessage(apiError.message);
    },
  });

  const deleteCategory = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err) => {
      const apiError = extractError(err);
      setMessage(apiError.message);
    },
  });

  const onSubmit = handleSubmit((values) => {
    setMessage(null);
    return createCategory.mutateAsync(values);
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-brand.ink">Categories</h2>
        <p className="text-sm text-brand.ink/60">Curate brand navigation and beauty rituals.</p>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-brand.ink">Add category</h3>
        <form className="mt-4 grid gap-4 md:grid-cols-3" onSubmit={onSubmit}>
          <div className="md:col-span-1">
            <label className="mb-2 block text-sm font-medium text-brand.ink">Name</label>
            <input className="input" {...register("name")} />
            {formState.errors.name && (
              <p className="mt-1 text-sm text-brand.rose">{formState.errors.name.message}</p>
            )}
          </div>
          <div className="md:col-span-1">
            <label className="mb-2 block text-sm font-medium text-brand.ink">Slug</label>
            <input className="input" {...register("slug")} />
            {formState.errors.slug && (
              <p className="mt-1 text-sm text-brand.rose">{formState.errors.slug.message}</p>
            )}
          </div>
          <div className="md:col-span-1 flex items-end">
            <button type="submit" className="btn-primary w-full" disabled={createCategory.isPending}>
              {createCategory.isPending ? "Saving…" : "Add"}
            </button>
          </div>
        </form>
        {message && <p className="mt-4 text-sm text-brand.ink/70">{message}</p>}
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-brand.ink">Category list</h3>
        {categoriesQuery.isLoading && <p className="text-sm text-brand.ink/60">Loading categories…</p>}
        {categoriesQuery.data && categoriesQuery.data.length === 0 && (
          <p className="text-sm text-brand.ink/60">No categories defined yet.</p>
        )}
        {categoriesQuery.data && categoriesQuery.data.length > 0 && (
          <div className="mt-4 space-y-3">
            {categoriesQuery.data.map((category) => (
              <div
                key={category.category_id}
                className="flex items-center justify-between rounded-2xl border border-brand.bg px-4 py-3"
              >
                <div>
                  <p className="font-medium text-brand.ink">{category.name}</p>
                  <p className="text-xs uppercase tracking-[0.2em] text-brand.ink/40">{category.slug}</p>
                </div>
                <button
                  type="button"
                  className="btn px-3 py-1 text-xs text-brand.ink"
                  onClick={() => {
                    if (window.confirm("Delete this category?")) {
                      deleteCategory.mutate(category.category_id);
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
