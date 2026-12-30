"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardCheck, GraduationCap, Loader2, Target, TrendingUp, CalendarDays, LockKeyhole, Bell } from "lucide-react";
import { COURSES, getCourseCode } from "@/lib/courses";
import { type Student, type Dashboard, type TestSummary, percent, dateLabel } from "@/components/portal/portal-data";

export default function PortalDashboard() {
  const [data, setData] = useState<{ user: Student; dashboard: Dashboard; tests: TestSummary[] } | null>(null);
  const [error, setError] = useState("");
  const [announcements, setAnnouncements] = useState<{_id: string; message: string}[]>([]);
  async function load() {
    setError("");
    try {
      const [auth,dashboard,tests] = await Promise.all([axios.get("/api/v2/auth/me"), axios.get("/api/v2/user/dashboard"), axios.get("/api/v2/tests")]);
      setData({user: auth.data.user, dashboard: dashboard.data, tests: tests.data});
    } catch { setError("Could not load your learning dashboard."); }
  }
  useEffect(() => {
    void load();
    axios.get("/api/v2/announcements?active=true").then(r => setAnnouncements(Array.isArray(r.data) ? r.data : [])).catch(() => {});
  }, []);
  if (error) return <div className="p-8"><div role="alert" className="bg-white border rounded-2xl p-6"><p>{error}</p><button className="text-blue-700 font-semibold mt-3" onClick={load}>Try again</button></div></div>;
  if (!data) return <div className="p-12 flex items-center gap-3 text-slate-600"><Loader2 className="animate-spin"/> Loading your dashboard…</div>;
  const { user, dashboard: { testResults }, tests } = data;
  const active = (code: string) => user.role === "admin" || user.courseAccess.some(g => g.course === code && g.status === "active");
  const assigned = COURSES.filter(c => active(c.code)).length;
  const average = testResults.length ? Math.round(testResults.reduce((sum,r)=>sum+percent(r),0) / testResults.length) : null;
  const stats = [
    {label:"Active courses", value:assigned, icon:BookOpen},
    {label:"Available tests", value:tests.length, icon:Target},
    {label:"Completed attempts", value:testResults.length, icon:ClipboardCheck},
    {label:"Average score", value:average == null ? "—" : average+"%", icon:TrendingUp},
  ];
  return <main className="max-w-[1500px] mx-auto px-4 sm:px-6 xl:px-8 py-8 space-y-8">
    <section className="rounded-3xl bg-[#172d51] text-white overflow-hidden px-6 md:px-10 py-9 relative">
      <div className="absolute w-56 h-56 rounded-full bg-blue-500/20 right-0 -top-28 pointer-events-none"/>
      <div className="relative max-w-3xl"><p className="flex items-center gap-2 text-sm text-blue-200 font-medium"><GraduationCap size={19}/> Your learning space</p><h1 className="text-3xl md:text-5xl font-bold tracking-tight mt-3">Welcome back, {user.name?.split(" ")[0] || "student"}.</h1><p className="mt-4 text-blue-100 leading-relaxed">Continue your courses, prepare with unit-wise tests and track your results.</p><Link href="/portal/courses" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white text-blue-900 px-5 py-3 font-bold hover:bg-blue-50">Explore my courses <ArrowRight size={18}/></Link></div>
    </section>
    <section className="grid grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-4 gap-3 md:gap-5">
      {stats.map(({label,value,icon:Icon})=><div key={label} className="rounded-2xl p-5 bg-white border border-slate-200 shadow-sm"><div className="w-10 h-10 bg-blue-50 rounded-xl grid place-items-center text-blue-700"><Icon size={21}/></div><p className="text-3xl font-bold mt-4 tabular-nums">{value}</p><p className="text-sm text-slate-600 mt-1">{label}</p></div>)}
    </section>
    <section>
      <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">Your courses</h2><Link href="/portal/courses" className="text-sm font-semibold text-blue-700">View all</Link></div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{COURSES.map(c=>{const enabled=active(c.code), pending=user.courseAccessRequests?.some(r=>r.course===c.code&&r.status==="pending");return <article key={c.code} className="bg-white rounded-2xl border border-slate-200 p-6"><div className="flex justify-between items-start gap-2"><span className="text-blue-700 bg-blue-50 p-3 rounded-xl"><BookOpen size={23}/></span><span className={`text-xs px-3 py-1.5 rounded-full font-semibold ${enabled?"bg-emerald-50 text-emerald-700":pending?"bg-amber-50 text-amber-700":"bg-slate-100 text-slate-600"}`}>{enabled?"Active":pending?"Pending":"Not enrolled"}</span></div><h3 className="text-xl font-bold mt-5">{c.label}</h3><p className="mt-2 text-sm text-slate-600 leading-relaxed">{c.description}</p><p className="mt-4 text-sm font-medium text-slate-500">{enabled? tests.filter(t=>getCourseCode(t)===c.code).length+" available tests": "Access requires approval"}</p><Link href={`/portal/courses?course=${c.code}`} className="mt-5 text-blue-700 font-bold text-sm flex items-center gap-2">{enabled?"Continue learning":pending?"View request":"Request access"} {enabled?<ArrowRight size={17}/>:<LockKeyhole size={16}/>}</Link></article>})}</div>
    </section>
    {announcements.length > 0 && <section className="rounded-2xl bg-white border border-slate-200 p-5 md:p-6">
      <div className="flex gap-2 items-center mb-4"><Bell size={21} className="text-blue-700"/><h2 className="text-xl font-bold">Announcements</h2></div>
      <ul className="divide-y divide-slate-100">{announcements.map(a => <li key={a._id} className="py-3 text-slate-700">{a.message}</li>)}</ul>
    </section>}
    <section className="rounded-2xl bg-white border border-slate-200 p-5 md:p-6">
      <div className="flex justify-between gap-3 items-center mb-5"><h2 className="text-xl font-bold">Recent test attempts</h2><Link href="/portal/history" className="text-sm text-blue-700 font-semibold">All results</Link></div>
      {!testResults.length ? <p className="text-slate-500 py-7 text-center">Your completed tests will appear here.</p> : <div className="divide-y divide-slate-100">{testResults.slice(0,5).map(r=><Link key={r._id} href={`/portal/test-result/${r._id}`} className="flex flex-wrap items-center justify-between gap-4 py-4 hover:bg-slate-50 rounded-lg"><div className="min-w-0"><p className="font-semibold truncate">{r.test?.title || "Test"}</p><p className="text-xs text-slate-500 mt-1 flex items-center gap-1"><CalendarDays size={13}/>{dateLabel(r.completedAt || r.createdAt)} · {r.test?.examType || "English"}</p></div><span className="font-bold tabular-nums">{r.score}/{r.totalMarks}</span><span className="text-blue-700 font-semibold text-sm">{percent(r)}%</span><ArrowRight size={17}/></Link>)}</div>}
    </section>
  </main>;
}
