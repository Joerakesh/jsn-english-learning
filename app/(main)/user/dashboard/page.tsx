"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Loader2,
  BookOpen,
  Award,
  Package,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  XCircle,
  MonitorPlay,
} from "lucide-react";

const COURSE_LABELS: Record<string, string> = {
  UG_TRB: "UG TRB English",
  PG_TRB: "PG TRB English",
  NET_SET: "NET / SET English",
};

export default function StudentDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<{
    orders: any[];
    testResults: any[];
  }>({ orders: [], testResults: [] });
  const [activeTab, setActiveTab] = useState<"TESTS" | "MATERIALS">("TESTS");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [authRes, dashRes] = await Promise.all([
          axios.get("/api/auth/me"),
          axios.get("/api/user/dashboard").catch(() => ({ data: null })),
        ]);
        const currentUser = authRes.data?.user;
        if (!currentUser) {
          router.replace("/login?redirect=/user/dashboard");
          return;
        }
        setUser(currentUser);
        if (dashRes?.data) {
          setDashboardData(dashRes.data);
        }
      } catch (error) {
        console.error("Dashboard Sync Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#FAF9F6]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-700" />
        <p className="text-xs font-medium text-slate-500 mt-3">
          Loading Student Portal...
        </p>
      </div>
    );
  }

  if (!user) return null;

  const activeCourses = (user.courseAccess || []).filter(
    (c: any) => c.status === "active",
  );
  const pendingRequests = (user.courseAccessRequests || []).filter(
    (r: any) => r.status === "pending",
  );

  return (
    <main className="min-h-screen bg-[#FAF9F6] py-10 px-5 md:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="bg-[#0F213B] rounded-2xl p-7 md:p-9 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-800">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              Student Academic Portal
            </p>
            <h1 className="text-2xl md:text-3xl font-serif font-bold mt-1">
              Welcome, {user.name}
            </h1>
            <p className="text-sm text-slate-300 mt-1">{user.email}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/online-tests"
              className="px-5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              <MonitorPlay size={15} /> Go to Online Tests
            </Link>
            <Link
              href="/materials"
              className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              <BookOpen size={15} /> Browse Materials
            </Link>
          </div>
        </div>

        {/* Course Enrollment & Approval Status */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-lg font-serif font-bold text-[#0F213B]">
                Course Access &amp; Approval Status
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Access is granted by the administrator for your enrolled courses.
              </p>
            </div>
            <Link
              href="/online-tests"
              className="text-xs font-semibold text-amber-700 hover:text-amber-800"
            >
              Request Another Course →
            </Link>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            {["UG_TRB", "PG_TRB", "NET_SET"].map((code) => {
              const isActive = activeCourses.some(
                (c: any) => c.course === code,
              );
              const isPending = pendingRequests.some(
                (r: any) => r.course === code,
              );
              const rejected = [...(user.courseAccessRequests || [])]
                .reverse()
                .find((r: any) => r.course === code && r.status === "rejected");

              return (
                <div
                  key={code}
                  className={`p-4 rounded-lg border ${
                    isActive
                      ? "bg-emerald-50/40 border-emerald-200"
                      : isPending
                        ? "bg-amber-50/40 border-amber-200"
                        : "bg-[#FAF9F6] border-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm text-[#0F213B]">
                      {COURSE_LABELS[code]}
                    </p>
                    {isActive ? (
                      <CheckCircle2 size={16} className="text-emerald-600" />
                    ) : isPending ? (
                      <Clock size={16} className="text-amber-600" />
                    ) : rejected ? (
                      <XCircle size={16} className="text-red-500" />
                    ) : null}
                  </div>
                  <p
                    className={`text-xs font-medium mt-1.5 ${
                      isActive
                        ? "text-emerald-700"
                        : isPending
                          ? "text-amber-700"
                          : rejected
                            ? "text-red-600"
                            : "text-slate-500"
                    }`}
                  >
                    {isActive
                      ? "Approved · Active Access"
                      : isPending
                        ? "Pending Admin Approval"
                        : rejected
                          ? "Request Not Approved"
                          : "Not Enrolled"}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Tabs for Test Results & Material Orders */}
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between flex-wrap gap-3">
            <div className="inline-flex bg-[#FAF9F6] p-1 rounded-lg border border-slate-200">
              <button
                onClick={() => setActiveTab("TESTS")}
                className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-2 transition-colors ${
                  activeTab === "TESTS"
                    ? "bg-[#0F213B] text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Award size={14} /> Test Attempts ({dashboardData.testResults.length})
              </button>
              <button
                onClick={() => setActiveTab("MATERIALS")}
                className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-2 transition-colors ${
                  activeTab === "MATERIALS"
                    ? "bg-[#0F213B] text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Package size={14} /> Material Orders ({dashboardData.orders.length})
              </button>
            </div>
          </div>

          {activeTab === "TESTS" ? (
            dashboardData.testResults.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                You haven&apos;t completed any online tests yet.{" "}
                <Link
                  href="/online-tests"
                  className="text-amber-700 font-semibold hover:underline"
                >
                  Browse available tests
                </Link>
                .
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {dashboardData.testResults.map((res: any) => {
                  const pct = res.totalMarks
                    ? Math.round((res.score / res.totalMarks) * 100)
                    : 0;
                  return (
                    <div
                      key={res._id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70"
                    >
                      <div>
                        <p className="font-semibold text-[#0F213B]">
                          {res.test?.title || "Online Test"}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {res.test?.examType} · {res.test?.subject} ·{" "}
                          {new Date(res.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm font-bold text-[#0F213B]">
                            {res.score} / {res.totalMarks}
                          </p>
                          <p className="text-xs text-slate-500">{pct}%</p>
                        </div>
                        <Link
                          href={`/test-review/${res._id}`}
                          className="px-3.5 py-2 rounded-lg border border-slate-200 hover:border-[#0F213B] text-xs font-semibold text-[#0F213B] flex items-center gap-1"
                        >
                          Review <ArrowUpRight size={13} />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : dashboardData.orders.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No physical study material orders yet.{" "}
              <Link
                href="/materials"
                className="text-amber-700 font-semibold hover:underline"
              >
                Explore study materials
              </Link>
              .
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {dashboardData.orders.map((order: any) => (
                <div
                  key={order._id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70"
                >
                  <div>
                    <p className="font-semibold text-[#0F213B]">
                      {order.material?.title || "Study Material"}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Ordered on{" "}
                      {new Date(order.createdAt).toLocaleDateString()} · ₹
                      {order.amount}
                      {order.trackingId
                        ? ` · Tracking: ${order.trackingId}`
                        : ""}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-md w-fit ${
                      order.status === "PENDING"
                        ? "bg-amber-50 text-amber-800 border border-amber-200"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
