"use client";
import { Trophy, Users, GraduationCap, BookOpen } from "lucide-react";

const stats = [
  { label: "Qualifying Success Rate", value: "95%", icon: Trophy },
  { label: "Aspirants Mentored", value: "8,000+", icon: Users },
  { label: "Academic Experience", value: "13+ Years", icon: GraduationCap },
  { label: "Curated Study Units", value: "100+", icon: BookOpen },
];

export default function StatsBar() {
  return (
    <section className="py-14 bg-[#FAF9F6] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:divide-x md:divide-slate-200">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center text-center px-4"
            >
              <div className="w-11 h-11 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-amber-700 mb-3 shadow-xs">
                <stat.icon className="w-5 h-5" />
              </div>
              <p className="text-3xl font-serif font-bold text-[#0F213B] tracking-tight">
                {stat.value}
              </p>
              <p className="text-xs font-medium text-slate-600 mt-1">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
