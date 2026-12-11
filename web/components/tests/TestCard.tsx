"use client";
import Link from "next/link";
import {
  PlayCircle,
  Lock,
  BookOpen,
  Clock,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import TestDownloadButton from "@/components/TestDownloadButton";

export default function TestCard({
  item,
  user,
}: {
  item: any;
  user: any;
  index?: number;
}) {
  const href = user
    ? `/take-test/${item._id}`
    : `/login?redirect=/take-test/${item._id}`;

  return (
    <div className="group bg-white border border-slate-200 rounded-xl p-6 transition-all hover:border-amber-300 shadow-xs flex flex-col h-full relative">
      <TestDownloadButton
        testId={item._id}
        title={item.title}
        examType={item.examType}
        subject={item.subject}
        user={user}
      />

      <Link href={href} className="flex flex-col h-full">
        <div className="mb-5 flex items-center justify-between pr-10">
          <div className="w-10 h-10 bg-[#FAF9F6] border border-slate-200 text-[#0F213B] rounded-lg flex items-center justify-center group-hover:bg-[#0F213B] group-hover:text-amber-400 transition-colors">
            {user ? <PlayCircle className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
          </div>
          <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#0F213B] text-white">
            {item.examType}
          </span>
        </div>

        <h3 className="text-lg font-serif font-bold text-[#0F213B] mb-3 group-hover:text-amber-700 transition-colors line-clamp-2 leading-snug">
          {item.title}
        </h3>

        <div className="space-y-2.5 mt-auto pt-4 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-2 font-medium">
            <BookOpen className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            <span className="truncate">{item.subject}</span>
          </div>
          <div className="flex items-center justify-between text-slate-500">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> {item.durationInMinutes} Mins
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> {item.totalQuestions} Qs
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-center text-[#0F213B] font-semibold text-xs group-hover:text-amber-700 transition-colors">
          {user ? "Start Exam" : "Sign In to Start"}
          <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
        </div>
      </Link>
    </div>
  );
}
