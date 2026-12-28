# TechKart File Map — where is HTML, CSS, React and the backend?

In Next.js (App Router) there are no separate `.html` files. React components
written in `.tsx` files return JSX, which looks like HTML (`<header>`, `<main>`,
`<form>`, `<button>`...). Next.js turns that JSX into real HTML for the browser.
This is exactly what the project brief asks for: Next.js App Router + TypeScript.

## HTML (JSX inside .tsx files)

| File | What it is |
|---|---|
| `src/app/layout.tsx` | Root layout: the `<html>` and `<body>` tags, header and footer on every page |
| `src/app/page.tsx` | Home page (`/`) |
| `src/app/shop/page.tsx` | Shop page with search and category filter (`/shop`) |
| `src/app/products/[id]/page.tsx` | Product detail page |
| `src/app/login/page.tsx`, `src/app/signup/page.tsx` | Login and sign-up pages |
| `src/app/dashboard/page.tsx` | Logged-in dashboard |
| `src/app/dashboard/products/page.tsx` | My products list (CRUD) |
| `src/app/dashboard/products/new/page.tsx` | Create product page |
| `src/app/dashboard/products/[id]/edit/page.tsx` | Edit product page |
| `src/app/dashboard/orders/page.tsx` | My orders page |
| `src/app/cart/page.tsx`, `src/app/checkout/page.tsx` | Cart and checkout pages |
| `src/app/not-found.tsx` | 404 page |
| `src/app/loading.tsx`, `src/app/error.tsx` | Loading and error states |

## CSS

| File | What it is |
|---|---|
| `src/app/globals.css` | All design: colours, header, hero, product cards, forms, dashboard, cart, and the responsive phone/tablet layout |

## React components

| Folder | What it is |
|---|---|
| `src/components/Header.tsx` | Navigation bar (changes when logged in/out) |
| `src/components/ProductCard.tsx` | One product card in the grid |
| `src/components/AuthForm.tsx` | Login/sign-up form |
| `src/components/ProductForm.tsx` | Create/edit product form |
| `src/components/CartView.tsx`, `CheckoutForm.tsx` | Cart and checkout UI |
| `src/components/AddToCartButton.tsx`, `DeleteProductButton.tsx`, `CancelOrderButton.tsx`, `LogoutButton.tsx`, `CartLink.tsx` | Small interactive buttons (client components) |

## Backend / API (TypeScript route handlers)

| File | What it does |
|---|---|
| `src/app/api/auth/signup/route.ts` | Create account, hash password with bcrypt |
| `src/app/api/auth/login/route.ts` | Check password, create session |
| `src/app/api/auth/logout/route.ts` | Delete session cookie |
| `src/app/api/products/route.ts` | List/search products, create product |
| `src/app/api/products/[id]/route.ts` | Product detail, edit, delete (owner check) |
| `src/app/api/orders/route.ts` | Place order, list my orders |
| `src/app/api/orders/[id]/route.ts` | Cancel my order, return stock |

## Database and security helpers

| File | What it does |
|---|---|
| `src/lib/db.ts` | MongoDB connection (cached for serverless/Vercel) |
| `src/lib/models.ts` | Mongoose schemas: users, products, orders |
| `src/lib/auth.ts` | Signed JWT session in an httpOnly cookie |
| `src/lib/validation.ts` | Zod server-side validation for every input |
| `src/lib/products.ts` | Product queries for pages |
| `src/lib/cart.ts` | Browser cart in localStorage |
| `src/proxy.ts` | Redirects visitors from protected pages to `/login` |

## Scripts and documents

| File | What it does |
|---|---|
| `scripts/seed.mjs` | Demo account + 8 sample products |
| `scripts/test-api.mjs` | 14 API/security checks |
| `README.md`, `AI-USAGE.md`, `DEMO-AND-VIVA.md` | Project documentation |
| `.env.example` | Environment variable names (real secrets go in `.env.local` / Vercel) |

## Requirement check

- R1 Next.js App Router + TypeScript: yes — `.tsx` pages/components, `.ts` API and helpers.
- R2 Sign-up/login/logout, hashed passwords, httpOnly session: yes — `api/auth/*`, `src/lib/auth.ts`.
- R3 CRUD with owner on every record, validated form, delete confirmation: yes — products.
- R4 Shared layout, responsive design, semantic HTML, empty/loading/error states, 404: yes.
- R5 Protected pages, server ownership checks, server validation, ORM only, no `dangerouslySetInnerHTML`, secrets in `.env`, image allowlist: yes.
- R6 GitHub + Vercel + hosted MongoDB Atlas + README + AI-USAGE: code and docs ready; GitHub/Vercel/Atlas connection is the remaining deployment step.
