# TechKart — Full-Stack E-Commerce Marketplace

TechKart is an individual Final Project web application where users can buy and sell tech products. A visitor can browse and search products. A logged-in user can list products, edit or delete only their own listings, add products to a cart, place cash-on-delivery orders, view their own orders and cancel an order.

## Live links

- GitHub repository: _add after pushing_
- Vercel deployment: _add after deploying_

## Technology

- Next.js (App Router) + TypeScript
- MongoDB Atlas (hosted database) with Mongoose
- bcryptjs for password hashing
- Signed JWT session in an httpOnly cookie (`jose`)
- Zod for server-side validation
- Plain responsive CSS (no CSS framework)

## Main features

1. **Authentication:** sign up, login and logout; clear errors for a duplicate email and a wrong password; passwords are hashed with bcrypt and never stored as plain text.
2. **Product CRUD:** create, list, detail, edit and delete. Every product belongs to the user who created it. Delete asks for confirmation.
3. **Shop:** search by title and filter by category (Audio, Wearables, Computing, Gaming, Accessories).
4. **Cart and checkout:** cart quantities, order summary and cash-on-delivery checkout. The server re-reads prices and stock from MongoDB, so browser prices cannot be tampered with.
5. **Orders:** users see only their own orders and can cancel a placed order; stock is returned automatically.
6. **Dashboard:** counts of my products and orders, stock value and total ordered amount.
7. **Usability:** responsive phone/laptop layout, navigation that changes with login state, labelled forms, empty states, loading page, error page and a proper 404 page.

## Database design (MongoDB collections)

### `users`
| Field | Type | Notes |
|---|---|---|
| name | string | 2–60 characters |
| email | string | unique, stored lowercase |
| passwordHash | string | bcrypt hash only |
| createdAt / updatedAt | date | automatic timestamps |

### `products` (main CRUD resource)
| Field | Type | Notes |
|---|---|---|
| title | string | 3–90 characters |
| description | string | 10–600 characters |
| price | number | Rs 1 to 10,000,000 |
| stock | number | 0 to 10,000 |
| category | string | one of the five categories |
| imageUrl | string | empty, or an `images.unsplash.com` link only (allowlist) |
| owner | ObjectId → users | the seller who created it; indexed |

### `orders`
| Field | Type | Notes |
|---|---|---|
| user | ObjectId → users | the buyer; indexed |
| items | array | product reference, copied title/price, quantity |
| total | number | calculated on the server |
| status | string | `Placed` or `Cancelled` |
| customerName / address / phone | string | delivery details |

## How to run locally

1. Install Node.js 20 or newer.
2. For local testing, a local MongoDB (for example MongoDB Compass connected to `localhost:27017`) also works: use `MONGODB_URI=mongodb://127.0.0.1:27017/techkart`. For the live Vercel site you must use a hosted database: create a free MongoDB Atlas cluster and a database user. In Atlas **Network Access**, allow your IP (for Vercel, allow `0.0.0.0/0`). Copy the connection string and add the database name `techkart` before the `?`, for example `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/techkart?retryWrites=true&w=majority`.
3. Copy `.env.example` to `.env.local` and fill in:
   - `MONGODB_URI` — your Atlas connection string
   - `JWT_SECRET` — a long random secret (at least 32 characters)
4. Install and seed sample data:

```bash
npm install
npm run seed
npm run dev
```

5. Open http://localhost:3000

### Demo account (created by the seed script)

- Email: `demo@techkart.test`
- Password: `Demo1234`

The seed script also adds 8 sample products owned by the demo seller. It is safe to run more than once.

## Tests

```bash
npm run typecheck
npm run build
npm run test:api
```

`test:api` starts a temporary in-memory MongoDB (test only), starts the built server, and checks signup, duplicate email, wrong password, protected creation, the image allowlist, IDOR ownership blocks, order totals, stock decrease/return, and owner edit/delete.

## Security measures

- Passwords are hashed with bcrypt (cost 12) — stops plain-text password leaks.
- The session is a signed JWT in an httpOnly, SameSite=Lax cookie (Secure in production) — browser JavaScript cannot steal it, which helps against XSS.
- Protected pages redirect visitors to `/login`; protected API routes return `401`.
- Edit/delete/order-cancel queries include the logged-in user's id — changing an id in the URL cannot touch another user's record (IDOR protection).
- All input is validated on the server with Zod and again by Mongoose schemas.
- Mongoose queries are used everywhere; no query is built from raw text. Search text is escaped before use in a regex.
- User text is rendered as text by React; `dangerouslySetInnerHTML` is never used.
- Product image URLs must come from `images.unsplash.com` (allowlist).
- Secrets live in `.env.local` / Vercel environment variables, never in Git. `.env.example` shows only the variable names.
- Checkout sends only product ids and quantities; prices and stock come from MongoDB.

## Deploy on Vercel

1. Push this project to a GitHub repository (at least 10 meaningful commits).
2. In Vercel, choose **Add New → Project** and import the GitHub repository, so every push deploys automatically.
3. In **Settings → Environment Variables**, add `MONGODB_URI` and `JWT_SECRET` for Production (and Preview if needed).
4. In MongoDB Atlas **Network Access**, allow `0.0.0.0/0` so Vercel can connect.
5. Deploy, open the `.vercel.app` link, run the seed script once against the Atlas database (from your laptop with the same `MONGODB_URI`), and test sign-up, login and CRUD on the live site.

## Project structure

```text
src/app/            Pages and API routes (App Router)
  api/auth/         signup, login, logout
  api/products/     product list/create and detail/edit/delete
  api/orders/       order create/list and cancel
  dashboard/        protected seller and buyer pages
src/components/     Header, product card, forms, cart and checkout UI
src/lib/            db connection, Mongoose models, auth, validation, cart
scripts/seed.mjs    demo account + sample products
scripts/test-api.mjs API and security checks
```

## AI usage

AI assistance is declared in [AI-USAGE.md](AI-USAGE.md), as required by the project brief.
