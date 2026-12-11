import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/config/dbConnect";
import { requireAdmin } from "@/config/auth";
import TestResult from "@/models/testResult.model";
import Test from "@/models/test.model";
import "@/models/user.model";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid Test ID" }, { status: 400 });
    }

    const test = await Test.findById(id).select(
      "title subject examType totalQuestions",
    );
    if (!test) {
      return NextResponse.json({ message: "Test not found" }, { status: 404 });
    }

    const results = await TestResult.find({ test: id })
      .populate("user", "name email")
      .sort({ score: -1, createdAt: -1 });

    return NextResponse.json({ test, results }, { status: 200 });
  } catch (error) {
    console.error("Test Results Fetch Error:", error);
    return NextResponse.json(
      { message: "Failed to fetch results" },
      { status: 500 },
    );
  }
}
