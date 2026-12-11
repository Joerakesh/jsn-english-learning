import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/config/dbConnect";
import { requireAdmin } from "@/config/auth";
import User from "@/models/user.model";

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();
    const users = await User.find().sort({ createdAt: -1 }).select("-password");
    return NextResponse.json(users, { status: 200 });
  } catch (error) {
    console.error("Fetch Users Error:", error);
    return NextResponse.json(
      { message: "Failed to fetch users" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();
    const { name, email, password, role, access } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "Name, email, and password are required" },
        { status: 400 },
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return NextResponse.json(
        { message: "Email already in use" },
        { status: 400 },
      );
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    const newUser = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: role === "admin" ? "admin" : "user",
      access: access || { tests: false, materials: false },
    });

    const userObj = newUser.toObject();
    delete (userObj as any).password;

    return NextResponse.json(
      { message: "User created successfully", user: userObj },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Create User Error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to create user" },
      { status: 500 },
    );
  }
}
