"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import {
  Loader2,
  FileText,
  ArrowRight,
  BarChart3,
  Users,
  Trash2,
  Save,
} from "lucide-react";

const COURSE_OPTIONS = [
  { code: "UG_TRB", label: "UG TRB" },
  { code: "PG_TRB", label: "PG TRB" },
  { code: "NET_SET", label: "NET/SET" },
  { code: "ALL", label: "All Tests" },
];

export default function AdminTestAnalyticsPage() {
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [classifications, setClassifications] = useState<
    Record<string, { courseCodes: string[]; unitNumber: number }>
  >({});
  const [saving, setSaving] = useState<string>("");

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await axios.get("/api/admin/tests/analytics");
      const list = res.data || [];
      setTests(list);
      setClassifications(
        Object.fromEntries(
          list.map((t: any) => {
            const fallback =
              t.courseCode ||
              (t.examType === "UG TRB"
                ? "UG_TRB"
                : t.examType === "PG TRB"
                  ? "PG_TRB"
                  : "NET_SET");
            const codes =
              Array.isArray(t.courseCodes) && t.courseCodes.length > 0
                ? t.courseCodes
                : [fallback];
            return [
              t._id,
              {
                courseCodes: codes,
                unitNumber: t.unitNumber || 1,
              },
            ];
          }),
        ),
      );
    } catch {
      console.error("Failed to fetch test analytics");
    } finally {
      setLoading(false);
    }
  };

  const toggleCourse = (testId: string, code: string) => {
    setClassifications((prev) => {
      const current = prev[testId] || { courseCodes: ["UG_TRB"], unitNumber: 1 };
      const exists = current.courseCodes.includes(code);
      const nextCodes = exists
        ? current.courseCodes.filter((c) => c !== code)
        : [...current.courseCodes, code];
      return {
        ...prev,
        [testId]: { ...current, courseCodes: nextCodes },
      };
    });
  };

  const saveClassification = async (testId: string) => {
    const payload = classifications[testId];
    if (!payload || payload.courseCodes.length === 0) {
      alert("Select at least one course.");
      return;
    }
    setSaving(testId);
    try {
      await axios.patch(`/api/admin/tests/${testId}`, payload);
      await fetchAnalytics();
    } catch (error: any) {
      alert(error?.response?.data?.message || "Failed to save classification.");
    } finally {
      setSaving("");
    }
  };

  const deleteTest = async (testId: string) => {
    if (
      !confirm(
        "Delete this test and all associated student results? This cannot be undone.",
      )
    ) {
      return;
    }

    try {
      setTests((prev) => prev.filter((t) => t._id !== testId));
      await axios.delete(`/api/admin/tests/${testId}`);
    } catch {
      alert("Failed to delete test.");
      fetchAnalytics();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-700" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Assessment Management
          </p>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0F213B] mt-1">
            Online Tests &amp; Analytics
          </h1>
        </div>
        <Link
          href="/admin/tests/upload"
          className="bg-[#0F213B] hover:bg-[#172E4E] text-white px-5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 w-fit transition-colors"
        >
          <FileText size={14} /> Upload New Test
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {tests.map((test) => {
          const current = classifications[test._id] || {
            courseCodes: ["UG_TRB"],
            unitNumber: 1,
          };
          return (
            <div
              key={test._id}
              className="relative bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col"
            >
              <button
                onClick={() => deleteTest(test._id)}
                className="absolute top-5 right-5 p-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-colors"
                title="Delete Test"
              >
                <Trash2 size={15} />
              </button>

              <div className="mb-4 pr-10">
                <span className="px-2.5 py-1 bg-[#FAF9F6] text-slate-600 rounded-md text-xs font-medium inline-block border border-slate-200 mb-2">
                  {test.examType} · {test.subject}
                </span>
                <h2 className="text-lg font-serif font-bold text-[#0F213B] leading-snug line-clamp-2">
                  {test.title}
                </h2>
              </div>

              <div className="rounded-lg bg-[#FAF9F6] border border-slate-200 p-3.5 mb-5 space-y-3">
                <p className="text-xs font-semibold text-slate-600">
                  Course &amp; Unit Assignment
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {COURSE_OPTIONS.map((opt) => {
                    const checked = current.courseCodes.includes(opt.code);
                    return (
                      <label
                        key={opt.code}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded border text-xs font-medium cursor-pointer ${
                          checked
                            ? "border-[#0F213B] bg-white text-[#0F213B]"
                            : "border-slate-200 text-slate-500"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCourse(test._id, opt.code)}
                          className="accent-[#0F213B]"
                        />
                        {opt.label}
                      </label>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <select
                    value={current.unitNumber}
                    onChange={(e) =>
                      setClassifications((prev) => ({
                        ...prev,
                        [test._id]: {
                          ...current,
                          unitNumber: Number(e.target.value),
                        },
                      }))
                    }
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                  >
                    {Array.from({ length: 10 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        Unit {i + 1}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => saveClassification(test._id)}
                    disabled={saving === test._id}
                    className="px-3 py-1.5 rounded-lg bg-[#0F213B] hover:bg-[#172E4E] text-white text-xs font-semibold disabled:opacity-50 flex items-center gap-1"
                  >
                    <Save size={13} /> Save
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-6 mt-auto py-4 border-y border-slate-100">
                <div>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Users size={12} className="text-amber-700" /> Attempts
                  </p>
                  <p className="text-xl font-serif font-bold text-[#0F213B]">
                    {test.participants || 0}
                  </p>
                </div>
                <div className="w-px h-8 bg-slate-200" />
                <div>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <BarChart3 size={12} className="text-emerald-600" /> Avg
                    Score
                  </p>
                  <p className="text-xl font-serif font-bold text-[#0F213B]">
                    {test.avgScore || 0}{" "}
                    <span className="text-xs font-normal text-slate-400">
                      / {test.totalQuestions}
                    </span>
                  </p>
                </div>
              </div>

              <Link
                href={`/admin/tests/${test._id}/results`}
                className="mt-4 inline-flex items-center justify-between text-xs font-semibold text-[#0F213B] hover:text-amber-700 transition-colors"
              >
                <span>View Student Results</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
