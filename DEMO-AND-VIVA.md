# TechKart — 5-Minute Demo Script and Viva Answers (easy words)

## Demo script (use the live Vercel site)

**Minute 1 — Home and shop.** "This is TechKart, a marketplace to buy and sell tech products." Show the home page, categories, then Shop. Search "headphones" and filter by Audio. Open one product detail page.

**Minute 2 — Sign up and login.** Log out first. Show a protected page (Dashboard) redirecting to Login. Sign up with a new account. Mention: "The password is hashed with bcrypt. The session is a signed token in an httpOnly cookie."

**Minute 3 — Product CRUD.** Go to My Products → New Product. Create a product. Show it in My Products and in the public Shop. Edit its price. Then delete a test product and show the confirmation box.

**Minute 4 — Cart and order.** Add a product to the cart, change quantity, go to Checkout, place the order. Show My Orders. Cancel the order and explain that stock is returned.

**Minute 5 — Security and closing.** "Only the owner can edit or delete a product; the server checks the owner id in every query, so changing the URL id does not work — this stops IDOR." Show the 404 page by opening a wrong URL. Close with the tech stack: Next.js App Router, TypeScript, MongoDB Atlas, deployed on Vercel from GitHub.

## Likely viva questions

**Why MongoDB?** Products and orders fit documents well, Atlas gives a free hosted database, and Mongoose gives schemas and validation. A file database would not survive on Vercel.

**How does login work?** On sign-up/login the server checks the bcrypt hash, then creates a signed JWT with the user id and stores it in an httpOnly cookie for 7 days. Each request verifies the signature and loads the user from MongoDB. Logout deletes the cookie.

**Why httpOnly?** Browser JavaScript cannot read the cookie, so an XSS script cannot steal the session easily. SameSite=Lax also reduces CSRF risk, and Secure is on in production.

**How do you stop IDOR?** Edit, delete and order-cancel queries search by both the record id and the logged-in user's id. Another user's record simply is not found.

**Where is validation?** Twice: Zod schemas validate every API input on the server, and Mongoose schemas validate again before saving. Browser form checks are only for user convenience.

**Can a buyer change the price?** No. Checkout sends only product ids and quantities. The server reads price and stock from MongoDB and calculates the total itself.

**What collections and relations?** `users`, `products` (owner → user) and `orders` (user → buyer, items → products with copied title and price).

**What if two users buy the last item?** Stock is checked before the order is created. A production system would use a database transaction; that is a known limitation I can improve.

**How are secrets handled?** `MONGODB_URI` and `JWT_SECRET` are environment variables in `.env.local` and in Vercel settings. They are never committed; `.env.example` has only placeholders.

**How does deployment work?** GitHub holds the code. Vercel is linked to the repository, so every push builds and deploys automatically. Environment variables are set in the Vercel dashboard.

**What does the seed script do?** It creates the demo account and 8 sample products in Atlas so the demo is not empty. Running it again updates the same records instead of duplicating them.

**What did AI do?** Declared in AI-USAGE.md. I checked the flows, tested CRUD and ownership with a second account, and I can explain each file.
