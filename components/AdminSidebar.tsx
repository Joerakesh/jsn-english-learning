"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import axios from "axios";
import {
  LayoutDashboard,
  Users,
  MonitorPlay,
  BookOpen,
  Package,
  LogOut,
  ShieldCheck,
  Home,
  Megaphone,
  Image as ImageIcon,
  KeyRound,
  MessageSquareQuote,
  Menu,
  X,
} from "lucide-react";

const navItems = [
  { name: "Public Site", href: "/", icon: Home },
  { name: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Course Approvals", href: "/admin/course-access", icon: KeyRound },
  { name: "Students", href: "/admin/users", icon: Users },
  { name: "Online Tests", href: "/admin/tests", icon: MonitorPlay },
  { name: "Study Materials", href: "/admin/materials", icon: BookOpen },
  { name: "Material Orders", href: "/admin/orders", icon: Package },
  { name: "Announcements", href: "/admin/announcements", icon: Megaphone },
  { name: "Testimonials", href: "/admin/testimonials", icon: MessageSquareQuote },
  { name: "Gallery", href: "/admin/gallery", icon: ImageIcon },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await axios.post("/api/auth/logout");
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const renderLinks = (onNavigate?: () => void) => (
    <nav className="flex-1 py-5 px-3 space-y-1 overflow-y-auto">
      <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
        Administration
      </p>
      {navItems.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === item.href
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg font-medium text-sm transition-colors ${
              isActive
                ? "bg-amber-600 text-white shadow-xs"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <item.icon
              size={17}
              className={isActive ? "text-white" : "text-slate-400"}
            />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="w-64 bg-[#0F213B] text-white h-screen flex-col shrink-0 sticky top-0 hidden lg:flex border-r border-slate-800">
        <div className="h-20 flex items-center px-6 border-b border-white/10 shrink-0">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-amber-600 rounded-lg flex items-center justify-center text-white">
              <ShieldCheck size={19} />
            </div>
            <div>
              <h2 className="text-sm font-serif font-bold text-white leading-tight">
                JSN Admin
              </h2>
              <p className="text-[11px] text-amber-300 font-medium">
                Academic Control
              </p>
            </div>
          </Link>
        </div>

        {renderLinks()}

        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-lg font-medium text-sm text-red-300 hover:bg-red-500/15 transition-colors"
          >
            <LogOut size={17} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar & Drawer */}
      <div className="lg:hidden fixed inset-x-0 top-0 z-50 bg-[#0F213B] text-white border-b border-white/10">
        <div className="flex items-center justify-between px-4 h-14">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center">
              <ShieldCheck size={16} />
            </div>
            <span className="text-sm font-serif font-bold">JSN Admin</span>
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle admin menu"
            className="p-2 rounded-lg bg-white/10"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="bg-[#0F213B] border-t border-white/10 max-h-[80vh] overflow-y-auto flex flex-col">
            {renderLinks(() => setMobileOpen(false))}
            <div className="p-3 border-t border-white/10">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-lg font-medium text-sm text-red-300 hover:bg-red-500/15"
              >
                <LogOut size={17} /> Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
