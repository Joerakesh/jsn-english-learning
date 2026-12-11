import { NextResponse } from "next/server";
import { connectDB } from "@/config/dbConnect";
import User from "@/models/user.model";
import { COURSE_CODES, getAuthenticatedUser } from "@/config/courseAccess";

export async function GET() {
  try {
    const current = await getAuthenticatedUser();
    if (!current) return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    await connectDB();
    const user = await User.findById(current._id).select("courseAccess courseAccessRequests");
    return NextResponse.json({
      courseAccess: user?.courseAccess || [],
      requests: user?.courseAccessRequests || [],
    });
  } catch {
    return NextResponse.json({ message: "Unable to load course access" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const current = await getAuthenticatedUser();
    if (!current) return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    if (current.role === "admin") return NextResponse.json({ message: "Admins do not need course access" }, { status: 400 });
    const { course } = await request.json();
    if (!COURSE_CODES.includes(course)) return NextResponse.json({ message: "Invalid course" }, { status: 400 });
    await connectDB();
    const user = await User.findById(current._id);
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
    const active = user.courseAccess?.some((item: any) => item.course === course && item.status === "active");
    if (active) return NextResponse.json({ message: "You already have access to this course" }, { status: 409 });
    const pending = user.courseAccessRequests?.some((item: any) => item.course === course && item.status === "pending");
    if (pending) return NextResponse.json({ message: "A request for this course is already pending" }, { status: 409 });
    user.courseAccessRequests.push({ course, status: "pending", requestedAt: new Date() });
    await user.save();
    return NextResponse.json({ message: "Course access request submitted" }, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Unable to submit course request" }, { status: 500 });
  }
}
