import { redirect } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <section className="container section">
      <ProductForm />
    </section>
  );
}
