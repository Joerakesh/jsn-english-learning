"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Loader2,
  Search,
  Check,
  X,
  Lock,
  Unlock,
  RefreshCw,
} from "lucide-react";

const COURSES = [
  { code: "UG_TRB", label: "UG TRB English" },
  { code: "PG_TRB", label: "PG TRB English" },
  { code: "NET_SET", label: "NET / SET English" },
];

export default function CourseAccessAdminPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"pending" | "all">("pending");
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.get("/api/admin/course-access");
      setUsers(data || []);
    } catch {
      setError("Could not load course access. Check your admin session.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const act = async (userId: string, action: string, course?: string) => {
    const key = userId + (course || action);
    setBusy(key);
    setError("");
    try {
      await axios.patch("/api/admin/course-access", { userId, course, action });
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || "Update failed");
    } finally {
      setBusy("");
    }
  };

  const pendingCount = users.filter(
    (u) =>
      u.approvalStatus === "pending" ||
      (u.courseAccessRequests || []).some((r: any) => r.status === "pending"),
  ).length;

  const filtered = users.filter((u) => {
    const matchesSearch = (
      (u.name || "") +
      " " +
      (u.email || "") +
      " " +
      (u.phone || "")
    )
      .toLowerCase()
      .includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (tab === "pending") {
      return (
        u.approvalStatus === "pending" ||
        (u.courseAccessRequests || []).some((r: any) => r.status === "pending")
      );
    }
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-amber-700" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto text-slate-900">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Access Management
          </p>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0F213B] mt-1">
            Student Course Approvals
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Review new registrations, approve course requests, or assign/revoke
            access.
          </p>
        </div>
        <button
          onClick={load}
          className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center gap-2 text-xs font-semibold text-slate-700"
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && (
        <p className="mb-5 rounded-lg bg-red-50 border border-red-200 text-red-700 p-4 text-sm">
          {error}
        </p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="inline-flex bg-white p-1 rounded-lg border border-slate-200 w-fit">
          <button
            onClick={() => setTab("pending")}
            className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
              tab === "pending"
                ? "bg-[#0F213B] text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Pending Approvals ({pendingCount})
          </button>
          <button
            onClick={() => setTab("all")}
            className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
              tab === "all"
                ? "bg-[#0F213B] text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All Students ({users.length})
          </button>
        </div>

        <div className="relative max-w-sm w-full">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            size={16}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#0F213B]"
          />
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((user) => {
          const hasPending = (user.courseAccessRequests || []).some(
            (r: any) => r.status === "pending",
          );
          return (
            <section
              key={user._id}
              className="bg-white border border-slate-200 rounded-xl p-5 md:p-6 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-serif font-bold text-lg text-[#0F213B]">
                      {user.name || "Student"}
                    </h2>
                    {user.approvalStatus === "pending" && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                        New Registration
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {user.email}
                    {user.phone ? ` · ${user.phone}` : ""}
                  </p>
                </div>

                {hasPending && (
                  <button
                    disabled={!!busy}
                    onClick={() => act(user._id, "approve_all")}
                    className="px-4 py-2 bg-[#0F213B] hover:bg-[#172E4E] text-white rounded-lg text-xs font-semibold disabled:opacity-50 w-fit"
                  >
                    Approve All Requested
                  </button>
                )}
              </div>

              <div className="grid md:grid-cols-3 gap-3">
                {COURSES.map((course) => {
                  const access = user.courseAccess?.find(
                    (x: any) => x.course === course.code,
                  );
                  const active = access?.status === "active";
                  const request = [...(user.courseAccessRequests || [])]
                    .reverse()
                    .find((x: any) => x.course === course.code);
                  const pending = request?.status === "pending";

                  return (
                    <div
                      key={course.code}
                      className={`border rounded-lg p-4 ${
                        pending
                          ? "border-amber-300 bg-amber-50/30"
                          : active
                            ? "border-emerald-200 bg-emerald-50/20"
                            : "border-slate-200 bg-[#FAF9F6]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-sm text-[#0F213B]">
                            {course.label}
                          </p>
                          <p
                            className={`text-xs mt-1 font-medium ${
                              active
                                ? "text-emerald-700"
                                : pending
                                  ? "text-amber-700"
                                  : "text-slate-500"
                            }`}
                          >
                            {active
                              ? "Access Active"
                              : pending
                                ? "Requested (Pending)"
                                : access?.status === "revoked"
                                  ? "Access Revoked"
                                  : "Not Assigned"}
                          </p>
                        </div>
                        {active ? (
                          <Unlock className="text-emerald-600" size={16} />
                        ) : (
                          <Lock className="text-slate-400" size={16} />
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 mt-4">
                        {pending && (
                          <>
                            <button
                              disabled={!!busy}
                              onClick={() =>
                                act(user._id, "approve", course.code)
                              }
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-semibold disabled:opacity-50 flex items-center gap-1"
                            >
                              <Check size={13} /> Approve
                            </button>
                            <button
                              disabled={!!busy}
                              onClick={() =>
                                act(user._id, "reject", course.code)
                              }
                              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-md text-xs font-semibold disabled:opacity-50 flex items-center gap-1"
                            >
                              <X size={13} /> Reject
                            </button>
                          </>
                        )}
                        {!active && !pending && (
                          <button
                            disabled={!!busy}
                            onClick={() =>
                              act(user._id, "assign", course.code)
                            }
                            className="px-3 py-1.5 bg-[#0F213B] hover:bg-[#172E4E] text-white rounded-md text-xs font-semibold disabled:opacity-50"
                          >
                            Grant Access
                          </button>
                        )}
                        {active && (
                          <button
                            disabled={!!busy}
                            onClick={() =>
                              act(user._id, "revoke", course.code)
                            }
                            className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-md text-xs font-semibold disabled:opacity-50"
                          >
                            Revoke Access
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {filtered.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
            {tab === "pending"
              ? "No pending student approvals."
              : "No students found."}
          </div>
        )}
      </div>
    </div>
  );
}
