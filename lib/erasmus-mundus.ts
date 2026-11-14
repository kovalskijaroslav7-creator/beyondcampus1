import {opportunitySchema,type Opportunity} from "./catalogue";
export type ErasmusMundusProgramme={id:string;title:string;programmeUrl:string;projectUrl:string};
export type ErasmusMundusSnapshot={source:string;catalogueUrl:string;fetchedAt:string|null;count:number;programmes:ErasmusMundusProgramme[]};
const officialCatalogue="https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en";
export function mundusOpportunity(p:ErasmusMundusProgramme,checked:string):Opportunity|null{
 if(!/^\d{6,12}$/.test(p.id))return null;
 if(p.projectUrl !== "https://erasmus-plus.ec.europa.eu/projects/search/details/" + p.id) return null;
 let programmeUrl:URL;try{programmeUrl=new URL(p.programmeUrl);}catch{return null;}
 if(!["https:","http:"].includes(programmeUrl.protocol))return null;
 const secure=programmeUrl.protocol==="https:";
 const result=opportunitySchema.safeParse({
  id:"eacea-mundus-"+p.id,
  category:3,title:p.title.slice(0,140),provider:"Erasmus Mundus Joint Masters",
  summary:"Joint Master programme listed in the European Commission's Erasmus Mundus catalogue. Study with partner universities in several countries. Check the consortium for applications and scholarships.",
  country:"Multiple countries",region:"Europe and beyond",subject:"Master's degree",
  levels:["Postgraduate"],fundingType:"Varies",
  funding:["Scholarships may be available, but are NOT guaranteed for every programme.",
   "Tuition, travel support, fees and scholarship availability must be confirmed with the consortium."],
  route:secure?"Direct":"Organisation",
  routeNote:secure?"Follow the consortium's own website and check current admission and funding rules.":"The listed consortium website is not HTTPS; check the official EU project overview for up-to-date application information.",
  eligibility:["Applicants must confirm the consortium's published academic prerequisites and language requirements.",
   "Check admission and scholarship criteria separately; the programme is listed, but no personal eligibility is guaranteed."],
  minAge:null,maxAge:null,deadline:null,
  deadlineNote:"Individual consortium application windows vary. The EACEA catalogue does not confirm whether applications or scholarships are currently open.",
  status:"Varies",steps:["Open the official consortium/programme website and check current intake dates.",
   "Confirm your educational eligibility, required language evidence and availability of scholarships.",
   "Submit directly to the programme consortium using its verified application route."],
  sourceUrl:officialCatalogue,applyUrl:secure?programmeUrl.toString():p.projectUrl,
  checked,sourceName:"European Commission / EACEA",
  evidenceUrls:[p.projectUrl],
 });
 return result.success?result.data:null;
}
