import fs from "node:fs/promises";
import {setTimeout as sleep} from "node:timers/promises";

const goal=Number(process.env.HIMALAYAS_TARGET||1200);
const limitPages=Math.min(125,Math.ceil(goal/20)+15);
const existingPath="data/himalayas-snapshot.json",seen=new Set(),jobs=[];
let cursor=null,page=0,total=null;
function isSafeHttps(s){try{return new URL(s).protocol==="https:";}catch{return false;}}
for(;page<limitPages && jobs.length<goal;page++){
 const url=new URL("https://himalayas.app/jobs/api");url.searchParams.set("limit","20");
 if(cursor)url.searchParams.set("cursor",cursor);
 let response,attempt=0;
 while(true){
  try{
   response=await fetch(url,{headers:{Accept:"application/json","User-Agent":"BeyondCampus-Opportunity-Discovery/1.0"},signal:AbortSignal.timeout(20000)});
   if(response.status===429||response.status===503){
    if(attempt++>=4)throw Error("Source rate limit; preserving last good snapshot");
    await sleep(5000*attempt);continue;
   }
   if(!response.ok)throw Error("Source HTTP "+response.status);
   break;
  }catch(e){
   if(attempt++>=3)throw e;
   await sleep(3000*attempt);
  }
 }
 const data=await response.json();
 if(!Array.isArray(data.jobs)||!data.jobs.length)break;
 if(page===0){const j=data.jobs[0];console.log("Source response fields:",Object.keys(j||{}).join(", "));console.log("First listing debug:",JSON.stringify({guid:j?.guid,title:j?.title,companyName:j?.companyName,applicationLink:j?.applicationLink,expiryDate:j?.expiryDate,locationRestrictions:j?.locationRestrictions}).slice(0,700));}
 if(total===null)total=data.totalCount??null;
 for(const j of data.jobs){
  if(typeof j.guid!=="string"||!j.guid||seen.has(j.guid)||!j.title||!j.companyName||!isSafeHttps(j.applicationLink))continue;
  const expires=j.expiryDate?(Number(j.expiryDate)<1_000_000_000_000?Number(j.expiryDate)*1000:Number(j.expiryDate)):null;
  if(expires&&expires<Date.now())continue;
  seen.add(j.guid);
  jobs.push({
   guid:j.guid,title:String(j.title).slice(0,140),companyName:String(j.companyName).slice(0,160),
   excerpt:String(j.excerpt||"").slice(0,650),
   applicationLink:j.applicationLink,
   employmentType:String(j.employmentType||"Other").slice(0,40),
   seniority:Array.isArray(j.seniority)?j.seniority.slice(0,8):[],
   parentCategories:Array.isArray(j.parentCategories)?j.parentCategories.slice(0,10):[],
   categories:Array.isArray(j.categories)?j.categories.slice(0,10):[],
   locationRestrictions:Array.isArray(j.locationRestrictions)?j.locationRestrictions.slice(0,60).map(p=>typeof p==="string"?p.slice(0,90):({name:String(p.name||"").slice(0,90),alpha2:String(p.alpha2||"").slice(0,2)})):[],
   timezoneRestrictions:Array.isArray(j.timezoneRestrictions)?j.timezoneRestrictions.slice(0,24):[],
   pubDate:Number(j.pubDate)||undefined,expiryDate:Number(j.expiryDate)||undefined,
   minSalary:typeof j.minSalary==="number"?j.minSalary:null,
   maxSalary:typeof j.maxSalary==="number"?j.maxSalary:null,
   currency:j.currency||null,salaryPeriod:j.salaryPeriod||null,
  });
 }
 console.log("Page",page+1,"unique active job listings",jobs.length,"reported source total",total);
 cursor=data.nextCursor||null;
 if(!cursor)break;
 await sleep(1200);
}
if(jobs.length<1000){
 const current=JSON.parse(await fs.readFile(existingPath,"utf8"));
 if(current.count>=1000){console.warn("Insufficient source items in this run; keeping prior snapshot.");process.exit(0);}
 throw Error("Only "+jobs.length+" unique valid jobs found; need at least 1000 for verified snapshot");
}
const payload={source:"Himalayas",fetchedAt:new Date().toISOString(),count:jobs.length,jobs};
await fs.writeFile(existingPath,JSON.stringify(payload)+"\n");
console.log("Snapshot saved:",jobs.length,"real, deduplicated source jobs; original application links retained.");
