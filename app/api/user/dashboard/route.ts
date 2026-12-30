import { NextResponse } from "next/server";
import Order from "@/models/order.model";
import TestResult from "@/models/testResult.model";
import Test from "@/models/test.model";
import Material from "@/models/material.model";
import { getAuthenticatedUser } from "@/config/courseAccess";

export async function GET(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    const requestedId = new URL(request.url).searchParams.get("userId");
    // Keep the original query parameter compatible, but require a verified session.
    if (requestedId && requestedId !== String(user._id)) {
      return NextResponse.json({ message: "User identity does not match session" }, { status: 403 });
    }
    const [orders, testResults] = await Promise.all([
      Order.find({ user: user._id }).populate({ path: "material", model: Material }).sort({ createdAt: -1 }),
      TestResult.find({ user: user._id }).select("-answers")
        .populate({ path: "test", model: Test, select: "title subject examType courseCode unitNumber durationInMinutes" })
        .sort({ createdAt: -1 }),
    ]);
    return NextResponse.json({ orders, testResults }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (err) {
    console.error("Dashboard fetch:", err);
    return NextResponse.json({ message: "Failed to load dashboard data" }, { status: 500 });
  }
}
