"use client";

import { useState } from "react";
import { addToCart } from "@/lib/cart";
import type { ProductView } from "@/lib/format";

export default function AddToCartButton({ product }: { product: ProductView }) {
  const [added, setAdded] = useState(false);
  if (product.stock <= 0) {
    return <button type="button" className="btn btn-disabled" disabled>Out of Stock</button>;
  }
  return (
    <button
      type="button"
      className="btn btn-primary"
      onClick={() => {
        addToCart({ id: product.id, title: product.title, price: product.price, imageUrl: product.imageUrl, stock: product.stock });
        setAdded(true);
        setTimeout(() => setAdded(false), 1600);
      }}
    >
      {added ? "Added to Cart ✓" : "Add to Cart"}
    </button>
  );
}
