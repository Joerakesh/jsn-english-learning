"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { ArrowRight, ClipboardCheck, Loader2, Package } from "lucide-react";
import { type Dashboard, percent, dateLabel } from "@/components/portal/portal-data";

export default function HistoryPage() {
  const [data,setData]=useState<Dashboard|null>(null);
  const [error,setError]=useState("");
  const [tab,setTab]=useState<"tests"|"orders">("tests");
  async function load(){setError("");try{const res=await axios.get("/api/v2/user/dashboard");setData(res.data);}catch{setError("Could not load your history.");}}
  useEffect(()=>{void load();},[]);
  if(error)return <div className="p-8" role="alert">{error}<button className="ml-4 text-blue-700 font-semibold" onClick={load}>Retry</button></div>;
  if(!data)return <div className="p-12 flex gap-3"><Loader2 className="animate-spin"/> Loading your history…</div>;
  return <main className="max-w-[1400px] mx-auto px-4 sm:px-6 xl:px-8 py-8">
    <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Results & orders</h1><p className="text-slate-600 mt-2">Review completed tests and track your study material orders.</p>
    <div className="mt-7 flex flex-wrap gap-2"><button onClick={()=>setTab("tests")} aria-pressed={tab==="tests"} className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold ${tab==="tests"?"bg-blue-700 text-white":"bg-white border"}`}><ClipboardCheck size={18}/> Test results ({data.testResults.length})</button><button onClick={()=>setTab("orders")} aria-pressed={tab==="orders"} className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold ${tab==="orders"?"bg-blue-700 text-white":"bg-white border"}`}><Package size={18}/> Orders ({data.orders.length})</button></div>
    <div className="mt-5 rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
      {tab==="tests"?(data.testResults.length?data.testResults.map(r=><div key={r._id} className="flex flex-wrap items-center gap-4 p-5"><div className="flex-1 min-w-40"><p className="font-bold">{r.test?.title||"Test"}</p><p className="text-sm text-slate-500">{r.test?.examType||"English"} · {dateLabel(r.completedAt||r.createdAt)}</p></div><span className="font-bold tabular-nums">{r.score}/{r.totalMarks}</span><span className="rounded-full bg-blue-50 px-3 py-1.5 text-blue-700 font-semibold text-sm">{percent(r)}%</span><Link href={`/portal/test-review/${r._id}`} className="flex gap-1 items-center text-sm font-semibold text-blue-700">Review <ArrowRight size={16}/></Link></div>):<div className="text-center p-10"><p className="text-slate-500">No completed tests yet.</p><Link href="/portal/courses" className="mt-3 inline-block text-blue-700 font-semibold">Explore tests</Link></div>):(data.orders.length?data.orders.map(o=><div key={o._id} className="p-5 flex flex-wrap gap-3 items-center"><div className="min-w-40 flex-1"><p className="font-bold">{o.material?.title||"Study material"}</p><p className="text-sm text-slate-500">{dateLabel(o.createdAt)}{o.trackingId&&" · Tracking: "+o.trackingId}</p></div><span className="font-bold">₹{o.amount.toLocaleString("en-IN")}</span><span className="rounded-full bg-slate-100 text-slate-700 px-3 py-1.5 text-xs font-semibold">{o.status}</span></div>):<div className="text-center p-10"><p className="text-slate-500">No orders yet.</p><Link href="/portal/materials" className="mt-3 inline-block text-blue-700 font-semibold">Browse materials</Link></div>)}
    </div>
  </main>;
}
