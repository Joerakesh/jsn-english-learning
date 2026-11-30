import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import User from "@/models/user.model";
import { connectDB } from "@/config/dbConnect";

export const COURSE_CODES = ["UG_TRB", "PG_TRB", "NET_SET"] as const;
export type CourseCode = (typeof COURSE_CODES)[number];

export async function getAuthenticatedUser() {
  await connectDB();
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    return await User.findById(payload.userId).select("role courseAccess");
  } catch {
    return null;
  }
}
