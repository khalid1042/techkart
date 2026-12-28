"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteProductButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function onDelete() {
    // Ask for confirmation before deleting (brief requirement).
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setLoading(true);
    const response = await fetch(`/api/products/${id}`, { method: "DELETE" });
    setLoading(false);
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      window.alert(data.error ?? "Could not delete the product.");
      return;
    }
    router.refresh();
  }
  return (
    <button type="button" className="btn btn-danger btn-small" onClick={onDelete} disabled={loading}>
      {loading ? "Deleting..." : "Delete"}
    </button>
  );
}
