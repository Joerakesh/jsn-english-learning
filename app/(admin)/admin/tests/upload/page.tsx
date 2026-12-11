"use client";

import { useState, useRef } from "react";
import axios from "axios";
import Link from "next/link";
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Download,
  FileSpreadsheet,
  ArrowLeft,
  Upload,
} from "lucide-react";
import * as XLSX from "xlsx";

const COURSE_OPTIONS = [
  { code: "UG_TRB", label: "UG TRB English" },
  { code: "PG_TRB", label: "PG TRB English" },
  { code: "NET_SET", label: "NET / SET English" },
  { code: "ALL", label: "All Online Tests (Shared Pool)" },
];

export default function AdminTestUploadPage() {
  const [form, setForm] = useState({
    title: "",
    subject: "",
    examType: "UG TRB",
    unitNumber: "1",
    durationInMinutes: "30",
    isPremium: true,
  });
  const [selectedCourses, setSelectedCourses] = useState<string[]>(["UG_TRB"]);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleCourse = (code: string) => {
    setSelectedCourses((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );
  };

  const generateAndDownloadTemplate = () => {
    const templateRows: (string | number)[][] = [
      [
        "Question",
        "Option A",
        "Option B",
        "Option C",
        "Option D",
        "Correct Answer",
      ],
      [
        "Who is the author of the poem 'Kubla Khan'?",
        "William Wordsworth",
        "Samuel Taylor Coleridge",
        "John Keats",
        "Lord Byron",
        "B) Samuel Taylor Coleridge",
      ],
      [
        "In which year was the Lyrical Ballads published?",
        "1798",
        "1800",
        "1789",
        "1802",
        "A) 1798",
      ],
    ];

    const ws = XLSX.utils.aoa_to_sheet(templateRows);
    ws["!cols"] = [
      { wch: 60 },
      { wch: 36 },
      { wch: 36 },
      { wch: 36 },
      { wch: 36 },
      { wch: 36 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Questions");
    XLSX.writeFile(wb, "JSN_Test_Template.xlsx");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (selectedCourses.length === 0) {
      setError("Select at least one course or 'All Online Tests'.");
      return;
    }

    if (!file) {
      setError("Please select an Excel (.xlsx) or CSV file.");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("subject", form.subject);
      formData.append("examType", form.examType);
      formData.append("unitNumber", form.unitNumber);
      formData.append("durationInMinutes", form.durationInMinutes);
      formData.append("isPremium", form.isPremium.toString());
      selectedCourses.forEach((code) => formData.append("courseCodes", code));
      formData.append("file", file);

      const res = await axios.post("/api/admin/tests/upload", formData);
      setSuccess(
        `Test deployed successfully (${res.data.totalParsed} questions parsed).`,
      );

      setForm({
        title: "",
        subject: "",
        examType: "UG TRB",
        unitNumber: "1",
        durationInMinutes: "30",
        isPremium: true,
      });
      setSelectedCourses(["UG_TRB"]);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err: any) {
      setError(err?.response?.data?.message || "Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto">
      <Link
        href="/admin/tests"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-[#0F213B] mb-5"
      >
        <ArrowLeft size={14} /> Back to Online Tests
      </Link>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-[#0F213B] px-8 py-7 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              CBT Exam Builder
            </p>
            <h1 className="text-2xl font-serif font-bold mt-1">
              Upload New Online Test
            </h1>
          </div>
          <button
            type="button"
            onClick={generateAndDownloadTemplate}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/15 rounded-lg text-xs font-semibold text-white transition-colors w-fit"
          >
            <Download size={14} /> Excel Template
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Test Title
              </label>
              <input
                required
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Unit I: Chaucer to Elizabethan Age"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-[#0F213B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Subject / Topic
              </label>
              <input
                required
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="e.g., British Literature"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-[#0F213B]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Primary Exam Label
              </label>
              <select
                value={form.examType}
                onChange={(e) => setForm({ ...form, examType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white outline-none focus:border-[#0F213B]"
              >
                <option value="UG TRB">UG TRB</option>
                <option value="PG TRB">PG TRB</option>
                <option value="NET">NET</option>
                <option value="SET">SET</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Unit Number
              </label>
              <select
                value={form.unitNumber}
                onChange={(e) =>
                  setForm({ ...form, unitNumber: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white outline-none focus:border-[#0F213B]"
              >
                {Array.from({ length: 10 }, (_, i) => (
                  <option key={i + 1} value={String(i + 1)}>
                    Unit {i + 1}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Duration (Minutes)
              </label>
              <input
                required
                type="number"
                min={5}
                value={form.durationInMinutes}
                onChange={(e) =>
                  setForm({ ...form, durationInMinutes: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-[#0F213B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Assign to Course(s) — Select one, multiple (e.g., UG + PG), or All
            </label>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {COURSE_OPTIONS.map((opt) => {
                const checked = selectedCourses.includes(opt.code);
                return (
                  <label
                    key={opt.code}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      checked
                        ? "border-[#0F213B] bg-[#0F213B]/5 text-[#0F213B]"
                        : "border-slate-200 bg-[#FAF9F6] text-slate-600"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCourse(opt.code)}
                      className="accent-[#0F213B] w-4 h-4"
                    />
                    <span className="text-sm font-medium">{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Questions File (.xlsx, .xls, or .csv)
            </label>
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center bg-[#FAF9F6]">
              <FileSpreadsheet className="w-8 h-8 text-amber-700 mx-auto mb-2" />
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#0F213B] file:text-white hover:file:bg-[#172E4E] cursor-pointer"
              />
              {file && (
                <p className="text-xs font-medium text-emerald-700 mt-2">
                  Selected: {file.name}
                </p>
              )}
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          {success && (
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 size={16} /> {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#0F213B] hover:bg-[#172E4E] text-white rounded-lg font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Upload size={16} /> Publish Online Test
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
