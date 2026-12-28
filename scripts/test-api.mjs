// API test: starts a temporary in-memory MongoDB (test only, never used by
// the real app), starts the built Next.js server, and checks the main
// flows: signup, login errors, product CRUD, ownership (IDOR), orders.
// Run after `npm run build`:  npm run test:api
import { spawn } from "node:child_process";
import { MongoMemoryServer } from "mongodb-memory-server";

const PORT = 3100;
const BASE = `http://127.0.0.1:${PORT}`;
let passed = 0;
function check(name, condition) {
  if (!condition) throw new Error(`FAILED: ${name}`);
  passed += 1;
  console.log(`PASS ${passed}: ${name}`);
}
async function call(path, { method = "GET", body, cookie } = {}) {
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  const setCookie = response.headers.getSetCookie?.()[0] ?? "";
  return { status: response.status, data, cookie: setCookie.split(";")[0] };
}

const mongo = await MongoMemoryServer.create();
const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
  env: {
    ...process.env,
    MONGODB_URI: mongo.getUri("techkart-test"),
    JWT_SECRET: "test-secret-that-is-at-least-32-characters-long",
  },
  stdio: "pipe",
  detached: true,
});
try {
  for (let i = 0; i < 60; i += 1) {
    try { if ((await fetch(BASE)).ok) break; } catch { /* server not ready yet */ }
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (i === 59) throw new Error("Server did not start in time.");
  }

  const signupA = await call("/api/auth/signup", { method: "POST", body: { name: "Seller A", email: "a@test.com", password: "Password123" } });
  check("signup creates account and session cookie", signupA.status === 201 && signupA.cookie.includes("techkart_session="));
  const duplicate = await call("/api/auth/signup", { method: "POST", body: { name: "Seller A", email: "a@test.com", password: "Password123" } });
  check("duplicate email is rejected", duplicate.status === 409);
  const wrongLogin = await call("/api/auth/login", { method: "POST", body: { email: "a@test.com", password: "WrongPass123" } });
  check("wrong password is rejected", wrongLogin.status === 401);
  const unauth = await call("/api/products", { method: "POST", body: { title: "Test Product", description: "A long enough description.", price: 1000, stock: 5, category: "Audio", imageUrl: "" } });
  check("creating a product without login is blocked", unauth.status === 401);

  const created = await call("/api/products", { method: "POST", cookie: signupA.cookie, body: { title: "Test Headphones", description: "A long enough product description.", price: 5000, stock: 10, category: "Audio", imageUrl: "" } });
  check("logged-in user creates a product", created.status === 201);
  const productId = created.data.product._id;

  const badImage = await call("/api/products", { method: "POST", cookie: signupA.cookie, body: { title: "Bad Image Product", description: "A long enough product description.", price: 1000, stock: 5, category: "Audio", imageUrl: "https://evil.example.com/x.jpg" } });
  check("non-allowlisted image URL is rejected", badImage.status === 400);

  const signupB = await call("/api/auth/signup", { method: "POST", body: { name: "Buyer B", email: "b@test.com", password: "Password123" } });
  const idorEdit = await call(`/api/products/${productId}`, { method: "PATCH", cookie: signupB.cookie, body: { title: "Hacked Title", description: "Trying to edit another user product.", price: 1, stock: 1, category: "Audio", imageUrl: "" } });
  check("another user cannot edit the product (IDOR blocked)", idorEdit.status === 404);
  const idorDelete = await call(`/api/products/${productId}`, { method: "DELETE", cookie: signupB.cookie });
  check("another user cannot delete the product (IDOR blocked)", idorDelete.status === 404);

  const order = await call("/api/orders", { method: "POST", cookie: signupB.cookie, body: { customerName: "Buyer B", address: "House 1, Street 2, Lahore", phone: "0300-1234567", items: [{ productId, quantity: 2 }] } });
  check("buyer places an order with server-side total", order.status === 201 && order.data.order.total === 10000);
  const afterOrder = await call(`/api/products/${productId}`);
  check("stock decreases after the order", afterOrder.data.product.stock === 8);

  const cancel = await call(`/api/orders/${order.data.order._id}`, { method: "PATCH", cookie: signupB.cookie });
  check("buyer cancels their own order", cancel.status === 200 && cancel.data.order.status === "Cancelled");
  const afterCancel = await call(`/api/products/${productId}`);
  check("stock is returned after cancellation", afterCancel.data.product.stock === 10);

  const edit = await call(`/api/products/${productId}`, { method: "PATCH", cookie: signupA.cookie, body: { title: "Test Headphones Pro", description: "An updated long product description.", price: 5500, stock: 9, category: "Audio", imageUrl: "" } });
  check("owner edits their own product", edit.status === 200 && edit.data.product.price === 5500);
  const deleted = await call(`/api/products/${productId}`, { method: "DELETE", cookie: signupA.cookie });
  check("owner deletes their own product", deleted.status === 200);

  console.log(`\nAll ${passed} API checks passed.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  // Kill the whole process group so the Next.js child server also stops.
  try { process.kill(-server.pid, "SIGTERM"); } catch { server.kill("SIGTERM"); }
  await mongo.stop();
}
