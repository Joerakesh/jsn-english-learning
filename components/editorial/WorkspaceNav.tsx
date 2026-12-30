"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { BookOpen, Menu, X, LogOut, ArrowUpRight, type LucideIcon } from "lucide-react";

export default function WorkspaceNav({title, home, items, user, extra}: {title: string; home: string; items: {name:string; href:string; icon:LucideIcon}[]; user?:{name:string;email:string}; extra?:{name:string;href:string}[]}) {
  const pathname=usePathname(), router=useRouter();
  const [open,setOpen]=useState(false), [busy,setBusy]=useState(false), [error,setError]=useState("");
  async function logout(){
    setBusy(true); setError("");
    try { const res=await fetch("/api/v2/auth/logout",{method:"POST"}); if(!res.ok)throw new Error(); router.replace("/login"); router.refresh(); }
    catch {setError("Sign out failed. Please retry.");setBusy(false);}
  }
  return <aside className="workspace-nav">
    <div className="workspace-brand">
      <Link href={home} onClick={()=>setOpen(false)}><span className="workspace-mark"><BookOpen size={22}/></span><span><strong>JSN English</strong><small>{title}</small></span></Link>
      <button className="workspace-toggle" aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} aria-controls="workspace-links" onClick={()=>setOpen(!open)}>{open?<X size={22}/>:<Menu size={22}/>}</button>
    </div>
    <div id="workspace-links" className={"workspace-links "+(open?"is-open":"")}>
      <nav aria-label={title+" navigation"}>
        {items.map(({name,href,icon:Icon})=>{const active=href===home||href==="/"?pathname===href:pathname===href||pathname.startsWith(href+"/");return <Link key={href} href={href} onClick={()=>setOpen(false)} aria-current={active?"page":undefined}><Icon size={19}/><span>{name}</span></Link>;})}
      </nav>
      <div className="workspace-nav-tail">
        {extra?.map(item=><Link key={item.href} href={item.href} onClick={()=>setOpen(false)}>{item.name}<ArrowUpRight size={16}/></Link>)}
        {user&&<div className="workspace-user"><strong>{user.name}</strong><small>{user.email}</small></div>}
        <button onClick={logout} disabled={busy}><LogOut size={17}/>{busy?"Signing out…":"Sign out"}</button>
        {error&&<p role="alert" className="text-red-200 text-sm">{error}</p>}
      </div>
    </div>
  </aside>;
}
