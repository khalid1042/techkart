import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/lib/products";
import { CATEGORIES } from "@/lib/categories";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  const params = await searchParams;
  const search = (params.search ?? "").slice(0, 80);
  const category = CATEGORIES.includes(params.category as never) ? params.category : "";
  const { products, dbError } = await getProducts({ search, category });

  return (
    <section className="container section">
      <p className="eyebrow dark">TechKart Shop</p>
      <h1 className="page-title">All products</h1>
      <p className="muted">Search by name or filter by category.</p>

      <form className="filter-bar" method="get" action="/shop">
        <label className="sr-only" htmlFor="search">Search products</label>
        <input id="search" name="search" type="search" defaultValue={search} placeholder="Search headphones, watch, keyboard..." />
        <label className="sr-only" htmlFor="category">Category</label>
        <select id="category" name="category" defaultValue={category}>
          <option value="">All categories</option>
          {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <button type="submit" className="btn btn-primary">Search</button>
        {(search || category) && <Link href="/shop" className="btn btn-ghost">Clear</Link>}
      </form>

      {dbError ? (
        <div className="empty-state"><h2>Database is not connected yet</h2><p>Add the MongoDB Atlas URI and run the seed script.</p></div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <h2>No products found</h2>
          <p>Try a different search, or be the first seller in this category.</p>
          <Link href="/dashboard/products/new" className="btn btn-primary">Sell a Product</Link>
        </div>
      ) : (
        <>
          <p className="muted">{products.length} product{products.length === 1 ? "" : "s"} found</p>
          <div className="product-grid">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </>
      )}
    </section>
  );
}
