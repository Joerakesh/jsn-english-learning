import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { connectDB } from "@/config/dbConnect";
import User from "@/models/user.model";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Session expired or not found" },
        { status: 401 },
      );
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };

    await connectDB();

    const user = await User.findById(decoded.userId)
      .select("name email role access courseAccess courseAccessRequests")
      .lean();

    if (!user) {
      return NextResponse.json(
        { message: "User no longer exists" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        access: user.access || { tests: false, materials: false },
        courseAccess: user.courseAccess || [],
        courseAccessRequests: user.courseAccessRequests || [],
      },
    });
  } catch (error) {
    console.error("Auth Me Error:", error);
    return NextResponse.json(
      { message: "Authentication failed" },
      { status: 401 },
    );
  }
}
