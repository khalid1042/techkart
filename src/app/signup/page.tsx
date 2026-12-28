import Link from "next/link";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <section className="container section auth-wrap">
      <AuthForm mode="signup" />
      <p className="auth-switch">Already have an account? <Link href="/login">Log in</Link></p>
    </section>
  );
}
