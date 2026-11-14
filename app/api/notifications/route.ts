import {z} from "zod";
import {body,guarded,json} from "@/lib/http";
import {allListings,database,session,userData} from "@/lib/server";
import {matches,statusOf,type Listing} from "@/lib/catalogue";
export const dynamic="force-dynamic";
const preferenceSchema=z.object({
 newMatches:z.boolean(),deadlineAlerts:z.boolean(),fundingAlerts:z.boolean(),
});
const defaults={newMatches:false,deadlineAlerts:false,fundingAlerts:false};
type Notification={id:string;kind:string;title:string;message:string;date:string;link:string};
export async function GET(){
 const s=await session();if(!s)return json({error:"Sign in first."},401);
 const db=database();
 const row=await db.prepare("SELECT new_matches AS newMatches, deadline_alerts AS deadlineAlerts, funding_alerts AS fundingAlerts FROM notification_preferences WHERE user_id=?")
  .bind(s.userId).first<{newMatches:number;deadlineAlerts:number;fundingAlerts:number}>();
 const preferences=row?{newMatches:!!row.newMatches,deadlineAlerts:!!row.deadlineAlerts,fundingAlerts:!!row.fundingAlerts}:defaults;
 if(!preferences.newMatches&&!preferences.deadlineAlerts&&!preferences.fundingAlerts)return json({preferences,items:[]});
 const [{profile,saved},list]=await Promise.all([userData(s),allListings()]);
 const now=new Date(),today=now.toISOString().slice(0,10);
 const next=new Date(now);next.setUTCDate(next.getUTCDate()+14);const deadlineLimit=next.toISOString().slice(0,10);
 const recent=new Date(now);recent.setUTCDate(recent.getUTCDate()-7);const recentLimit=recent.toISOString().slice(0,10);
 const savedIds=new Set(saved.map(x=>x.id)),events:Notification[]=[];
 if(preferences.newMatches){
  const recentMatches=list.filter(o=>!savedIds.has(o.id)&&o.postedAt&&o.postedAt>=recentLimit&&o.postedAt<=today
   && statusOf(o)==="Open"&&matches(o,profile).length>0)
    .map(o=>({o,reasons:matches(o,profile)}))
    .sort((a,b)=>(b.o.postedAt||"").localeCompare(a.o.postedAt||"")).slice(0,15);
  for(const {o,reasons} of recentMatches)events.push({
   id:"new-"+o.id,kind:"New match",title:o.title,message:reasons.join(" · "),date:o.postedAt||today,link:"/opportunities/"+o.id,
  });
 }
 if(preferences.deadlineAlerts){
  for(const item of saved){
   const o=list.find(p=>p.id===item.id);if(!o)continue;
   const dates=[{date:o.deadline,kind:"Application deadline"},{date:item.reminder,kind:"Your reminder"}];
   for(const {date,kind} of dates){
    if(date&&date>=today&&date<=deadlineLimit)
     events.push({id:kind+"-"+o.id,date,kind,title:o.title,message:"Check the original provider and your saved documents.",link:"/opportunities/"+o.id});
   }
  }
 }
 if(preferences.fundingAlerts){
  for(const o of list.filter(x=>x.fundingType==="Funded"&&x.postedAt&&x.postedAt>=recentLimit&&x.postedAt<=today&&statusOf(x)==="Open").slice(0,10))
   events.push({id:"funded-"+o.id,kind:"New funded programme",title:o.title,message:"Funding details are provided by the source; eligibility requires verification.",date:o.postedAt||today,link:"/opportunities/"+o.id});
 }
 return json({preferences,items:events.sort((a,b)=>a.date.localeCompare(b.date)).slice(0,40)});
}
export async function PUT(r:Request){
 return guarded(r,false,async id=>{
  const p=preferenceSchema.parse(await body(r)),db=database();
  await db.batch([
   db.prepare("INSERT OR IGNORE INTO profiles(user_id,age,level,interests) VALUES(?,NULL,'','[]')").bind(id),
   db.prepare("INSERT INTO notification_preferences(user_id,new_matches,deadline_alerts,funding_alerts) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET new_matches=excluded.new_matches,deadline_alerts=excluded.deadline_alerts,funding_alerts=excluded.funding_alerts")
    .bind(id,Number(p.newMatches),Number(p.deadlineAlerts),Number(p.fundingAlerts)),
  ]);
  return json({preferences:p});
 });
}
