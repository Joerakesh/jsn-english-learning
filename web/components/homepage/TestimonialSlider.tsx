"use client";

import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { Quote, ChevronLeft, ChevronRight, Star } from "lucide-react";

export default function TextTestimonials() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const res = await axios.get("/api/testimonials");
        setTestimonials(res.data || []);
      } catch (err) {
        console.error("Testimonial Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTestimonials();
  }, []);

  const nextTrigger = useCallback(() => {
    setIndex((prev) => (prev + 1) % testimonials.length);
  }, [testimonials.length]);

  const prevTrigger = useCallback(() => {
    setIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  }, [testimonials.length]);

  useEffect(() => {
    if (testimonials.length <= 1 || isHovered) return;
    const timer = setInterval(nextTrigger, 5000);
    return () => clearInterval(timer);
  }, [testimonials.length, isHovered, nextTrigger]);

  if (loading || testimonials.length === 0) return null;

  const current = testimonials[index];

  return (
    <section className="py-20 bg-white border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Student Voices
          </p>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#0F213B] mt-2">
            What Our Scholars Say
          </h2>
        </div>

        <div
          className="relative md:px-12"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="bg-[#FAF9F6] border border-slate-200 p-8 sm:p-12 rounded-xl text-center relative"
            >
              <Quote className="mx-auto mb-5 text-amber-700/30 w-9 h-9" />

              <div className="flex justify-center gap-1 mb-5">
                {[...Array(current.rating || 5)].map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className="fill-amber-500 text-amber-500"
                  />
                ))}
              </div>

              <blockquote className="text-lg md:text-xl font-serif text-slate-800 leading-relaxed mb-8">
                &ldquo;{current.content}&rdquo;
              </blockquote>

              <div>
                <h4 className="text-base font-bold text-[#0F213B]">
                  {current.name}
                </h4>
                <p className="text-xs font-medium text-amber-700 mt-1">
                  {current.role || "JSN Aspirant"}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {testimonials.length > 1 && (
            <>
              <button
                onClick={prevTrigger}
                className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 bg-white border border-slate-200 rounded-lg items-center justify-center text-slate-600 hover:text-[#0F213B] hover:border-slate-300 transition-colors shadow-xs"
                aria-label="Previous testimonial"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={nextTrigger}
                className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 bg-white border border-slate-200 rounded-lg items-center justify-center text-slate-600 hover:text-[#0F213B] hover:border-slate-300 transition-colors shadow-xs"
                aria-label="Next testimonial"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>

        {testimonials.length > 1 && (
          <div className="mt-8 flex flex-col items-center gap-4">
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  aria-label={`Go to testimonial ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    index === i
                      ? "w-7 bg-[#0F213B]"
                      : "w-2 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>

            <div className="flex md:hidden gap-3">
              <button
                onClick={prevTrigger}
                className="p-2.5 bg-white border border-slate-200 rounded-lg text-slate-600"
                aria-label="Previous testimonial"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={nextTrigger}
                className="p-2.5 bg-white border border-slate-200 rounded-lg text-slate-600"
                aria-label="Next testimonial"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
