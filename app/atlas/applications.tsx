"use client";
import {useEffect,useState} from "react";
import {ClipboardList,ExternalLink,Trash2} from "lucide-react";
import {type Listing,type Session} from "@/lib/catalogue";
import {Gate} from "./account";
import {send} from "./ui";

type Application={id:string;status:string;notes:string;title:string;provider:string;updatedAt:string};
const statuses=["Interested","Preparing","Applied","Interview","Offer","Rejected","Withdrawn"];
export function ApplicationsPage({list,viewer,selected}:{list:Listing[];viewer:Session;selected?:string}){
 const [rows,setRows]=useState<Application[]>([]),[choice,setChoice]=useState(selected||""),[status,setStatus]=useState("Interested"),
 [notes,setNotes]=useState(""),[loading,setLoading]=useState(true),[pending,setPending]=useState(false),[message,setMessage]=useState("");
 useEffect(()=>{if(!viewer)return;let cancelled=false;fetch("/api/applications",{cache:"no-store"})
   .then(async r=>{if(!r.ok)throw new Error("Unable to load application records.");return r.json();})
   .then((data:unknown)=>{if(!cancelled&&data&&typeof data==="object"&&"applications" in data)setRows((data as {applications:Application[]}).applications||[]);})
   .catch(e=>{if(!cancelled)setMessage((e as Error).message);})
   .finally(()=>{if(!cancelled)setLoading(false);});return()=>{cancelled=true;};},[viewer]);
 async function save(){
  if(!choice||pending)return;setPending(true);setMessage("");
  try{const a=await send("/api/applications/"+choice,"PUT",{status,notes}) as unknown as Application;
   setRows(prev=>[a,...prev.filter(x=>x.id!==a.id)]);setMessage("Your application progress has been saved.");
  }catch(e){setMessage((e as Error).message);}finally{setPending(false);}
 }
 async function remove(id:string){if(pending)return;setPending(true);try{
  await send("/api/applications/"+id,"DELETE");setRows(prev=>prev.filter(x=>x.id!==id));
  setMessage("Application record removed.");
 }catch(e){setMessage((e as Error).message);}finally{setPending(false);}}
 function edit(a:Application){setChoice(a.id);setStatus(a.status);setNotes(a.notes);window.scrollTo({top:0,behavior:"smooth"});}
 return <div className="wrap innerpage"><div className="kicker"><ClipboardList size={14}/> YOUR WORKSPACE</div>
 <h1>Application tracker</h1><p className="lead">Track what you have actually applied for. BeyondCampus never submits on your behalf.</p>
 {!viewer?<Gate page="/applications"/>:<div className="twocol"><div className="sections">
 <form className="sheet" onSubmit={e=>{e.preventDefault();void save();}}><h2>Update an application</h2>
 <label>Opportunity<select value={choice} required onChange={e=>{const a=rows.find(x=>x.id===e.target.value);setChoice(e.target.value);setStatus(a?.status||"Interested");setNotes(a?.notes||"");}}>
 <option value="">Choose an opportunity</option>{list.map(o=><option key={o.id} value={o.id}>{o.title} — {o.provider}</option>)}</select></label>
 <div className="formgrid"><label>Progress<select value={status} onChange={e=>setStatus(e.target.value)}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label></div>
 <label>Private notes<textarea maxLength={2000} rows={4} placeholder="What documents are needed? What did the recruiter say?" value={notes} onChange={e=>setNotes(e.target.value)}/></label>
 <button className="blue" disabled={pending||!choice}>Save progress</button></form>
 <section className="sheet"><h2>Your applications ({rows.length})</h2><div className="actions" style={{justifyContent:"flex-end"}}>
 <button type="button" className="textbtn" disabled={!rows.length} onClick={()=>{
 const cols=["Opportunity","Provider","Status","Notes","Updated at"];
 const clean=(v:string)=>{let value=v.replace(/\r?\n/g," ");if(/^[=+@-]/.test(value))value="'"+value;return '"'+value.replace(/"/g,'""')+'"';};
 const records=[cols,...rows.map(a=>[a.title,a.provider,a.status,a.notes,a.updatedAt])];
 const blob=new Blob(["\uFEFF"+records.map(row=>row.map(clean).join(",")).join("\r\n")+"\r\n"],{type:"text/csv;charset=utf-8"});
 const link=URL.createObjectURL(blob),a=document.createElement("a");a.href=link;a.download="beyondcampus-applications.csv";a.click();setTimeout(()=>URL.revokeObjectURL(link),1500);
 }}>Export applications CSV</button></div>
 {loading?<p>Loading saved applications…</p>:rows.length===0?<p>Nothing tracked yet. Select an opportunity above to begin.</p>:
 <div className="editorlist">{rows.map(a=>{const o=list.find(x=>x.id===a.id);return <div key={a.id}>
 <div><b>{a.title}</b><small>{a.provider} · {a.status} · {new Date(a.updatedAt).toLocaleDateString("en-IE")}</small>
 {a.notes&&<p>{a.notes}</p>}</div>
 <button type="button" className="textbtn" onClick={()=>edit(a)}>Edit</button>
 {o&&<a className="textbtn" href={"/opportunities/"+a.id} aria-label={"View "+a.title}><ExternalLink size={16}/></a>}
 <button type="button" className="iconbtn danger" onClick={()=>void remove(a.id)} disabled={pending} aria-label={"Remove "+a.title}><Trash2 size={16}/></button>
 </div>;})}</div>}</section></div><aside className="sheet aside"><h2>Application stages</h2><p>Interested → Preparing → Applied → Interview → Offer.</p><p>Keep your decisions and employer replies accurate. The status changes only when you update it.</p></aside></div>}
 {message&&<p role="status" className="wrap">{message}</p>}</div>;
}
