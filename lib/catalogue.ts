import { z } from "zod";

export const categories = ["Scholarships & Grants","Erasmus+ & Student Exchanges","Study Abroad & Summer Schools","Work & Travel","Jobs, Internships & Graduate Programmes","Volunteering & European Solidarity Corps","Entrepreneurship & Startup Grants","Research & Academic Opportunities","Youth Exchanges & International Projects","Courses, Certifications & Personal Development"];
export const shortNames = ["Scholarships","Exchanges","Study abroad","Work & travel","Jobs & internships","Volunteering","Entrepreneurship","Research","Youth projects","Courses"];
export const levels = ["Further education","Short-cycle higher education","Undergraduate","Graduate","Postgraduate","Doctoral"];
const words = z.string().trim().min(1).max(1500);
const list = z.array(words).min(1).max(24);
export const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s => {
  const t = Date.parse(s+"T00:00:00Z");
  return Number.isFinite(t) && new Date(t).toISOString().slice(0,10)===s;
}, "Enter a valid calendar date");
export const emptyPassport = {
  citizenship: "", residence: "", residenceStatus: "", languages: [] as string[],
  preferredDestinations: [] as string[], preferredFormat: "Any" as "Any"|"Remote"|"In person"|"Hybrid",
  fundingPreference: "Any" as "Any"|"Funded"|"Part-funded"|"Paid"|"Self-funded",
  additionalCitizenships: [] as string[], university:"", fieldOfStudy:"", studyYear:null as number|null,
  languageProficiency:"", academicInterests:[] as string[],careerInterests:[] as string[],
  skills:[] as string[],experience:"",availableFrom:"",availableUntil:"",
  budget:null as number|null,budgetCurrency:"EUR" as "EUR"|"USD"|"GBP"|"Other", fundingRequirements:"",willingToRelocate:null as boolean|null,
  previousInternationalExperience:"",careerGoals:"",
};
export const passportSchema = z.object({
  citizenship: z.string().trim().max(90),
  residence: z.string().trim().max(90),
  residenceStatus: z.string().trim().max(140),
  languages: z.array(z.string().trim().min(1).max(60)).max(20),
  preferredDestinations: z.array(z.string().trim().min(1).max(90)).max(30),
  preferredFormat: z.enum(["Any","Remote","In person","Hybrid"]),
  fundingPreference: z.enum(["Any","Funded","Part-funded","Paid","Self-funded"]),
  additionalCitizenships:z.array(z.string().trim().min(1).max(90)).max(5).default([]),
  university:z.string().trim().max(160).default(""),
  fieldOfStudy:z.string().trim().max(160).default(""),
  studyYear:z.number().int().min(1).max(15).nullable().default(null),
  languageProficiency:z.string().trim().max(500).default(""),
  academicInterests:z.array(z.string().trim().min(1).max(80)).max(25).default([]),
  careerInterests:z.array(z.string().trim().min(1).max(80)).max(25).default([]),
  skills:z.array(z.string().trim().min(1).max(80)).max(40).default([]),
  experience:z.string().trim().max(1500).default(""),
  availableFrom:z.union([dateOnly,z.literal("")]).default(""),
  availableUntil:z.union([dateOnly,z.literal("")]).default(""),
  budget:z.number().int().min(0).max(1000000).nullable().default(null),
  budgetCurrency:z.enum(["EUR","USD","GBP","Other"]).default("EUR"),
  fundingRequirements:z.string().trim().max(400).default(""),
  willingToRelocate:z.boolean().nullable().default(null),
  previousInternationalExperience:z.string().trim().max(1000).default(""),
  careerGoals:z.string().trim().max(1000).default(""),
});
export type StudentPassport = z.infer<typeof passportSchema>;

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
  format:z.enum(["Remote","Hybrid","In person"]).optional(),
  employmentType:z.string().max(40).optional(),
  seniority:z.array(z.string().max(40)).max(8).optional(),
  sourceName:z.string().max(80).optional(),
  postedAt:dateOnly.optional(),
  // Only populate machine-readable requirements when backed by official source guidance.
  eligibilityRules:z.object({
    citizenships:z.array(z.string().trim().min(1).max(90)).min(1).max(60).optional(),
    residences:z.array(z.string().trim().min(1).max(90)).min(1).max(60).optional(),
    languages:z.array(z.string().trim().min(1).max(60)).min(1).max(20).optional(),
  }).optional(),
}).refine(o=>o.minAge===null||o.maxAge===null||o.minAge<=o.maxAge, "Age range is reversed")
.refine(o=>o.status==="Unverified"||o.checked!==null,"Verified records need a check date")
.refine(o=>!o.opensAt||!o.closesAt||Date.parse(o.opensAt)<Date.parse(o.closesAt),"The closing time must follow the opening time");
export type Opportunity=z.infer<typeof opportunitySchema>;
export type Listing = Opportunity & {version:number};
export type Profile = { age:number|null; level:string; interests:number[]; passport:StudentPassport };
export type Saved = {id:string; reminder:string|null};
export type Session = { name:string; editor:boolean; userId:string } | null;
export const emptyProfile:Profile={age:null,level:"",interests:[],passport:{...emptyPassport}};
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
  if(p.passport.fundingPreference!=="Any"&&o.fundingType===p.passport.fundingPreference)
    reasons.push("Preferred funding: "+o.fundingType);
  if(p.passport.preferredFormat!=="Any"&&o.format===p.passport.preferredFormat)
    reasons.push("Preferred format: "+o.format);
  if(p.passport.preferredDestinations.some(c=>c.toLowerCase().trim()===o.country.toLowerCase().trim()))
    reasons.push("Preferred destination: "+o.country);
  return reasons;
}
export function displayDate(s:string|null){return s?new Intl.DateTimeFormat("en-IE",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(s+"T12:00:00Z")):"Dates vary";}
export const routeLabel:Record<Opportunity["route"],string>={Direct:"Apply directly",University:"University involved",Sponsor:"Sponsor required",Organisation:"Organisation involved"};
export function statusLabel(s:string){return ({Varies:"Provider dates",Closed:"Expired",Open:"Open now"} as Record<string,string>)[s]||s;}
