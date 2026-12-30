import Link from "next/link";
import { ArrowUpRight, BookOpen, ClipboardList, GraduationCap, LibraryBig } from "lucide-react";
import { COURSES } from "@/lib/courses";

const icons = [BookOpen, GraduationCap, LibraryBig];
export default function CourseCatalog() {
  return <section id="courses" className="bg-slate-50 px-6 py-20 text-slate-900">
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap gap-4 justify-between items-end mb-10">
        <div><h2 className="text-4xl md:text-5xl font-black tracking-tight">Find your course.</h2><p className="mt-3 text-slate-600 max-w-2xl">Structured practice for your English teaching and eligibility examinations.</p></div>
        <Link href="/portal" className="inline-flex items-center gap-2 text-blue-700 font-bold">Student portal <ArrowUpRight size={18}/></Link>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {COURSES.map((course,i) => { const Icon = icons[i]; return <article key={course.code} className="bg-white rounded-3xl border border-slate-200 p-7 flex flex-col shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center mb-7"><Icon size={27}/></div>
          <h3 className="text-2xl font-bold">{course.label}</h3>
          <p className="mt-3 text-slate-600 leading-relaxed flex-1">{course.description}</p>
          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center gap-2 text-slate-600 text-sm"><ClipboardList size={18}/> Unit-wise MCQs and online tests</div>
          <Link href={`/portal/courses?course=${course.code}`} className="mt-7 flex justify-between items-center rounded-xl bg-blue-700 text-white px-4 py-3 font-semibold hover:bg-blue-800">View course <ArrowUpRight size={18}/></Link>
        </article>; })}
      </div>
    </div>
  </section>;
}
