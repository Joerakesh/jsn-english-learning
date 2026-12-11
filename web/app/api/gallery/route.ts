import { NextResponse } from "next/server";
import { connectDB } from "@/config/dbConnect";
import Gallery from "@/models/gallery.model";

export async function GET() {
  try {
    await connectDB();
    const items = await Gallery.find({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json(items);
  } catch (error) {
    console.error("Public Gallery GET Error:", error);
    return NextResponse.json(
      { message: "Failed to fetch gallery" },
      { status: 500 },
    );
  }
}
