import Link from "next/link";
import { ArrowRight, Check, BookOpen, GraduationCap } from "lucide-react";
import PageIntro from "@/components/editorial/PageIntro";

export const metadata={title:"About"};
export default function AboutPage() {
  return <main>
    <PageIntro label="About JSN" title="An educator’s approach to English." description="Focused teaching, consistent practice and guidance for aspiring English teachers and scholars."/>
    <section className="section-pad section-rule"><div className="site-container founder-grid">
      <div className="founder-image"><img src="/images/dr-jerald-nathan.jpg" alt="Dr. S. Jerald Sagaya Nathan" loading="eager"/></div>
      <div className="founder-text"><p className="section-kicker">Founder & chief educator</p><h2 className="section-title">Dr. S. Jerald Sagaya Nathan</h2><p className="lede">With over 13 years of experience in English education and TRB coaching, Dr. Nathan teaches English literature, grammar, composition and competitive exam preparation.</p><p className="muted leading-relaxed">Assistant Professor of English, St. Joseph’s College (Autonomous), Tiruchirappalli.</p><ul>{["Ph.D. in English Literature","M.A. English Literature","M.A. Journalism & Mass Communication","UGC-NET qualified","TNSET qualified"].map(item=><li key={item}><Check size={17}/>{item}</li>)}</ul><Link href="/contact" className="site-button primary">Get in touch <ArrowRight size={18}/></Link></div>
    </div></section>
    <section className="section-rule section-pad"><div className="site-container"><div className="section-heading"><div><p className="section-kicker mb-3">Teaching philosophy</p><h2 className="section-title">Learn with clarity.</h2></div></div><div className="grid md:grid-cols-2 gap-3"><article className="editorial-card"><BookOpen size={24}/><h3 className="font-serif text-3xl mt-4">Understand the subject.</h3><p className="muted leading-relaxed mt-3">Student-centred learning and clear explanations help build a solid foundation in English literature and grammar.</p></article><article className="editorial-card"><GraduationCap size={24}/><h3 className="font-serif text-3xl mt-4">Practise consistently.</h3><p className="muted leading-relaxed mt-3">Unit-wise preparation and regular assessments connect knowledge with the demands of competitive examinations.</p></article></div></div></section>
  </main>;
}
