import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import User from "@/models/user.model";

export const COURSE_CODES = ["UG_TRB", "PG_TRB", "NET_SET"] as const;
export type CourseCode = (typeof COURSE_CODES)[number];

export async function getAuthenticatedUser() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    return await User.findById(payload.userId).select("role courseAccess");
  } catch {
    return null;
  }
}

export async function hasCourseAccess(userId: string, role: string, course: string) {
  if (role === "admin") return true;
  const user = await User.findById(userId).select("courseAccess");
  return (user?.courseAccess || []).some(
    (entry: any) => entry.course === course && entry.status === "active",
  );
}

export function legacyCourseFromExamType(examType: string) {
  if (examType === "UG TRB") return "UG_TRB";
  if (examType === "PG TRB") return "PG_TRB";
  if (examType === "NET" || examType === "SET") return "NET_SET";
  return null;
}
