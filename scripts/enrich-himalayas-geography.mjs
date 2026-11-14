import fs from "node:fs/promises";
import {setTimeout as sleep} from "node:timers/promises";

// Run only after a successful fresh full-feed snapshot. Prefer countries useful
// to our audience, then fill remaining slots from the already fetched global feed.
const path="data/himalayas-snapshot.json";
const snapshot=JSON.parse(await fs.readFile(path,"utf8"));
if(!snapshot.fetchedAt||Date.now()-Date.parse(snapshot.fetchedAt)>3600_000)throw Error("Fresh base snapshot required before geographic enrichment");
const target=[
 ["UA","Ukraine"],["IE","Ireland"],["MD","Moldova"],["BY","Belarus"],
 ["KZ","Kazakhstan"],["UZ","Uzbekistan"],["KG","Kyrgyzstan"],
 ["TJ","Tajikistan"],["TM","Turkmenistan"],["AM","Armenia"],
 ["AZ","Azerbaijan"],["GE","Georgia"],["RU","Russia"],
 ["PL","Poland"],["DE","Germany"]
];
const targeted=[],seen=new Set();
const valid=(j)=>{
 if(typeof j.guid!=="string"||!j.title||!j.companyName)return null;
 let url;try{url=new URL(j.applicationLink);}catch{return null;}
 if(url.protocol!=="https:")return null;
 const exp=Number(j.expiryDate)||null;
 if(exp&&(exp<1e12?exp*1000:exp)<Date.now())return null;
 return {
  guid:j.guid,title:String(j.title).slice(0,140),companyName:String(j.companyName).slice(0,160),
  excerpt:String(j.excerpt||"").slice(0,650),applicationLink:j.applicationLink,
  employmentType:String(j.employmentType||"Other").slice(0,40),
  seniority:Array.isArray(j.seniority)?j.seniority.slice(0,8):typeof j.seniority==="string"?[j.seniority]:[],
  parentCategories:Array.isArray(j.parentCategories)?j.parentCategories.slice(0,10):[],
  categories:Array.isArray(j.categories)?j.categories.slice(0,10):[],
  locationRestrictions:Array.isArray(j.locationRestrictions)?j.locationRestrictions.slice(0,60).map(p=>typeof p==="string"?p.slice(0,90):({name:String(p.name||"").slice(0,90),alpha2:String(p.alpha2||"").slice(0,2)})):[],
  timezoneRestrictions:Array.isArray(j.timezoneRestrictions)?j.timezoneRestrictions.slice(0,24):[],
  pubDate:typeof j.pubDate==="number"?j.pubDate:undefined,
  expiryDate:exp||undefined,
  minSalary:typeof j.minSalary==="number"?j.minSalary:null,
  maxSalary:typeof j.maxSalary==="number"?j.maxSalary:null,
  currency:j.currency||null,salaryPeriod:j.salaryPeriod||null,
 };
};
async function page(params,index) {
 const url=new URL("https://himalayas.app/jobs/api/search");
 for(const [k,v] of Object.entries(params))url.searchParams.set(k,v);
 url.searchParams.set("page",String(index));
 let tries=0;
 while(tries<4) {
  try{
   const res=await fetch(url,{headers:{Accept:"application/json","User-Agent":"BeyondCampus-Opportunity-Discovery/1.0"},signal:AbortSignal.timeout(15000)});
   if(res.status===429||res.status===503){tries++;await sleep(3000*tries);continue;}
   if(!res.ok)throw Error("HTTP "+res.status);
   const data=await res.json();
   return Array.isArray(data.jobs)?data.jobs:[];
  }catch(e){tries++;if(tries>=4){console.warn("Source search unavailable:",url.searchParams.toString(),String(e));return []; }await sleep(1500*tries);}
 }
 return [];
}
const queries=[
 {label:"worldwide",params:{worldwide:"true",sort:"recent"},maxPages:15},
 ...target.map(([code,label])=>({label,params:{country:code,sort:"recent"},maxPages:5})),
 {label:"global internships",params:{employment_type:"Intern",sort:"recent"},maxPages:8},
];
for(const q of queries){
 let added=0;
 for(let i=1;i<=q.maxPages;i++) {
  const items=await page(q.params,i);
  if(!items.length)break;
  for(const raw of items) {
   const j=valid(raw);if(j&&!seen.has(j.guid)){seen.add(j.guid);targeted.push(j);added++;}
  }
  if(items.length<20)break;
  await sleep(950);
 }
 console.log("Geographic priority:",q.label,"new items",added,"unique targeted",targeted.length);
}
const combined=[],merged=new Set();
for(const j of [...targeted,...snapshot.jobs]){
 const item=valid(j);
 if(!item||merged.has(item.guid))continue;
 merged.add(item.guid);combined.push(item);
 if(combined.length>=1600)break;
}
if(combined.length<1000)throw Error("Source inventory below minimum of 1000 real unique listings");
const preferredCountries=new Set(target.map(x=>x[1]));
const worldwide=combined.filter(j=>!j.locationRestrictions.length).length;
const targetReach=combined.filter(j=>j.locationRestrictions.some(p=>preferredCountries.has(typeof p==="string"?p:p.name))).length;
await fs.writeFile(path,JSON.stringify({...snapshot,fetchedAt:new Date().toISOString(),count:combined.length,jobs:combined})+"\n");
console.log("Refined global opportunities:",JSON.stringify({total:combined.length,worldwide,sourceLocationMatches:targetReach,prioritySearchItems:targeted.length}));
