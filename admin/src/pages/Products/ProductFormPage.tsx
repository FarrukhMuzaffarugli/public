import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, extractError } from "../../lib/api";
import { uploadAsset } from "../../lib/upload";
import type { Category, Product } from "../../types/api";

const formSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    sku: z.string().min(1, "SKU is required"),
    brand: z.string().optional(),
    price: z.coerce.number().min(0, "Price must be positive"),
    stock: z.coerce.number().int().min(0, "Stock must be 0 or more"),
    status: z.enum(["active", "draft", "archived"]),
    category_id: z.array(z.string()).default([]),
    description: z.string().optional(),
    video_url: z.string().url({ message: "Provide a valid URL" }).or(z.literal("")),
    saleOn: z.boolean().default(false),
    salePrice: z.coerce.number().optional(),
    saleStartsAt: z.string().optional(),
    saleEndsAt: z.string().optional(),
    thumbnail_key: z.string().optional(),
    image_keys: z.array(z.string()).default([]),
  })
  .refine((values) => !values.saleOn || !!values.salePrice, {
    message: "Sale price required when sale is active",
    path: ["salePrice"],
  });

type ProductFormValues = z.infer<typeof formSchema>;

const fetchProduct = async (id: string) => {
  const response = await api.get<Product>(`/products/${id}`);
  return response.data;
};

const fetchCategories = async () => {
  const response = await api.get<Category[]>("/categories");
  return response.data;
};

