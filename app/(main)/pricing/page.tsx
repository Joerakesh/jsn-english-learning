"use client";
import { useRef,useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import PageIntro from "@/components/editorial/PageIntro";
const plans=[
  {name:"Test Series Only",price:"1,999",description:"For aspirants who want structured exam practice and self-assessment.",features:["Unit-wise cumulative tests","Performance and result history","PDF answer keys","Website test access"]},
  {name:"Online Class Alone",price:"7,999",description:"For students seeking guided English preparation with Dr. Nathan.",features:["Daily live interactive batches","Recorded session archives","Unit-wise PDF notes","Expert guidance","Batch interaction and support"]},
  {name:"Premium Combo",price:"8,999",description:"For aspirants who want live coaching and the complete test series.",features:["Online class features","Full access to the test series","NET/SET guidance","Hardcopy material discounts","Community access"],highlight:true},
];
export default function PricingPage() {
  const dialog=useRef<HTMLDialogElement>(null);
  const [plan,setPlan]=useState("");
  const [name,setName]=useState("");
  function enroll(value:string){setPlan(value);setName("");dialog.current?.showModal();}
  function submit(event:React.FormEvent){
    event.preventDefault();
    if(!name.trim())return;
    const message=`Hello Dr. Nathan, I am ${name.trim()}. I would like to enroll in the ${plan}. Please guide me with the next steps.`;
    window.open(`https://wa.me/919843287913?text=${encodeURIComponent(message)}`,"_blank","noopener,noreferrer");
    dialog.current?.close();
  }
  return <main><PageIntro label="Course fees" title="Choose the support you need." description="Select a preparation plan and contact JSN for batch availability and enrolment guidance."/>
    <section className="site-container pb-14 md:pb-24"><div className="pricing-grid">{plans.map(p=><article className={`editorial-card price-card ${p.highlight?"highlight":""}`} key={p.name}><div><p className="label">{p.highlight?"Class + tests":"Preparation plan"}</p><h2 className="font-serif text-3xl leading-tight mt-3">{p.name}</h2></div><p className="price">₹{p.price}</p><p className="muted text-sm leading-relaxed">{p.description}</p><ul>{p.features.map(f=><li key={f}><Check size={17}/>{f}</li>)}</ul><button className={`site-button ${p.highlight?"primary":"secondary"} w-full`} onClick={()=>enroll(p.name)}>Enquire about plan <ArrowRight size={17}/></button></article>)}</div></section>
    <section className="section-rule section-pad"><div className="site-container"><h2 className="section-title mb-7">How to enrol.</h2><div className="grid md:grid-cols-3 gap-3">{[["Create your account","Register and sign in to the learning portal."],["Request course access","Choose your exam track and submit a request."],["Confirm with JSN","Contact Dr. Nathan about the selected plan and access approval."]].map(([t,d])=><article key={t} className="editorial-card"><h3 className="font-semibold text-lg">{t}</h3><p className="muted leading-relaxed mt-2">{d}</p></article>)}</div><Link href="/register" className="site-button primary mt-7">Create an account <ArrowRight size={17}/></Link></div></section>
    <dialog ref={dialog} className="editorial-dialog" aria-labelledby="enrol-title"><div className="flex items-start justify-between gap-3 mb-5"><div><p className="label">Enrolment enquiry</p><h2 id="enrol-title" className="font-serif text-3xl mt-2">{plan}</h2></div><button className="mobile-menu-toggle !flex" aria-label="Close enquiry" onClick={()=>dialog.current?.close()}><X size={20}/></button></div><form className="auth-form" onSubmit={submit}><div className="form-field"><label htmlFor="student-name">Your name</label><input id="student-name" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} required placeholder="Full name"/></div><p className="muted text-sm leading-relaxed">This opens a WhatsApp message to JSN. You can review it before sending.</p><button type="submit" className="site-button primary">Continue to WhatsApp <ArrowRight size={17}/></button></form></dialog>
  </main>;
}
