"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import axios from "axios";
import NavbarDesktop from "./NavbarDesktop";
import NavbarMobile from "./NavbarMobile";

export type NavLink = { label: string; href: string };

const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Study Materials", href: "/materials" },
  { label: "Online Tests", href: "/online-tests" },
  { label: "Pricing", href: "/pricing" },
  { label: "Gallery", href: "/gallery" },
  { label: "Lectures", href: "/youtube" },
  { label: "Contact", href: "/contact" },
];

const Navbar = () => {
  const [user, setUser] = useState<{
    name: string;
    role: string;
    email: string;
  } | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const checkAuth = async () => {
      try {
        const { data } = await axios.get("/api/auth/me");
        if (!active) return;
        if (data?.success && data?.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch {
        if (active) setUser(null);
      }
    };
    checkAuth();
    return () => {
      active = false;
    };
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await axios.post("/api/auth/logout");
      setUser(null);
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-[100] bg-[#0F213B] border-b border-white/10 shadow-sm">
      <div className="hidden lg:block">
        <NavbarDesktop
          links={NAV_LINKS}
          user={user}
          handleLogout={handleLogout}
        />
      </div>

      <div className="lg:hidden">
        <NavbarMobile
          links={NAV_LINKS}
          user={user}
          handleLogout={handleLogout}
        />
      </div>
    </header>
  );
};

export default Navbar;
