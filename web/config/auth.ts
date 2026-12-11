import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectDB } from "@/config/dbConnect";
import User from "@/models/user.model";

export type AuthPayload = {
  userId: string;
  role: "user" | "admin";
};

export function verifyToken(token: string): AuthPayload | null {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) return null;
    return jwt.verify(token, secret) as AuthPayload;
  } catch {
    return null;
  }
}

export async function getSessionUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;
    if (!token) return null;

    const decoded = verifyToken(token);
    if (!decoded?.userId) return null;

    await connectDB();
    const user = await User.findById(decoded.userId)
      .select("name email role access courseAccess courseAccessRequests")
      .lean();

    return user || null;
  } catch {
    return null;
  }
}

export async function requireAuth() {
  const user = await getSessionUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json(
        { message: "Authentication required" },
        { status: 401 },
      ),
    };
  }
  return { user, error: null };
}

export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json(
        { message: "Authentication required" },
        { status: 401 },
      ),
    };
  }
  if (user.role !== "admin") {
    return {
      user: null,
      error: NextResponse.json(
        { message: "Forbidden: Admin access required" },
        { status: 403 },
      ),
    };
  }
  return { user, error: null };
}
