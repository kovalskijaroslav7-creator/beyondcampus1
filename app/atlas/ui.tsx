"use client";
import { useEffect,useRef,type ReactNode } from "react";
import { ArrowUpRight, Bookmark, CalendarDays, MapPin, School, Globe2, BriefcaseBusiness, HandHeart, GraduationCap, Layers, Milestone, FlaskConical, Rocket, LibraryBig, BookOpen, Plane, X, CircleCheck, Landmark, Wallet } from "lucide-react";
import {shortNames,displayDate,statusOf,statusLabel,routeLabel,type Listing} from "@/lib/catalogue";
export const icons=[GraduationCap,Globe2,School,Plane,BriefcaseBusiness,HandHeart,Rocket,FlaskConical,Milestone,BookOpen];
export const GroupIcon=Layers;
export function Mark(){return <a className="brand" href="/" aria-label="BeyondCampus home"><img src="/favicon.svg" alt="" width="35" height="35"/>Beyond<span>Campus</span></a>;}
export function Modal({title,children,onClose}:{title:string;children:ReactNode;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const d=ref.current;d?.showModal();return ()=>{d?.close();};},[]);
 return <dialog ref={ref} onCancel={onClose} onClick={e=>{if(e.target===ref.current)onClose();}} aria-labelledby="dialogHeading"><div className="modalbody"><div className="headingrow"><h2 id="dialogHeading">{title}</h2><button type="button" className="iconbtn" onClick={onClose} aria-label="Close dialog"><X/></button></div>{children}</div></dialog>;
}
export async function send(url:string,method:string,data?:unknown){const r=await fetch(url,{method,headers:{"Content-Type":"application/json"},...(data===undefined?{}:{body:JSON.stringify(data)})});const b=await r.json().catch(()=>({})) as {error?:string;version?:number};if(!r.ok)throw new Error(b.error||"Please try again.");return b;}
export function signIn(path:string){return "/signin-with-chatgpt?return_to="+encodeURIComponent(path);}
export function Status({o}:{o:Listing}){const s=statusOf(o);return <span className={"status s-"+s.toLowerCase().replace(/ /g,"-")}><i/>{statusLabel(s)}</span>;}
export function Card({o,saved,onSave,busy}:{o:Listing;saved:boolean;onSave:(o:Listing)=>void;busy:boolean}){
 const Icon=icons[o.category-1]||LibraryBig;
 const photo=({"susi-student-grant-2026":"dublin","erasmus-study-exchange":"bologna","esc-arts-volunteering-krosno":"krosno","trinity-ideas-pharmaceutical-phd":"dublin"} as Record<string,string>)[o.id];
 return <article className="card"><div className={"cover cover-"+o.category}>{photo?<img src={"/images/"+photo+".jpg"} alt="" loading="lazy"/>:<div className="print" aria-hidden="true"><div className="printglobe"/><Icon className="papericon" strokeWidth={1}/></div>}
 <a href={"/opportunities/"+o.id} className="coverlink" tabIndex={-1} aria-hidden="true"/>
 <span className="categorytag"><Icon size={13}/>{shortNames[o.category-1]}</span><button className={"bookmark "+(saved?"on":"")} aria-label={(saved?"Remove ":"Save ")+o.title} title={saved?"Remove from saved":"Save opportunity"} aria-pressed={saved} disabled={busy} onClick={()=>onSave(o)}><Bookmark size={17} fill={saved?"currentColor":"none"}/></button></div>
 <div className="cardmain"><div className="cardmeta"><span><MapPin size={13}/>{o.country}</span><Status o={o}/></div><h3><a href={"/opportunities/"+o.id}>{o.title}</a></h3><p>{o.summary}</p><div className="tags"><span><Wallet size={13}/>{o.fundingType}</span><span><Landmark size={13}/>{routeLabel[o.route]}</span></div>{o.sourceName&&<p className="sub">Source: <a href={o.sourceUrl} target="_blank" rel="noreferrer">{o.sourceName} ↗</a></p>}</div><div className="cardend"><span><CalendarDays size={14}/>{o.deadline?displayDate(o.deadline):"Provider-specific dates"}</span><a href={"/opportunities/"+o.id} aria-label={"View "+o.title}><ArrowUpRight size={17}/></a></div></article>;
}
export function Checked({o}:{o:Listing}){return <span className="checked"><CircleCheck size={15}/>{o.checked?"Source checked "+displayDate(o.checked):"Source awaiting review"}</span>;}
