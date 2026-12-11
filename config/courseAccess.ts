import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import User from "@/models/user.model";
import { connectDB } from "@/config/dbConnect";

export const COURSE_CODES = ["UG_TRB", "PG_TRB", "NET_SET"] as const;
export const TEST_COURSE_CODES = ["UG_TRB", "PG_TRB", "NET_SET", "ALL"] as const;

export type CourseCode = (typeof COURSE_CODES)[number];
export type TestCourseCode = (typeof TEST_COURSE_CODES)[number];

export const COURSE_LABELS: Record<TestCourseCode, string> = {
  UG_TRB: "UG TRB English",
  PG_TRB: "PG TRB English",
  NET_SET: "NET / SET English",
  ALL: "All Online Tests",
};

export function getTestCourseCodes(test: {
  courseCodes?: string[];
  courseCode?: string | null;
  examType?: string;
}): TestCourseCode[] {
  if (Array.isArray(test.courseCodes) && test.courseCodes.length > 0) {
    return test.courseCodes.filter((c): c is TestCourseCode =>
      (TEST_COURSE_CODES as readonly string[]).includes(c),
    );
  }
  if (
    test.courseCode &&
    (TEST_COURSE_CODES as readonly string[]).includes(test.courseCode)
  ) {
    return [test.courseCode as TestCourseCode];
  }
  if (test.examType === "UG TRB") return ["UG_TRB"];
  if (test.examType === "PG TRB") return ["PG_TRB"];
  if (test.examType === "NET" || test.examType === "SET") return ["NET_SET"];
  return [];
}

export function userCanAccessTest(
  user: { role?: string; courseAccess?: Array<{ course: string; status: string }> },
  test: { courseCodes?: string[]; courseCode?: string | null; examType?: string },
): boolean {
  if (user.role === "admin") return true;
  const activeCourses = (user.courseAccess || [])
    .filter((entry) => entry.status === "active")
    .map((entry) => entry.course);

  if (activeCourses.length === 0) return false;

  const testCourses = getTestCourseCodes(test);
  if (testCourses.includes("ALL")) return true;

  return testCourses.some((code) => activeCourses.includes(code));
}

export async function getAuthenticatedUser() {
  await connectDB();
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };
    return await User.findById(payload.userId).select(
      "name email role approvalStatus courseAccess courseAccessRequests",
    );
  } catch {
    return null;
  }
}
