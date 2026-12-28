import Link from "next/link";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <section className="container section auth-wrap">
      <AuthForm mode="login" />
      <p className="auth-switch">New to TechKart? <Link href="/signup">Create an account</Link></p>
    </section>
  );
}
