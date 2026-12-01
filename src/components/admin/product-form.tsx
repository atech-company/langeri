"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Copy, Images, Plus, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { admin, ApiError } from "@/lib/api";
import { useAdminItem, useAdminList, useRefreshAdmin } from "@/lib/admin";
import type { Attribute, Brand, Category, Collection, Product } from "@/lib/types";
import { formatMoney, mediaUrl, slugify } from "@/lib/utils";
import { AdminField } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminPageHeader, AdminPanel } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/misc";
import {
  AdminError,
  AdminImageField,
  AdminInput,
  AdminSection,
  AdminSelect,
  AdminTextarea,
  AdminToggleField,
} from "./admin-ui";

type AdminProduct = Product & { categories?: { id: number }[] };

interface VariantDraft {
  id?: number;
  sku: string;
  price: string;
  sale_price: string;
  stock: string;
  image: string | null;
  is_active: boolean;
  attribute_value_ids: number[];
}

interface ImageDraft {
  path: string;
  alt: string;
  is_primary: boolean;
}

interface SpecDraft {
  key: string;
  value: string;
}

interface FormState {
  name: string;
  slug: string;
  sku: string;
  category_id: string;
  brand_id: string;
  short_description: string;
  description: string;
  price: string;
  sale_price: string;
  thumbnail: string;
  material: string;
  style: string;
  care_instructions: string;
  size_guide: string;
  seo_title: string;
  seo_description: string;
  is_featured: boolean;
  is_active: boolean;
  is_trending: boolean;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  collection_ids: number[];
  category_ids: number[];
  images: ImageDraft[];
  variants: VariantDraft[];
  specifications: SpecDraft[];
}

const emptyForm: FormState = {
  name: "",
  slug: "",
  sku: "",
  category_id: "",
  brand_id: "",
  short_description: "",
  description: "",
  price: "",
  sale_price: "",
  thumbnail: "",
  material: "",
  style: "",
  care_instructions: "",
  size_guide: "",
  seo_title: "",
  seo_description: "",
  is_featured: false,
  is_active: true,
  is_trending: false,
  is_new_arrival: true,
  is_best_seller: false,
  collection_ids: [],
  category_ids: [],
  images: [],
  variants: [],
  specifications: [],
};

