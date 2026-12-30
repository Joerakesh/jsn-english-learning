"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, GraduationCap, LayoutDashboard, LibraryBig, History, ArrowUpRight, LogOut, UserCircle } from "lucide-react";
import { useState } from "react";
import axios from "axios";

const nav = [
  { title: "Overview", href: "/portal", icon: LayoutDashboard },
  { title: "My courses & tests", href: "/portal/courses", icon: BookOpen },
  { title: "Study materials", href: "/portal/materials", icon: LibraryBig },
  { title: "Results & orders", href: "/portal/history", icon: History },
];

export default function PortalShell({ user, children }: { user: { name: string; email: string; role: string }; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const logout = async () => {
    setLoggingOut(true);
    try { await axios.post("/api/v2/auth/logout"); router.replace("/login"); router.refresh(); }
    catch { setError("Sign out failed. Please retry."); setLoggingOut(false); }
  };
  const links = nav.map(({ title, href, icon: Icon }) => {
    const active = href === "/portal" ? path === href : path === href || path.startsWith(href + "/");
    return <Link key={href} href={href} aria-current={active ? "page" : undefined}
      className={`flex shrink-0 gap-3 items-center text-sm font-semibold rounded-xl px-4 py-3 transition-colors ${active ? "bg-blue-600 text-white shadow-sm" : "text-slate-300 hover:bg-slate-800 hover:text-white"}`}>
      <Icon size={19} className="shrink-0"/> {title}
    </Link>;
  });
  return <div className="min-h-screen bg-[#f5f7fb] text-slate-900 lg:flex">
    <aside className="bg-[#111d32] text-white lg:w-64 lg:fixed lg:inset-y-0 lg:flex lg:flex-col lg:p-5 z-40">
      <div className="flex items-center justify-between p-4 lg:px-2 lg:py-5">
        <Link href="/portal" className="flex items-center gap-3">
          <span className="w-11 h-11 bg-blue-600 rounded-xl grid place-items-center"><GraduationCap size={26}/></span>
          <span><span className="block text-lg font-bold tracking-tight">JSN Learning</span><span className="block text-slate-400 text-xs">Student portal</span></span>
        </Link>
        <button onClick={logout} disabled={loggingOut} className="lg:hidden p-3 text-slate-300 hover:bg-slate-800 rounded-xl" aria-label="Sign out"><LogOut size={20}/></button>
      </div>
      <nav aria-label="Student navigation" className="flex lg:flex-col gap-2 overflow-x-auto px-3 pb-3 lg:px-0 lg:py-5">{links}</nav>
      <div className="hidden lg:block mt-auto space-y-3">
        {user.role === "admin" && <Link href="/admin/dashboard" className="flex items-center gap-2 text-slate-300 text-sm p-3 hover:bg-slate-800 rounded-xl">Admin dashboard <ArrowUpRight size={16}/></Link>}
        <Link href="/" className="flex items-center gap-2 text-slate-300 text-sm p-3 hover:bg-slate-800 rounded-xl">Public website <ArrowUpRight size={16}/></Link>
        <div className="border-t border-slate-700 pt-4">
          <div className="flex items-center gap-3 px-2"><UserCircle size={28}/><div className="min-w-0"><p className="text-sm font-semibold truncate">{user.name}</p><p className="text-xs text-slate-400 truncate">{user.email}</p></div></div>
          <button onClick={logout} disabled={loggingOut} className="mt-3 flex items-center justify-center gap-2 w-full px-3 py-3 border border-slate-700 rounded-xl text-sm text-slate-300 hover:bg-slate-800"><LogOut size={16}/>{loggingOut ? "Signing out…" : "Sign out"}</button>
        </div>
      </div>
    </aside>
    <div className="min-w-0 flex-1 lg:ml-64">
      <header className="bg-white border-b border-slate-200 px-5 sm:px-8 py-4 flex items-center justify-between gap-3">
        <span className="text-sm text-slate-500 font-medium">JSN English Learning / <span className="text-slate-900">Student portal</span></span>
        <div className="flex items-center gap-2 text-sm font-semibold"><UserCircle size={21} className="text-blue-600"/><span className="max-w-36 truncate">{user.name}</span></div>
      </header>
      {error && <div role="alert" className="p-4 bg-red-50 text-red-800">{error}</div>}
      {children}
    </div>
  </div>;
}
