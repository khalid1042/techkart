"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readCart } from "@/lib/cart";

export default function CartLink() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const update = () => setCount(readCart().reduce((sum, i) => sum + i.quantity, 0));
    update();
    window.addEventListener("techkart-cart-changed", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("techkart-cart-changed", update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return (
    <Link href="/cart" className="cart-link">
      Cart{count > 0 && <span className="cart-badge">{count}</span>}
    </Link>
  );
}
