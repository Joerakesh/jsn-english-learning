"use client";
import React from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { BookOpen, ChevronDown, LayoutDashboard, LogOut } from "lucide-react";

type NavLink = { label: string; href: string };

type NavbarDesktopProps = {
  links: NavLink[];
  user: { name: string; role: string } | null;
  handleLogout: () => void;
};

const NavbarDesktop: React.FC<NavbarDesktopProps> = ({
  links,
  user,
  handleLogout,
}) => {
  const pathname = usePathname();

  return (
    <nav className="max-w-7xl mx-auto px-6 h-[72px] flex items-center justify-between">
      <Link href="/" className="flex items-center gap-3 group">
        <div className="w-10 h-10 bg-amber-600 rounded-lg flex items-center justify-center text-white shadow-sm group-hover:bg-amber-500 transition-colors">
          <BookOpen size={20} strokeWidth={2.2} />
        </div>
        <div className="flex flex-col">
          <span className="text-base font-serif font-bold tracking-tight text-white leading-tight">
            JSN English Learning
          </span>
          <span className="text-[11px] font-medium text-amber-300/90 tracking-wide">
            TRB · UGC-NET · TNSET Institute
          </span>
        </div>
      </Link>

      <ul className="flex items-center gap-7">
        {links.map((link) => {
          const isActive =
            link.href === "/"
              ? pathname === "/"
              : pathname.startsWith(link.href);
          return (
            <li key={link.label}>
              <Link
                href={link.href}
                className={`text-sm font-medium transition-colors py-2 border-b-2 ${
                  isActive
                    ? "text-amber-400 border-amber-400"
                    : "text-slate-200 border-transparent hover:text-white hover:border-white/30"
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center gap-3">
        {user ? (
          <div className="flex items-center gap-3">
            <Link
              href={user.role === "admin" ? "/admin/dashboard" : "/user/dashboard"}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-2 rounded-lg transition-colors"
            >
              <LayoutDashboard size={14} />
              Dashboard
            </Link>

            <div className="relative group">
              <button className="flex items-center gap-2 py-1.5 px-3 bg-[#172E4E] border border-white/15 rounded-lg hover:border-amber-400/60 transition-colors">
                <div className="w-7 h-7 bg-amber-600 rounded-md flex items-center justify-center text-white text-xs font-bold uppercase">
                  {user.name.charAt(0)}
                </div>
                <span className="text-xs font-medium text-slate-100">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown
                  size={14}
                  className="text-slate-400 group-hover:rotate-180 transition-transform duration-200"
                />
              </button>

              <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all py-1.5 z-50">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-[11px] font-medium text-slate-400">
                    Signed in as
                  </p>
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {user.name}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium"
                >
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            </div>
          </div>
        ) : (
          <Link
            href="/login"
            className="bg-amber-600 hover:bg-amber-500 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-sm"
          >
            Student Login
          </Link>
        )}
      </div>
    </nav>
  );
};

export default NavbarDesktop;
