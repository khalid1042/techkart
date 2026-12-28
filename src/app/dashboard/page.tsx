import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order, Product } from "@/lib/models";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await connectDB();
  const [myProducts, myOrders] = await Promise.all([
    Product.find({ owner: user.id }).lean(),
    Order.find({ user: user.id }).sort({ createdAt: -1 }).lean(),
  ]);
  const stockValue = myProducts.reduce((sum: number, p: any) => sum + p.price * p.stock, 0);
  const placedOrders = myOrders.filter((o: any) => o.status === "Placed");
  const totalSpent = placedOrders.reduce((sum: number, o: any) => sum + o.total, 0);

  return (
    <section className="container section">
      <p className="eyebrow dark">Dashboard</p>
      <h1 className="page-title">Assalam-o-Alaikum, {user.name}</h1>
      <p className="muted">Manage your products and orders from here. You can only change records that belong to you.</p>

      <div className="stats-grid">
        <article className="stat-card"><span>My products</span><strong>{myProducts.length}</strong><Link href="/dashboard/products">Manage listings →</Link></article>
        <article className="stat-card"><span>Stock value</span><strong>{formatPrice(stockValue)}</strong><span className="muted">Price × stock of your listings</span></article>
        <article className="stat-card"><span>My orders</span><strong>{myOrders.length}</strong><Link href="/dashboard/orders">View orders →</Link></article>
        <article className="stat-card"><span>Total ordered</span><strong>{formatPrice(totalSpent)}</strong><span className="muted">{placedOrders.length} placed order(s)</span></article>
      </div>

      <div className="quick-actions">
        <Link href="/dashboard/products/new" className="btn btn-primary">+ Sell a Product</Link>
        <Link href="/shop" className="btn btn-ghost">Browse Shop</Link>
        <Link href="/cart" className="btn btn-ghost">Open Cart</Link>
      </div>
    </section>
  );
}
