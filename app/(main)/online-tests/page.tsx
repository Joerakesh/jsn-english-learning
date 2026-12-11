"use client";
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Link from "next/link";
import {
  Search,
  Loader2,
  BookOpen,
  Hourglass,
  Layers,
  Lock,
} from "lucide-react";
import TestsHero from "@/components/tests/TestsHero";
import TestCard from "@/components/tests/TestCard";

const TABS = [
  { code: "ALL", label: "All Online Tests" },
  { code: "UG_TRB", label: "UG TRB English" },
  { code: "PG_TRB", label: "PG TRB English" },
  { code: "NET_SET", label: "NET / SET English" },
];

type TestItem = {
  _id: string;
  title: string;
  subject: string;
  examType: string;
  courseCode?: string;
  courseCodes?: string[];
  unitNumber?: number | null;
};

export default function TestsListingPage() {
  const [tests, setTests] = useState<TestItem[]>([]);
  const [user, setUser] = useState<any>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestBusy, setRequestBusy] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [course, setCourse] = useState("ALL");
  const [unit, setUnit] = useState(0);

  const refreshAccess = async () => {
    const [auth, access] = await Promise.all([
      axios.get("/api/auth/me"),
      axios.get("/api/course-access"),
    ]);
    setUser(auth.data.user);
    setRequests(access.data.requests || []);
  };

  useEffect(() => {
    (async () => {
      try {
        const auth = await axios.get("/api/auth/me");
        const currentUser = auth.data?.user || null;
        setUser(currentUser);
        if (currentUser) {
          const [access, t] = await Promise.all([
            axios.get("/api/course-access"),
            axios.get("/api/tests"),
          ]);
          setRequests(access.data.requests || []);
          setTests(t.data || []);
        }
      } catch (e) {
        console.error("Course tests load failed", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const activeCourses = useMemo(() => {
    if (user?.role === "admin") return ["UG_TRB", "PG_TRB", "NET_SET"];
    return (user?.courseAccess || [])
      .filter((x: any) => x.status === "active")
      .map((x: any) => x.course);
  }, [user]);

  const hasAnyAccess = user?.role === "admin" || activeCourses.length > 0;
  const hasTabAccess =
    course === "ALL" ? hasAnyAccess : activeCourses.includes(course);

  const getTestCourses = (t: TestItem): string[] => {
    if (Array.isArray(t.courseCodes) && t.courseCodes.length > 0) {
      return t.courseCodes;
    }
    if (t.courseCode) return [t.courseCode];
    if (t.examType === "UG TRB") return ["UG_TRB"];
    if (t.examType === "PG TRB") return ["PG_TRB"];
    if (["NET", "SET"].includes(t.examType)) return ["NET_SET"];
    return [];
  };

  const tabTests = tests.filter((t) => {
    if (course === "ALL") return true; // All tests the user has access to
    const codes = getTestCourses(t);
    return codes.includes(course) || codes.includes("ALL");
  });

  const visible = tabTests.filter(
    (t) =>
      (unit === 0 || Number(t.unitNumber) === unit) &&
      (t.title + " " + t.subject).toLowerCase().includes(search.toLowerCase()),
  );

  const requestCourse = async (code: string) => {
    setRequestBusy(code);
    setMessage("");
    try {
      const r = await axios.post("/api/course-access", { course: code });
      setMessage(r.data.message);
      await refreshAccess();
    } catch (e: any) {
      setMessage(e?.response?.data?.message || "Could not submit request");
    } finally {
      setRequestBusy("");
    }
  };

  const latestRequest = (code: string) =>
    [...requests].reverse().find((r) => r.course === code);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF9F6]">
        <TestsHero />
        <div className="py-24 flex justify-center">
          <Loader2 className="animate-spin text-amber-700" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF9F6] text-slate-900">
      <TestsHero />
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-12">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-wider font-semibold text-amber-700">
            Online Examination Portal
          </p>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0F213B] mt-1">
            Course Test Series
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Select &ldquo;All Online Tests&rdquo; to view every test unlocked
            for your account, or filter by course and unit.
          </p>
        </div>

        {/* Course Tabs */}
        <div className="flex gap-2.5 overflow-x-auto pb-3 mb-6">
          {TABS.map((c) => {
            const unlocked =
              c.code === "ALL" ? hasAnyAccess : activeCourses.includes(c.code);
            return (
              <button
                key={c.code}
                onClick={() => {
                  setCourse(c.code);
                  setUnit(0);
                }}
                className={`shrink-0 px-4 py-2.5 rounded-lg font-semibold text-xs sm:text-sm border flex items-center gap-2 transition-colors ${
                  course === c.code
                    ? "bg-[#0F213B] text-white border-[#0F213B]"
                    : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                }`}
              >
                {c.code === "ALL" && <Layers size={14} />}
                {c.label}
                {unlocked && c.code !== "ALL" && (
                  <span className="text-amber-400">✓</span>
                )}
              </button>
            );
          })}
        </div>

        {!user ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-2xl shadow-xs">
            <div className="w-11 h-11 bg-[#FAF9F6] border border-slate-200 text-[#0F213B] rounded-lg flex items-center justify-center mb-4">
              <Lock size={20} />
            </div>
            <h2 className="text-xl font-serif font-bold text-[#0F213B]">
              Student Sign-In Required
            </h2>
            <p className="text-slate-600 text-sm mt-2 leading-relaxed">
              Sign in to access your enrolled test series, or register for a
              course and wait for admin approval.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/login?redirect=/online-tests"
                className="px-5 py-2.5 rounded-lg bg-[#0F213B] hover:bg-[#172E4E] text-white text-sm font-semibold"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-5 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold"
              >
                Register Account
              </Link>
            </div>
          </div>
        ) : !hasTabAccess ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-2xl shadow-xs">
            <div className="w-11 h-11 bg-[#FAF9F6] border border-slate-200 text-amber-700 rounded-lg flex items-center justify-center mb-4">
              <BookOpen size={20} />
            </div>
            <h2 className="text-xl font-serif font-bold text-[#0F213B]">
              {TABS.find((t) => t.code === course)?.label}
            </h2>
            {course === "ALL" ? (
              <p className="text-slate-600 text-sm mt-2">
                Your account is currently awaiting admin approval for course
                access. Once the admin approves any of your registered courses,
                all unlocked tests will appear here.
              </p>
            ) : (
              <>
                <p className="text-slate-600 text-sm mt-2">
                  You do not currently have active access to this course.
                  Submit a request for admin approval.
                </p>
                {latestRequest(course)?.status === "pending" ? (
                  <p className="mt-5 inline-flex items-center gap-2 text-amber-800 bg-amber-50 border border-amber-200 px-4 py-2.5 rounded-lg text-xs font-semibold">
                    <Hourglass size={15} /> Pending Admin Approval
                  </p>
                ) : (
                  <button
                    disabled={!!requestBusy}
                    onClick={() => requestCourse(course)}
                    className="mt-5 px-5 py-2.5 rounded-lg bg-[#0F213B] hover:bg-[#172E4E] text-white font-semibold text-xs disabled:opacity-50"
                  >
                    {requestBusy === course
                      ? "Submitting..."
                      : "Request Course Access"}
                  </button>
                )}
              </>
            )}
            {message && (
              <p className="mt-3 text-xs font-medium text-slate-600">
                {message}
              </p>
            )}
          </div>
        ) : (
          <>
            {/* Unit & Search Filters */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setUnit(0)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    unit === 0
                      ? "bg-[#0F213B] text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
                  }`}
                >
                  All Units
                </button>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    onClick={() => setUnit(n)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      unit === n
                        ? "bg-[#0F213B] text-white"
                        : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Unit {n}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  size={15}
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tests..."
                  className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-sm outline-none focus:border-[#0F213B]"
                />
              </div>
            </div>

            {visible.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500 text-sm">
                No tests available in this section yet.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visible.map((item, index) => (
                  <TestCard
                    key={item._id}
                    item={item}
                    user={user}
                    index={index}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
