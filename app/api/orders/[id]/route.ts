import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/config/dbConnect";
import { requireAdmin, requireAuth } from "@/config/auth";
import Order from "@/models/order.model";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid Order ID" }, { status: 400 });
    }

    const { status, trackingId } = await req.json();
    await connectDB();

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status, trackingId },
      { new: true },
    );

    if (!updatedOrder) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error) {
    console.error("Order PATCH Error:", error);
    return NextResponse.json({ message: "Update failed" }, { status: 500 });
  }
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { user, error } = await requireAuth();
    if (error) return error;

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid Order ID" }, { status: 400 });
    }

    await connectDB();
    const order = await Order.findById(id).populate("material").lean();

    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    if (
      user.role !== "admin" &&
      order.user.toString() !== user._id.toString()
    ) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("Order GET Error:", error);
    return NextResponse.json({ message: "Fetch failed" }, { status: 500 });
  }
}
