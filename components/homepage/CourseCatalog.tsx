import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, LibraryBig } from "lucide-react";
import { COURSES } from "@/lib/courses";
const icons=[BookOpen,GraduationCap,LibraryBig];
export default function CourseCatalog({standalone=false}: {standalone?:boolean}) {
  return <section id="courses" className={standalone?"section-pad":"section-pad section-rule"}><div className="site-container">
    <div className="section-heading"><div><p className="section-kicker mb-3">Course library</p>{standalone?<h1 className="section-title">Choose your exam track.</h1>:<h2 className="section-title">Choose your exam track.</h2>}</div><p className="lede max-w-md">Three focused learning paths, organised around your examination and its units.</p></div>
    <div className="course-grid">{COURSES.map((course,i)=>{const Icon=icons[i];return <article className="course-card" key={course.code} data-reveal><span className="course-icon"><Icon size={24} strokeWidth={1.6}/></span><h3>{course.label}</h3><p>{course.description}</p><div className="course-footer"><span className="muted text-xs">Course & tests</span><Link href={`/portal/courses?course=${course.code}`} className="text-link">View course <ArrowRight size={17}/></Link></div></article>})}</div>
  </div></section>;
}
