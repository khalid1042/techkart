import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/lib/products";
import { CATEGORIES } from "@/lib/categories";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { products, dbError } = await getProducts({ limit: 8 });
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">Pakistan&apos;s friendly tech marketplace</p>
            <h1>Buy and sell tech products in one simple place.</h1>
            <p className="hero-text">
              Headphones, wearables, gaming gear and more. Create an account, list your own
              products, add items to your cart and place an order in minutes.
            </p>
            <div className="hero-actions">
              <Link href="/shop" className="btn btn-accent btn-large">Shop Now</Link>
              <Link href="/signup" className="btn btn-outline-light btn-large">Start Selling</Link>
            </div>
            <ul className="hero-points">
              <li>Secure accounts</li>
              <li>Cash on delivery</li>
              <li>Seller-owned listings</li>
            </ul>
          </div>
          <div className="hero-media">
            <Image
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80"
              alt="Premium headphones"
              width={1000}
              height={760}
              priority
              className="hero-image"
            />
            <div className="hero-card">
              <strong>New products every day</strong>
              <span>Listed by real TechKart sellers</span>
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <div>
            <p className="eyebrow dark">Categories</p>
            <h2>Shop by category</h2>
          </div>
          <Link href="/shop" className="text-link">View all products →</Link>
        </div>
        <div className="category-grid">
          {CATEGORIES.map((category) => (
            <Link key={category} href={`/shop?category=${encodeURIComponent(category)}`} className="category-card">
              <span className="category-icon">{category.charAt(0)}</span>
              <strong>{category}</strong>
              <span>Browse products</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <div>
            <p className="eyebrow dark">Featured</p>
            <h2>Latest products</h2>
          </div>
          <Link href="/shop" className="text-link">Open the shop →</Link>
        </div>
        {dbError ? (
          <div className="empty-state">
            <h3>Database is not connected yet</h3>
            <p>Add your MongoDB Atlas URI to <code>.env.local</code>, then run <code>npm run seed</code> to add sample products.</p>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h3>No products yet</h3>
            <p>Run <code>npm run seed</code> for sample data, or sign up and sell the first product.</p>
            <Link href="/signup" className="btn btn-primary">Create Account</Link>
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>

      <section className="container section">
        <div className="how-grid">
          <article><span>1</span><h3>Create an account</h3><p>Sign up securely. Your password is hashed with bcrypt and your session uses an httpOnly cookie.</p></article>
          <article><span>2</span><h3>List or buy products</h3><p>Sellers manage only their own listings. Buyers use the cart and checkout with cash on delivery.</p></article>
          <article><span>3</span><h3>Track your orders</h3><p>See your orders in the dashboard and cancel an order to return its stock automatically.</p></article>
        </div>
      </section>
    </>
  );
}
