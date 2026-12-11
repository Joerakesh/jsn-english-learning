import { NextResponse } from "next/server";
import { connectDB } from "@/config/dbConnect";
import { requireAuth } from "@/config/auth";
import { getTestCourseCodes, userCanAccessTest } from "@/config/courseAccess";
import Test from "@/models/test.model";

export async function GET() {
  try {
    const { user, error } = await requireAuth();
    if (error) return error;

    await connectDB();

    const tests = await Test.find({ isActive: true })
      .select("-questions")
      .sort({ createdAt: -1 })
      .lean();

    const accessibleTests = tests
      .filter((test) => userCanAccessTest(user, test))
      .map((test) => ({
        ...test,
        courseCodes: getTestCourseCodes(test),
      }));

    return NextResponse.json(accessibleTests, { status: 200 });
  } catch (error) {
    console.error("Fetch Tests Error:", error);
    return NextResponse.json(
      { message: "Failed to fetch tests" },
      { status: 500 },
    );
  }
}
