import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Check, ClipboardList, LayoutDashboard, LibraryBig, History, GraduationCap, Clock } from "lucide-react";

function ProductPreview() {
  return <div className="product-frame" aria-label="Illustration of the JSN student portal">
    <div className="product-window">
      <div className="product-top"><div aria-hidden="true"><span className="product-dot"/><span className="product-dot"/><span className="product-dot"/></div><span className="font-semibold">JSN Student portal</span><GraduationCap size={15}/></div>
      <div className="product-grid">
        <div className="product-nav" aria-hidden="true">
          <span><LayoutDashboard size={13}/> Overview</span>
          <span className="selected"><BookOpen size={13}/> Courses</span>
          <span><LibraryBig size={13}/> Materials</span>
          <span><History size={13}/> Results</span>
        </div>
        <div className="product-content">
          <div><p className="text-[10px] font-semibold uppercase tracking-wider muted mb-1">Course library</p><h3>Ready to learn.</h3></div>
          <div className="grid gap-1.5">
            <div className="mini-course active"><div><p className="mini-course-title">UG TRB English</p><p className="mini-course-sub">Unit-wise preparation</p></div><span className="mini-course-status">Selected</span></div>
            <div className="mini-course"><p className="mini-course-title">PG TRB English</p><BookOpen size={14} className="muted"/></div>
            <div className="mini-course"><p className="mini-course-title">NET / SET English</p><BookOpen size={14} className="muted"/></div>
          </div>
          <div><p className="text-[11px] font-semibold mb-2">Choose your unit</p><div className="mini-units">{["All","1","2","3","4","5","6","7","8","9","10"].map(unit=><span key={unit}>{unit}</span>)}</div></div>
          <div className="mini-test"><span className="mini-test-icon"><ClipboardList size={19}/></span><div className="min-w-0 flex-1"><p className="mini-course-title">Unit-wise mock tests</p><p className="mini-course-sub flex items-center gap-1"><Clock size={11}/> Timed practice & review</p></div><ArrowRight size={15}/></div>
        </div>
      </div>
    </div>
    <div className="product-caption"><span>Learning portal • interface preview</span><Link href="/portal" className="text-link">Open portal <ArrowUpRight size={13}/></Link></div>
  </div>;
}
export default function Hero() {
  return <section className="site-container hero-grid">
    <div className="hero-copy" data-reveal>
      <p className="section-kicker">UG TRB · PG TRB · NET / SET</p>
      <h1 className="display-title">Prepare with purpose.</h1>
      <p className="lede hero-sub">A clear path to your English teaching and eligibility exams. Learn with Dr. S. Jerald Sagaya Nathan, practise by unit, and review your progress in one dedicated portal.</p>
      <div className="hero-actions"><Link href="/courses" className="site-button primary">Explore courses <ArrowRight size={18}/></Link><Link href="/login" className="site-button secondary">Student login <ArrowUpRight size={16}/></Link></div>
      <div className="hero-note"><span><Check size={15}/> Structured preparation</span><span><Check size={15}/> Timed online tests</span></div>
    </div>
    <ProductPreview/>
  </section>;
}
