import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { connectDB } from "./db";
import { User } from "./models";

const COOKIE_NAME = "techkart_session";

function secretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET is missing or too short (use at least 32 characters).");
  }
  return new TextEncoder().encode(secret);
}

// Create a signed session token and store it in an httpOnly cookie.
// httpOnly means browser JavaScript cannot read it, which helps against XSS.
export async function createSession(user: { _id: unknown; name: string; email: string }) {
  const token = await new SignJWT({ name: user.name, email: user.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user._id))
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

// Read and verify the cookie, then load the real user from MongoDB.
// Returns null when there is no valid login.
export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secretKey());
    if (!payload.sub) return null;
    await connectDB();
    const user = await User.findById(payload.sub).select("name email").lean();
    if (!user) return null;
    return { id: String(user._id), name: user.name, email: user.email };
  } catch {
    return null;
  }
}
