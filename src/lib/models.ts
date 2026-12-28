import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { CATEGORIES } from "./categories";

// ---------- User: one account. passwordHash is a bcrypt hash, never plain text.
const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

// ---------- Product: the main CRUD resource. owner = the user who created it.
const productSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 90 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 600 },
    price: { type: Number, required: true, min: 1, max: 10000000 },
    stock: { type: Number, required: true, min: 0, max: 10000 },
    category: { type: String, required: true, enum: CATEGORIES },
    imageUrl: { type: String, default: "" },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true }
);
productSchema.index({ title: "text", description: "text" });

// ---------- Order: a second related collection. Prices are copied from the
// database at checkout time, so a buyer cannot change a price in the browser.
const orderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1, max: 20 },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [orderItemSchema], required: true },
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["Placed", "Cancelled"], default: "Placed" },
    customerName: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof userSchema>;
export type ProductDoc = InferSchemaType<typeof productSchema>;
export type OrderDoc = InferSchemaType<typeof orderSchema>;

// Reuse compiled models if Next.js reloads this file.
export const User = mongoose.models.User || mongoose.model("User", userSchema);
export const Product = mongoose.models.Product || mongoose.model("Product", productSchema);
export const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
