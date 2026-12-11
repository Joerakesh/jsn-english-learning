import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/config/dbConnect";
import Testimonial from "@/models/testimonial.model";
import { requireAdmin } from "@/config/auth";

export async function GET() {
  try {
    await connectDB();
    const testimonials = await Testimonial.find({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(testimonials, { status: 200 });
  } catch (error) {
    console.error("Testimonial GET Error:", error);
    return NextResponse.json(
      { message: "Failed to fetch testimonials" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();
    const body = await req.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const role = typeof body.role === "string" ? body.role.trim() : "";
    const rating = Number(body.rating) || 5;

    if (!name || !content) {
      return NextResponse.json(
        { message: "Name and Content are required fields." },
        { status: 400 },
      );
    }

    const newTestimonial = await Testimonial.create({
      name,
      role: role || "JSN Aspirant",
      content,
      rating: Math.min(5, Math.max(1, rating)),
      isActive: true,
    });

    return NextResponse.json(
      { message: "Testimonial added successfully", data: newTestimonial },
      { status: 201 },
    );
  } catch (error) {
    console.error("Testimonial POST Error:", error);
    return NextResponse.json(
      { message: "Failed to create testimonial" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();
    const url = new URL(req.url);
    const id = url.searchParams.get("id");

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Valid ID required" }, { status: 400 });
    }

    const deleted = await Testimonial.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Testimonial DELETE Error:", error);
    return NextResponse.json({ message: "Delete failed" }, { status: 500 });
  }
}
