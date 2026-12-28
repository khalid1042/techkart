import Image from "next/image";
import Link from "next/link";
import { formatPrice, type ProductView } from "@/lib/format";
import AddToCartButton from "./AddToCartButton";

export default function ProductCard({ product }: { product: ProductView }) {
  return (
    <article className="product-card">
      <Link href={`/products/${product.id}`} className="product-image-wrap">
        {product.imageUrl ? (
          <Image src={product.imageUrl} alt={product.title} width={640} height={420} className="product-image" />
        ) : (
          <span className="product-placeholder">{product.title.charAt(0)}</span>
        )}
        <span className="category-badge">{product.category}</span>
      </Link>
      <div className="product-body">
        <h3><Link href={`/products/${product.id}`}>{product.title}</Link></h3>
        <p className="product-desc">{product.description}</p>
        <p className="product-meta">
          Sold by {product.ownerName} · {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
        </p>
        <div className="product-footer">
          <strong className="price">{formatPrice(product.price)}</strong>
          <AddToCartButton product={product} />
        </div>
      </div>
    </article>
  );
}
