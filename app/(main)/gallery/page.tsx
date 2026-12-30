"use client";
import { useEffect,useRef,useState } from "react";
import { ArrowLeft, ArrowRight, Image as ImageIcon, Loader2, Play, X } from "lucide-react";
import PageIntro from "@/components/editorial/PageIntro";

type Media={_id:string;title:string;mediaUrl:string;mediaType:"image"|"video"|"screenshot";isActive?:boolean};
const filters=[["all","All"],["image","Photos"],["video","Videos"],["screenshot","Screenshots"]];
export default function GalleryPage(){
  const [items,setItems]=useState<Media[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[filter,setFilter]=useState("all"),[active,setActive]=useState<number|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const list=items.filter(i=>filter==="all"||i.mediaType===filter);
  const current=active===null?null:list[active];
  useEffect(()=>{const c=new AbortController();fetch("/api/v2/admin/gallery",{signal:c.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{setItems(Array.isArray(data)?data.filter(i=>i.isActive!==false):[]);setLoading(false);}).catch(e=>{if(e.name!=="AbortError"){setError("Unable to load the gallery right now.");setLoading(false);}});return()=>c.abort();},[]);
  function open(index:number){setActive(index);dialog.current?.showModal();}
  function move(direction:number){setActive(i=>i===null||!list.length?i:(i+direction+list.length)%list.length);}
  return <main><PageIntro label="Gallery" title="The JSN community." description="Explore photographs, video testimonials and student achievements shared by JSN English Learning."/>
    <section className="site-container pb-16 md:pb-24"><div className="filter-chips mb-6" aria-label="Filter media">{filters.map(([id,label])=><button key={id} className="filter-chip" aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label}</button>)}</div>
      {loading?<div className="editorial-card flex items-center gap-3"><Loader2 size={19} className="animate-spin"/> Loading gallery…</div>:error?<p role="alert" className="form-error">{error}</p>:list.length?<div className="gallery-grid">{list.map((item,index)=><button key={item._id} className="gallery-tile" onClick={()=>open(index)} aria-label={"Open "+item.title}><div className="media">{item.mediaType==="video"?<div className="grid place-items-center gap-2 muted"><Play size={36}/><span>Watch video</span></div>:<img src={item.mediaUrl} alt={item.title} loading="lazy"/>}</div><span className="caption">{item.title}<ArrowRight size={17} className="shrink-0"/></span></button>)}</div>:<div className="editorial-card text-center muted"><ImageIcon size={30} className="mx-auto mb-3"/><p>No media in this category.</p></div>}
    </section>
    <dialog className="editorial-dialog gallery-dialog" ref={dialog} onClose={()=>setActive(null)} onKeyDown={e=>{if(e.key==="ArrowLeft")move(-1);if(e.key==="ArrowRight")move(1);}} aria-label="Gallery media viewer">{current&&<><div className="flex justify-between items-center gap-3 mb-4"><h2 className="font-semibold text-lg break-words">{current.title}</h2><button className="mobile-menu-toggle !flex" aria-label="Close media" onClick={()=>dialog.current?.close()}><X size={21}/></button></div>{current.mediaType==="video"?<video key={current._id} src={current.mediaUrl} controls playsInline preload="metadata"/>:<img src={current.mediaUrl} alt={current.title}/>}<div className="flex items-center justify-between mt-4 gap-2"><button className="site-button secondary" onClick={()=>move(-1)} disabled={list.length<2}><ArrowLeft size={16}/> Previous</button><span className="muted text-xs">{(active??0)+1} / {list.length}</span><button className="site-button secondary" onClick={()=>move(1)} disabled={list.length<2}>Next <ArrowRight size={16}/></button></div></>}</dialog>
  </main>;
}
