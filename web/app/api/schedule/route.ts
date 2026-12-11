import { NextResponse } from "next/server";
import { connectDB } from "@/config/dbConnect";
import Schedule from "@/models/schedule.model";
import { requireAdmin } from "@/config/auth";

export async function GET() {
  try {
    await connectDB();
    const schedule = await Schedule.findOne().lean();

    if (!schedule) {
      return NextResponse.json({ isActive: false }, { status: 200 });
    }

    return NextResponse.json(schedule, { status: 200 });
  } catch (error) {
    console.error("Schedule GET Error:", error);
    return NextResponse.json(
      { message: "Failed to fetch schedule" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();
    const data = await req.json();

    const allowedFields = {
      ...(data.classUnit !== undefined && { classUnit: String(data.classUnit) }),
      ...(data.classFromDate !== undefined && { classFromDate: String(data.classFromDate) }),
      ...(data.classToDate !== undefined && { classToDate: String(data.classToDate) }),
      ...(data.testUnit !== undefined && { testUnit: String(data.testUnit) }),
      ...(data.testDate !== undefined && { testDate: String(data.testDate) }),
      ...(data.isActive !== undefined && { isActive: Boolean(data.isActive) }),
    };

    const updatedSchedule = await Schedule.findOneAndUpdate(
      {},
      { $set: allowedFields },
      { new: true, upsert: true },
    );

    return NextResponse.json(
      { success: true, data: updatedSchedule },
      { status: 200 },
    );
  } catch (error) {
    console.error("Schedule POST Error:", error);
    return NextResponse.json(
      { message: "Failed to update schedule" },
      { status: 500 },
    );
  }
}
