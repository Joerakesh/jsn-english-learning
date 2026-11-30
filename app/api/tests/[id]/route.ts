import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Test from "@/models/test.model";
import { connectDB } from "@/config/dbConnect";
import { getAuthenticatedUser } from "@/config/courseAccess";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const current = await getAuthenticatedUser();
    if (!current) return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ message: "Invalid Test ID" }, { status: 400 });

    await connectDB();
    const test = await Test.findById(id);
    if (!test || !test.isActive) return NextResponse.json({ message: "Test not found" }, { status: 404 });

    if (current.role !== "admin") {
      const course = test.courseCode || (
        test.examType === "UG TRB" ? "UG_TRB" :
        test.examType === "PG TRB" ? "PG_TRB" :
        ["NET", "SET"].includes(test.examType) ? "NET_SET" : null
      );
      const allowed = course && (current.courseAccess || []).some(
        (entry: any) => entry.course === course && entry.status === "active",
      );
      if (!allowed) return NextResponse.json({ message: "You do not have access to this course" }, { status: 403 });
    }

    test.questions.forEach((question: any) => {
      question.correctAnswer = undefined;
      question.explanation = undefined;
    });
    return NextResponse.json(test, { status: 200 });
  } catch (error) {
    console.error("Fetch Single Test Error:", error);
    return NextResponse.json({ message: "Failed to fetch test details" }, { status: 500 });
  }
}
