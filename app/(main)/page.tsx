import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Check, ClipboardCheck, ChartNoAxesCombined, Plus } from "lucide-react";
import Hero from "@/components/homepage/Hero";
import CourseCatalog from "@/components/homepage/CourseCatalog";
import { HomeUpdates, StudentTestimonials } from "@/components/editorial/HomeUpdates";
import Reveal from "@/components/editorial/Reveal";

const faq=[
  ["Which exams are covered?","JSN offers English preparation for UG TRB, PG TRB and NET/SET. Explore the course library to select the exam track that matches your goals."],
  ["How do I access my course?","Create an account, sign in to the student portal, choose your course, and submit an access request. Your administrator reviews and approves access."],
  ["Can I practise tests by unit?","Yes. Approved courses provide unit filters and timed mock tests. Submit your answers to view scores and review your performance."],
  ["How can I get help with enrolment?","You can view the current plans on the Pricing page or contact JSN directly for course availability and guidance."],
];
export default function HomePage() {
  return <main><Reveal/><Hero/>
    <div className="site-container"><div className="metrics-strip" aria-label="Platform features">
      <div className="metric"><strong>3</strong><span>English exam tracks</span></div>
      <div className="metric"><strong>10</strong><span>Unit filters per course</span></div>
      <div className="metric"><strong>1</strong><span>Dedicated learning portal</span></div>
    </div></div>
    <CourseCatalog/><HomeUpdates/>
    <section className="section-rule section-pad"><div className="site-container">
      <div className="section-heading"><div><p className="section-kicker mb-3">The learning experience</p><h2 className="section-title">Make every session count.</h2></div><p className="lede max-w-md">A learning space for preparation, practice, and meaningful review.</p></div>
      <div className="feature-grid">
        <article className="feature-card" data-reveal><ClipboardCheck size={27} strokeWidth={1.6}/><h3>Test your understanding.</h3><p>Practise with timed, unit-wise mock examinations and review the correct answers after submission.</p><div className="feature-visual" aria-label="Sample practice question"><p className="label">Illustrative practice question</p><p className="font-semibold text-sm">A soliloquy is most closely associated with which literary form?</p><div className="practice-option"><span>A</span> Essay</div><div className="practice-option correct"><span>B</span> Drama <Check size={15} className="ml-auto text-[#235c45]"/></div><div className="practice-option"><span>C</span> Biography</div></div><Link href="/portal/courses" className="text-link mt-6">Explore tests <ArrowRight size={16}/></Link></article>
        <article className="feature-card" data-reveal><BookOpen size={27} strokeWidth={1.6}/><h3>Study with direction.</h3><p>Browse English study materials and course resources, all organised around the exam you’re preparing for.</p><Link href="/portal/materials" className="text-link mt-5">Browse study materials <ArrowRight size={16}/></Link></article>
        <article className="feature-card" data-reveal><ChartNoAxesCombined size={27} strokeWidth={1.6}/><h3>Understand your progress.</h3><p>Keep a record of completed tests, scores and answer reviews in your personal web dashboard.</p><Link href="/portal" className="text-link mt-5">Explore the portal <ArrowRight size={16}/></Link></article>
      </div>
    </div></section>
    <section className="section-rule section-pad"><div className="site-container founder-grid">
      <div className="founder-image"><img src="/images/dr-jerald-nathan.jpg" alt="Dr. S. Jerald Sagaya Nathan, founder of JSN English Learning" loading="lazy"/></div>
      <div className="founder-text" data-reveal><p className="section-kicker">Meet your educator</p><h2 className="section-title">Dr. S. Jerald Sagaya Nathan.</h2><p className="lede">English educator and founder of JSN English Learning, guiding aspirants through English literature, grammar and competitive examinations.</p><ul><li><Check size={17}/> Ph.D. in English Literature</li><li><Check size={17}/> UGC-NET and TNSET qualified</li><li><Check size={17}/> Assistant Professor of English</li></ul><Link href="/about" className="site-button secondary">About Dr. Nathan <ArrowUpRight size={16}/></Link></div>
    </div></section>
    <StudentTestimonials/>
    <section className="section-rule section-pad"><div className="site-container">
      <div className="section-heading"><div><p className="section-kicker mb-3">Student stories</p><h2 className="section-title">See the JSN community.</h2></div><Link href="/gallery" className="site-button secondary">View gallery <ArrowUpRight size={16}/></Link></div>
      <p className="lede">Explore the photographs, testimonials and achievements shared by JSN in the official gallery.</p>
    </div></section>
    <section className="section-rule section-pad"><div className="site-narrow"><p className="section-kicker mb-3">Frequently asked questions</p><h2 className="section-title mb-7">Before you begin.</h2>{faq.map(([q,a])=><details key={q} className="faq-row"><summary>{q}<Plus size={20}/></summary><p>{a}</p></details>)}</div></section>
    <section className="site-container pb-14 md:pb-24"><div className="cta-band"><div><h2 className="section-title">Your next step starts here.</h2><p className="muted mt-3">Choose your course or return to your learning dashboard.</p></div><Link href="/courses" className="site-button primary shrink-0">Explore courses <ArrowRight size={18}/></Link></div></section>
  </main>;
}
