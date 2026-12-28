import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Product } from "@/lib/models";
import { getCurrentUser } from "@/lib/auth";
import { productSchema, firstError } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  await connectDB();
  const product = await Product.findById(id).lean();
  if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  return NextResponse.json({ product });
}

// PATCH - edit. The ownership check on the server stops IDOR attacks:
// changing the id in the URL cannot edit another user's product.
export async function PATCH(request: Request, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  const parsed = productSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  }
  await connectDB();
  const updated = await Product.findOneAndUpdate(
    { _id: id, owner: user.id },
    parsed.data,
    { returnDocument: "after", runValidators: true }
  ).lean();
  if (!updated) {
    return NextResponse.json({ error: "Product not found, or it does not belong to you." }, { status: 404 });
  }
  return NextResponse.json({ product: updated });
}

// DELETE - same ownership check as edit.
export async function DELETE(_request: Request, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  await connectDB();
  const deleted = await Product.findOneAndDelete({ _id: id, owner: user.id }).lean();
  if (!deleted) {
    return NextResponse.json({ error: "Product not found, or it does not belong to you." }, { status: 404 });
  }
  return NextResponse.json({ message: "Product deleted." });
}
