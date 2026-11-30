import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import Test from "@/models/test.model";
import User from "@/models/user.model";
import { connectDB } from "@/config/dbConnect";

const COURSE_TYPES: Record<string, string[]> = {
  UG_TRB: ["UG TRB"], PG_TRB: ["PG TRB"], NET_SET: ["NET", "SET"],
};

async function currentUser() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    await connectDB();
    return await User.findById(decoded.userId).select("role courseAccess");
  } catch { return null; }
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ message: "Invalid Test ID" }, { status: 400 });
    const test = await Test.findById(id).select("-questions.correctAnswer -questions.explanation");
    if (!test) return NextResponse.json({ message: "Test not found" }, { status: 404 });

    if (user.role !== "admin") {
      const allowed = (user.courseAccess || []).filter((item: any) => item.status === "active").map((item: any) => item.course);
      const inferred = test.courseCode || Object.keys(COURSE_TYPES).find((code) => COURSE_TYPES[code].includes(test.examType));
      if (!inferred || !allowed.includes(inferred)) return NextResponse.json({ message: "You do not have access to this course" }, { status: 403 });
    }
    return NextResponse.json(test);
  } catch (error) {
    console.error("Fetch test error", error);
    return NextResponse.json({ message: "Failed to fetch test details" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await currentUser();
    if (user?.role !== "admin") return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ message: "Invalid Test ID" }, { status: 400 });
    const { courseCode, unitNumber } = await request.json();
    if (!["UG_TRB", "PG_TRB", "NET_SET"].includes(courseCode)) return NextResponse.json({ message: "Invalid course" }, { status: 400 });
    if (!Number.isInteger(unitNumber) || unitNumber < 1 || unitNumber > 10) return NextResponse.json({ message: "Unit must be between 1 and 10" }, { status: 400 });
    const test = await Test.findByIdAndUpdate(id, { $set: { courseCode, unitNumber } }, { new: true, runValidators: true });
    if (!test) return NextResponse.json({ message: "Test not found" }, { status: 404 });
    return NextResponse.json({ message: "Test course and unit updated", test });
  } catch (error) {
    console.error("Update test categorisation error", error);
    return NextResponse.json({ message: "Unable to update test categorisation" }, { status: 500 });
  }
}
