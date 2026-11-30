import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { connectDB } from "@/config/dbConnect";
import User from "@/models/user.model";

const COURSES = ["UG_TRB", "PG_TRB", "NET_SET"];

export async function POST(request: Request) {
  try {
    const token = (await cookies()).get("auth_token")?.value;
    if (!token) return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    const { course } = await request.json();
    if (!COURSES.includes(course)) return NextResponse.json({ message: "Invalid course" }, { status: 400 });
    await connectDB();
    const user = await User.findById(decoded.userId);
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
    if (user.role === "admin") return NextResponse.json({ message: "Admins do not need course access" }, { status: 400 });
    const active = (user.courseAccess || []).some((item: any) => item.course === course && item.status === "active");
    if (active) return NextResponse.json({ message: "You already have access to this course" }, { status: 409 });
    const pending = (user.courseAccessRequests || []).some((item: any) => item.course === course && item.status === "pending");
    if (pending) return NextResponse.json({ message: "A request for this course is already pending" }, { status: 409 });
    user.courseAccessRequests.push({ course, status: "pending", requestedAt: new Date() } as any);
    await user.save();
    return NextResponse.json({ message: "Course access request submitted", requests: user.courseAccessRequests }, { status: 201 });
  } catch (error) {
    console.error("Course request error", error);
    return NextResponse.json({ message: "Unable to submit course request" }, { status: 500 });
  }
}
