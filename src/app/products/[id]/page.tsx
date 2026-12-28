import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import { getProduct } from "@/lib/products";
import { getCurrentUser } from "@/lib/auth";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, user] = await Promise.all([getProduct(id), getCurrentUser()]);
  if (!product) notFound();

  return (
    <section className="container section">
      <Link href="/shop" className="text-link">← Back to shop</Link>
      <div className="detail-grid">
        <div className="detail-media">
          {product.imageUrl ? (
            <Image src={product.imageUrl} alt={product.title} width={1000} height={760} className="detail-image" priority />
          ) : (
            <span className="product-placeholder large">{product.title.charAt(0)}</span>
          )}
        </div>
        <article className="detail-body">
          <span className="category-badge static">{product.category}</span>
          <h1>{product.title}</h1>
          <p className="detail-desc">{product.description}</p>
          <dl className="detail-list">
            <div><dt>Price</dt><dd className="price">{formatPrice(product.price)}</dd></div>
            <div><dt>Stock</dt><dd>{product.stock > 0 ? `${product.stock} available` : "Out of stock"}</dd></div>
            <div><dt>Seller</dt><dd>{product.ownerName}</dd></div>
            <div><dt>Delivery</dt><dd>Cash on delivery</dd></div>
          </dl>
          <div className="hero-actions">
            <AddToCartButton product={product} />
            <Link href="/cart" className="btn btn-ghost">View Cart</Link>
            {user?.id === product.ownerId && (
              <Link href={`/dashboard/products/${product.id}/edit`} className="btn btn-secondary">Edit My Product</Link>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
