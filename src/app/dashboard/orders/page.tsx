import Link from "next/link";
import { redirect } from "next/navigation";
import CancelOrderButton from "@/components/CancelOrderButton";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function MyOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  await connectDB();
  const orders = await Order.find({ user: user.id }).sort({ createdAt: -1 }).lean();

  return (
    <section className="container section">
      <p className="eyebrow dark">Buyer area</p>
      <h1 className="page-title">My orders</h1>
      <p className="muted">Only your own orders are shown here.</p>

      {orders.length === 0 ? (
        <div className="empty-state">
          <h2>No orders yet</h2>
          <p>When you place an order, it will appear here.</p>
          <Link href="/shop" className="btn btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="order-list">
          {orders.map((order: any) => (
            <article key={String(order._id)} className="order-card">
              <div className="order-head">
                <div>
                  <h3>Order #{String(order._id).slice(-6).toUpperCase()}</h3>
                  <p className="muted">{new Date(order.createdAt).toLocaleString("en-PK")}</p>
                </div>
                <span className={`status-badge ${order.status === "Placed" ? "placed" : "cancelled"}`}>{order.status}</span>
              </div>
              <ul className="order-items">
                {order.items.map((item: any, index: number) => (
                  <li key={index}>
                    <span>{item.title} × {item.quantity}</span>
                    <strong>{formatPrice(item.price * item.quantity)}</strong>
                  </li>
                ))}
              </ul>
              <p className="muted">Deliver to: {order.customerName}, {order.address} · {order.phone}</p>
              <div className="order-foot">
                <strong>Total: {formatPrice(order.total)}</strong>
                {order.status === "Placed" && <CancelOrderButton id={String(order._id)} />}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