export const ProductFormPage = () => {
  const params = useParams<{ productId: string }>();
  const productId = params.productId;
  const isEditing = Boolean(productId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [banner, setBanner] = useState<string | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [galleryPreview, setGalleryPreview] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      sku: "",
      brand: "",
      price: 0,
      stock: 0,
      status: "draft",
      category_id: [],
      saleOn: false,
      salePrice: undefined,
      description: "",
      video_url: "",
      thumbnail_key: undefined,
      image_keys: [],
    },
  });

  const saleOn = watch("saleOn");
  const imageKeys = watch("image_keys");
  const selectedCategories = watch("category_id");
  const saleStartsAtValue = watch("saleStartsAt");
  const saleEndsAtValue = watch("saleEndsAt");

  const categoriesQuery = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const productQuery = useQuery({
    queryKey: ["product", productId],
    queryFn: () => fetchProduct(productId ?? ""),
    enabled: isEditing,
  });

  useEffect(() => {
    if (productQuery.data) {
      const product = productQuery.data;
      reset({
        name: product.name,
        sku: product.sku,
        brand: product.brand ?? "",
        price: product.price,
        stock: product.stock,
        status: product.status,
        category_id: product.category_id,
        description: product.description ?? "",
        saleOn: product.sale?.on ?? false,
        salePrice: product.sale?.price,
        saleStartsAt: product.sale?.starts_at,
        saleEndsAt: product.sale?.ends_at,
        video_url: product.video_url ?? "",
        thumbnail_key: product.thumbnail_key ?? undefined,
        image_keys: product.image_keys ?? [],
      });
      setThumbnailPreview(product.thumbnail ?? null);
      setGalleryPreview(product.images ?? []);
    }
  }, [productQuery.data, reset]);

  const mutation = useMutation({
    mutationFn: async (values: ProductFormValues) => {
      const saleStartsAt = values.saleOn && values.saleStartsAt ? new Date(values.saleStartsAt).toISOString() : undefined;
      const saleEndsAt = values.saleOn && values.saleEndsAt ? new Date(values.saleEndsAt).toISOString() : undefined;

      const payload = {
        name: values.name,
        sku: values.sku,
        brand: values.brand || undefined,
        price: values.price,
        stock: values.stock,
        status: values.status,
        category_id: values.category_id,
        description: values.description || undefined,
        thumbnail: values.thumbnail_key,
        images: values.image_keys,
        sale: {
          on: values.saleOn,
          price: values.saleOn ? values.salePrice : undefined,
          starts_at: saleStartsAt,
          ends_at: saleEndsAt,
        },
        video_url: values.video_url ? values.video_url : null,
      } as const;

      if (isEditing && productId) {
        const response = await api.put<Product>(`/products/${productId}`, payload);
        return response.data;
      }

      const response = await api.post<Product>("/products", payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setBanner("Product saved successfully");
      setTimeout(() => navigate("/products"), 1200);
    },
    onError: (err) => {
      const apiError = extractError(err);
      setBanner(apiError.message);
    },
  });

  const onSubmit = handleSubmit((values) => {
    setBanner(null);
    return mutation.mutateAsync(values);
  });

  const categoryOptions = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);

  const handleThumbnailUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const result = await uploadAsset(file, "products/thumbnails");
      setValue("thumbnail_key", result.key, { shouldValidate: true });
      setThumbnailPreview(result.publicUrl);
    } catch (error) {
      const err = extractError(error);
      setBanner(err.message);
    }
  };

  const handleGalleryUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files?.length) return;
    try {
      const uploads = await Promise.all(Array.from(files).map((file) => uploadAsset(file, "products/gallery")));
      const keys = uploads.map((item) => item.key);
      setValue("image_keys", [...imageKeys, ...keys], { shouldValidate: true });
      setGalleryPreview((prev) => [...prev, ...uploads.map((item) => item.publicUrl)]);
    } catch (error) {
      const err = extractError(error);
      setBanner(err.message);
    }
  };

  const removeGalleryItem = (index: number) => {
    const newKeys = imageKeys.filter((_, idx) => idx !== index);
    setValue("image_keys", newKeys, { shouldValidate: true });
    setGalleryPreview((prev) => prev.filter((_, idx) => idx !== index));
  };

  const categoryField = register("category_id");
  const handleCategoryChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const selected = Array.from(event.target.selectedOptions).map((option) => option.value);
    setValue("category_id", selected, { shouldValidate: true });
  };

  const toDateTimeInput = (value?: string | null) => (value ? value.slice(0, 16) : "");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-brand.ink">
          {isEditing ? "Edit product" : "Create new product"}
        </h2>
        <p className="text-sm text-brand.ink/60">Upload imagery, pricing, and sale schedules.</p>
      </div>

      <form className="space-y-6" onSubmit={onSubmit}>
        {banner && <div className="rounded-2xl bg-brand.pink/50 px-4 py-3 text-sm text-brand.ink">{banner}</div>}

        <div className="card space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
              <div>
              <label className="mb-2 block text-sm font-medium text-brand.ink">Name</label>
                <input className="input" {...register("name")} />
              {errors.name && <p className="mt-1 text-sm text-brand.rose">{errors.name.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-brand.ink">SKU</label>
                <input className="input" {...register("sku")} />
              {errors.sku && <p className="mt-1 text-sm text-brand.rose">{errors.sku.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-brand.ink">Brand</label>
                <input className="input" {...register("brand")} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-brand.ink">Status</label>
              <select className="input" {...register("status")}>
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-medium text-brand.ink">Price (USD)</label>
                <input type="number" step="0.01" className="input" {...register("price")} />
              {errors.price && <p className="mt-1 text-sm text-brand.rose">{errors.price.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-brand.ink">Stock</label>
                <input type="number" className="input" {...register("stock")} />
              {errors.stock && <p className="mt-1 text-sm text-brand.rose">{errors.stock.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-brand.ink">Categories</label>
                <select
                  multiple
                  className="input h-32"
                  name={categoryField.name}
                  onBlur={categoryField.onBlur}
                  value={selectedCategories}
                  onChange={handleCategoryChange}
                  ref={categoryField.ref}
                >
                {categoryOptions.map((category) => (
                  <option key={category.category_id} value={category.category_id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-brand.ink">Description</label>
            <textarea rows={4} className="input" {...register("description")}></textarea>
          </div>
        </div>

        <div className="card space-y-4">
          <h3 className="text-lg font-semibold text-brand.ink">Imagery</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-brand.ink">Thumbnail</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleThumbnailUpload}
                className="block w-full text-sm text-brand.ink"
              />
              {thumbnailPreview && (
                <img src={thumbnailPreview} alt="Thumbnail preview" className="mt-3 h-32 w-32 rounded-2xl object-cover" />
              )}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-brand.ink">Gallery</label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleGalleryUpload}
                className="block w-full text-sm text-brand.ink"
              />
              {galleryPreview.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-3">
                  {galleryPreview.map((src, index) => (
                    <div key={src} className="relative">
                      <img src={src} alt="Gallery preview" className="h-24 w-24 rounded-2xl object-cover" />
                      <button
                        type="button"
                        className="absolute right-1 top-1 rounded-full bg-white/80 px-2 text-xs"
                        onClick={() => removeGalleryItem(index)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="card space-y-4">
          <h3 className="text-lg font-semibold text-brand.ink">Sale pricing</h3>
          <div className="grid gap-4 md:grid-cols-4">
            <label className="flex items-center gap-3 text-sm text-brand.ink">
              <input type="checkbox" {...register("saleOn")} /> Enable sale
            </label>
            <div>
              <label className="mb-2 block text-sm font-medium text-brand.ink">Sale price</label>
                <input type="number" step="0.01" className="input" disabled={!saleOn} {...register("salePrice")} />
              {errors.salePrice && <p className="mt-1 text-sm text-brand.rose">{errors.salePrice.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-brand.ink">Starts at</label>
                <input
                  type="datetime-local"
                  className="input"
                  disabled={!saleOn}
                  value={toDateTimeInput(saleStartsAtValue)}
                  onChange={(event) => setValue("saleStartsAt", event.target.value, { shouldValidate: true })}
                />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-brand.ink">Ends at</label>
                <input
                  type="datetime-local"
                  className="input"
                  disabled={!saleOn}
                  value={toDateTimeInput(saleEndsAtValue)}
                  onChange={(event) => setValue("saleEndsAt", event.target.value, { shouldValidate: true })}
                />
            </div>
          </div>
        </div>

        <div className="card space-y-4">
          <h3 className="text-lg font-semibold text-brand.ink">Rich details</h3>
          <div>
            <label className="mb-2 block text-sm font-medium text-brand.ink">Product video URL</label>
              <input className="input" placeholder="https://" {...register("video_url")} />
            {errors.video_url && <p className="mt-1 text-sm text-brand.rose">{errors.video_url.message}</p>}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => navigate("/products")}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting || mutation.isPending}>
              {isSubmitting || mutation.isPending ? "Saving…" : "Save product"}
            </button>
        </div>
      </form>
    </div>
  );
};
