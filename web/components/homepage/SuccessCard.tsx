"use client";

import {
  PlayCircle,
  Maximize2,
  Camera,
  ShieldCheck,
  Video,
  ArrowRight,
} from "lucide-react";

interface SuccessItem {
  _id: string;
  title: string;
  mediaUrl: string;
  mediaType: "image" | "video" | "screenshot";
}

interface SuccessCardProps {
  item: SuccessItem;
  index: number;
  onClick: () => void;
  isList?: boolean;
}

export default function SuccessCard({
  item,
  onClick,
  isList,
}: SuccessCardProps) {
  const Icon =
    item.mediaType === "video"
      ? Video
      : item.mediaType === "screenshot"
        ? Camera
        : ShieldCheck;

  if (isList) {
    return (
      <div
        onClick={onClick}
        className="group flex items-center gap-4 md:gap-6 p-3.5 bg-white border border-slate-200 rounded-xl hover:border-amber-300 transition-colors cursor-pointer"
      >
        <div className="w-16 h-16 md:w-20 md:h-20 rounded-lg overflow-hidden bg-slate-900 shrink-0 relative">
          <img
            src={item.mediaUrl}
            className="w-full h-full object-cover"
            alt={item.title}
          />
          {item.mediaType === "video" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <PlayCircle size={20} className="text-white" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <Icon size={13} className="text-amber-700" />
            <span className="text-xs font-medium text-slate-500 capitalize">
              Verified {item.mediaType}
            </span>
          </div>
          <h3 className="text-base md:text-lg font-semibold text-[#0F213B] truncate group-hover:text-amber-700 transition-colors">
            {item.title}
          </h3>
        </div>

        <div className="pr-2">
          <div className="p-2 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-[#0F213B] group-hover:text-white transition-colors">
            <ArrowRight size={16} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className="group relative cursor-pointer overflow-hidden rounded-xl bg-[#0F213B] border border-slate-200 hover:border-amber-400 transition-all shadow-xs"
    >
      <div className="aspect-[3/4] overflow-hidden">
        {item.mediaType === "video" ? (
          <div className="relative h-full w-full bg-slate-900">
            <video
              muted
              loop
              className="h-full w-full object-cover opacity-70 group-hover:opacity-90 group-hover:scale-105 transition-all duration-500"
            >
              <source src={item.mediaUrl} type="video/mp4" />
            </video>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-white/15 backdrop-blur-sm border border-white/30 flex items-center justify-center group-hover:bg-amber-600 transition-colors">
                <PlayCircle className="w-7 h-7 text-white" />
              </div>
            </div>
          </div>
        ) : (
          <img
            src={item.mediaUrl}
            alt={item.title}
            className="h-full w-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
          />
        )}
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-[#0F213B] via-[#0F213B]/20 to-transparent" />

      <div className="absolute bottom-0 left-0 right-0 p-5">
        <div className="flex items-center gap-1.5 mb-1.5">
          <Icon className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-xs font-medium text-amber-300 capitalize">
            Official {item.mediaType}
          </span>
        </div>
        <h3 className="text-base md:text-lg font-serif font-bold text-white leading-snug">
          {item.title}
        </h3>
        <div className="mt-3 flex items-center justify-between text-xs text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">
          <span>View Record</span>
          <Maximize2 size={14} className="text-amber-400" />
        </div>
      </div>
    </div>
  );
}
