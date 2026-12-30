import Link from "next/link";
import CourseCatalog from "@/components/homepage/CourseCatalog";
import { ArrowRight, CheckCircle2 } from "lucide-react";
export const metadata={title:"Courses"};
export default function CoursesPage(){
  return <main><CourseCatalog standalone/><section className="section-rule section-pad"><div className="site-container"><div className="section-heading"><div><p className="section-kicker mb-3">How it works</p><h2 className="section-title">Start your preparation.</h2></div></div><div className="grid gap-3 md:grid-cols-3">{[["Create your account","Register with your email and log into your student portal."],["Request course access","Choose the course that matches your exam and request approval."],["Learn and practise","After approval, access unit-wise tests, study resources and your results."]].map(([title,description])=><article className="editorial-card" key={title}><CheckCircle2 size={22} className="mb-4"/><h3 className="font-semibold text-xl mb-2">{title}</h3><p className="muted leading-relaxed">{description}</p></article>)}</div><Link href="/register" className="site-button primary mt-7">Create account <ArrowRight size={18}/></Link></div></section></main>;
}
