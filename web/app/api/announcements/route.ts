import { NextResponse } from "next/server";
import { connectDB } from "@/config/dbConnect";
import Announcement from "@/models/announcement.model";
import { requireAdmin } from "@/config/auth";

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get("active") === "true";

    const query = activeOnly ? { isActive: true } : {};
    const announcements = await Announcement.find(query)
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(announcements);
  } catch (error) {
    console.error("Announcement GET Error:", error);
    return NextResponse.json(
      { message: "Failed to fetch announcements" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();
    const body = await request.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!message) {
      return NextResponse.json(
        { message: "Message is required" },
        { status: 400 },
      );
    }

    const newAnnouncement = await Announcement.create({
      message,
      isActive: true,
    });

    return NextResponse.json(newAnnouncement, { status: 201 });
  } catch (error) {
    console.error("Announcement POST Error:", error);
    return NextResponse.json(
      { message: "Failed to create announcement" },
      { status: 500 },
    );
  }
}
