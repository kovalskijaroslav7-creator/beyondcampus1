"use client";
import {useEffect,useState} from "react";
import {Bell,ArrowUpRight} from "lucide-react";
import {Gate} from "./account";
import {send} from "./ui";
import type {Session} from "@/lib/catalogue";
type Preferences={newMatches:boolean;deadlineAlerts:boolean;fundingAlerts:boolean};
type Item={id:string;kind:string;title:string;message:string;date:string;link:string};
const off={newMatches:false,deadlineAlerts:false,fundingAlerts:false};
export function NotificationsPage({viewer}:{viewer:Session}){
 const [prefs,setPrefs]=useState<Preferences>(off),[items,setItems]=useState<Item[]>([]),
 [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[message,setMessage]=useState("");
 async function load(){try{
  const res=await fetch("/api/notifications",{cache:"no-store"});
  if(!res.ok)throw Error("Could not load your notifications.");
  const result=await res.json() as {preferences:Preferences;items:Item[]};
  setPrefs(result.preferences);setItems(result.items);
 }catch(e){setMessage((e as Error).message);}finally{setLoading(false);}}
 useEffect(()=>{if(viewer)void load();},[viewer]);
 async function update(key:keyof Preferences,value:boolean){
  if(saving)return;setSaving(true);setMessage("");
  const next={...prefs,[key]:value};
  try{await send("/api/notifications","PUT",next);setPrefs(next);
   setMessage("Preferences saved. Notifications appear only when you visit this page; no emails or push messages are sent.");
   await load();
  }catch(e){setMessage((e as Error).message);}finally{setSaving(false);}
 }
 const options:[keyof Preferences,string,string][]=[
  ["newMatches","Recently posted matches","Show new openings that match the interests and programme information you provided."],
  ["deadlineAlerts","Approaching saved deadlines","Show published deadlines and your own reminders over the next 14 days."],
  ["fundingAlerts","New fully funded opportunities","Show recently published programmes identified as funded by their source."],
 ];
 return <div className="wrap innerpage"><div className="kicker"><Bell size={15}/> YOUR WORKSPACE</div>
 <h1>Notification centre</h1><p className="lead">Choose the in-app updates you want. BeyondCampus never sends unsolicited emails or push notifications.</p>
 {!viewer?<Gate page="/notifications"/>:<div className="twocol"><div className="sections">
 <section className="sheet"><h2>Your updates</h2>{loading?<p>Loading updates…</p>:items.length?items.map(item=><div className="rec" key={item.id}>
 <small>{item.kind} · {item.date}</small><a href={item.link}><b>{item.title}</b> <ArrowUpRight size={13}/></a><p>{item.message}</p></div>)
 :<p>No notifications with your current preferences and source data. New matches require your profile interests and a provider-published posting date.</p>}</section></div>
 <aside className="sheet aside"><h2>Notification preferences</h2><p>Off by default. Only you can turn these on.</p>
 {options.map(([key,title,description])=><label key={key} style={{display:"block",paddingBlock:12}}><span style={{display:"flex",gap:10,alignItems:"center"}}><input type="checkbox" checked={prefs[key]} disabled={saving||loading} onChange={e=>void update(key,e.target.checked)}/><b>{title}</b></span><small>{description}</small></label>)}
 <button type="button" className="outline wide" onClick={()=>void load()}>Refresh updates</button>
 {message&&<p role="status">{message}</p>}</aside></div>}</div>;
}
