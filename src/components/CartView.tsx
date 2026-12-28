"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { readCart, writeCart, type CartItem } from "@/lib/cart";
import { formatPrice } from "@/lib/format";

export default function CartView() {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => setItems(readCart()), []);

  function update(next: CartItem[]) {
    setItems(next);
    writeCart(next);
  }

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <h2>Your cart is empty</h2>
        <p>Add some products from the shop and they will appear here.</p>
        <Link href="/shop" className="btn btn-primary">Browse Products</Link>
      </div>
    );
  }

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return (
    <div className="cart-layout">
      <div className="cart-items">
        {items.map((item) => (
          <article key={item.id} className="cart-item">
            {item.imageUrl ? (
              <Image src={item.imageUrl} alt={item.title} width={120} height={90} className="cart-thumb" />
            ) : (
              <span className="cart-thumb placeholder">{item.title.charAt(0)}</span>
            )}
            <div className="cart-item-body">
              <h3>{item.title}</h3>
              <p className="muted">{formatPrice(item.price)} each</p>
              <div className="qty-row">
                <button type="button" aria-label="Decrease quantity" onClick={() => update(items.map((i) => i.id === item.id ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i))}>−</button>
                <span>{item.quantity}</span>
                <button type="button" aria-label="Increase quantity" onClick={() => update(items.map((i) => i.id === item.id ? { ...i, quantity: Math.min(i.stock, i.quantity + 1) } : i))}>+</button>
                <button type="button" className="link-danger" onClick={() => update(items.filter((i) => i.id !== item.id))}>Remove</button>
              </div>
            </div>
            <strong>{formatPrice(item.price * item.quantity)}</strong>
          </article>
        ))}
      </div>
      <aside className="summary-card">
        <h2>Order summary</h2>
        <p><span>Subtotal</span><strong>{formatPrice(total)}</strong></p>
        <p><span>Delivery</span><strong>Cash on delivery</strong></p>
        <hr />
        <p className="summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></p>
        <Link href="/checkout" className="btn btn-primary btn-block">Go to Checkout</Link>
        <Link href="/shop" className="btn btn-ghost btn-block">Continue Shopping</Link>
      </aside>
    </div>
  );
}
