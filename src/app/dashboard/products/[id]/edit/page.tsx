import { notFound, redirect } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import { getCurrentUser } from "@/lib/auth";
import { getProduct } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const product = await getProduct(id);
  // A user can open the edit page only for their own product.
  if (!product || product.ownerId !== user.id) notFound();
  return (
    <section className="container section">
      <ProductForm product={product} />
    </section>
  );
}
