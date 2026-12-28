import { redirect } from "next/navigation";
import CheckoutForm from "@/components/CheckoutForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Protected page: visitors who are not logged in go to the login page.
export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <section className="container section">
      <p className="eyebrow dark">Checkout</p>
      <h1 className="page-title">Complete your order</h1>
      <CheckoutForm userName={user.name} />
    </section>
  );
}
