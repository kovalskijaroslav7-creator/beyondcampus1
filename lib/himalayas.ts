import {countryCode} from "./countries";
import {z} from "zod";
import {opportunitySchema,type Opportunity} from "./catalogue";

export const HIMALAYAS_SOURCE = "himalayas-remote-jobs";
export const sourceRegistry = [{
 id:HIMALAYAS_SOURCE, name:"Himalayas Remote Jobs",kind:"licensed public API",
 url:"https://himalayas.app/docs/remote-jobs-api",license:"Free with visible attribution and original applicationLink",
 cadence:"daily",trustedFor:"Published source feed, not a guarantee of personal eligibility",
}] as const;

const place=z.object({alpha2:z.string().length(2).optional(),name:z.string().optional()}).passthrough();
const jobSchema=z.object({
 guid:z.string().min(1).max(1000),title:z.string().trim().min(1),
 companyName:z.string().trim().min(1),excerpt:z.string().nullable().optional(),
 applicationLink:z.string().url(),employmentType:z.string().optional(),
 seniority:z.array(z.string()).optional(),categories:z.array(z.string()).optional(),
 parentCategories:z.array(z.string()).optional(),locationRestrictions:z.array(z.union([z.string().min(1).max(90),place])).default([]),
 timezoneRestrictions:z.array(z.string()).default([]),
 expiryDate:z.number().optional(),pubDate:z.number().optional(),
 minSalary:z.number().nullable().optional(),maxSalary:z.number().nullable().optional(),
 currency:z.string().nullable().optional(),salaryPeriod:z.string().nullable().optional(),
}).passthrough();

const responseSchema=z.object({
 jobs:z.array(jobSchema),nextCursor:z.string().nullable().optional(),totalCount:z.number().optional(),
}).passthrough();
export type HimalayasJob=z.infer<typeof jobSchema>;
export type HimalayasResponse=z.infer<typeof responseSchema>;

export async function fetchHimalayasPage(cursor:string|null):Promise<HimalayasResponse>{
 const url=new URL("https://himalayas.app/jobs/api");
 url.searchParams.set("limit","20");
 if(cursor)url.searchParams.set("cursor",cursor);
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
 try {
  const result=await fetch(url.toString(),{headers:{"Accept":"application/json","User-Agent":"BeyondCampus-Opportunity-Discovery/1.0"},signal:controller.signal});
  if(!result.ok)throw new Error("Himalayas API returned HTTP "+result.status);
  return responseSchema.parse(await result.json());
 } finally {clearTimeout(timeout);}
}

function fnv1a(s:string){
 let h=0x811c9dc5;
 for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193);}
 return (h>>>0).toString(16).padStart(8,"0");
}
function plain(s:string){return s.replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();}
function secureHttpUrl(s:string){try{const u=new URL(s);return u.protocol==="https:"?u.toString():null;}catch{return null;}}
export function importHimalayasJob(j:HimalayasJob,now=new Date()):Opportunity|null{
 if(!secureHttpUrl(j.applicationLink))return null;
 const expiresAt=j.expiryDate?(j.expiryDate<1_000_000_000_000?j.expiryDate*1000:j.expiryDate):null;
 if(expiresAt&&expiresAt<now.getTime())return null;
 const mapped=j.locationRestrictions.map(x=>typeof x==="string"?countryCode(x):(x.alpha2?.toUpperCase()||countryCode(x.name||"")));
 const code=mapped.every(Boolean)?[...new Set(mapped as string[])]:[];
 const places=j.locationRestrictions.map(x=>typeof x==="string"?x:(x.name||x.alpha2)).filter(Boolean) as string[];
 const geo=places.length?"Published eligible locations: "+places.join(", "):"The feed shows no country restrictions; verify local work authorisation.";
 const zones=j.timezoneRestrictions.length?"Time-zone restrictions: "+j.timezoneRestrictions.join(", "):"Time-zone restrictions not listed.";
 const money=(j.minSalary!==null&&j.minSalary!==undefined)||(j.maxSalary!==null&&j.maxSalary!==undefined)
 ?`Published salary: ${j.minSalary??"not stated"}–${j.maxSalary??"not stated"} ${j.currency||""} per ${j.salaryPeriod||"stated period"}.`
 :"Salary amount not provided in the feed.";
 // A job title alone never proves remuneration. Only published salary figures support a Paid label.
 const knownPay=Number.isFinite(j.minSalary)||Number.isFinite(j.maxSalary);
 const detail=j.employmentType==="Volunteer"?"Varies":knownPay?"Paid":"Varies";
 const source=secureHttpUrl(j.guid)?.startsWith("https://himalayas.app/")?j.guid:"https://himalayas.app";
 const o={
  id:"himalayas-"+fnv1a(j.guid)+"-"+fnv1a(j.companyName+":"+j.title),
  title:j.title.slice(0,140),provider:j.companyName.slice(0,160),category:5,
  country:places.length?"Remote · Restricted":"Remote · Worldwide",region:"Online",
  subject:(j.parentCategories?.[0]||j.categories?.[0]||"Careers").slice(0,100),
  summary:plain(j.excerpt||j.title+" — remote vacancy.").slice(0,650),
  levels:["Not specified"],fundingType:detail,funding:[money,geo.slice(0,1500),zones.slice(0,1500)],
  format:"Remote",employmentType:j.employmentType||"Other",seniority:j.seniority||[],sourceName:"Himalayas",
  ...(j.pubDate&&Number.isFinite(j.pubDate)?{postedAt:new Date(j.pubDate<1e12?j.pubDate*1000:j.pubDate).toISOString().slice(0,10)}:{}),
  route:"Direct",routeNote:"Use the original applicationLink provided by Himalayas. Confirm job details with the employer.",
  eligibility:[
   "Check the employer's requirements for qualifications, experience, residence and work authorisation.",
   geo.slice(0,1450),
   zones.slice(0,1450),
  ],
  minAge:null,maxAge:null,deadline:expiresAt?new Date(expiresAt).toISOString().slice(0,10):null,
  deadlineNote:j.expiryDate?"Feed expiry date; the employer can close the role earlier.":"No closing date published; confirm with the employer.",
  status:"Open",steps:["Read the complete source listing and check your location eligibility.","Prepare your real CV and required documents.","Apply through the original published application link."],
  sourceUrl:source,applyUrl:j.applicationLink,checked:now.toISOString().slice(0,10),
  ...(code.length?{eligibilityRules:{residences:code.slice(0,60)}}:{}),
 };
 const parsed=opportunitySchema.safeParse(o);
 return parsed.success?parsed.data:null;
}
