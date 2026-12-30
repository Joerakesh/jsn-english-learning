"use client";
import { Suspense,useState } from "react";
import axios from "axios";
import { useRouter,useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";

function LoginForm(){
  const router=useRouter(),params=useSearchParams();
  const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
  async function login(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const res=await axios.post("/api/v2/auth/login",{email,password});const next=params.get("redirect");if(next&&next.startsWith("/")&&!next.startsWith("//")&&!next.includes("\\")&&!/[\x00-\x1f]/.test(next))router.push(next);else router.push(res.data.role==="admin"?"/admin/dashboard":"/portal");router.refresh();}catch(e){setError(axios.isAxiosError(e)?e.response?.data?.message||"Unable to sign in. Please check your credentials.":"Unable to sign in.");}finally{setBusy(false);}}
  return <form onSubmit={login} className="auth-form">
    {params.get("registered")==="true"&&<div role="status" className="flex gap-2 items-center bg-[#e9eee7] border border-[#c8d1c5] text-[#235c45] p-3 rounded text-sm"><CheckCircle2 className="shrink-0" size={18}/> Account created. You can now sign in.</div>}
    <div className="form-field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="username" placeholder="you@example.com" required value={email} onChange={e=>setEmail(e.target.value)}/></div>
    <div className="form-field"><label htmlFor="password">Password</label><div className="relative"><input id="password" name="password" type={show?"text":"password"} autoComplete="current-password" placeholder="Your password" required value={password} onChange={e=>setPassword(e.target.value)} style={{paddingRight:46}}/><button type="button" aria-label={show?"Hide password":"Show password"} className="absolute inset-y-0 right-0 px-3 grid place-items-center muted" onClick={()=>setShow(!show)}>{show?<EyeOff size={19}/>:<Eye size={19}/>}</button></div></div>
    {error&&<p role="alert" className="form-error">{error}</p>}
    <button className="site-button primary" disabled={busy} type="submit">{busy?<><Loader2 size={18} className="animate-spin"/> Signing in…</>:<>Sign in <ArrowRight size={18}/></>}</button>
    <p className="auth-switch">New to JSN? <Link href="/register" className="text-link">Create an account</Link></p>
  </form>;
}
export default function LoginPage(){return <main className="section-pad"><div className="site-container auth-grid"><section className="auth-info"><div><p className="section-kicker mb-5">Student & admin access</p><h1 className="section-title">Continue your learning journey.</h1><p className="lede mt-4">Your enrolled courses, unit-wise tests, study resources and progress are waiting in your portal.</p></div><Link href="/courses" className="text-link">Explore courses <ArrowRight size={18}/></Link></section><section className="editorial-card"><h2 className="font-serif text-4xl leading-tight font-medium mb-2">Welcome back.</h2><p className="muted mb-6">Sign in with your registered account.</p><Suspense fallback={<p className="muted">Loading sign in…</p>}><LoginForm/></Suspense></section></div></main>;}
