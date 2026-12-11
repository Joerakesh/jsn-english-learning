import { NextResponse } from "next/server";
import { connectDB } from "@/config/dbConnect";
import { requireAdmin } from "@/config/auth";
import User from "@/models/user.model";
import { COURSE_CODES } from "@/config/courseAccess";

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();
    const users = await User.find({ role: { $ne: "admin" } })
      .select("name email phone approvalStatus courseAccess courseAccessRequests createdAt")
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json(users);
  } catch {
    return NextResponse.json(
      { message: "Unable to load course requests" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { userId, course, action } = await request.json();

    if (
      !userId ||
      !["approve", "reject", "revoke", "assign", "approve_all"].includes(action)
    ) {
      return NextResponse.json({ message: "Invalid request" }, { status: 400 });
    }

    if (action !== "approve_all" && !COURSE_CODES.includes(course)) {
      return NextResponse.json({ message: "Invalid course" }, { status: 400 });
    }

    await connectDB();
    const user = await User.findById(userId);
    if (!user || user.role === "admin") {
      return NextResponse.json(
        { message: "Student not found" },
        { status: 404 },
      );
    }

    if (action === "approve_all") {
      const pendingCourses = (user.courseAccessRequests || [])
        .filter((entry: any) => entry.status === "pending")
        .map((entry: any) => entry.course);

      for (const c of pendingCourses) {
        const existing = user.courseAccess.find((entry: any) => entry.course === c);
        if (existing) {
          existing.status = "active";
          existing.assignedAt = new Date();
        } else {
          user.courseAccess.push({
            course: c,
            status: "active",
            assignedAt: new Date(),
          });
        }
      }

      for (const reqItem of user.courseAccessRequests || []) {
        if (reqItem.status === "pending") {
          reqItem.status = "approved";
          reqItem.reviewedAt = new Date();
        }
      }

      user.approvalStatus = "approved";
      user.access = { ...(user.access || {}), tests: true };
    } else {
      if (action === "approve" || action === "assign") {
        const existing = user.courseAccess.find(
          (entry: any) => entry.course === course,
        );
        if (existing) {
          existing.status = "active";
          existing.assignedAt = new Date();
        } else {
          user.courseAccess.push({
            course,
            status: "active",
            assignedAt: new Date(),
          });
        }
        user.approvalStatus = "approved";
        user.access = { ...(user.access || {}), tests: true };
      } else if (action === "revoke") {
        const existing = user.courseAccess.find(
          (entry: any) => entry.course === course,
        );
        if (existing) existing.status = "revoked";
      }

      const pending = user.courseAccessRequests.find(
        (entry: any) => entry.course === course && entry.status === "pending",
      );
      if (pending && (action === "approve" || action === "reject")) {
        pending.status = action === "approve" ? "approved" : "rejected";
        pending.reviewedAt = new Date();
      }

      const hasAnyActive = (user.courseAccess || []).some(
        (entry: any) => entry.status === "active",
      );
      const hasAnyPending = (user.courseAccessRequests || []).some(
        (entry: any) => entry.status === "pending",
      );
      if (!hasAnyActive && !hasAnyPending && action === "reject") {
        user.approvalStatus = "rejected";
      }
    }

    await user.save();
    return NextResponse.json({
      message: "Course access updated",
      approvalStatus: user.approvalStatus,
      courseAccess: user.courseAccess,
      requests: user.courseAccessRequests,
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to update course access" },
      { status: 500 },
    );
  }
}
