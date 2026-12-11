"use client";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const credentials = [
  "Ph.D. in English Literature",
  "UGC-NET & TNSET Qualified",
  "Assistant Professor of English",
  "13+ Years Teaching Experience",
  "95% Student Success Rate",
  "Author & Academic Mentor",
];

export default function FounderProfile() {
  return (
    <section className="py-20 bg-[#FAF9F6]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="bg-[#0F213B] rounded-2xl p-8 md:p-14 text-white border border-slate-800 shadow-sm">
          <div className="grid lg:grid-cols-5 gap-12 items-center">
            <div className="lg:col-span-3">
              <p className="text-amber-400 font-semibold text-xs uppercase tracking-wider">
                Founder &amp; Academic Director
              </p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold mt-3 leading-tight">
                Dr. S. Jerald Sagaya Nathan, Ph.D.
              </h2>
              <p className="mt-5 text-slate-300 text-base md:text-lg leading-relaxed">
                Assistant Professor of English at St. Joseph&apos;s College
                (Autonomous), Tiruchirappalli, with over 13 years of dedicated
                TRB, UGC-NET, and TNSET coaching experience—mentoring more than
                8,000 aspiring educators.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-y-3.5 gap-x-8">
                {credentials.map((skill) => (
                  <div
                    key={skill}
                    className="flex items-center gap-2.5 text-sm font-medium text-slate-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{skill}</span>
                  </div>
                ))}
              </div>

              <Link
                href="/about"
                className="inline-flex mt-9 items-center gap-2 text-amber-400 hover:text-amber-300 font-semibold text-sm border-b border-amber-400/50 pb-1 transition-colors group"
              >
                Read Full Academic Profile
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            <div className="lg:col-span-2">
              <div className="relative aspect-[4/5] bg-slate-800 rounded-xl border border-white/15 overflow-hidden">
                <Image
                  src="/images/dr-jerald-nathan.jpg"
                  alt="Dr. S. Jerald Sagaya Nathan"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#0F213B] via-[#0F213B]/80 to-transparent">
                  <p className="text-xs font-medium text-amber-400">
                    Founder &amp; Director
                  </p>
                  <p className="text-lg font-serif font-bold text-white mt-0.5">
                    Dr. S. Jerald Sagaya Nathan
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
