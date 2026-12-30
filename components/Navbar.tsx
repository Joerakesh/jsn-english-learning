"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Brand from "@/components/editorial/Brand";

export type NavLink = { label: string; href: string };
const links: NavLink[] = [
  {label:"Courses",href:"/courses"},{label:"About",href:"/about"},{label:"Pricing",href:"/pricing"},{label:"Resources",href:"/youtube"},{label:"Contact",href:"/contact"},
];
export default function Navbar() {
  const pathname = usePathname();
  const [open,setOpen] = useState(false);
  const [user,setUser] = useState<{role:string}|null>(null);
  useEffect(() => {
    let cancelled = false;
    setOpen(false);
    fetch("/api/v2/auth/me", { cache: "no-store" }).then(async r => {
      if (!cancelled) setUser(r.ok ? (await r.json()).user : null);
    }).catch(() => { if (!cancelled) setUser(null); });
    return () => { cancelled = true; };
  }, [pathname]);
  useEffect(() => {
    function onKey(event: KeyboardEvent) { if (event.key === "Escape") setOpen(false); }
    window.addEventListener("keydown",onKey); return () => window.removeEventListener("keydown",onKey);
  }, []);
  const destination = user?.role === "admin" ? "/admin/dashboard" : user ? "/portal" : "/login";
  const cta = user?.role === "admin" ? "Admin portal" : user ? "Student portal" : "Student login";
  const nav = links.map(link=><Link key={link.href} href={link.href} aria-current={pathname===link.href?"page":undefined} onClick={()=>setOpen(false)}>{link.label}</Link>);
  return <header className="site-header">
    <div className="site-container header-inner">
      <Brand/>
      <nav className="desktop-nav" aria-label="Main navigation">{nav}</nav>
      <div className="header-actions"><Link href={destination} className="site-button primary">{cta}<ArrowUpRight size={16}/></Link><button className="mobile-menu-toggle" aria-expanded={open} aria-controls="mobile-main-nav" aria-label={open?"Close menu":"Open menu"} onClick={()=>setOpen(!open)}>{open?<X size={21}/>:<Menu size={22}/>}</button></div>
    </div>
    {open&&<nav id="mobile-main-nav" className="site-container mobile-nav" aria-label="Mobile navigation">{nav}<Link href={destination} className="site-button primary" onClick={()=>setOpen(false)}>{cta}<ArrowUpRight size={17}/></Link></nav>}
  </header>;
}
