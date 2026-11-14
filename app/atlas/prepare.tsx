"use client";
import {useState} from "react";
import {ClipboardCheck,Copy,Download,ArrowLeft} from "lucide-react";
import {type Listing,type Session} from "@/lib/catalogue";
import {Gate} from "./account";
export function PrepareClient({op,viewer}:{op:Listing;viewer:Session}){
 const [name,setName]=useState(""),[motivation,setMotivation]=useState(""),[skills,setSkills]=useState(""),[experience,setExperience]=useState(""),[confirmed,setConfirmed]=useState<number[]>([]),[message,setMessage]=useState("");
 const draft=[
  "Dear "+op.provider+" team,",
  "",
  "I am writing to express my interest in "+op.title+".",
  motivation.trim()?"My motivation: "+motivation.trim():"",
  skills.trim()?"Relevant skills: "+skills.trim():"",
  experience.trim()?"Relevant experience: "+experience.trim():"",
  "",
  "Thank you for considering my application.",
  "",
  "Kind regards,",
  name.trim()||"[Your name]",
 ].filter((x,i,a)=>x!==""||a[i-1]!=="").join("\n");
 function download(){const blob=new Blob([draft],{type:"text/plain;charset=utf-8"});const u=URL.createObjectURL(blob);const a=document.createElement("a");a.href=u;a.download="beyondcampus-letter-"+op.id+".txt";a.click();URL.revokeObjectURL(u);}
 async function copy(){try{await navigator.clipboard.writeText(draft);setMessage("Text copied.");}catch{setMessage("Copy unavailable. You can select the text manually.");}}
 return <div className="wrap innerpage"><a className="backlink" href={"/opportunities/"+op.id}><ArrowLeft size={16}/> Back to opportunity</a><div className="kicker"><ClipboardCheck size={16}/> APPLICATION PREPARATION</div>
 <h1>Prepare your application</h1><p className="lead">{op.title} · {op.provider}</p>
 {!viewer?<Gate page={"/prepare/"+op.id}/>:<div className="twocol"><div className="sections">
 <section className="sheet"><h2>Personal information for your draft</h2><p>Every statement comes from what you enter. No qualifications, experiences or acceptance probabilities are invented.</p>
 <label>Your name<input value={name} maxLength={100} onChange={e=>setName(e.target.value)} placeholder="As written on your CV"/></label>
 <label>Why does this opportunity interest you?<textarea value={motivation} onChange={e=>setMotivation(e.target.value)} rows={3} maxLength={1500}/></label>
 <label>Skills you can genuinely demonstrate<textarea value={skills} onChange={e=>setSkills(e.target.value)} rows={3} maxLength={1500}/></label>
 <label>Relevant experience or projects<textarea value={experience} onChange={e=>setExperience(e.target.value)} rows={3} maxLength={1500}/></label></section>
 <section className="sheet"><h2>Editable letter draft</h2><textarea aria-label="Generated draft" readOnly value={draft} rows={13} style={{width:"100%"}}/>
 <div className="actions"><button className="outline" type="button" onClick={()=>void copy()}><Copy size={16}/> Copy</button><button className="blue" type="button" onClick={download}><Download size={16}/> Download text</button></div>{message&&<p role="status">{message}</p>}</section></div>
 <aside className="sheet aside"><h2>Application checklist</h2><p>These are the conditions published on the opportunity page. Check the provider's official instructions before submitting.</p>
 {op.eligibility.map((requirement,i)=><label key={i} style={{display:"flex",gap:8,marginBlock:10}}><input type="checkbox" checked={confirmed.includes(i)} onChange={e=>setConfirmed(prev=>e.target.checked?[...prev,i]:prev.filter(n=>n!==i))}/>{requirement}</label>)}
 <p>{confirmed.length} / {op.eligibility.length} manually reviewed. Marking a box does not establish eligibility.</p>
 <a className="blue wide" href={op.applyUrl} target="_blank" rel="noreferrer">Open provider application</a></aside></div>}</div>;
}
