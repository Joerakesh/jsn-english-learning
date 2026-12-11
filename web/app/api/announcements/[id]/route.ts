import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/config/dbConnect";
import Announcement from "@/models/announcement.model";
import { requireAdmin } from "@/config/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();
    const { id } = await params;
    const body = await request.json();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid ID" }, { status: 400 });
    }

    const updated = await Announcement.findByIdAndUpdate(
      id,
      { isActive: Boolean(body.isActive) },
      { new: true },
    );

    if (!updated) {
      return NextResponse.json(
        { message: "Announcement not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Announcement PATCH Error:", error);
    return NextResponse.json(
      { message: "Failed to update announcement" },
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

    await connectDB();
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid ID" }, { status: 400 });
    }

    const deleted = await Announcement.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json(
        { message: "Announcement not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error) {
    console.error("Announcement DELETE Error:", error);
    return NextResponse.json(
      { message: "Failed to delete announcement" },
      { status: 500 },
    );
  }
}
