import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/config/dbConnect";
import User from "@/models/user.model";
import { COURSE_CODES } from "@/config/courseAccess";

export async function POST(req: Request) {
  try {
    const { name, email, phone, password, requestedCourses } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "Name, email, and password are required" },
        { status: 400 },
      );
    }

    if (String(password).length < 6) {
      return NextResponse.json(
        { message: "Password must be at least 6 characters" },
        { status: 400 },
      );
    }

    await connectDB();

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return NextResponse.json(
        { message: "Email already registered" },
        { status: 409 },
      );
    }

    const validCourses = Array.isArray(requestedCourses)
      ? requestedCourses.filter((c: string) =>
          (COURSE_CODES as readonly string[]).includes(c),
        )
      : [];

    if (validCourses.length === 0) {
      return NextResponse.json(
        { message: "Please select at least one course to register for" },
        { status: 400 },
      );
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: phone ? String(phone).trim() : undefined,
      password: hashedPassword,
      role: "user",
      approvalStatus: "pending",
      courseAccess: [],
      courseAccessRequests: validCourses.map((course: string) => ({
        course,
        status: "pending",
        requestedAt: new Date(),
      })),
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "Registration submitted. Your account will be activated once the admin approves your course access.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { message: "Registration failed" },
      { status: 500 },
    );
  }
}
