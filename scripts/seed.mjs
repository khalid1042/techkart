// Seed script: creates the demo account and 8 sample products.
// Run it once after adding MONGODB_URI to .env.local:  npm run seed
import fs from "node:fs";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Small .env.local reader so this plain Node script can find the URI.
if (!process.env.MONGODB_URI && fs.existsSync(".env.local")) {
  for (const line of fs.readFileSync(".env.local", "utf8").split("\n")) {
    const match = line.match(/^([A-Z_]+)=(.*)$/);
    if (match) process.env[match[1]] = match[2].trim();
  }
}
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is missing. Copy .env.example to .env.local and add your MongoDB Atlas URI.");
  process.exit(1);
}

const userSchema = new mongoose.Schema(
  { name: String, email: { type: String, unique: true }, passwordHash: String },
  { timestamps: true }
);
const productSchema = new mongoose.Schema(
  {
    title: String, description: String, price: Number, stock: Number,
    category: String, imageUrl: String,
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);
const User = mongoose.models.User || mongoose.model("User", userSchema);
const Product = mongoose.models.Product || mongoose.model("Product", productSchema);

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;
const sampleProducts = [
  { title: "Wireless Noise-Cancelling Headphones", description: "Comfortable over-ear headphones with active noise cancelling, Bluetooth 5.3 and 40 hours of battery life.", price: 12999, stock: 25, category: "Audio", imageUrl: img("photo-1505740420928-5e560c06d30e") },
  { title: "Smart Watch Series 5", description: "Fitness tracking, heart-rate sensor, sleep monitoring and a bright always-on display for daily use.", price: 8999, stock: 40, category: "Wearables", imageUrl: img("photo-1523275335684-37898b6baf30") },
  { title: "Mechanical RGB Keyboard", description: "Hot-swappable mechanical switches, aluminium body and per-key RGB lighting for work and gaming.", price: 7499, stock: 30, category: "Computing", imageUrl: img("photo-1587829741301-dc798b83add3") },
  { title: "Wireless Gaming Mouse", description: "Lightweight gaming mouse with a 26K DPI sensor, fast wireless connection and long battery life.", price: 4499, stock: 50, category: "Gaming", imageUrl: img("photo-1527864550417-7fd91fc51a46") },
  { title: "Bluetooth Portable Speaker", description: "Room-filling sound, deep bass and IPX7 water resistance in a small portable design.", price: 5999, stock: 35, category: "Audio", imageUrl: img("photo-1608043152269-423dbba4e7e1") },
  { title: "True Wireless Earbuds", description: "Clear calls, punchy bass and a pocket-size charging case with up to 30 hours of total play time.", price: 3999, stock: 60, category: "Audio", imageUrl: img("photo-1590658268037-6bf12165a8df") },
  { title: "Laptop Backpack with USB Port", description: "Padded 15.6-inch laptop sleeve, anti-theft pocket and a built-in USB charging port.", price: 3499, stock: 45, category: "Accessories", imageUrl: img("photo-1553062407-98eeb64c6a62") },
  { title: "4K Action Camera", description: "Shoot sharp 4K video with image stabilisation, a waterproof case and dual screens.", price: 18999, stock: 15, category: "Accessories", imageUrl: img("photo-1526170375885-4d8ecf77b99f") },
];

await mongoose.connect(process.env.MONGODB_URI);
const passwordHash = await bcrypt.hash("Demo1234", 12);
const demo = await User.findOneAndUpdate(
  { email: "demo@techkart.test" },
  { name: "Demo Seller", email: "demo@techkart.test", passwordHash },
  { upsert: true, returnDocument: "after" }
);
for (const product of sampleProducts) {
  await Product.findOneAndUpdate(
    { title: product.title, owner: demo._id },
    { ...product, owner: demo._id },
    { upsert: true }
  );
}
console.log(`Seed complete: demo account demo@techkart.test / Demo1234 and ${sampleProducts.length} sample products.`);
await mongoose.disconnect();
