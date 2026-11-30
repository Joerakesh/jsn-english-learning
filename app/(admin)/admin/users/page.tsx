"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { Loader2, UserPlus, Search, Trash2, BookOpen, MonitorPlay, Lock, Unlock, Check, X } from "lucide-react";

const COURSES = [
  { code: "UG_TRB", label: "UG TRB English" },
  { code: "PG_TRB", label: "PG TRB English" },
  { code: "NET_SET", label: "NET / SET English" },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchUsers = async () => {
    try { const res = await axios.get("/api/admin/users"); setUsers(res.data); }
    catch (error) { console.error("Failed to fetch users", error); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchUsers(); }, []);

  const updateUser = async (user: any, payload: any) => {
    try {
      await axios.patch(`/api/admin/users/${user._id}`, payload);
      await fetchUsers();
    } catch (error) { alert("Unable to update student course access."); }
  };

  const toggleCourse = (user: any, course: string) => {
    const access = [...(user.courseAccess || [])];
    const index = access.findIndex((item: any) => item.course === course);
    if (index >= 0) {
      access[index] = { ...access[index], status: access[index].status === "active" ? "revoked" : "active" };
    } else {
      access.push({ course, status: "active", assignedAt: new Date().toISOString() });
    }
    updateUser(user, { courseAccess: access });
  };

  const reviewRequest = (user: any, requestId: string, status: "approved" | "rejected") => {
    const requests = (user.courseAccessRequests || []).map((item: any) =>
      item._id === requestId ? { ...item, status, reviewedAt: new Date().toISOString() } : item
    );
    const request = (user.courseAccessRequests || []).find((item: any) => item._id === requestId);
    let access = [...(user.courseAccess || [])];
    if (status === "approved" && request && !access.some((item: any) => item.course === request.course && item.status === "active")) {
      access.push({ course: request.course, status: "active", assignedAt: new Date().toISOString() });
    }
    updateUser(user, { courseAccess: access, courseAccessRequests: requests });
  };

  const toggleLegacyAccess = (user: any, field: "tests" | "materials") => {
    updateUser(user, { access: { ...(user.access || {}), [field]: !user.access?.[field] } });
  };

  const deleteUser = async (id: string) => {
    if (!confirm("Delete this student account?")) return;
    try { await axios.delete(`/api/admin/users/${id}`); fetchUsers(); }
    catch { alert("Unable to delete this account."); }
  };

  const filtered = users.filter((user) =>
    user.name?.toLowerCase().includes(search.toLowerCase()) ||
    user.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" /></div>;

  return (
    <main className="max-w-[1500px] mx-auto p-6 md:p-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">
        <div><h1 className="text-3xl font-black text-slate-900">Student Course Access</h1>
          <p className="text-sm text-slate-500 mt-1">Assign courses, revoke access and review student requests.</p></div>
        <Link href="/admin/users/create" className="rounded-xl bg-blue-600 text-white px-5 py-3 text-xs font-black uppercase flex items-center gap-2"><UserPlus size={15}/> Register Student</Link>
      </header>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-5 flex items-center gap-3">
        <Search size={18} className="text-slate-400"/>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student name or email..." className="w-full outline-none text-sm text-slate-800"/>
      </div>

      <div className="space-y-4">
        {filtered.map((user) => (
          <section key={user._id} className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div><h2 className="font-black text-slate-900">{user.name}</h2><p className="text-sm text-slate-500">{user.email}</p></div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => toggleLegacyAccess(user, "tests")} className="rounded-lg border px-3 py-2 text-[10px] font-bold flex items-center gap-2"><MonitorPlay size={13}/> Tests {user.access?.tests ? <Unlock size={12}/> : <Lock size={12}/>}</button>
                <button onClick={() => toggleLegacyAccess(user, "materials")} className="rounded-lg border px-3 py-2 text-[10px] font-bold flex items-center gap-2"><BookOpen size={13}/> Materials {user.access?.materials ? <Unlock size={12}/> : <Lock size={12}/>}</button>
                {user.role !== "admin" && <button onClick={() => deleteUser(user._id)} className="rounded-lg border border-red-100 text-red-600 px-3 py-2"><Trash2 size={14}/></button>}
              </div>
            </div>

            <div className="mt-5">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Course assignments — click to assign or revoke</p>
              <div className="flex flex-wrap gap-2">
                {COURSES.map((course) => {
                  const active = (user.courseAccess || []).some((entry: any) => entry.course === course.code && entry.status === "active");
                  return <button key={course.code} onClick={() => toggleCourse(user, course.code)}
                    className={`rounded-xl border px-4 py-3 text-xs font-extrabold ${active ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>
                    {active ? "✓ " : "+ "}{course.label}
                  </button>;
                })}
              </div>
            </div>

            {(user.courseAccessRequests || []).some((request: any) => request.status === "pending") && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-amber-700 mb-3">Pending course requests</p>
                <div className="space-y-2">
                  {(user.courseAccessRequests || []).filter((request: any) => request.status === "pending").map((request: any) => (
                    <div key={request._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-amber-50 border border-amber-100 p-3">
                      <div><p className="text-sm font-bold text-slate-800">{COURSES.find((course) => course.code === request.course)?.label || request.course}</p>
                        <p className="text-xs text-slate-500">Requested {request.requestedAt ? new Date(request.requestedAt).toLocaleString() : ""}</p></div>
                      <div className="flex gap-2">
                        <button onClick={() => reviewRequest(user, request._id, "approved")} className="rounded-lg bg-emerald-600 text-white px-3 py-2 text-xs font-bold flex items-center gap-1"><Check size={13}/> Approve</button>
                        <button onClick={() => reviewRequest(user, request._id, "rejected")} className="rounded-lg bg-white border text-slate-600 px-3 py-2 text-xs font-bold flex items-center gap-1"><X size={13}/> Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {(user.courseAccessRequests || []).some((request: any) => request.status !== "pending") && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Request history</p>
                <div className="flex flex-wrap gap-2">
                  {(user.courseAccessRequests || []).filter((request: any) => request.status !== "pending").map((request: any) => (
                    <span key={request._id} className={"rounded-lg px-3 py-2 text-[10px] font-bold " + (request.status === "approved" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700")}>
                      {COURSES.find((course) => course.code === request.course)?.label || request.course} · {request.status}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        ))}
        {filtered.length === 0 && <div className="bg-white rounded-2xl border border-dashed p-12 text-center text-slate-500">No students found.</div>}
      </div>
    </main>
  );
}
