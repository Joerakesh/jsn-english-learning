import Link from "next/link";
import { BookOpen, Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#0F213B] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center text-white">
              <BookOpen size={16} />
            </div>
            <h3 className="text-lg font-serif font-bold text-white">
              JSN English Learning
            </h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-300/90 mb-6">
            Led by Dr. S. Jerald Sagaya Nathan, JSN English Learning is Tamil
            Nadu&apos;s premier TRB, UGC-NET, and TNSET coaching center dedicated
            to helping aspiring educators succeed.
          </p>
          <a
            href="https://play.google.com/store/apps/details?id=com.jsnenglish.jsn_english_app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-4 py-2.5 bg-[#172E4E] hover:bg-[#1E3A60] text-white rounded-lg transition-colors border border-white/10"
          >
            <svg className="w-5 h-5 text-amber-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L14.4,12.71L10.03,8.34L15.34,5.3C15.82,5.03 16.37,5.06 16.81,5.32L21.36,8.04C22.06,8.45 22.06,9.54 21.36,9.95L16.81,12.67L16.81,15.12Z" />
            </svg>
            <div className="text-left">
              <div className="text-[10px] leading-none text-slate-400 font-medium">
                GET IT ON
              </div>
              <div className="text-sm font-semibold leading-none mt-1">
                Google Play
              </div>
            </div>
          </a>
        </div>

        <div>
          <h4 className="text-white font-serif font-semibold text-base mb-4">
            Founder & Director
          </h4>
          <p className="text-sm font-medium text-white">
            Dr. S. Jerald Sagaya Nathan, Ph.D.
          </p>
          <p className="text-sm mt-2 text-slate-300">
            Assistant Professor of English
          </p>
          <p className="text-sm text-slate-400 mt-1">
            St. Joseph&apos;s College (Autonomous), Tiruchirappalli
          </p>
        </div>

        <div>
          <h4 className="text-white font-serif font-semibold text-base mb-4">
            Academic Portal
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/materials" className="hover:text-amber-400 transition-colors">
                Study Materials
              </Link>
            </li>
            <li>
              <Link href="/online-tests" className="hover:text-amber-400 transition-colors">
                Online Test Series
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-amber-400 transition-colors">
                Course Fee Structure
              </Link>
            </li>
            <li>
              <Link href="/youtube" className="hover:text-amber-400 transition-colors">
                Video Lectures
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-amber-400 transition-colors">
                About Dr. Nathan
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="hover:text-amber-400 transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/delete-account" className="hover:text-amber-400 transition-colors">
                Account Deletion
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-serif font-semibold text-base mb-4">
            Contact Institute
          </h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>jsnathan1981@gmail.com</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>+91 98432 87913 / +91 96292 87913</span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">
                245/8, Astalakshmi Avenue, First Main Road, Vasan Valley,
                Rettaivaikal Post, Tiruchirappalli – 620102
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 text-center text-xs text-slate-400 px-6">
        <p>© {new Date().getFullYear()} JSN English Learning. All rights reserved.</p>
        <p className="mt-1">
          Founded by Dr. S. Jerald Sagaya Nathan | Developed by{" "}
          <a
            href="http://joerakesh.tech"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            Joe Rakesh | JWS
          </a>
        </p>
      </div>
    </footer>
  );
}