export function ProductForm({ productId }: { productId?: number }) {
  const router = useRouter();
  const refresh = useRefreshAdmin();
  const isEdit = Boolean(productId);

  const productQuery = useAdminItem<AdminProduct>("product", `/admin/products/${productId}`, isEdit);
  const categories = useAdminList<Category>("categories", "/admin/categories");
  const brands = useAdminList<Brand>("admin-brands", "/admin/brands");
  const collections = useAdminList<Collection>("admin-collections", "/admin/collections");
  const attributes = useAdminList<Attribute>("attributes", "/admin/attributes");

  const [form, setForm] = useState<FormState>(emptyForm);
  const [slugEdited, setSlugEdited] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [banner, setBanner] = useState<string | null>(null);

  const product = productQuery.data?.data;

  useEffect(() => {
    if (!product) return;
    setForm({
      name: product.name ?? "",
      slug: product.slug ?? "",
      sku: product.sku ?? "",
      category_id: product.category_id ? String(product.category_id) : "",
      brand_id: product.brand_id ? String(product.brand_id) : "",
      short_description: product.short_description ?? "",
      description: product.description ?? "",
      price: product.price != null ? String(product.price) : "",
      sale_price: product.sale_price != null ? String(product.sale_price) : "",
      thumbnail: product.thumbnail ?? "",
      material: product.material ?? "",
      style: product.style ?? "",
      care_instructions: product.care_instructions ?? "",
      size_guide: product.size_guide ?? "",
      seo_title: product.seo_title ?? "",
      seo_description: product.seo_description ?? "",
      is_featured: Boolean(product.is_featured),
      is_active: Boolean(product.is_active),
      is_trending: Boolean(product.is_trending),
      is_new_arrival: Boolean(product.is_new_arrival),
      is_best_seller: Boolean(product.is_best_seller),
      collection_ids: (product.collections ?? []).map((collection) => collection.id),
      category_ids: (product.categories ?? []).map((category) => category.id),
      images: (product.images ?? []).map((image) => ({
        path: image.path,
        alt: image.alt ?? "",
        is_primary: Boolean(image.is_primary),
      })),
      variants: (product.variants ?? []).map((variant) => ({
        id: variant.id,
        sku: variant.sku,
        price: variant.price != null ? String(variant.price) : "",
        sale_price: variant.sale_price != null ? String(variant.sale_price) : "",
        stock: String(variant.stock ?? 0),
        image: variant.image ?? null,
        is_active: variant.is_active,
        attribute_value_ids: (variant.attributeValues ?? []).map((value) => value.id),
      })),
      specifications: Object.entries(product.specifications ?? {}).map(([key, value]) => ({
        key,
        value: String(value),
      })),
    });
  }, [product]);

  const categoryOptions = useMemo(() => {
    const list = categories.data?.data ?? [];
    const byParent = new Map<number | null, Category[]>();
    list.forEach((category) => {
      const key = category.parent_id ?? null;
      byParent.set(key, [...(byParent.get(key) ?? []), category]);
    });

    const rows: { id: number; label: string }[] = [];
    const walk = (parent: number | null, depth: number) => {
      (byParent.get(parent) ?? []).forEach((category) => {
        rows.push({ id: category.id, label: `${"— ".repeat(depth)}${category.name}` });
        walk(category.id, depth + 1);
      });
    };
    walk(null, 0);
    return rows;
  }, [categories.data]);

  const save = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      isEdit
        ? admin.put<Product>(`/admin/products/${productId}`, payload)
        : admin.post<Product>("/admin/products", payload),
    onSuccess: (result) => {
      toast.success(result.message);
      void refresh("products");
      router.push("/admin/products");
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setErrors(error.errors ?? {});
        setBanner(error.message);
      } else {
        setBanner("We could not save this product.");
      }
      toast.error(error.message);
    },
  });

  function patch(patchValue: Partial<FormState>) {
    setForm((previous) => ({ ...previous, ...patchValue }));
  }

  function patchVariant(index: number, patchValue: Partial<VariantDraft>) {
    setForm((previous) => ({
      ...previous,
      variants: previous.variants.map((variant, position) =>
        position === index ? { ...variant, ...patchValue } : variant,
      ),
    }));
  }

  function addVariant() {
    const nextIndex = form.variants.length + 1;
    patch({
      variants: [
        ...form.variants,
        {
          sku: `${form.sku || slugify(form.name).toUpperCase() || "MUSE"}-${nextIndex}`,
          price: "",
          sale_price: "",
          stock: "0",
          image: null,
          is_active: true,
          attribute_value_ids: [],
        },
      ],
    });
  }

  function duplicateVariant(index: number) {
    const source = form.variants[index];
    patch({
      variants: [
        ...form.variants,
        { ...source, id: undefined, sku: `${source.sku}-copy`, attribute_value_ids: [...source.attribute_value_ids] },
      ],
    });
  }

  function selectedValueId(variant: VariantDraft, attribute: Attribute) {
    return attribute.values.find((value) => variant.attribute_value_ids.includes(value.id))?.id ?? "";
  }

  function chooseAttributeValue(index: number, attribute: Attribute, valueId: number | "") {
    const variant = form.variants[index];
    const ownIds = attribute.values.map((value) => value.id);
    const rest = variant.attribute_value_ids.filter((id) => !ownIds.includes(id));
    patchVariant(index, {
      attribute_value_ids: valueId === "" ? rest : [...rest, Number(valueId)],
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBanner(null);
    setErrors({});

    if (!form.name.trim()) {
      setBanner("A product name is required.");
      return;
    }
    if (form.price === "" || Number.isNaN(Number(form.price))) {
      setBanner("A valid base price is required.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || null,
      sku: form.sku.trim() || null,
      category_id: form.category_id ? Number(form.category_id) : null,
      brand_id: form.brand_id ? Number(form.brand_id) : null,
      short_description: form.short_description.trim() || null,
      description: form.description.trim() || null,
      price: Number(form.price),
      sale_price: form.sale_price === "" ? null : Number(form.sale_price),
      thumbnail: form.thumbnail || null,
      material: form.material.trim() || null,
      style: form.style.trim() || null,
      care_instructions: form.care_instructions.trim() || null,
      size_guide: form.size_guide.trim() || null,
      seo_title: form.seo_title.trim() || null,
      seo_description: form.seo_description.trim() || null,
      is_featured: form.is_featured,
      is_active: form.is_active,
      is_trending: form.is_trending,
      is_new_arrival: form.is_new_arrival,
      is_best_seller: form.is_best_seller,
      collection_ids: form.collection_ids,
      category_ids: form.category_ids,
      images: form.images
        .filter((image) => image.path.trim())
        .map((image, index) => ({
          path: image.path.trim(),
          alt: image.alt.trim() || form.name.trim(),
          is_primary: image.is_primary || index === 0,
        })),
      variants: form.variants
        .filter((variant) => variant.sku.trim())
        .map((variant) => ({
          id: variant.id,
          sku: variant.sku.trim(),
          price: variant.price === "" ? null : Number(variant.price),
          sale_price: variant.sale_price === "" ? null : Number(variant.sale_price),
          stock: Number(variant.stock || 0),
          image: variant.image || null,
          is_active: variant.is_active,
          attribute_value_ids: variant.attribute_value_ids,
        })),
      specifications: Object.fromEntries(
        form.specifications.filter((spec) => spec.key.trim()).map((spec) => [spec.key.trim(), spec.value]),
      ),
    };

    save.mutate(payload);
  }

  const fieldError = (key: string) => errors[key]?.[0] ?? null;
  const margin =
    form.price && form.sale_price && Number(form.sale_price) < Number(form.price)
      ? Math.round((1 - Number(form.sale_price) / Number(form.price)) * 100)
      : null;

  if (isEdit && productQuery.isError) {
    return (
      <div className="space-y-5">
        <AdminPageHeader title="Edit product" />
        <AdminPanel>
          <AdminError message="We could not load this product." onRetry={() => void productQuery.refetch()} />
        </AdminPanel>
      </div>
    );
  }

  return (
    <form id="product-form" onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-col gap-4">
        <Link
          href="/admin/products"
          className="inline-flex w-fit items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-admin-muted transition-colors hover:text-admin-text"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All products
        </Link>
        <AdminPageHeader
          eyebrow={isEdit ? "Edit piece" : "New piece"}
          title={isEdit ? form.name || "Untitled product" : "Add a product"}
          description="Everything the storefront needs: story, pricing, variants, imagery and search metadata."
          action={
            <>
              <Badge variant={form.is_active ? "success" : "neutral"}>{form.is_active ? "Published" : "Draft"}</Badge>
              <Button type="submit" variant="admin" size="sm" loading={save.isPending}>
                {isEdit ? "Save changes" : "Create product"}
              </Button>
            </>
          }
        />
      </div>

      {banner ? (
        <div className="rounded-md border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{banner}</div>
      ) : null}

      {isEdit && productQuery.isLoading ? (
        <div className="grid gap-5 lg:grid-cols-3">
          <Skeleton className="h-96 rounded-lg bg-admin-soft lg:col-span-2" />
          <Skeleton className="h-96 rounded-lg bg-admin-soft" />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <AdminSection title="Essentials" description="The language the storefront will use.">
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminField label="Product name" htmlFor="name" error={fieldError("name")} className="sm:col-span-2">
                  <AdminInput
                    id="name"
                    value={form.name}
                    onChange={(event) => {
                      const name = event.target.value;
                      patch({ name, slug: slugEdited ? form.slug : slugify(name) });
                    }}
                    placeholder="Silk Charmeuse Slip"
                    required
                  />
                </AdminField>
                <AdminField label="Slug" htmlFor="slug" error={fieldError("slug")} hint="Used in the product URL.">
                  <AdminInput
                    id="slug"
                    value={form.slug}
                    onChange={(event) => {
                      setSlugEdited(true);
                      patch({ slug: event.target.value });
                    }}
                    placeholder="silk-charmeuse-slip"
                  />
                </AdminField>
                <AdminField label="SKU" htmlFor="sku" error={fieldError("sku")} hint="Auto-generated when empty.">
                  <AdminInput
                    id="sku"
                    value={form.sku}
                    onChange={(event) => patch({ sku: event.target.value })}
                    placeholder="MUSE-SCS-001"
                  />
                </AdminField>
                <AdminField label="Short description" htmlFor="short" error={fieldError("short_description")} className="sm:col-span-2">
                  <AdminInput
                    id="short"
                    value={form.short_description}
                    onChange={(event) => patch({ short_description: event.target.value })}
                    placeholder="A whisper of silk against the skin."
                    maxLength={255}
                  />
                </AdminField>
                <AdminField label="Description" htmlFor="description" error={fieldError("description")} className="sm:col-span-2">
                  <AdminTextarea
                    id="description"
                    value={form.description}
                    onChange={(event) => patch({ description: event.target.value })}
                    placeholder="Tell the story of the piece — fabric, fit, feeling."
                    rows={5}
                  />
                </AdminField>
              </div>
            </AdminSection>

            <AdminSection
              title="Gallery"
              description="First image becomes the cover. Mark a different one as primary if needed."
            >
              <GalleryEditor
                images={form.images}
                onChange={(images) => patch({ images })}
                folder="products"
              />
              <div className="mt-4">
                <AdminField label="Cover thumbnail" htmlFor="thumbnail">
                  <AdminImageField
                    value={form.thumbnail}
                    onChange={(path) => patch({ thumbnail: path ?? "" })}
                    label="Thumbnail override"
                    hint="Leave empty to use the first gallery image."
                  />
                </AdminField>
              </div>
            </AdminSection>

            <AdminSection
              title="Variants"
              description="Each variant is a size / colour combination with its own stock and price."
              action={
                <Button type="button" variant="adminOutline" size="sm" onClick={addVariant}>
                  <Plus className="h-3.5 w-3.5" /> Add variant
                </Button>
              }
            >
              {form.variants.length === 0 ? (
                <div className="rounded-md border border-dashed border-admin-line px-4 py-10 text-center">
                  <p className="text-sm text-admin-text">No variants yet</p>
                  <p className="mt-1 text-xs text-admin-muted">
                    Add at least one variant so the piece can be purchased.
                  </p>
                  <Button type="button" variant="admin" size="sm" className="mt-4" onClick={addVariant}>
                    <Plus className="h-3.5 w-3.5" /> Add the first variant
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {form.variants.map((variant, index) => (
                    <div key={variant.id ?? `new-${index}`} className="rounded-md border border-admin-line bg-admin-soft/40 p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-[0.14em] text-admin-muted">
                          Variant {index + 1}
                          {variant.id ? ` · #${variant.id}` : ""}
                        </span>
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="adminGhost"
                            size="iconSm"
                            aria-label="Duplicate variant"
                            onClick={() => duplicateVariant(index)}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="adminGhost"
                            size="iconSm"
                            className="text-danger hover:bg-danger/10 hover:text-danger"
                            aria-label="Remove variant"
                            onClick={() =>
                              patch({ variants: form.variants.filter((_, position) => position !== index) })
                            }
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <AdminField label="SKU">
                          <AdminInput
                            value={variant.sku}
                            onChange={(event) => patchVariant(index, { sku: event.target.value })}
                            placeholder="MUSE-SCS-001-S"
                          />
                        </AdminField>
                        <AdminField label="Stock">
                          <AdminInput
                            type="number"
                            min={0}
                            value={variant.stock}
                            onChange={(event) => patchVariant(index, { stock: event.target.value })}
                          />
                        </AdminField>
                        <AdminField label="Price" hint="Defaults to product price.">
                          <AdminInput
                            type="number"
                            step="0.01"
                            min={0}
                            value={variant.price}
                            onChange={(event) => patchVariant(index, { price: event.target.value })}
                            placeholder={form.price || "0.00"}
                          />
                        </AdminField>
                        <AdminField label="Sale price">
                          <AdminInput
                            type="number"
                            step="0.01"
                            min={0}
                            value={variant.sale_price}
                            onChange={(event) => patchVariant(index, { sale_price: event.target.value })}
                            placeholder="—"
                          />
                        </AdminField>
                      </div>

                      {(attributes.data?.data ?? []).length > 0 ? (
                        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                          {(attributes.data?.data ?? []).map((attribute) => (
                            <AdminField key={attribute.id} label={attribute.name}>
                              <AdminSelect
                                value={selectedValueId(variant, attribute)}
                                onChange={(event) =>
                                  chooseAttributeValue(index, attribute, event.target.value ? Number(event.target.value) : "")
                                }
                              >
                                <option value="">—</option>
                                {attribute.values.map((value) => (
                                  <option key={value.id} value={value.id}>
                                    {value.value}
                                  </option>
                                ))}
                              </AdminSelect>
                            </AdminField>
                          ))}
                        </div>
                      ) : null}

                      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
                        <AdminField label="Variant image" className="flex-1">
                          <AdminImageField
                            value={variant.image}
                            onChange={(path) => patchVariant(index, { image: path })}
                            label="Image"
                          />
                        </AdminField>
                        <AdminToggleField
                          label="Active"
                          checked={variant.is_active}
                          onCheckedChange={(checked) => patchVariant(index, { is_active: checked })}
                          className="pb-2"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {fieldError("variants") ? <p className="mt-2 text-xs text-danger">{fieldError("variants")}</p> : null}
            </AdminSection>

            <AdminSection title="Product details" description="Fabric, care and sizing notes shown in the tabs.">
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminField label="Material" htmlFor="material">
                  <AdminInput
                    id="material"
                    value={form.material}
                    onChange={(event) => patch({ material: event.target.value })}
                    placeholder="100% mulberry silk"
                  />
                </AdminField>
                <AdminField label="Style" htmlFor="style">
                  <AdminInput
                    id="style"
                    value={form.style}
                    onChange={(event) => patch({ style: event.target.value })}
                    placeholder="Bias cut slip"
                  />
                </AdminField>
                <AdminField label="Care instructions" htmlFor="care" className="sm:col-span-2">
                  <AdminTextarea
                    id="care"
                    value={form.care_instructions}
                    onChange={(event) => patch({ care_instructions: event.target.value })}
                    placeholder="Hand wash cold, dry flat."
                    rows={3}
                  />
                </AdminField>
                <AdminField label="Size guide" htmlFor="size-guide" className="sm:col-span-2">
                  <AdminTextarea
                    id="size-guide"
                    value={form.size_guide}
                    onChange={(event) => patch({ size_guide: event.target.value })}
                    placeholder="Fits true to size. Model is 178cm wearing S."
                    rows={3}
                  />
                </AdminField>
              </div>
            </AdminSection>

            <AdminSection
              title="Specifications"
              description="Optional key / value pairs shown on the product page."
              action={
                <Button
                  type="button"
                  variant="adminOutline"
                  size="sm"
                  onClick={() => patch({ specifications: [...form.specifications, { key: "", value: "" }] })}
                >
                  <Plus className="h-3.5 w-3.5" /> Add row
                </Button>
              }
            >
              {form.specifications.length === 0 ? (
                <p className="text-xs text-admin-muted">No specifications yet.</p>
              ) : (
                <div className="space-y-2">
                  {form.specifications.map((spec, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <AdminInput
                        value={spec.key}
                        onChange={(event) =>
                          patch({
                            specifications: form.specifications.map((item, position) =>
                              position === index ? { ...item, key: event.target.value } : item,
                            ),
                          })
                        }
                        placeholder="Origin"
                        className="sm:max-w-56"
                      />
                      <AdminInput
                        value={spec.value}
                        onChange={(event) =>
                          patch({
                            specifications: form.specifications.map((item, position) =>
                              position === index ? { ...item, value: event.target.value } : item,
                            ),
                          })
                        }
                        placeholder="Designed in Beirut"
                      />
                      <Button
                        type="button"
                        variant="adminGhost"
                        size="iconSm"
                        aria-label="Remove specification"
                        onClick={() =>
                          patch({ specifications: form.specifications.filter((_, position) => position !== index) })
                        }
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </AdminSection>

            <AdminSection title="Search & social" description="How the piece appears in search engines and shares.">
              <div className="grid gap-4">
                <AdminField label="SEO title" htmlFor="seo-title" error={fieldError("seo_title")} hint="60 characters is ideal.">
                  <AdminInput
                    id="seo-title"
                    value={form.seo_title}
                    onChange={(event) => patch({ seo_title: event.target.value })}
                    maxLength={190}
                    placeholder="Silk Charmeuse Slip — MUSE"
                  />
                </AdminField>
                <AdminField
                  label="SEO description"
                  htmlFor="seo-description"
                  error={fieldError("seo_description")}
                  hint="155 characters is ideal."
                >
                  <AdminTextarea
                    id="seo-description"
                    value={form.seo_description}
                    onChange={(event) => patch({ seo_description: event.target.value })}
                    maxLength={500}
                    rows={3}
                    placeholder="A bias-cut silk slip, designed in Beirut and delivered across Lebanon."
                  />
                </AdminField>
              </div>
            </AdminSection>
          </div>

          <div className="space-y-5">
            <AdminSection title="Publish" description="Control where this piece appears.">
              <div className="space-y-4">
                <AdminToggleField
                  label="Published"
                  description="Visible on the storefront."
                  checked={form.is_active}
                  onCheckedChange={(checked) => patch({ is_active: checked })}
                />
                <AdminToggleField
                  label="Featured"
                  description="Editorial placement on the homepage."
                  checked={form.is_featured}
                  onCheckedChange={(checked) => patch({ is_featured: checked })}
                />
                <AdminToggleField
                  label="New arrival"
                  description="Shown in the new arrivals rail."
                  checked={form.is_new_arrival}
                  onCheckedChange={(checked) => patch({ is_new_arrival: checked })}
                />
                <AdminToggleField
                  label="Trending"
                  description="Highlighted in the trending edit."
                  checked={form.is_trending}
                  onCheckedChange={(checked) => patch({ is_trending: checked })}
                />
                <AdminToggleField
                  label="Best seller"
                  description="Shown in the best sellers rail."
                  checked={form.is_best_seller}
                  onCheckedChange={(checked) => patch({ is_best_seller: checked })}
                />
              </div>
            </AdminSection>

            <AdminSection title="Pricing">
              <div className="space-y-4">
                <AdminField label="Price (USD)" htmlFor="price" error={fieldError("price")}>
                  <AdminInput
                    id="price"
                    type="number"
                    step="0.01"
                    min={0}
                    value={form.price}
                    onChange={(event) => patch({ price: event.target.value })}
                    placeholder="0.00"
                    required
                  />
                </AdminField>
                <AdminField label="Sale price" htmlFor="sale-price" error={fieldError("sale_price")}>
                  <AdminInput
                    id="sale-price"
                    type="number"
                    step="0.01"
                    min={0}
                    value={form.sale_price}
                    onChange={(event) => patch({ sale_price: event.target.value })}
                    placeholder="—"
                  />
                </AdminField>
                {margin ? (
                  <p className="rounded-md bg-success/10 px-3 py-2 text-xs text-success">
                    {margin}% off · now {formatMoney(form.sale_price)}
                  </p>
                ) : null}
              </div>
            </AdminSection>

            <AdminSection title="Organisation">
              <div className="space-y-4">
                <AdminField label="Primary category" htmlFor="category">
                  <AdminSelect
                    id="category"
                    value={form.category_id}
                    onChange={(event) => patch({ category_id: event.target.value })}
                  >
                    <option value="">Uncategorised</option>
                    {categoryOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </AdminSelect>
                </AdminField>
                <AdminField label="Brand" htmlFor="brand">
                  <AdminSelect
                    id="brand"
                    value={form.brand_id}
                    onChange={(event) => patch({ brand_id: event.target.value })}
                  >
                    <option value="">No brand</option>
                    {(brands.data?.data ?? []).map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </AdminSelect>
                </AdminField>

                <div>
                  <p className="mb-1.5 text-xs font-medium text-admin-muted">Collections</p>
                  <div className="admin-scroll max-h-44 space-y-1 overflow-y-auto rounded-md border border-admin-line p-2">
                    {(collections.data?.data ?? []).length === 0 ? (
                      <p className="px-1 py-2 text-xs text-admin-muted">No collections yet.</p>
                    ) : (
                      (collections.data?.data ?? []).map((collection) => {
                        const checked = form.collection_ids.includes(collection.id);
                        return (
                          <label
                            key={collection.id}
                            className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-xs hover:bg-admin-soft"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                patch({
                                  collection_ids: checked
                                    ? form.collection_ids.filter((id) => id !== collection.id)
                                    : [...form.collection_ids, collection.id],
                                })
                              }
                              className="h-3.5 w-3.5 accent-[var(--admin-accent)]"
                            />
                            <span className="flex-1 text-admin-text">{collection.name}</span>
                            <span className="text-[10px] text-admin-muted">{collection.products_count ?? 0}</span>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-xs font-medium text-admin-muted">Also listed in</p>
                  <div className="admin-scroll max-h-44 space-y-1 overflow-y-auto rounded-md border border-admin-line p-2">
                    {categoryOptions.map((option) => {
                      const checked = form.category_ids.includes(option.id);
                      return (
                        <label
                          key={option.id}
                          className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-xs hover:bg-admin-soft"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              patch({
                                category_ids: checked
                                  ? form.category_ids.filter((id) => id !== option.id)
                                  : [...form.category_ids, option.id],
                              })
                            }
                            className="h-3.5 w-3.5 accent-[var(--admin-accent)]"
                          />
                          <span className="flex-1 text-admin-text">{option.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            </AdminSection>

            <div className="flex items-center justify-end gap-2">
              <Button asChild variant="adminOutline" size="sm">
                <Link href="/admin/products">Cancel</Link>
              </Button>
              <Button type="submit" variant="admin" size="sm" loading={save.isPending}>
                {isEdit ? "Save changes" : "Create product"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Gallery editor                                                      */
/* ------------------------------------------------------------------ */

function GalleryEditor({
  images,
  onChange,
  folder,
}: {
  images: ImageDraft[];
  onChange: (images: ImageDraft[]) => void;
  folder: "products";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const uploaded: ImageDraft[] = [];
      for (const file of Array.from(files)) {
        const result = await admin.upload(file, folder);
        uploaded.push({ path: result.data.path, alt: "", is_primary: false });
      }
      onChange([...images, ...uploaded]);
      toast.success(`${uploaded.length} image${uploaded.length > 1 ? "s" : ""} uploaded.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function markPrimary(index: number) {
    onChange(images.map((image, position) => ({ ...image, is_primary: position === index })));
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {images.map((image, index) => {
          const url = mediaUrl(image.path);
          return (
            <div key={`${image.path}-${index}`} className="group relative w-24">
              <div className="relative aspect-[3/4] overflow-hidden rounded-md border border-admin-line bg-admin-soft">
                {url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={url} alt={image.alt} className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-admin-muted">
                    <Images className="h-5 w-5" />
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => markPrimary(index)}
                  aria-label="Mark as cover"
                  className={`absolute left-1 top-1 rounded-full p-1 transition-colors ${
                    image.is_primary
                      ? "bg-champagne text-ink"
                      : "bg-black/45 text-white opacity-0 group-hover:opacity-100"
                  }`}
                >
                  <Star className="h-3 w-3" fill={image.is_primary ? "currentColor" : "none"} />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(images.filter((_, position) => position !== index))}
                  aria-label="Remove image"
                  className="absolute right-1 top-1 rounded-full bg-black/50 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
                {image.is_primary || index === 0 ? (
                  <span className="absolute inset-x-1 bottom-1 rounded bg-black/55 py-0.5 text-center text-[9px] uppercase tracking-[0.12em] text-white">
                    Cover
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex aspect-[3/4] w-24 flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-admin-line text-admin-muted transition-colors hover:border-champagne hover:text-admin-text disabled:opacity-60"
        >
          {uploading ? (
            <span className="text-[10px]">Uploading…</span>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span className="text-[9px] uppercase tracking-[0.12em]">Add image</span>
            </>
          )}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        className="hidden"
        onChange={(event) => void handleFiles(event)}
      />
      <p className="mt-3 text-xs text-admin-muted">
        JPG, PNG, WEBP or AVIF up to 5MB each. Images are shown in upload order.
      </p>
    </div>
  );
}
