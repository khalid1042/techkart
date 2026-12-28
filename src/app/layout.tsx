import type { Metadata } from "next";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "TechKart — Buy and Sell Tech Products",
  description: "A full-stack e-commerce marketplace built with Next.js, TypeScript and MongoDB.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>{children}</main>
        <footer className="site-footer">
          <div className="container footer-inner">
            <p><strong>TechKart</strong> — buy and sell tech products with confidence.</p>
            <p className="muted">Final Project · Next.js (App Router) · TypeScript · MongoDB Atlas</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
