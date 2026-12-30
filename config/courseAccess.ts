import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "@/models/user.model";
import { connectDB } from "@/config/dbConnect";

export const COURSE_CODES = ["UG_TRB", "PG_TRB", "NET_SET"] as const;
export type CourseCode = (typeof COURSE_CODES)[number];

export async function getAuthenticatedUser() {
  const token = (await cookies()).get("auth_token")?.value;
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return null;
  let userId: string;
  try {
    const payload = jwt.verify(token, secret, { algorithms: ["HS256"] }) as { userId?: string };
    if (!payload.userId || !mongoose.Types.ObjectId.isValid(payload.userId)) return null;
    userId = payload.userId;
  } catch {
    return null;
  }
  await connectDB();
  return await User.findById(userId).select("name email role access courseAccess courseAccessRequests");
}
