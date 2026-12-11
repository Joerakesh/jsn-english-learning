"use client";
import { motion } from "framer-motion";
import { Bell } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function AnnouncementMarquee({
  announcements,
}: {
  announcements: any[];
}) {
  const marqueeRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    if (marqueeRef.current && containerRef.current) {
      setWidth(marqueeRef.current.scrollWidth);
      setContainerWidth(containerRef.current.offsetWidth);
    }
  }, [announcements]);

  if (!announcements.length) return null;

  return (
    <div
      ref={containerRef}
      className="w-full bg-[#172E4E] border-y border-white/10 py-2.5 overflow-hidden"
    >
      <motion.div
        ref={marqueeRef}
        animate={{ x: [containerWidth, -width] }}
        transition={{
          ease: "linear",
          duration: Math.max(15, (width + containerWidth) / 75),
          repeat: Infinity,
        }}
        className="flex whitespace-nowrap"
      >
        {[...announcements, ...announcements].map((item, i) => (
          <span
            key={i}
            className="text-slate-100 font-medium text-sm mx-10 flex items-center gap-2.5"
          >
            <Bell className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            {item.message}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
