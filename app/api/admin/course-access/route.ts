import { NextResponse } from "next/server";
import { connectDB } from "@/config/dbConnect";
import User from "@/models/user.model";
import { COURSE_CODES, getAuthenticatedUser } from "@/config/courseAccess";

export async function GET() {
  try {
    const admin = await getAuthenticatedUser();
    if (!admin || admin.role !== "admin") return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    await connectDB();
    const users = await User.find({ role: { $ne: "admin" } })
      .select("name email courseAccess courseAccessRequests")
      .sort({ name: 1 }).lean();
    return NextResponse.json(users);
  } catch {
    return NextResponse.json({ message: "Unable to load course requests" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getAuthenticatedUser();
    if (!admin || admin.role !== "admin") return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    const { userId, course, action } = await request.json();
    if (!userId || !COURSE_CODES.includes(course) || !["approve", "reject", "revoke", "assign"].includes(action)) {
      return NextResponse.json({ message: "Invalid request" }, { status: 400 });
    }
    await connectDB();
    const user = await User.findById(userId);
    if (!user || user.role === "admin") return NextResponse.json({ message: "Student not found" }, { status: 404 });

    if (action === "approve" || action === "assign") {
      const existing = user.courseAccess.find((entry: any) => entry.course === course);
      if (existing) { existing.status = "active"; existing.assignedAt = new Date(); }
      else user.courseAccess.push({ course, status: "active", assignedAt: new Date() });
    } else if (action === "revoke") {
      const existing = user.courseAccess.find((entry: any) => entry.course === course);
      if (existing) existing.status = "revoked";
    }

    const pending = user.courseAccessRequests.find((entry: any) => entry.course === course && entry.status === "pending");
    if (pending && (action === "approve" || action === "reject")) {
      pending.status = action === "approve" ? "approved" : "rejected";
      pending.reviewedAt = new Date();
    }
    await user.save();
    return NextResponse.json({ message: "Course access updated", courseAccess: user.courseAccess, requests: user.courseAccessRequests });
  } catch {
    return NextResponse.json({ message: "Unable to update course access" }, { status: 500 });
  }
}
