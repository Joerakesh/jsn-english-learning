"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, PlayCircle, GraduationCap } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative min-h-[78vh] flex flex-col justify-center items-center text-center py-20 overflow-hidden bg-[#0F213B]">
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-20"
        >
          <source src="/bg-video.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F213B]/90 via-[#0F213B]/75 to-[#0F213B]" />
      </div>

      <div className="max-w-4xl mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-amber-400/30 text-amber-300 text-xs font-medium tracking-wide mb-7">
            <GraduationCap className="w-4 h-4" />
            Tamil Nadu&apos;s Premier TRB, UGC-NET & TNSET English Institute
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-white leading-tight tracking-tight mb-6">
            Advancing Your Teaching Career in{" "}
            <span className="text-amber-400">English Literature</span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-slate-200 max-w-2xl mx-auto leading-relaxed">
            Guided by{" "}
            <span className="text-white font-semibold">
              Dr. S. Jerald Sagaya Nathan, Ph.D.
            </span>{" "}
            with over 13 years of academic mentorship and 8,000+ successful
            aspirants across Tamil Nadu.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/materials"
              className="group bg-amber-600 hover:bg-amber-500 text-white px-7 py-3.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors shadow-sm"
            >
              Browse Study Materials
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link
              href="/online-tests"
              className="bg-white/10 hover:bg-white/15 text-white border border-white/20 px-7 py-3.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors"
            >
              <PlayCircle className="w-4 h-4 text-amber-400" />
              Online Test Series
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
