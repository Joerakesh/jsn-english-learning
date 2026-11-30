import { NextResponse } from "next/server";
import { connectDB } from "@/config/dbConnect";
import Test from "@/models/test.model";
import mongoose from "mongoose";
import { getAuthenticatedUser, COURSE_CODES } from "@/config/courseAccess";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await getAuthenticatedUser();
    if (!admin || admin.role !== "admin") return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ message: "Invalid ID" }, { status: 400 });
    const test = await Test.findById(id);
    if (!test) return NextResponse.json({ message: "Test not found" }, { status: 404 });
    return NextResponse.json(test);
  } catch {
    return NextResponse.json({ message: "Failed to fetch test" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await getAuthenticatedUser();
    if (!admin || admin.role !== "admin") return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    const { id } = await params;
    const { courseCode, unitNumber } = await request.json();
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ message: "Invalid test ID" }, { status: 400 });
    if (!COURSE_CODES.includes(courseCode) || !Number.isInteger(unitNumber) || unitNumber < 1 || unitNumber > 10) {
      return NextResponse.json({ message: "Select a valid course and unit (1–10)" }, { status: 400 });
    }
    await connectDB();
    const test = await Test.findByIdAndUpdate(id, { $set: { courseCode, unitNumber } }, { new: true, runValidators: true });
    if (!test) return NextResponse.json({ message: "Test not found" }, { status: 404 });
    return NextResponse.json({ message: "Test course and unit updated", test });
  } catch {
    return NextResponse.json({ message: "Failed to update test classification" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await getAuthenticatedUser();
    if (!admin || admin.role !== "admin") return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ message: "Invalid test ID" }, { status: 400 });
    await connectDB();
    const deleted = await Test.findByIdAndDelete(id);
    if (!deleted) return NextResponse.json({ message: "Test not found" }, { status: 404 });
    return NextResponse.json({ message: "Deleted successfully" });
  } catch {
    return NextResponse.json({ message: "Failed to delete test" }, { status: 500 });
  }
}
