import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { createSession } from "@/lib/auth";
import { signupSchema, firstError } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const parsed = signupSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
    }
    const { name, password } = parsed.data;
    const email = parsed.data.email.toLowerCase();

    await connectDB();
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json({ error: "This email is already used. Please log in." }, { status: 409 });
    }

    // Hash the password with bcrypt (cost 12). Plain text is never stored.
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash });
    await createSession(user);
    return NextResponse.json({ message: "Account created." }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create the account. Check the database connection and try again." }, { status: 500 });
  }
}
