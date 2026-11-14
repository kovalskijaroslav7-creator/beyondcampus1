"use client";
import {useState} from "react";
import {CalendarDays,Bell} from "lucide-react";
import {displayDate,type Listing,type Saved,type Session} from "@/lib/catalogue";
import {Gate} from "./account";

const inUtc=(iso:string)=>new Date(iso+"T12:00:00Z");
const isoDay=(d:Date)=>d.toISOString().slice(0,10);
export function CalendarPage({list,saved,viewer}:{list:Listing[];saved:Saved[];viewer:Session}){
 const [month,setMonth]=useState(()=>new Date().toISOString().slice(0,7));
 const first=new Date(month+"-01T12:00:00Z");
 const start=(first.getUTCDay()+6)%7;
 const cells=Array.from({length:42},(_,i)=>{
  const d=new Date(first);d.setUTCDate(1+i-start);return d;
 });
 const entries=saved.map(x=>({saved:x,op:list.find(o=>o.id===x.id)}))
  .filter((x):x is {saved:Saved;op:Listing}=>!!x.op);
 const days=new Map<string,{op:Listing;kind:string}[]>();
 for(const {saved:record,op} of entries){
  for(const [date,kind] of [[op.deadline,"Deadline"],[record.reminder,"Reminder"]] as const){
   if(!date)continue;
   const all=days.get(date)||[];all.push({op,kind});days.set(date,all);
  }
 }
 const today=isoDay(new Date());
 const upcoming=[...days.entries()].filter(([day])=>day>=today).sort(([a],[b])=>a.localeCompare(b)).slice(0,8);
 function shift(n:number){const d=new Date(month+"-01T12:00:00Z");d.setUTCMonth(d.getUTCMonth()+n);setMonth(d.toISOString().slice(0,7));}
 return <div className="wrap innerpage"><div className="kicker"><CalendarDays size={15}/> YOUR WORKSPACE</div><h1>Deadline calendar</h1><p className="lead">See deadlines and reminders for your saved opportunities. These are in-app dates, not automatic email or push notifications.</p>
 {!viewer?<Gate page="/calendar"/>:<><section className="sheet"><div className="headingrow"><button className="outline" onClick={()=>shift(-1)} aria-label="Previous month">‹</button><h2>{first.toLocaleDateString("en-IE",{month:"long",year:"numeric",timeZone:"UTC"})}</h2><button className="outline" onClick={()=>shift(1)} aria-label="Next month">›</button></div>
 <div style={{overflowX:"auto"}}><table style={{width:"100%",tableLayout:"fixed",borderCollapse:"collapse",minWidth:560}}>
 <thead><tr>{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(day=><th key={day} style={{padding:8}}>{day}</th>)}</tr></thead>
 <tbody>{Array.from({length:6},(_,week)=><tr key={week}>{cells.slice(week*7,week*7+7).map(date=>{
 const key=isoDay(date),items=days.get(key)||[],current=key.slice(0,7)===month;
 return <td key={key} style={{verticalAlign:"top",padding:5,border:"1px solid var(--line)",opacity:current?1:0.4,height:86}}>
 <small><b>{date.getUTCDate()}</b></small>{items.slice(0,3).map(({op,kind},i)=><div key={op.id+kind+i}><a href={"/opportunities/"+op.id} style={{fontSize:11}} title={op.title}>{kind==="Reminder"?"🔔":"📅"} {op.title.slice(0,24)}</a></div>)}
 {items.length>3&&<small>+{items.length-3} more</small>}</td>;})}</tr>)}</tbody></table></div></section>
 <section className="sheet"><h2><Bell/>Upcoming dates</h2>{upcoming.length?upcoming.map(([day,items])=><div key={day} className="rec"><b>{displayDate(day)}</b>{items.map(({op,kind},i)=><p key={op.id+kind+i}>{kind}: <a href={"/opportunities/"+op.id}>{op.title}</a></p>)}</div>):<p>No upcoming saved deadlines or reminders. Save a programme to add it to your calendar.</p>}</section></>}</div>;
}
