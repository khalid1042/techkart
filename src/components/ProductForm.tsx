"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";
import type { ProductView } from "@/lib/format";

// One validated form used for both create and edit.
export default function ProductForm({ product }: { product?: ProductView }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isEdit = Boolean(product);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const body = {
      title: form.get("title"),
      description: form.get("description"),
      price: Number(form.get("price")),
      stock: Number(form.get("stock")),
      category: form.get("category"),
      imageUrl: form.get("imageUrl") ?? "",
    };
    const response = await fetch(isEdit ? `/api/products/${product!.id}` : "/api/products", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "Could not save the product.");
      return;
    }
    router.push("/dashboard/products");
    router.refresh();
  }

  return (
    <form className="form-card form-wide" onSubmit={onSubmit}>
      <h1>{isEdit ? "Edit product" : "Sell a new product"}</h1>
      <p className="muted">This product will belong to your account. Only you can edit or delete it.</p>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      <label>
        Product title
        <input name="title" required minLength={3} maxLength={90} defaultValue={product?.title} placeholder="e.g. Wireless Noise-Cancelling Headphones" />
      </label>
      <label>
        Description
        <textarea name="description" required minLength={10} maxLength={600} rows={4} defaultValue={product?.description} placeholder="Write a short, clear description..." />
      </label>
      <div className="form-row">
        <label>
          Price (Rs)
          <input name="price" type="number" required min={1} step={1} defaultValue={product?.price} placeholder="4999" />
        </label>
        <label>
          Stock quantity
          <input name="stock" type="number" required min={0} step={1} defaultValue={product?.stock ?? 10} />
        </label>
        <label>
          Category
          <select name="category" defaultValue={product?.category ?? "Audio"}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Image URL (optional, Unsplash only)
        <input name="imageUrl" type="url" defaultValue={product?.imageUrl} placeholder="https://images.unsplash.com/photo-..." />
      </label>
      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}
      </button>
    </form>
  );
}
