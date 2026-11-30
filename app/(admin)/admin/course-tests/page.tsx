"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { Loader2, Save, Search } from "lucide-react";

const COURSES = [
  { code: "UG_TRB", label: "UG TRB English" },
  { code: "PG_TRB", label: "PG TRB English" },
  { code: "NET_SET", label: "NET / SET English" },
];

export default function CategoriseTestsPage() {
  const [tests, setTests] = useState<any[]>([]);
  const [drafts, setDrafts] = useState<Record<string, { courseCode: string; unitNumber: number }>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    try { const response = await axios.get("/api/tests"); setTests(response.data || []); }
    catch { setMessage("Unable to load tests. Make sure you are signed in as an administrator."); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const valueFor = (test: any) => drafts[test._id] || {
    courseCode: test.courseCode || (test.examType === "UG TRB" ? "UG_TRB" : test.examType === "PG TRB" ? "PG_TRB" : "NET_SET"),
    unitNumber: test.unitNumber || 1,
  };

  const save = async (test: any) => {
    const value = valueFor(test);
    setSaving(test._id); setMessage("");
    try {
      await axios.patch(`/api/tests/${test._id}`, value);
      setTests((current) => current.map((item) => item._id === test._id ? { ...item, ...value } : item));
      setMessage("Test categorisation saved.");
    } catch (error: any) { setMessage(error?.response?.data?.message || "Unable to save categorisation."); }
    finally { setSaving(""); }
  };

  const filtered = tests.filter((test) => (test.title || "").toLowerCase().includes(search.toLowerCase()) || (test.subject || "").toLowerCase().includes(search.toLowerCase()));
  if (loading) return <div className="p-16 flex justify-center"><Loader2 className="animate-spin"/></div>;

  return (
    <main className="max-w-6xl mx-auto p-6 md:p-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div><h1 className="text-3xl font-black text-slate-900">Course & Unit Assignment</h1>
          <p className="text-sm text-slate-500 mt-2">Assign existing tests to a course and one of its ten units. This updates metadata only; questions and results remain unchanged.</p></div>
        <Link href="/admin/tests/upload" className="shrink-0 rounded-xl bg-blue-600 text-white px-5 py-3 text-xs font-black uppercase tracking-wider">Create New Test</Link>
      </div>
      <div className="flex items-center gap-3 rounded-xl border bg-white p-3 mb-5"><Search size={16}/><input className="outline-none w-full text-sm" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tests..."/></div>
      {message && <p className="text-sm mb-4 text-blue-700">{message}</p>}
      <div className="space-y-3">
        {filtered.map((test) => {
          const value = valueFor(test);
          return <article key={test._id} className="bg-white border rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1 min-w-0"><h2 className="font-bold text-slate-900">{test.title}</h2><p className="text-xs text-slate-500 mt-1">{test.subject} · Legacy type: {test.examType}</p></div>
            <select className="border rounded-lg p-2 text-sm" value={value.courseCode} onChange={(e) => setDrafts((d) => ({ ...d, [test._id]: { ...value, courseCode: e.target.value } }))}>
              {COURSES.map((course) => <option key={course.code} value={course.code}>{course.label}</option>)}
            </select>
            <select className="border rounded-lg p-2 text-sm" value={value.unitNumber} onChange={(e) => setDrafts((d) => ({ ...d, [test._id]: { ...value, unitNumber: Number(e.target.value) } }))}>
              {Array.from({ length: 10 }, (_, i) => i + 1).map((unit) => <option key={unit} value={unit}>Unit {unit}</option>)}
            </select>
            <button disabled={saving === test._id} onClick={() => save(test)} className="rounded-lg bg-blue-600 text-white px-4 py-2 text-xs font-bold flex items-center gap-2 disabled:opacity-60"><Save size={14}/>{saving === test._id ? "Saving" : "Save"}</button>
          </article>;
        })}
        {!filtered.length && <div className="text-center p-10 text-slate-500">No tests found.</div>}
      </div>
    </main>
  );
}
