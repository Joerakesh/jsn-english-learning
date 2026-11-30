"use client";
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { AnimatePresence } from "framer-motion";
import { Search, Loader2, BookOpen, Clock, CheckCircle2, Hourglass } from "lucide-react";
import TestsHero from "@/components/tests/TestsHero";
import TestCard from "@/components/tests/TestCard";

const COURSES = [
  { code: "UG_TRB", label: "UG TRB English", examTypes: ["UG TRB"] },
  { code: "PG_TRB", label: "PG TRB English", examTypes: ["PG TRB"] },
  { code: "NET_SET", label: "NET / SET English", examTypes: ["NET", "SET"] },
];
type TestItem = { _id: string; title: string; subject: string; examType: string; courseCode?: string; unitNumber?: number | null };

export default function TestsListingPage() {
  const [tests, setTests] = useState<TestItem[]>([]);
  const [user, setUser] = useState<any>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestBusy, setRequestBusy] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [course, setCourse] = useState("UG_TRB");
  const [unit, setUnit] = useState(0);

  const refreshAccess = async () => {
    const [auth, access] = await Promise.all([axios.get("/api/auth/me"), axios.get("/api/course-access")]);
    setUser(auth.data.user); setRequests(access.data.requests || []);
  };

  useEffect(() => {
    (async () => {
      try {
        const [auth, access, t] = await Promise.all([
          axios.get("/api/auth/me"), axios.get("/api/course-access"), axios.get("/api/tests"),
        ]);
        setUser(auth.data.user); setRequests(access.data.requests || []); setTests(t.data || []);
      } catch (e) { console.error("Course tests load failed", e); }
      finally { setLoading(false); }
    })();
  }, []);

  const activeCourses = useMemo(() => {
    if (user?.role === "admin") return COURSES.map(c=>c.code);
    return (user?.courseAccess || []).filter((x:any)=>x.status==="active").map((x:any)=>x.course);
  }, [user]);

  const currentCourse = COURSES.find(c=>c.code===course)!;
  const hasAccess = activeCourses.includes(course);
  const courseTests = tests.filter(t => (t.courseCode || (
    t.examType === "UG TRB" ? "UG_TRB" : t.examType === "PG TRB" ? "PG_TRB" :
    ["NET","SET"].includes(t.examType) ? "NET_SET" : ""
  )) === course);
  const visible = courseTests.filter(t => (unit===0 || Number(t.unitNumber)===unit) &&
    (t.title+" "+t.subject).toLowerCase().includes(search.toLowerCase()));

  const requestCourse = async (code:string) => {
    setRequestBusy(code); setMessage("");
    try { const r=await axios.post("/api/course-access",{course:code}); setMessage(r.data.message); await refreshAccess(); }
    catch(e:any){setMessage(e?.response?.data?.message || "Could not submit request");}
    finally{setRequestBusy("");}
  };
  const latestRequest = (code:string) => [...requests].reverse().find(r=>r.course===code);
  const label = (code:string) => COURSES.find(c=>c.code===code)?.label || code;

  if (loading) return <main className="min-h-screen bg-slate-50"><TestsHero/><div className="py-24 flex justify-center"><Loader2 className="animate-spin text-blue-600"/></div></main>;

  return <main className="min-h-screen bg-[#F8FAFC] text-slate-900">
    <TestsHero/>
    <section className="max-w-7xl mx-auto px-5 md:px-8 py-12">
      <div className="mb-8"><p className="text-xs uppercase tracking-widest font-black text-blue-600">Course library</p><h1 className="text-3xl md:text-4xl font-black mt-2">Choose your course</h1><p className="text-slate-500 mt-2">Access tests and unit-wise MCQs for your approved courses.</p></div>
      <div className="flex gap-3 overflow-x-auto pb-3 mb-6">
        {COURSES.map(c=><button key={c.code} onClick={()=>{setCourse(c.code);setUnit(0);}} className={`shrink-0 px-5 py-3 rounded-xl font-bold text-sm border ${course===c.code?"bg-slate-900 text-white border-slate-900":"bg-white text-slate-600 border-slate-200"}`}>{c.label}{activeCourses.includes(c.code)?" ✓":""}</button>)}
      </div>
      {!hasAccess ? <div className="bg-white border rounded-2xl p-7 md:p-10 max-w-2xl">
        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4"><BookOpen/></div>
        <h2 className="text-xl font-black">{currentCourse.label}</h2>
        <p className="text-slate-500 mt-2">You do not currently have access to this course. Submit a request to the admin.</p>
        {latestRequest(course)?.status==="pending" ? <p className="mt-5 inline-flex items-center gap-2 text-amber-700 bg-amber-50 px-4 py-3 rounded-xl text-sm font-bold"><Hourglass size={16}/> Access request pending</p> :
        latestRequest(course)?.status==="rejected" ? <button disabled={!!requestBusy} onClick={()=>requestCourse(course)} className="mt-5 px-5 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm">Request again</button> :
        <button disabled={!!requestBusy} onClick={()=>requestCourse(course)} className="mt-5 px-5 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm disabled:opacity-50">{requestBusy===course?"Submitting...":"Request course access"}</button>}
        {message&&<p className="mt-3 text-sm text-slate-600">{message}</p>}
      </div> : <>
        <div className="flex flex-wrap gap-2 mb-6">
          <button onClick={()=>setUnit(0)} className={`px-4 py-2 rounded-lg text-sm font-bold ${unit===0?"bg-blue-600 text-white":"bg-white border text-slate-600"}`}>All units</button>
          {Array.from({length:10},(_,i)=>i+1).map(n=><button key={n} onClick={()=>setUnit(n)} className={`px-4 py-2 rounded-lg text-sm font-bold ${unit===n?"bg-blue-600 text-white":"bg-white border text-slate-600"}`}>Unit {n}</button>)}
        </div>
        <div className="relative max-w-xl mb-8"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Search ${label(course)} tests...`} className="w-full bg-white border rounded-xl py-3 pl-11 pr-4 outline-none focus:ring-2 focus:ring-blue-100"/></div>
        <div className="flex items-center justify-between mb-5"><h2 className="font-black text-xl">{unit? `Unit ${unit}`: "All unit tests"}</h2><span className="text-sm text-slate-500">{visible.length} tests</span></div>
        {visible.length ? <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7"><AnimatePresence>{visible.map((item,index)=><TestCard key={item._id} item={item} user={user} index={index}/>)}</AnimatePresence></div> : <div className="bg-white border border-dashed rounded-2xl p-12 text-center"><BookOpen className="mx-auto text-slate-300 mb-3"/><p className="font-bold">No tests found in this selection.</p><p className="text-sm text-slate-500 mt-1">Ask the admin to assign existing tests to {label(course)} and its units.</p></div>}
      </>}
    </section>
  </main>;
}
