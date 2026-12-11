import { NextResponse } from "next/server";
import { connectDB } from "@/config/dbConnect";
import { requireAdmin } from "@/config/auth";
import User from "@/models/user.model";
import Material from "@/models/material.model";
import Order from "@/models/order.model";
import Test from "@/models/test.model";

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();

    const [
      totalMaterials,
      totalOrders,
      pendingOrders,
      revenueData,
      recentOrders,
      totalUsers,
      pendingUsers,
      totalTests,
      recentTests,
    ] = await Promise.all([
      Material.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.countDocuments({ status: "PENDING" }),
      Order.aggregate([
        { $match: { status: { $ne: "CANCELLED" } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .populate("material", "title subject")
        .lean(),
      User.countDocuments({ role: "user" }),
      User.find({
        role: "user",
        $or: [
          { approvalStatus: "pending" },
          { "courseAccessRequests.status": "pending" },
        ],
      })
        .select(
          "name email phone approvalStatus courseAccess courseAccessRequests createdAt",
        )
        .sort({ createdAt: -1 })
        .lean(),
      Test.countDocuments(),
      Test.find()
        .select("title subject examType courseCode courseCodes unitNumber totalQuestions createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return NextResponse.json({
      success: true,
      stats: {
        totalMaterials,
        totalOrders,
        pendingOrders,
        totalRevenue: revenueData[0]?.total || 0,
        totalUsers,
        pendingApprovals: pendingUsers.length,
        totalTests,
      },
      pendingUsers,
      recentOrders,
      recentTests,
    });
  } catch (error) {
    console.error("Admin Overview Error:", error);
    return NextResponse.json(
      { message: "Failed to load admin overview" },
      { status: 500 },
    );
  }
}
