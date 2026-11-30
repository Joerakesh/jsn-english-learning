"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { AnimatePresence } from "framer-motion";
import { Search, Loader2, BookOpen, Layers3 } from "lucide-react";
import TestsHero from "@/components/tests/TestsHero";
import TestCard from "@/components/tests/TestCard";
import CourseAccessRequestPanel from "@/components/tests/CourseAccessRequestPanel";

type CourseCode = "UG_TRB" | "PG_TRB" | "NET_SET";
type TestItem = {
  _id: string;
  title: string;
  subject: string;
  examType: string;
  courseCode?: CourseCode | null;
  unitNumber?: number | null;
};

const COURSES: { code: CourseCode; label: string; examTypes: string[] }[] = [
  { code: "UG_TRB", label: "UG TRB English", examTypes: ["UG TRB"] },
  { code: "PG_TRB", label: "PG TRB English", examTypes: ["PG TRB"] },
  { code: "NET_SET", label: "NET / SET English", examTypes: ["NET", "SET"] },
];

function courseForTest(test: TestItem): CourseCode | null {
  if (test.courseCode) return test.courseCode;
  return COURSES.find((course) => course.examTypes.includes(test.examType))?.code ?? null;
}

export default function TestsListingPage() {
  const [tests, setTests] = useState<TestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [course, setCourse] = useState<CourseCode | null>(null);
  const [unit, setUnit] = useState<number | "ALL">("ALL");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [testsResult, authResult] = await Promise.allSettled([
          axios.get("/api/tests"),
          axios.get("/api/auth/me"),
        ]);
        if (testsResult.status === "fulfilled") setTests(testsResult.value.data || []);
        if (authResult.status === "fulfilled" && authResult.value.data.success) {
          setUser(authResult.value.data.user);
        }
      } catch (error) {
        console.error("Unable to load course tests", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const allowedCourses = useMemo(() => {
    if (user?.role === "admin") return COURSES;
    const active = (user?.courseAccess || [])
      .filter((entry: any) => entry.status === "active")
      .map((entry: any) => entry.course);
    return COURSES.filter((item) => active.includes(item.code));
  }, [user]);

  useEffect(() => {
    if (allowedCourses.length && (!course || !allowedCourses.some((item) => item.code === course))) {
      setCourse(allowedCourses[0].code);
    }
  }, [allowedCourses, course]);

  const courseTests = tests.filter((test) => courseForTest(test) === course);
  const filtered = courseTests.filter((test) => {
    const query = search.toLowerCase();
    const matchesSearch = (test.title || "").toLowerCase().includes(query) ||
      (test.subject || "").toLowerCase().includes(query);
    return matchesSearch && (unit === "ALL" || Number(test.unitNumber) === unit);
  });

  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      <TestsHero />
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-24">\n        <CourseAccessRequestPanel />
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BookOpen className="text-blue-600" />
            <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-600">Your learning workspace</p>
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">Course-wise test series</h1>
          <p className="text-slate-500 mt-2">Choose a course, then select a unit to find its MCQ tests.</p>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-3 mb-6">
          {allowedCourses.map((item) => (
            <button key={item.code} onClick={() => { setCourse(item.code); setUnit("ALL"); }}
              className={`shrink-0 rounded-2xl px-5 py-4 text-left border transition-all ${course === item.code ? "bg-slate-900 text-white border-slate-900 shadow-lg" : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"}`}>
              <span className="block text-[10px] font-black uppercase tracking-widest opacity-70">Course</span>
              <span className="block font-extrabold mt-1">{item.label}</span>
            </button>
          ))}
        </div>

        {allowedCourses.length === 0 && !loading ? (
          <div className="rounded-3xl bg-white border border-amber-200 p-8">
            <h2 className="text-xl font-black text-slate-900">No course access assigned yet</h2>
            <p className="text-slate-500 mt-2">Please contact the administrator to request access to a course.</p>
          </div>
        ) : (
          <>
            <div className="rounded-3xl bg-white border border-slate-100 p-4 md:p-5 shadow-sm mb-6">
              <div className="flex items-center gap-2 mb-4 text-slate-800">
                <Layers3 size={18} />
                <span className="font-black text-sm">Unit-wise MCQs</span>
                <span className="text-xs text-slate-400 ml-auto">10 units</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                <button onClick={() => setUnit("ALL")} className={`rounded-xl px-4 py-3 text-xs font-black whitespace-nowrap ${unit === "ALL" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}>All Units</button>
                {Array.from({ length: 10 }, (_, index) => index + 1).map((number) => (
                  <button key={number} onClick={() => setUnit(number)}
                    className={`rounded-xl px-4 py-3 text-xs font-black whitespace-nowrap ${unit === number ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}>
                    Unit {number}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 p-3 flex items-center gap-3 mb-8">
              <Search className="text-slate-400 ml-2" size={18} />
              <input value={search} onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tests or subjects..." className="w-full outline-none py-2 text-sm text-slate-800" />
            </div>

            {loading ? (
              <div className="flex flex-col items-center py-20 gap-4"><Loader2 className="animate-spin text-blue-500" /><p className="text-xs tracking-widest uppercase">Loading course tests...</p></div>
            ) : filtered.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 p-12 text-center">
                <BookOpen className="mx-auto text-slate-300 mb-4" size={36} />
                <h3 className="font-black text-slate-800">No tests in this selection yet</h3>
                <p className="text-sm text-slate-500 mt-2">Tests assigned to this course and unit will appear here.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                <AnimatePresence>
                  {filtered.map((item, index) => (
                    <div key={item._id}>
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                        {item.unitNumber ? `Unit ${item.unitNumber}` : "Unit not assigned"}
                      </div>
                      <TestCard item={item} user={user} index={index} />
                    </div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
