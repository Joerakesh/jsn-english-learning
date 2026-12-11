import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/config/dbConnect";
import { requireAuth } from "@/config/auth";
import Order from "@/models/order.model";
import TestResult from "@/models/testResult.model";
import "@/models/test.model";
import "@/models/material.model";

export async function GET(request: Request) {
  try {
    const { user, error } = await requireAuth();
    if (error) return error;

    await connectDB();

    const { searchParams } = new URL(request.url);
    const requestedUserId = searchParams.get("userId");

    let targetUserId = user._id.toString();
    if (requestedUserId && user.role === "admin") {
      if (!mongoose.Types.ObjectId.isValid(requestedUserId)) {
        return NextResponse.json(
          { message: "Invalid User ID" },
          { status: 400 },
        );
      }
      targetUserId = requestedUserId;
    }

    const [orders, testResults] = await Promise.all([
      Order.find({ user: targetUserId })
        .populate("material")
        .sort({ createdAt: -1 }),
      TestResult.find({ user: targetUserId })
        .populate("test", "title subject examType durationInMinutes")
        .sort({ createdAt: -1 }),
    ]);

    return NextResponse.json({ orders, testResults }, { status: 200 });
  } catch (error) {
    console.error("Dashboard Fetch Error:", error);
    return NextResponse.json(
      { message: "Failed to load dashboard data" },
      { status: 500 },
    );
  }
}
