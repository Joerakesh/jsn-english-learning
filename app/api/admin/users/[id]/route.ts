import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import User from "@/models/user.model";
import { connectDB } from "@/config/dbConnect";

const COURSES = ["UG_TRB", "PG_TRB", "NET_SET"];

async function requireAdmin() {
  const token = (await cookies()).get("auth_token")?.value;
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    await connectDB();
    const actor = await User.findById(decoded.userId).select("role");
    return actor?.role === "admin" ? actor : null;
  } catch { return null; }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ message: "Invalid user ID" }, { status: 400 });
    const body = await request.json();
    const allowed = ["access", "courseAccess", "courseAccessRequests"];
    const keys = Object.keys(body);
    if (!keys.length || keys.some((key) => !allowed.includes(key))) return NextResponse.json({ message: "Unsupported update fields" }, { status: 400 });

    if (body.courseAccess !== undefined) {
      if (!Array.isArray(body.courseAccess) || body.courseAccess.some((entry: any) =>
        !COURSES.includes(entry.course) || !["active", "revoked"].includes(entry.status))) {
        return NextResponse.json({ message: "Invalid course assignment" }, { status: 400 });
      }
    }
    if (body.courseAccessRequests !== undefined) {
      if (!Array.isArray(body.courseAccessRequests) || body.courseAccessRequests.some((entry: any) =>
        !COURSES.includes(entry.course) || !["pending", "approved", "rejected"].includes(entry.status))) {
        return NextResponse.json({ message: "Invalid course request state" }, { status: 400 });
      }
    }
    const updated = await User.findByIdAndUpdate(id, { $set: body }, { new: true, runValidators: true }).select("-password");
    if (!updated) return NextResponse.json({ message: "User not found" }, { status: 404 });
    return NextResponse.json({ message: "User updated", user: updated });
  } catch (error) {
    console.error("Admin user update error", error);
    return NextResponse.json({ message: "Unable to update user" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ message: "Invalid user ID" }, { status: 400 });
    const deleted = await User.findOneAndDelete({ _id: id, role: { $ne: "admin" } });
    if (!deleted) return NextResponse.json({ message: "User not found or cannot delete admin" }, { status: 404 });
    return NextResponse.json({ message: "User deleted" });
  } catch (error) {
    console.error("Admin user delete error", error);
    return NextResponse.json({ message: "Unable to delete user" }, { status: 500 });
  }
}
