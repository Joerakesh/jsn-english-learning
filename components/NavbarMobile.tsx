"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, BookOpen, LogOut, LayoutDashboard } from "lucide-react";

type NavbarMobileProps = {
  links: { label: string; href: string }[];
  user: {
    name: string;
    role: string;
    email: string;
  } | null;
  handleLogout: () => void;
};

const NavbarMobile: React.FC<NavbarMobileProps> = ({
  links,
  user,
  handleLogout,
}) => {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <nav className="px-4 py-3 bg-[#0F213B]">
      <div className="flex items-center justify-between h-10">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2.5"
        >
          <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center text-white">
            <BookOpen size={18} />
          </div>
          <span className="text-white font-serif font-bold text-base tracking-tight">
            JSN English Learning
          </span>
        </Link>

        <button
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation menu"
          className="text-white p-2 rounded-lg bg-white/10 hover:bg-white/15 transition-colors"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="mt-3 pt-3 border-t border-white/10 flex flex-col space-y-1 pb-3">
          {links.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/10 text-amber-400"
                    : "text-slate-200 hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="pt-3 mt-2 border-t border-white/10 space-y-2">
            {user ? (
              <>
                <div className="px-3 py-2 bg-[#172E4E] rounded-lg flex items-center gap-3">
                  <div className="w-9 h-9 bg-amber-600 rounded-md flex items-center justify-center text-white text-sm font-bold uppercase">
                    {user.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-slate-300 truncate">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Link
                  href={
                    user.role === "admin"
                      ? "/admin/dashboard"
                      : "/user/dashboard"
                  }
                  onClick={() => setOpen(false)}
                  className="w-full py-2.5 px-3 bg-white/10 text-white text-sm font-medium rounded-lg flex items-center justify-center gap-2"
                >
                  <LayoutDashboard size={15} />
                  {user.role === "admin" ? "Admin Dashboard" : "Student Dashboard"}
                </Link>

                <button
                  onClick={() => {
                    setOpen(false);
                    handleLogout();
                  }}
                  className="w-full py-2.5 px-3 bg-red-500/10 text-red-300 text-sm font-medium rounded-lg border border-red-500/20 flex items-center justify-center gap-2"
                >
                  <LogOut size={15} /> Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="block w-full py-3 bg-amber-600 text-white text-center font-semibold rounded-lg text-sm"
              >
                Student Login
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default NavbarMobile;
