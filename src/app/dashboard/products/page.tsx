import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import DeleteProductButton from "@/components/DeleteProductButton";
import { getCurrentUser } from "@/lib/auth";
import { getProducts } from "@/lib/products";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function MyProductsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { products } = await getProducts({ ownerId: user.id });

  return (
    <section className="container section">
      <div className="section-head">
        <div>
          <p className="eyebrow dark">Seller area</p>
          <h1 className="page-title">My products</h1>
          <p className="muted">Create, view, edit and delete your own records.</p>
        </div>
        <Link href="/dashboard/products/new" className="btn btn-primary">+ New Product</Link>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <h2>You have not listed any product yet</h2>
          <p>Create your first product and it will appear in the shop for everyone.</p>
          <Link href="/dashboard/products/new" className="btn btn-primary">Create Product</Link>
        </div>
      ) : (
        <div className="table-card">
          {products.map((product) => (
            <article key={product.id} className="row-item">
              {product.imageUrl ? (
                <Image src={product.imageUrl} alt={product.title} width={110} height={80} className="row-thumb" />
              ) : (
                <span className="row-thumb placeholder">{product.title.charAt(0)}</span>
              )}
              <div className="row-body">
                <h3>{product.title}</h3>
                <p className="muted">{product.category} · {product.stock} in stock</p>
              </div>
              <strong>{formatPrice(product.price)}</strong>
              <div className="row-actions">
                <Link href={`/products/${product.id}`} className="btn btn-ghost btn-small">View</Link>
                <Link href={`/dashboard/products/${product.id}/edit`} className="btn btn-secondary btn-small">Edit</Link>
                <DeleteProductButton id={product.id} title={product.title} />
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
