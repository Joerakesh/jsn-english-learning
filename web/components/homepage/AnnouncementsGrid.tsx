"use client";
import { Megaphone, Calendar } from "lucide-react";

export default function AnnouncementsGrid({
  announcements,
}: {
  announcements: any[];
}) {
  if (!announcements.length) return null;

  return (
    <section className="py-16 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Notice Board
            </p>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#0F213B] mt-1 flex items-center gap-3">
              <Megaphone className="w-6 h-6 text-amber-700" />
              Latest Academic Announcements
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {announcements.map((item) => (
            <article
              key={item._id}
              className="bg-[#FAF9F6] p-6 rounded-xl border border-slate-200 hover:border-amber-300 transition-colors"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-3">
                <Calendar className="w-3.5 h-3.5 text-amber-700" />
                <span>
                  {new Date(item.createdAt).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>
              <p className="text-slate-800 font-medium leading-relaxed text-base">
                {item.message}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
