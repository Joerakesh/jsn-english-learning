"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, ArrowRight, Bell } from "lucide-react";
type Schedule={isActive:boolean;classFromDate:string;classToDate:string;classUnit:string;testDate:string;testUnit:string};
type Announcement={_id:string;message:string};
type Testimonial={_id:string;name:string;role?:string;content:string;rating?:number;isActive?:boolean};
function dateLabel(value: string) { const d=new Date(value); return Number.isNaN(d.getTime())?value:d.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}); }

export function HomeUpdates() {
  const [notices,setNotices]=useState<Announcement[]>([]);
  const [schedule,setSchedule]=useState<Schedule|null>(null);
  useEffect(()=>{
    const c=new AbortController();
    fetch("/api/v2/announcements?active=true",{signal:c.signal}).then(r=>r.ok?r.json():[]).then(d=>setNotices(Array.isArray(d)?d:[])).catch(()=>{});
    fetch("/api/v2/schedule",{signal:c.signal}).then(r=>r.ok?r.json():null).then(d=>setSchedule(d?.isActive?d:null)).catch(()=>{});
    return ()=>c.abort();
  },[]);
  if(!notices.length&&!schedule)return null;
  return <section className="section-rule section-pad"><div className="site-container">
    <div className="section-heading"><div><p className="section-kicker mb-3">Latest updates</p><h2 className="section-title">From the classroom.</h2></div><Link href="/portal" className="text-link">Go to student portal <ArrowRight size={17}/></Link></div>
    <div className="notice-grid">
      {schedule&&<article className="notice-card"><CalendarDays size={21}/><h3 className="font-semibold text-lg mt-3 mb-2">Current schedule</h3>{schedule.classUnit&&<p>Class: {schedule.classUnit}</p>}{schedule.classFromDate&&<p>{dateLabel(schedule.classFromDate)}{schedule.classToDate?" – "+dateLabel(schedule.classToDate):""}</p>}{schedule.testUnit&&<p>Test: {schedule.testUnit}</p>}{schedule.testDate&&<p>{dateLabel(schedule.testDate)}</p>}</article>}
      {notices.map(n=><article key={n._id} className="notice-card"><Bell size={19}/><p className="mt-3">{n.message}</p></article>)}
    </div>
  </div></section>;
}

export function StudentTestimonials() {
  const [items,setItems]=useState<Testimonial[]>([]);
  useEffect(()=>{const c=new AbortController();fetch("/api/v2/testimonials",{signal:c.signal}).then(r=>r.ok?r.json():[]).then(d=>setItems(Array.isArray(d)?d.filter(t=>t.isActive!==false):[])).catch(()=>{});return()=>c.abort();},[]);
  if(!items.length)return null;
  return <section className="section-rule section-pad"><div className="site-container">
    <div className="section-heading"><div><p className="section-kicker mb-3">Student voices</p><h2 className="section-title">Learning, in their words.</h2></div></div>
    <div className="grid gap-3 md:grid-cols-3">{items.slice(0,3).map(t=><figure key={t._id} className="editorial-card flex flex-col gap-5"><blockquote className="text-lg leading-relaxed font-serif font-medium">“{t.content}”</blockquote><figcaption className="mt-auto pt-4 border-t border-[#d9ddd5]"><strong>{t.name}</strong>{t.role&&<p className="muted text-sm">{t.role}</p>}</figcaption></figure>)}</div>
  </div></section>;
}
