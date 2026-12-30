"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import { AnimatePresence } from "framer-motion";
import { Search, Loader2, BookOpen, Hourglass, LockKeyhole, CheckCircle2, ClipboardList } from "lucide-react";
import TestCard from "@/components/tests/TestCard";
import { COURSES, type CourseCode, getCourseCode } from "@/lib/courses";
import type { Student, CourseRequest, TestSummary } from "@/components/portal/portal-data";

function CourseLibrary() {
  const params = useSearchParams();
  const initial = COURSES.find(c=>c.code===params.get("course"))?.code || "UG_TRB";
  const [course, setCourse] = useState<CourseCode>(initial);
  const [unit, setUnit] = useState(0);
  const [search, setSearch] = useState("");
  const [data, setData] = useState<{ user: Student; requests: CourseRequest[]; tests: TestSummary[] } | null>(null);
  const [requestBusy, setRequestBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const load = async () => {
    setError("");
    try {
      const [auth,access,tests] = await Promise.all([axios.get("/api/v2/auth/me"),axios.get("/api/v2/course-access"),axios.get("/api/v2/tests")]);
      setData({user:auth.data.user,requests:access.data.requests||[],tests:tests.data||[]});
    } catch { setError("Unable to load courses. Please try again."); }
  };
  useEffect(()=>{ void load(); },[]);
  useEffect(()=>{setCourse(initial);setUnit(0);setMessage("");},[initial]);
  if(error) return <main className="p-8"><p role="alert">{error}</p><button onClick={load} className="mt-4 text-blue-700 font-semibold">Retry</button></main>;
  if(!data) return <div className="p-12 flex gap-2 items-center"><Loader2 className="animate-spin"/> Loading courses…</div>;
  const {user,requests,tests} = data;
  const enabled = (code: string) => user.role === "admin" || user.courseAccess?.some(g=>g.course===code&&g.status==="active");
  const selected = COURSES.find(c=>c.code===course)!;
  const courseTests = tests.filter(t=>getCourseCode(t)===course);
  const visible = courseTests.filter(t=>(unit===0||t.unitNumber===unit)&&`${t.title} ${t.subject}`.toLowerCase().includes(search.toLowerCase()));
  const pending = requests.find(r=>r.course===course&&r.status==="pending");
  async function requestAccess() {
    setRequestBusy(true);setMessage("");
    try { const r=await axios.post("/api/v2/course-access",{course}); setMessage(r.data.message); await load(); }
    catch(e){setMessage(axios.isAxiosError(e)?e.response?.data?.message || "Unable to submit request":"Unable to submit request");}
    finally{setRequestBusy(false);}
  }
  return <main className="max-w-[1500px] mx-auto px-4 sm:px-6 xl:px-8 py-8 space-y-7">
    <header><h1 className="text-3xl md:text-4xl font-bold tracking-tight">Courses & tests</h1><p className="text-slate-600 mt-2">Choose a course, practice by unit and complete timed online tests.</p></header>
    <div className="grid sm:grid-cols-3 gap-3">{COURSES.map(c=><button key={c.code} onClick={()=>{setCourse(c.code);setUnit(0);setSearch("");setMessage("");}} aria-pressed={course===c.code} className={`p-5 text-left bg-white rounded-2xl border-2 transition-colors ${course===c.code?"border-blue-600":"border-slate-200 hover:border-blue-200"}`}><div className="flex items-center gap-2 text-blue-700"><BookOpen size={21}/>{enabled(c.code)?<CheckCircle2 className="ml-auto text-emerald-600" size={18}/>:<LockKeyhole className="ml-auto text-slate-400" size={17}/>}</div><h2 className="mt-4 font-bold text-lg">{c.label}</h2><p className="text-sm mt-1 text-slate-500">{enabled(c.code)?"Access granted":"Approval required"}</p></button>)}</div>
    <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6">
      <h2 className="text-2xl font-bold">{selected.label}</h2><p className="text-slate-600 mt-2 max-w-3xl">{selected.description}</p>
      {!enabled(course) ? <div className="mt-5 bg-slate-50 border rounded-xl p-5"><p className="font-semibold">Course access is required.</p><p className="text-sm mt-2 text-slate-600">Submit an access request. Once your administrator approves it, you can open the course tests.</p>{pending?<p className="mt-4 flex gap-2 items-center text-amber-700 font-semibold"><Hourglass size={18}/> Request pending</p>:<button disabled={requestBusy} onClick={requestAccess} className="mt-4 bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-xl text-sm font-bold disabled:opacity-50">{requestBusy?"Submitting…":"Request access"}</button>}{message&&<p role="status" className="mt-3 text-slate-700">{message}</p>}</div>:<div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-slate-600"><span className="flex gap-2 items-center"><ClipboardList size={18} className="text-blue-700"/>{courseTests.length} available tests</span><span className="flex gap-2 items-center"><BookOpen size={18} className="text-blue-700"/> 10 units</span></div>}
    </section>
    {enabled(course)&&<section className="space-y-5">
      <div className="flex flex-wrap gap-2">{Array.from({length:11},(_,i)=>i).map(n=><button key={n} aria-pressed={unit===n} onClick={()=>setUnit(n)} className={`px-4 py-2.5 rounded-lg text-sm font-semibold border ${unit===n?"bg-blue-700 border-blue-700 text-white":"bg-white border-slate-200 text-slate-600"}`}>{n===0?"All units":`Unit ${n}`}{n!==0&&<span className="ml-1 text-xs opacity-70">({courseTests.filter(t=>t.unitNumber===n).length})</span>}</button>)}</div>
      <div className="flex flex-wrap gap-4 items-center justify-between"><div><h3 className="font-bold text-xl">{unit?"Unit "+unit:"All tests"}</h3><p className="text-sm text-slate-500 mt-1">{visible.length} tests</p></div><label className="relative w-full sm:max-w-xs"><Search size={18} className="absolute left-3 top-3.5 text-slate-400"/><input aria-label="Search tests" placeholder="Search tests" value={search} onChange={e=>setSearch(e.target.value)} className="bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-3 w-full"/></label></div>
      {visible.length?<div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4"><AnimatePresence>{visible.map((test,index)=><TestCard key={test._id} item={test} user={user} index={index}/>)}</AnimatePresence></div>:<div className="bg-white border rounded-2xl p-10 text-center text-slate-500"><BookOpen className="mx-auto mb-3 text-slate-300" size={32}/><p>No tests found for this selection.</p></div>}
    </section>}
  </main>;
}
export default function CoursePage() {return <Suspense fallback={<div className="p-8">Loading courses…</div>}><CourseLibrary/></Suspense>;}
