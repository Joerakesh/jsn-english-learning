import Link from "next/link";
import { ArrowUpRight, Smartphone } from "lucide-react";
import Brand from "@/components/editorial/Brand";
const app="https://play.google.com/store/apps/details?id=com.jsnenglish.jsn_english_app";
export default function Footer() {
  return <footer className="site-footer"><div className="site-container">
    <div className="footer-grid">
      <div className="footer-group"><Brand/><p className="muted text-sm leading-relaxed max-w-xs mt-2">Purposeful preparation for English teaching and eligibility examinations in Tamil Nadu and beyond.</p><a href={app} target="_blank" rel="noopener noreferrer" className="text-link"><Smartphone size={16}/> Android app <ArrowUpRight size={14}/></a></div>
      <div className="footer-group"><h3>Learn</h3><Link href="/courses">Courses</Link><Link href="/pricing">Pricing</Link><Link href="/portal">Student portal</Link><Link href="/youtube">Video lessons</Link></div>
      <div className="footer-group"><h3>JSN</h3><Link href="/about">About our educator</Link><Link href="/gallery">Gallery</Link><Link href="/contact">Contact</Link><Link href="/privacy-policy">Privacy policy</Link><Link href="/delete-account">Account deletion</Link></div>
      <div className="footer-group"><h3>Get in touch</h3><a className="break-all" href="mailto:jsnathan1981@gmail.com">jsnathan1981@gmail.com</a><a href="tel:+919843287913">+91 98432 87913</a><a href="tel:+919629287913">+91 96292 87913</a><p className="muted text-sm leading-relaxed">245/8, Astalakshmi Avenue, Vasan Valley, Rettaivaikal Post, Tiruchirappalli – 620102</p></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} JSN English Learning.</span><a href="https://joerakesh.tech" target="_blank" rel="noopener noreferrer">Designed by Joe Rakesh / JWS</a></div>
  </div></footer>;
}
