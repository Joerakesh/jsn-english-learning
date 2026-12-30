"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { Loader2, Search, Check, X, Lock, Unlock, RefreshCw } from "lucide-react";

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
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true); setError("");
    try { const { data } = await axios.get("/api/v2/admin/course-access"); setUsers(data); }
    catch { setError("Could not load course access. Check your admin session."); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const act = async (userId: string, course: string, action: string) => {
    const key = userId + course;
    setBusy(key); setError("");
    try { await axios.patch("/api/v2/admin/course-access", { userId, course, action }); await load(); }
    catch (e: any) { setError(e?.response?.data?.message || "Update failed"); }
    finally { setBusy(""); }
  };

  const filtered = users.filter(u => (u.name + " " + u.email).toLowerCase().includes(search.toLowerCase()));
  if (loading) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" /></div>;

  return <main className="p-4 sm:p-6 xl:p-10 max-w-7xl mx-auto text-slate-900">
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
      <div><p className="text-xs font-black uppercase tracking-widest text-blue-600">Access management</p><h1 className="text-3xl font-black mt-2">Course Enrolments</h1><p className="text-slate-500 mt-2">Assign, approve, reject or revoke course access for students.</p></div>
      <button onClick={load} className="px-4 py-3 rounded-xl border flex items-center gap-2 text-sm font-bold"><RefreshCw size={16}/> Refresh</button>
    </div>
    {error && <p className="mb-5 rounded-xl bg-red-50 text-red-700 p-4 text-sm">{error}</p>}
    <div className="relative mb-6 max-w-lg"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search students by name or email" className="w-full rounded-xl border bg-white py-3 pl-11 pr-4 outline-none focus:ring-2 focus:ring-blue-100"/></div>
    <div className="space-y-5">
      {filtered.map(user => <section key={user._id} className="bg-white border rounded-2xl p-5 md:p-6 shadow-sm">
        <div className="mb-5"><h2 className="font-extrabold text-lg">{user.name || "Student"}</h2><p className="text-sm text-slate-500">{user.email}</p></div>
        <div className="grid xl:grid-cols-3 gap-3">
          {COURSES.map(course => {
            const access = user.courseAccess?.find((x:any)=>x.course===course.code);
            const active = access?.status === "active";
            const request = [...(user.courseAccessRequests || [])].reverse().find((x:any)=>x.course===course.code);
            const pending = request?.status === "pending";
            return <div key={course.code} className="border rounded-xl p-4">
              <div className="flex items-start justify-between gap-2"><div><p className="font-bold text-sm">{course.label}</p><p className={`text-xs mt-1 font-bold ${active?"text-emerald-600":pending?"text-amber-600":"text-slate-400"}`}>{active?"Access active":pending?"Request pending":access?.status==="revoked"?"Access revoked":"Not assigned"}</p></div>{active?<Unlock className="text-emerald-600" size={18}/>:<Lock className="text-slate-400" size={18}/>}</div>
              {pending && <p className="text-xs text-amber-700 mt-3">Student requested access</p>}
              <div className="flex flex-wrap gap-2 mt-4">
                {pending && <><button disabled={!!busy} onClick={()=>act(user._id,course.code,"approve")} className="px-3 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold disabled:opacity-50"><Check size={13} className="inline mr-1"/>Approve</button><button disabled={!!busy} onClick={()=>act(user._id,course.code,"reject")} className="px-3 py-2 bg-red-50 text-red-700 rounded-lg text-xs font-bold disabled:opacity-50"><X size={13} className="inline mr-1"/>Reject</button></>}
                {!active && !pending && <button disabled={!!busy} onClick={()=>act(user._id,course.code,"assign")} className="px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold disabled:opacity-50">Assign course</button>}
                {active && <button disabled={!!busy} onClick={()=>act(user._id,course.code,"revoke")} className="px-3 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold disabled:opacity-50">Revoke access</button>}
              </div>
            </div>;
          })}
        </div>
      </section>)}
      {filtered.length===0 && <div className="bg-white rounded-xl border p-10 text-center text-slate-500">No students found.</div>}
    </div>
  </main>;
}
