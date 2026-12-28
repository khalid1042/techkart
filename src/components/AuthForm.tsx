"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const body = {
      name: form.get("name"),
      email: form.get("email"),
      password: form.get("password"),
    };
    const response = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "Something went wrong. Please try again.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form className="form-card" onSubmit={onSubmit}>
      <h1>{mode === "signup" ? "Create your account" : "Welcome back"}</h1>
      <p className="muted">
        {mode === "signup" ? "Sign up to sell products and place orders." : "Log in to manage your products and orders."}
      </p>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {mode === "signup" && (
        <label>
          Full name
          <input name="name" type="text" required minLength={2} autoComplete="name" placeholder="Your name" />
        </label>
      )}
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          required
          minLength={mode === "signup" ? 8 : 1}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
        />
      </label>
      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading ? "Please wait..." : mode === "signup" ? "Sign Up" : "Login"}
      </button>
      {mode === "login" && (
        <p className="demo-note">Demo account: demo@techkart.test / Demo1234 (after running the seed script)</p>
      )}
    </form>
  );
}
