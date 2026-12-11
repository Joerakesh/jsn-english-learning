import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/config/dbConnect";
import { requireAdmin } from "@/config/auth";
import Test from "@/models/test.model";
import { TEST_COURSE_CODES, TestCourseCode } from "@/config/courseAccess";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid ID" }, { status: 400 });
    }

    await connectDB();
    const test = await Test.findById(id);
    if (!test) {
      return NextResponse.json({ message: "Test not found" }, { status: 404 });
    }
    return NextResponse.json(test);
  } catch {
    return NextResponse.json(
      { message: "Failed to fetch test" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid test ID" }, { status: 400 });
    }

    const body = await request.json();
    const rawCodes: string[] = Array.isArray(body.courseCodes)
      ? body.courseCodes
      : body.courseCode
        ? [body.courseCode]
        : [];

    const courseCodes = [...new Set(rawCodes)].filter((c): c is TestCourseCode =>
      (TEST_COURSE_CODES as readonly string[]).includes(c),
    );

    const unitNumber = Number(body.unitNumber);
    if (
      courseCodes.length === 0 ||
      !Number.isInteger(unitNumber) ||
      unitNumber < 1 ||
      unitNumber > 10
    ) {
      return NextResponse.json(
        { message: "Select at least one course and a valid unit (1–10)" },
        { status: 400 },
      );
    }

    await connectDB();
    const test = await Test.findByIdAndUpdate(
      id,
      {
        $set: {
          courseCodes,
          courseCode: courseCodes[0],
          unitNumber,
        },
      },
      { new: true, runValidators: true },
    );

    if (!test) {
      return NextResponse.json({ message: "Test not found" }, { status: 404 });
    }
    return NextResponse.json({
      message: "Test course and unit updated",
      test,
    });
  } catch {
    return NextResponse.json(
      { message: "Failed to update test classification" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid test ID" }, { status: 400 });
    }

    await connectDB();
    const deleted = await Test.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ message: "Test not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Deleted successfully" });
  } catch {
    return NextResponse.json(
      { message: "Failed to delete test" },
      { status: 500 },
    );
  }
}
