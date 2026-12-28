import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import CartLink from "./CartLink";
import LogoutButton from "./LogoutButton";

// Shared navigation. It changes when the user is logged in or out.
export default async function Header() {
  const user = await getCurrentUser();
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="logo" aria-label="TechKart home">
          <span className="logo-mark">TK</span>
          <span>Tech<span className="logo-accent">Kart</span></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Link href="/shop">Shop</Link>
          {user ? (
            <>
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/dashboard/products">My Products</Link>
              <Link href="/dashboard/orders">My Orders</Link>
              <Link href="/dashboard/products/new" className="nav-cta">+ Sell Product</Link>
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/signup" className="nav-cta">Sign Up</Link>
            </>
          )}
          <CartLink />
        </nav>
        {user && (
          <div className="header-user">
            <span className="user-chip">{user.name}</span>
            <LogoutButton />
          </div>
        )}
      </div>
    </header>
  );
}
