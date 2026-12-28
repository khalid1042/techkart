import mongoose from "mongoose";
import { connectDB } from "./db";
import { Product } from "./models";
import type { ProductView } from "./format";

// Convert a MongoDB product document into a simple object for the UI.
function toView(doc: any): ProductView {
  return {
    id: String(doc._id),
    title: doc.title,
    description: doc.description,
    price: doc.price,
    stock: doc.stock,
    category: doc.category,
    imageUrl: doc.imageUrl ?? "",
    ownerId: String(doc.owner?._id ?? doc.owner),
    ownerName: doc.owner?.name ?? "TechKart seller",
  };
}

export async function getProducts(options: {
  search?: string;
  category?: string;
  ownerId?: string;
  limit?: number;
} = {}): Promise<{ products: ProductView[]; dbError: boolean }> {
  try {
    await connectDB();
    const filter: Record<string, unknown> = {};
    if (options.ownerId) filter.owner = options.ownerId;
    if (options.category) filter.category = options.category;
    if (options.search) {
      const safe = options.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: safe, $options: "i" };
    }
    const docs = await Product.find(filter)
      .sort({ createdAt: -1 })
      .limit(options.limit ?? 60)
      .populate("owner", "name")
      .lean();
    return { products: docs.map(toView), dbError: false };
  } catch {
    return { products: [], dbError: true };
  }
}

export async function getProduct(id: string): Promise<ProductView | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  try {
    await connectDB();
    const doc = await Product.findById(id).populate("owner", "name").lean();
    return doc ? toView(doc) : null;
  } catch {
    return null;
  }
}
