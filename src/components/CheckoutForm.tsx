"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { readCart, writeCart, type CartItem } from "@/lib/cart";
import { formatPrice } from "@/lib/format";

export default function CheckoutForm({ userName }: { userName: string }) {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => setItems(readCart()), []);

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <h2>Your cart is empty</h2>
        <p>Add a product first, then come back to checkout.</p>
        <Link href="/shop" className="btn btn-primary">Browse Products</Link>
      </div>
    );
  }

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: form.get("customerName"),
        address: form.get("address"),
        phone: form.get("phone"),
        // Only ids + quantities. The server reads real prices from MongoDB.
        items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
      }),
    });
    const data = await response.json().catch(() => ({}));
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "Could not place the order.");
      return;
    }
    writeCart([]);
    router.push("/dashboard/orders");
    router.refresh();
  }

  return (
    <div className="cart-layout">
      <form className="form-card form-wide" onSubmit={onSubmit}>
        <h1>Checkout</h1>
        <p className="muted">Cash on delivery. No card is needed for this project demo.</p>
        {error && <p className="alert alert-error" role="alert">{error}</p>}
        <label>
          Full name
          <input name="customerName" required minLength={2} defaultValue={userName} autoComplete="name" />
        </label>
        <label>
          Delivery address
          <textarea name="address" required minLength={8} rows={3} autoComplete="street-address" placeholder="House, street, area, city" />
        </label>
        <label>
          Phone number
          <input name="phone" required minLength={7} autoComplete="tel" placeholder="03xx-xxxxxxx" />
        </label>
        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Placing order..." : `Place Order · ${formatPrice(total)}`}
        </button>
      </form>
      <aside className="summary-card">
        <h2>Your items</h2>
        {items.map((item) => (
          <p key={item.id}><span>{item.title} × {item.quantity}</span><strong>{formatPrice(item.price * item.quantity)}</strong></p>
        ))}
        <hr />
        <p className="summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></p>
      </aside>
    </div>
  );
}
