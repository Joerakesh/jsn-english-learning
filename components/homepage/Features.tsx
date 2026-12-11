"use client";
import { BookOpen, GraduationCap, Award, Users } from "lucide-react";

const featureItems = [
  {
    title: "Curated Study Materials",
    desc: "Over 100 structured units of exam-focused notes updated for the 2026–27 TRB and UGC-NET syllabus.",
    icon: BookOpen,
  },
  {
    title: "Ph.D. Faculty Mentorship",
    desc: "Direct academic guidance from a UGC-NET & TNSET qualified Professor of English with 13+ years of experience.",
    icon: GraduationCap,
  },
  {
    title: "Consistent Results",
    desc: "Proven 95% qualifying record with thousands of alumni serving in government schools and colleges.",
    icon: Award,
  },
  {
    title: "Dedicated Doubt Clearing",
    desc: "Individualized academic attention with regular unit assessments, answer-key reviews, and progress tracking.",
    icon: Users,
  },
];

export default function Features() {
  return (
    <section className="py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Academic Standard
          </p>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#0F213B] mt-2">
            Why Aspirants Trust JSN English Learning
          </h2>
          <p className="mt-3 text-slate-600 text-sm md:text-base">
            Rigorous syllabus coverage, scholarly precision, and structured
            testing built specifically for English Literature competitive exams.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featureItems.map((item) => (
            <div
              key={item.title}
              className="bg-[#FAF9F6] rounded-xl p-7 border border-slate-200 hover:border-amber-300 transition-colors"
            >
              <div className="w-11 h-11 rounded-lg bg-[#0F213B] text-amber-400 flex items-center justify-center mb-5">
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-lg text-[#0F213B]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-slate-600 text-sm leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
