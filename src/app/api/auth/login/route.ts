import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { createSession } from "@/lib/auth";
import { loginSchema, firstError } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const parsed = loginSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
    }
    await connectDB();
    const user = await User.findOne({ email: parsed.data.email.toLowerCase() });
    // One general message for both cases, so attackers cannot learn
    // which emails have accounts.
    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });
    }
    await createSession(user);
    return NextResponse.json({ message: "Logged in." });
  } catch {
    return NextResponse.json({ error: "Could not log in. Check the database connection and try again." }, { status: 500 });
  }
}
