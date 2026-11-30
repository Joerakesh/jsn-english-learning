import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { connectDB } from "@/config/dbConnect";
import User from "@/models/user.model";
import Test from "@/models/test.model";

const LEGACY_EXAM_TYPES: Record<string, string[]> = {
  UG_TRB: ["UG TRB"],
  PG_TRB: ["PG TRB"],
  NET_SET: ["NET", "SET"],
};

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };

    await connectDB();

    const user = await User.findById(decoded.userId)
      .select("role courseAccess")
      .lean();

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const filter: Record<string, unknown> = { isActive: true };

    if (user.role !== "admin") {
      const allowedCourses = (user.courseAccess || [])
        .filter((entry: any) => entry.status === "active")
        .map((entry: any) => entry.course);

      if (allowedCourses.length === 0) {
        return NextResponse.json([], { status: 200 });
      }

      const legacyTypes = [...new Set(
        allowedCourses.flatMap((course: string) => LEGACY_EXAM_TYPES[course] || []),
      )];

      filter.$or = [
        { courseCode: { $in: allowedCourses } },
        { courseCode: { $exists: false }, examType: { $in: legacyTypes } },
        { courseCode: null, examType: { $in: legacyTypes } },
      ];
    }

    const tests = await Test.find(filter)
      .select("-questions")
      .sort({ createdAt: -1 });

    return NextResponse.json(tests, { status: 200 });
  } catch (error) {
    console.error("Fetch Tests Error:", error);
    return NextResponse.json(
      { message: "Failed to fetch tests" },
      { status: 500 },
    );
  }
}
