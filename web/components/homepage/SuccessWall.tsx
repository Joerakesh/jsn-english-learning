"use client";

import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import SuccessCard from "./SuccessCard";
import {
  Loader2,
  Trophy,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export default function SuccessWall() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const res = await axios.get("/api/gallery");
        setItems(res.data || []);
      } catch (err) {
        console.error("Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  const selectedMedia = selectedIndex !== null ? items[selectedIndex] : null;

  const closeModal = useCallback(() => {
    setSelectedIndex(null);
    document.body.style.overflow = "unset";
  }, []);

  const nextMedia = useCallback(
    (e?: any) => {
      e?.stopPropagation();
      if (selectedIndex !== null)
        setSelectedIndex((prev) => (prev! + 1) % items.length);
    },
    [items.length, selectedIndex],
  );

  const prevMedia = useCallback(
    (e?: any) => {
      e?.stopPropagation();
      if (selectedIndex !== null)
        setSelectedIndex((prev) => (prev! - 1 + items.length) % items.length);
    },
    [items.length, selectedIndex],
  );

  useEffect(() => {
    const handleKeys = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowRight") nextMedia();
      if (e.key === "ArrowLeft") prevMedia();
    };
    window.addEventListener("keydown", handleKeys);
    return () => window.removeEventListener("keydown", handleKeys);
  }, [selectedIndex, closeModal, nextMedia, prevMedia]);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 bg-[#FAF9F6]">
        <Loader2 className="w-7 h-7 animate-spin text-amber-700" />
        <p className="text-xs font-medium text-slate-500">
          Loading Hall of Excellence...
        </p>
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <section className="py-20 px-6 bg-[#FAF9F6] border-b border-slate-200">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-700 mb-2">
              <Trophy className="w-4 h-4" /> Proven Track Record
            </div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#0F213B]">
              Hall of Excellence &amp; Achievers
            </h2>
          </div>

          <div className="hidden sm:flex bg-white p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`p-2 rounded-md transition-colors ${
                viewMode === "grid"
                  ? "bg-[#0F213B] text-white"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <LayoutGrid size={18} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`p-2 rounded-md transition-colors ${
                viewMode === "list"
                  ? "bg-[#0F213B] text-white"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <List size={18} />
            </button>
          </div>
        </div>

        <div
          className={`grid ${
            viewMode === "grid"
              ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7"
              : "grid-cols-1 gap-4 max-w-4xl mx-auto"
          }`}
        >
          {items.map((item, index) => (
            <SuccessCard
              key={item._id}
              item={item}
              index={index}
              isList={viewMode === "list"}
              onClick={() => {
                setSelectedIndex(index);
                document.body.style.overflow = "hidden";
              }}
            />
          ))}
        </div>

        <AnimatePresence>
          {selectedMedia && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/95 backdrop-blur-sm p-4 md:p-10 cursor-zoom-out"
            >
              <div className="absolute top-5 left-6 right-6 flex justify-between items-center z-10">
                <p className="text-xs font-medium text-white/70">
                  {selectedIndex! + 1} / {items.length}
                </p>
                <button
                  onClick={closeModal}
                  aria-label="Close modal"
                  className="p-2.5 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <button
                onClick={prevMedia}
                aria-label="Previous item"
                className="hidden md:flex absolute left-6 p-3 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
              >
                <ChevronLeft size={28} />
              </button>
              <button
                onClick={nextMedia}
                aria-label="Next item"
                className="hidden md:flex absolute right-6 p-3 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
              >
                <ChevronRight size={28} />
              </button>

              <motion.div
                initial={{ scale: 0.97, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-5xl max-h-[82vh] rounded-xl overflow-hidden bg-black shadow-2xl border border-white/15 cursor-default flex flex-col"
              >
                <div className="flex-1 overflow-hidden flex items-center justify-center bg-black">
                  {selectedMedia.mediaType === "video" ? (
                    <video controls autoPlay className="w-full max-h-[68vh] object-contain">
                      <source src={selectedMedia.mediaUrl} type="video/mp4" />
                    </video>
                  ) : (
                    <img
                      src={selectedMedia.mediaUrl}
                      className="w-full max-h-[68vh] object-contain"
                      alt={selectedMedia.title || "Success proof"}
                    />
                  )}
                </div>

                <div className="p-5 md:p-6 bg-[#0F213B] border-t border-white/10">
                  <h4 className="text-lg md:text-xl font-serif font-bold text-white">
                    {selectedMedia.title}
                  </h4>
                  <p className="text-xs font-medium text-amber-400 mt-1">
                    Official Academic Verification
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
