import CartView from "@/components/CartView";

export default function CartPage() {
  return (
    <section className="container section">
      <p className="eyebrow dark">Your cart</p>
      <h1 className="page-title">Shopping cart</h1>
      <CartView />
    </section>
  );
}
