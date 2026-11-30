import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "@/models/user.model";

const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return;
  await mongoose.connect(process.env.MONGODB_URI as string);
};

export async function GET() {
  try {
    const token = (await cookies()).get("auth_token")?.value;
    if (!token) return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    await connectDB();
    const actor = await User.findById(decoded.userId).select("role");
    if (actor?.role !== "admin") return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    const users = await User.find().sort({ createdAt: -1 }).select("-password");
    return NextResponse.json(users, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch users" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const token = (await cookies()).get("auth_token")?.value;
    if (!token) return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    await connectDB();
    const actor = await User.findById(decoded.userId).select("role");
    if (actor?.role !== "admin") return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    // ✅ Extract "access" from the incoming JSON instead of "isPaidUser"
    const { name, email, password, role, access, courseAccess = [] } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "Name, email, and password are required" },
        { status: 400 },
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: "Email already in use" },
        { status: 400 },
      );
    }

    const validCourses = ["UG_TRB", "PG_TRB", "NET_SET"];
    if (!Array.isArray(courseAccess) || courseAccess.some((course: string) => !validCourses.includes(course))) {
      return NextResponse.json({ message: "Invalid course assignment" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "user",
      // ✅ Apply the granular access object directly
      access: access || { tests: false, materials: false },
      courseAccess: courseAccess.map((course: string) => ({ course, status: "active", assignedAt: new Date() })),
      courseAccessRequests: [],
    });

    return NextResponse.json(
      { message: "User created successfully", user: { ...newUser.toObject(), password: undefined } },
      { status: 201 },
    );
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || "Failed to create user" },
      { status: 500 },
    );
  }
}
