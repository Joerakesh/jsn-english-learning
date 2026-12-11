"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  CalendarDays,
  ClipboardCheck,
  Bell,
  Smartphone,
} from "lucide-react";
import axios from "axios";

export default function WelcomePoster() {
  const [isOpen, setIsOpen] = useState(false);
  const [schedule, setSchedule] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && sessionStorage.getItem("jsn_schedule_seen")) {
      return;
    }

    const fetchSchedule = async () => {
      try {
        const res = await axios.get("/api/schedule");
        if (res.data && res.data.isActive) {
          setSchedule(res.data);
          setTimeout(() => setIsOpen(true), 600);
        }
      } catch {
        // Ignore schedule fetch errors silently on homepage
      }
    };

    fetchSchedule();
  }, []);

  const closePoster = () => {
    setIsOpen(false);
    document.body.style.overflow = "unset";
    if (typeof window !== "undefined") {
      sessionStorage.setItem("jsn_schedule_seen", "1");
    }
  };

  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!schedule || !schedule.isActive) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closePoster}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs cursor-pointer"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.25 }}
            className="relative w-full max-w-3xl max-h-[92vh] bg-white rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col border border-slate-200"
          >
            <div className="bg-[#0F213B] p-6 md:p-8 text-center relative shrink-0">
              <button
                onClick={closePoster}
                aria-label="Close schedule notice"
                className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
              >
                <X size={18} />
              </button>

              <div className="w-11 h-11 bg-amber-600 rounded-xl flex items-center justify-center mx-auto mb-3 text-white">
                <Bell className="w-5 h-5" />
              </div>

              <h2 className="text-xl md:text-2xl font-serif font-bold text-white">
                Current Academic Schedule
              </h2>
              <p className="text-amber-300 text-xs font-medium mt-1">
                JSN English Learning · Weekly Portion &amp; Test Notice
              </p>
            </div>

            <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-5 bg-[#FAF9F6] overflow-y-auto">
              <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-slate-100 text-[#0F213B] rounded-lg">
                    <CalendarDays className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-500">
                    Class Portion
                  </h3>
                </div>
                <p className="text-lg font-serif font-bold text-[#0F213B] mb-4 flex-1">
                  {schedule.classUnit}
                </p>
                <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs font-medium text-slate-700">
                  <span className="px-2.5 py-1 bg-slate-100 rounded-md flex-1 text-center">
                    {schedule.classFromDate}
                  </span>
                  <span className="text-slate-400">to</span>
                  <span className="px-2.5 py-1 bg-slate-100 rounded-md flex-1 text-center">
                    {schedule.classToDate}
                  </span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-amber-50 text-amber-700 rounded-lg">
                    <ClipboardCheck className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-500">
                    Upcoming Test
                  </h3>
                </div>
                <p className="text-lg font-serif font-bold text-[#0F213B] mb-4 flex-1">
                  {schedule.testUnit}
                </p>
                <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs font-medium">
                  <span className="text-slate-500">Scheduled Date:</span>
                  <span className="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-md flex-1 text-center">
                    {schedule.testDate}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-5 sm:px-7 bg-white border-t border-slate-200 flex flex-col sm:flex-row gap-3">
              <a
                href="https://play.google.com/store/apps/details?id=com.jsnenglish.jsn_english_app"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-[#0F213B] rounded-lg font-semibold text-xs sm:text-sm transition-colors flex justify-center items-center gap-2"
              >
                <Smartphone className="w-4 h-4 text-amber-700" />
                Get the Android App
              </a>

              <button
                onClick={closePoster}
                className="flex-1 py-2.5 px-4 bg-[#0F213B] hover:bg-[#172E4E] text-white rounded-lg font-semibold text-xs sm:text-sm transition-colors"
              >
                Continue to Portal
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
