"use client";

import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import Link from "next/link";
import {
  BookOpen,
  Clock,
  ArrowRight,
  Loader2,
  Users,
  MonitorPlay,
  Check,
  X,
  UserCheck,
  IndianRupee,
  RefreshCw,
} from "lucide-react";

const COURSE_LABELS: Record<string, string> = {
  UG_TRB: "UG TRB",
  PG_TRB: "PG TRB",
  NET_SET: "NET / SET",
};

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const fetchOverview = useCallback(async () => {
    try {
      const res = await axios.get("/api/admin/overview");
      setData(res.data);
    } catch (err) {
      console.error("Dashboard fetch error", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const handleApprovalAction = async (
    userId: string,
    action: "approve_all" | "approve" | "reject",
    course?: string,
  ) => {
    setBusyId(userId + (course || ""));
    try {
      await axios.patch("/api/admin/course-access", { userId, course, action });
      await fetchOverview();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to update approval");
    } finally {
      setBusyId("");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-700" />
        <p className="text-xs font-medium text-slate-500 mt-3">
          Loading Institute Overview...
        </p>
      </div>
    );
  }

  const {
    stats = {},
    pendingUsers = [],
    recentOrders = [],
    recentTests = [],
  } = data || {};

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            JSN English Learning · Command Center
          </p>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0F213B] mt-1">
            Institute Overview
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={fetchOverview}
            className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <Link
            href="/admin/tests/upload"
            className="bg-[#0F213B] hover:bg-[#172E4E] text-white px-4 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <MonitorPlay size={14} /> Upload Test
          </Link>
          <Link
            href="/admin/materials/upload"
            className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <BookOpen size={14} /> Upload Material
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard
          label="Total Students"
          value={stats.totalUsers || 0}
          icon={<Users size={18} />}
        />
        <StatCard
          label="Pending Approvals"
          value={stats.pendingApprovals || 0}
          icon={<UserCheck size={18} />}
          highlight={(stats.pendingApprovals || 0) > 0}
        />
        <StatCard
          label="Active Tests"
          value={stats.totalTests || 0}
          icon={<MonitorPlay size={18} />}
        />
        <StatCard
          label="Study Materials"
          value={stats.totalMaterials || 0}
          icon={<BookOpen size={18} />}
        />
        <StatCard
          label="Pending Orders"
          value={stats.pendingOrders || 0}
          icon={<Clock size={18} />}
        />
        <StatCard
          label="Order Revenue"
          value={`₹${(stats.totalRevenue || 0).toLocaleString()}`}
          icon={<IndianRupee size={18} />}
        />
      </div>

      {/* Pending Student Approvals & Course Requests */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white">
          <div>
            <h2 className="text-base font-serif font-bold text-[#0F213B]">
              Pending Student Approvals &amp; Course Requests
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Newly registered students and course access requests awaiting your
              approval.
            </p>
          </div>
          <Link
            href="/admin/course-access"
            className="text-xs font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1"
          >
            Manage All Students <ArrowRight size={14} />
          </Link>
        </div>

        {pendingUsers.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            All student registrations and course requests are up to date.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingUsers.map((student: any) => {
              const pendingReqs = (student.courseAccessRequests || []).filter(
                (r: any) => r.status === "pending",
              );
              return (
                <div
                  key={student._id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-semibold text-[#0F213B]">
                        {student.name || "Unnamed Student"}
                      </h3>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                        Pending Approval
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {student.email}
                      {student.phone ? ` · ${student.phone}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {pendingReqs.map((req: any) => (
                      <div
                        key={req._id || req.course}
                        className="flex items-center gap-1.5 bg-[#FAF9F6] border border-slate-200 rounded-lg px-2.5 py-1.5"
                      >
                        <span className="text-xs font-semibold text-[#0F213B]">
                          {COURSE_LABELS[req.course] || req.course}
                        </span>
                        <button
                          disabled={!!busyId}
                          onClick={() =>
                            handleApprovalAction(
                              student._id,
                              "approve",
                              req.course,
                            )
                          }
                          title="Approve course"
                          className="p-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50"
                        >
                          <Check size={12} />
                        </button>
                        <button
                          disabled={!!busyId}
                          onClick={() =>
                            handleApprovalAction(
                              student._id,
                              "reject",
                              req.course,
                            )
                          }
                          title="Reject course"
                          className="p-1 rounded bg-red-100 hover:bg-red-200 text-red-700 disabled:opacity-50"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}

                    {pendingReqs.length > 1 && (
                      <button
                        disabled={!!busyId}
                        onClick={() =>
                          handleApprovalAction(student._id, "approve_all")
                        }
                        className="px-3 py-1.5 rounded-lg bg-[#0F213B] hover:bg-[#172E4E] text-white text-xs font-semibold disabled:opacity-50"
                      >
                        Approve All
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Orders & Recent Tests */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
            <h3 className="text-base font-serif font-bold text-[#0F213B]">
              Recent Material Orders
            </h3>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1"
            >
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF9F6] border-b border-slate-200 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="py-3 px-5">Student</th>
                  <th className="py-3 px-5">Material</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-slate-500 text-sm"
                    >
                      No orders recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order: any) => (
                    <tr key={order._id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-[#0F213B]">
                          {order.customerName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {order.phoneNumber}
                        </p>
                      </td>
                      <td className="py-3.5 px-5 text-slate-700">
                        {order.material?.title || "Removed"}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
                            order.status === "PENDING"
                              ? "bg-amber-50 text-amber-800 border border-amber-200"
                              : "bg-slate-100 text-slate-800"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="text-xs font-semibold text-[#0F213B] hover:text-amber-700"
                        >
                          Details
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col">
          <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
            <h3 className="text-base font-serif font-bold text-[#0F213B]">
              Recent Online Tests
            </h3>
            <Link
              href="/admin/tests"
              className="text-xs font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1"
            >
              Manage <ArrowRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-slate-100 flex-1">
            {recentTests.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No tests uploaded yet.
              </div>
            ) : (
              recentTests.map((t: any) => (
                <div key={t._id} className="p-4 hover:bg-slate-50/70">
                  <p className="font-semibold text-sm text-[#0F213B] line-clamp-1">
                    {t.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {t.subject} · {t.totalQuestions} Qs
                    {t.unitNumber ? ` · Unit ${t.unitNumber}` : ""}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  highlight = false,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={`p-5 rounded-xl border ${
        highlight
          ? "bg-amber-50 border-amber-300"
          : "bg-white border-slate-200"
      } shadow-xs`}
    >
      <div className="flex items-center justify-between text-slate-500 mb-3">
        <span className="text-xs font-medium">{label}</span>
        <span className={highlight ? "text-amber-700" : "text-[#0F213B]"}>
          {icon}
        </span>
      </div>
      <p className="text-2xl font-serif font-bold text-[#0F213B]">{value}</p>
    </div>
  );
}
