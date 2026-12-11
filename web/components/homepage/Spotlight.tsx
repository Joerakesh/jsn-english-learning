"use client";

import Link from "next/link";
import {
  IndianRupee,
  BookOpen,
  ClipboardCheck,
  ArrowRight,
} from "lucide-react";

const feePlans = [
  { label: "Online Class Alone", price: "₹7,999" },
  { label: "Class + Website Test Series", price: "₹8,999" },
  { label: "Website Test Series Only", price: "₹1,999" },
];

export default function SpotlightAnnouncements() {
  return (
    <section className="py-20 bg-[#FAF9F6] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Academic Programs
          </p>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#0F213B] mt-2">
            Course Structure & Syllabus Schedule
          </h2>
          <p className="mt-3 text-slate-600 text-sm md:text-base">
            Structured coaching batches and cumulative unit-wise test series
            designed for UG TRB, PG TRB, UGC-NET, and TNSET aspirants.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Course Fee Structure */}
          <div className="bg-white rounded-xl border-2 border-[#0F213B] p-7 flex flex-col shadow-xs">
            <div className="flex items-center justify-between mb-5">
              <div className="w-11 h-11 rounded-lg bg-[#0F213B] text-white flex items-center justify-center">
                <IndianRupee className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                UG TRB 2026–27
              </span>
            </div>
            <h3 className="text-xl font-serif font-bold text-[#0F213B] mb-4">
              Course Fee Structure
            </h3>
            <div className="space-y-2.5 flex-1">
              {feePlans.map((d) => (
                <div
                  key={d.label}
                  className="flex justify-between items-center bg-[#FAF9F6] px-4 py-3 rounded-lg border border-slate-200"
                >
                  <span className="text-xs font-medium text-slate-700">
                    {d.label}
                  </span>
                  <span className="text-base font-bold text-[#0F213B]">
                    {d.price}
                  </span>
                </div>
              ))}
            </div>
            <Link
              href="/pricing"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-800 transition-colors"
            >
              View Full Fee Details
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Test Portions */}
          <div className="bg-white rounded-xl border border-slate-200 p-7 flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <div className="w-11 h-11 rounded-lg bg-slate-100 text-[#0F213B] flex items-center justify-center">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-600">
                Weekly Update
              </span>
            </div>
            <h3 className="text-xl font-serif font-bold text-[#0F213B] mb-3">
              Test Series Portions
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 flex-1">
              Unit-wise cumulative assessments covering Chaucer to
              Post-Modernism, Literary Criticism, and Indian Writing in English.
              Weekly test schedules are published inside the student portal.
            </p>
            <Link
              href="/online-tests"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#0F213B] hover:text-amber-700 transition-colors"
            >
              Explore Online Tests
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Class Portions */}
          <div className="bg-white rounded-xl border border-slate-200 p-7 flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <div className="w-11 h-11 rounded-lg bg-slate-100 text-[#0F213B] flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                Live Batches
              </span>
            </div>
            <h3 className="text-xl font-serif font-bold text-[#0F213B] mb-3">
              Ongoing Class Portions
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 flex-1">
              Currently covering Unit IX &amp; X (American &amp; Commonwealth
              Literature) with annotated notes and recorded lecture support.
              Dedicated morning and evening batches are available.
            </p>
            <Link
              href="/materials"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#0F213B] hover:text-amber-700 transition-colors"
            >
              Browse Study Materials
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
