import { NextResponse } from "next/server";
import mongoose from "mongoose";
import TestResult from "@/models/testResult.model";
import { connectDB } from "@/config/dbConnect";
import { getAuthenticatedUser } from "@/config/courseAccess";

export async function GET(request: Request, { params }: { params: Promise<{ resultId: string }> }) {
  try {
    const current = await getAuthenticatedUser();
    if (!current) return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    const { resultId } = await params;
    if (!mongoose.Types.ObjectId.isValid(resultId)) return NextResponse.json({ message: "Invalid Result ID" }, { status: 400 });
    await connectDB();

    const result = await TestResult.findById(resultId).populate("test");
    if (!result) return NextResponse.json({ message: "Result not found" }, { status: 404 });
    if (current.role !== "admin" && result.user.toString() !== current._id.toString()) {
      return NextResponse.json({ message: "You cannot view another student's result" }, { status: 403 });
    }
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Fetch Result Error:", error);
    return NextResponse.json({ message: "Failed to fetch test result" }, { status: 500 });
  }
}
