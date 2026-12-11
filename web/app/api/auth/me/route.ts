import { NextResponse } from "next/server";
import { getSessionUser } from "@/config/auth";

export async function GET() {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ success: false, user: null }, { status: 200 });
  }

  return NextResponse.json({
    success: true,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      role: user.role,
      approvalStatus: user.approvalStatus || "approved",
      access: user.access || { tests: false, materials: false },
      courseAccess: user.courseAccess || [],
      courseAccessRequests: user.courseAccessRequests || [],
    },
  });
}
