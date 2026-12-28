import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Product } from "@/lib/models";
import { getCurrentUser } from "@/lib/auth";
import { productSchema, firstError } from "@/lib/validation";

// GET /api/products - public list, with optional ?search= and ?category=
export async function GET(request: Request) {
  try {
    await connectDB();
    const url = new URL(request.url);
    const search = (url.searchParams.get("search") ?? "").trim().slice(0, 80);
    const category = (url.searchParams.get("category") ?? "").trim();
    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;
    if (search) {
      // Escape regex characters so user text is treated as plain text.
      const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: safe, $options: "i" };
    }
    const products = await Product.find(filter).sort({ createdAt: -1 }).limit(60).lean();
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: "Could not load products." }, { status: 500 });
  }
}

// POST /api/products - create a product owned by the logged-in user.
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const parsed = productSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  }
  try {
    await connectDB();
    const product = await Product.create({ ...parsed.data, owner: user.id });
    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save the product." }, { status: 500 });
  }
}
