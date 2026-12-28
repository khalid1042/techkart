import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Order, Product } from "@/lib/models";
import { getCurrentUser } from "@/lib/auth";

type Context = { params: Promise<{ id: string }> };

// PATCH /api/orders/[id] - cancel your own order and return the stock.
export async function PATCH(_request: Request, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  await connectDB();
  const order = await Order.findOne({ _id: id, user: user.id });
  if (!order) {
    return NextResponse.json({ error: "Order not found, or it does not belong to you." }, { status: 404 });
  }
  if (order.status === "Cancelled") {
    return NextResponse.json({ error: "This order is already cancelled." }, { status: 400 });
  }
  order.status = "Cancelled";
  await order.save();
  for (const item of order.items) {
    await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
  }
  return NextResponse.json({ order });
}
