"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CancelOrderButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function onCancel() {
    if (!window.confirm("Cancel this order? The stock will be returned.")) return;
    setLoading(true);
    const response = await fetch(`/api/orders/${id}`, { method: "PATCH" });
    setLoading(false);
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      window.alert(data.error ?? "Could not cancel the order.");
      return;
    }
    router.refresh();
  }
  return (
    <button type="button" className="btn btn-danger btn-small" onClick={onCancel} disabled={loading}>
      {loading ? "Cancelling..." : "Cancel Order"}
    </button>
  );
}
