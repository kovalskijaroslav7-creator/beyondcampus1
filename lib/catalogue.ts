import { z } from "zod";

export const categories = ["Scholarships & Grants","Erasmus+ & Student Exchanges","Study Abroad & Summer Schools","Work & Travel","Internships & Graduate Programmes","Volunteering & European Solidarity Corps","Entrepreneurship & Startup Grants","Research & Academic Opportunities","Youth Exchanges & International Projects","Courses, Certifications & Personal Development"];
export const shortNames = ["Scholarships","Exchanges","Study abroad","Work & travel","Internships","Volunteering","Entrepreneurship","Research","Youth projects","Courses"];
export const levels = ["Further education","Short-cycle higher education","Undergraduate","Graduate","Postgraduate","Doctoral"];
const words = z.string().trim().min(1).max(1500);
const list = z.array(words).min(1).max(24);
export const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s => {
  const t = Date.parse(s+"T00:00:00Z");
  return Number.isFinite(t) && new Date(t).toISOString().slice(0,10)===s;
}, "Enter a valid calendar date");
const url = z.string().url().max(1800).refine(s=>new URL(s).protocol==="https:", "Use a secure https provider link");
export const opportunitySchema = z.object({
  id:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100),category:z.number().int().min(1).max(10),
  title:words.max(140),provider:words.max(160),summary:words.max(650),country:words.max(90),region:words.max(100),subject:words.max(100),
  levels:list, fundingType:z.enum(["Funded","Part-funded","Paid","Self-funded","Varies"]),funding:list,
  route:z.enum(["Direct","University","Sponsor","Organisation"]),routeNote:words, eligibility:list,
  minAge:z.number().int().min(0).max(120).nullable(),maxAge:z.number().int().min(0).max(120).nullable(),
  deadline:dateOnly.nullable(),deadlineNote:words,status:z.enum(["Open","Upcoming","Closed","Varies","Unverified"]),
  steps:list,sourceUrl:url,applyUrl:url,checked:dateOnly.nullable(),evidenceUrls:z.array(url).max(20).optional(),
  opensAt:z.string().datetime({offset:true}).optional(),closesAt:z.string().datetime({offset:true}).optional(),
}).refine(o=>o.minAge===null||o.maxAge===null||o.minAge<=o.maxAge, "Age range is reversed")
.refine(o=>o.status==="Unverified"||o.checked!==null,"Verified records need a check date")
.refine(o=>!o.opensAt||!o.closesAt||Date.parse(o.opensAt)<Date.parse(o.closesAt),"The closing time must follow the opening time");
export type Opportunity=z.infer<typeof opportunitySchema>;
export type Listing = Opportunity & {version:number};
export type Profile = { age:number|null; level:string; interests:number[] };
export type Saved = {id:string; reminder:string|null};
export type Session = { name:string; editor:boolean; userId:string } | null;
export const emptyProfile:Profile={age:null,level:"",interests:[]};
export function statusOf(o:Opportunity,now=new Date()) {
  if(o.closesAt && now.getTime()>=Date.parse(o.closesAt)) return "Closed";
  const today=now.toLocaleDateString("en-CA",{timeZone:"Europe/Dublin"});
  if(o.deadline && o.deadline<today) return "Closed";
  if(o.status==="Closed" || o.status==="Unverified" || !o.checked) return o.status==="Closed"?"Closed":"Unverified";
  if(o.opensAt && Date.parse(o.opensAt)>+now) return "Upcoming";
  if(+now-Date.parse(o.checked+"T00:00:00Z")>45*86400000) return "Review due";
  if(o.opensAt && o.status==="Upcoming") return "Open";
  return o.status;
}
export function inAge(o:Opportunity,age:number) { return (o.minAge===null||age>=o.minAge)&&(o.maxAge===null||age<=o.maxAge); }
export function matchesLevel(o:Opportunity,level:string){return o.levels.includes("Any level")||o.levels.includes(level);}
export function matches(o:Opportunity,p:Profile){
  if(["Closed","Unverified","Review due"].includes(statusOf(o))||(p.age!==null&&!inAge(o,p.age)))return [];
  const reasons=[];
  if(p.interests.includes(o.category))reasons.push(shortNames[o.category-1]+" interest");
  if(p.level&&o.levels.includes(p.level))reasons.push(p.level+" level");
  return reasons;
}
export function displayDate(s:string|null){return s?new Intl.DateTimeFormat("en-IE",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(s+"T12:00:00Z")):"Dates vary";}
export const routeLabel:Record<Opportunity["route"],string>={Direct:"Apply directly",University:"University involved",Sponsor:"Sponsor required",Organisation:"Organisation involved"};
export function statusLabel(s:string){return ({Varies:"Provider dates",Closed:"Expired",Open:"Open now"} as Record<string,string>)[s]||s;}
