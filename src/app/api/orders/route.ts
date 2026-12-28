import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Order, Product } from "@/lib/models";
import { getCurrentUser } from "@/lib/auth";
import { orderSchema, firstError } from "@/lib/validation";

// GET /api/orders - only the logged-in user's own orders.
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  await connectDB();
  const orders = await Order.find({ user: user.id }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ orders });
}

// POST /api/orders - place an order. Prices and stock always come from
// MongoDB, never from the browser, so prices cannot be tampered with.
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const parsed = orderSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  }
  const { customerName, address, phone, items } = parsed.data;
  if (items.some((item) => !mongoose.isValidObjectId(item.productId))) {
    return NextResponse.json({ error: "One product in your cart is invalid." }, { status: 400 });
  }

  await connectDB();
  const products = await Product.find({ _id: { $in: items.map((i) => i.productId) } });
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const orderItems = [];
  let total = 0;
  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product) return NextResponse.json({ error: "One product no longer exists." }, { status: 400 });
    if (product.stock < item.quantity) {
      return NextResponse.json({ error: `Only ${product.stock} left in stock for ${product.title}.` }, { status: 400 });
    }
    orderItems.push({ product: product._id, title: product.title, price: product.price, quantity: item.quantity });
    total += product.price * item.quantity;
  }

  const order = await Order.create({ user: user.id, items: orderItems, total, customerName, address, phone });
  for (const item of items) {
    await Product.updateOne({ _id: item.productId }, { $inc: { stock: -item.quantity } });
  }
  return NextResponse.json({ order }, { status: 201 });
}
