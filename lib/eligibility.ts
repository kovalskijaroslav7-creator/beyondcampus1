import {inAge,matchesLevel,statusOf,type Listing,type Profile} from "./catalogue";

export type EligibilityVerdict = "Eligible" | "Not eligible" | "More information needed";
export type EligibilityCheck = {criterion:string; result:"yes"|"no"|"unknown"; explanation:string};
export type EligibilityResult = {verdict:EligibilityVerdict;checks:EligibilityCheck[];summary:string};

/** Only source-backed structured requirements may produce a positive eligibility decision. */
export function assessEligibility(o:Listing,p:Profile,now=new Date()):EligibilityResult{
 const checks:EligibilityCheck[]=[];
 const push=(criterion:string,result:EligibilityCheck["result"],explanation:string)=>checks.push({criterion,result,explanation});
 const status=statusOf(o,now);
 if(status==="Closed")push("Deadline","no","This listing is marked closed or its stated deadline has passed.");
 else if(status==="Unverified"||status==="Review due")push("Source freshness","unknown","Provider details require verification before eligibility can be confirmed.");
 else push("Deadline","yes","No expired deadline is recorded. Check the provider for current availability.");

 if(o.minAge!==null||o.maxAge!==null){
   if(p.age===null)push("Age","unknown","Add your age to check the published age range.");
   else push("Age",inAge(o,p.age)?"yes":"no",`Published age range: ${o.minAge??"no minimum"}–${o.maxAge??"no maximum"}; your age: ${p.age}.`);
 }else push("Age","unknown","No source-backed age rule is stored.");
 if(p.level){
   if(o.levels.includes("Not specified"))push("Education","unknown","The provider did not publish a confirmed education-level rule in this feed.");
   else if(o.levels.includes("Any level"))push("Education","yes","The source lists any education level.");
   else push("Education",matchesLevel(o,p.level)?"yes":"no",`Listed levels: ${o.levels.join(", ")}; your level: ${p.level}.`);
 }else push("Education","unknown","Add an education level to compare with the provider requirements.");
 const rules=o.eligibilityRules;
 const countryCodes:Record<string,string>={ukraine:"UA",ireland:"IE",moldova:"MD",belarus:"BY",kazakhstan:"KZ",uzbekistan:"UZ",kyrgyzstan:"KG",tajikistan:"TJ",turkmenistan:"TM",armenia:"AM",azerbaijan:"AZ",georgia:"GE",russia:"RU",germany:"DE",france:"FR",spain:"ES",italy:"IT",portugal:"PT",poland:"PL",netherlands:"NL",belgium:"BE",sweden:"SE",finland:"FI",norway:"NO","united kingdom":"GB","united states":"US",canada:"CA",australia:"AU",austria:"AT",czechia:"CZ","czech republic":"CZ",romania:"RO"};
 const residenceCode=(value:string)=>countryCodes[value.toLowerCase().trim()]||(/^[a-z]{2}$/i.test(value.trim())?value.toUpperCase():null);

 const match=(criterion:string,allowed:string[]|undefined,value:string)=>{
   if(!allowed?.length){push(criterion,"unknown","No verified structured rule is available. Read the official eligibility guidance.");return;}
   if(!value){push(criterion,"unknown",`Add your ${criterion.toLowerCase()} to complete this check.`);return;}
   const allowedNormal=allowed.map(x=>x.toLocaleLowerCase("en").trim());
   const input=criterion==="Residence" && allowed.some(x=>/^[a-z]{2}$/i.test(x))?residenceCode(value):value.toLocaleLowerCase("en").trim();
   if(!input){push(criterion,"unknown","This residence name cannot be mapped safely to the source country codes; verify with the provider.");return;}
   push(criterion,allowedNormal.includes(input.toLocaleLowerCase("en"))?"yes":"no",`Provider rule: ${allowed.join(", ")}; your value: ${value}.`);
 };
 match("Citizenship",rules?.citizenships,p.passport.citizenship);
 match("Residence",rules?.residences,p.passport.residence);
 if(rules?.languages?.length){
  if(!p.passport.languages.length)push("Languages","unknown","Enter your languages to check the documented requirements.");
  else push("Languages",rules.languages.some(x=>p.passport.languages.some(y=>y.toLowerCase().trim()===x.toLowerCase().trim()))?"yes":"no",`One of these languages is required: ${rules.languages.join(", ")}.`);
 }else push("Languages","unknown","Language eligibility has not been verified as a structured rule.");

 // Unstructured provider conditions must not silently become a positive verdict.
 if(o.eligibility.length)push("Other provider requirements","unknown",`${o.eligibility.length} published requirement(s) still need manual confirmation.`);
 const verdict=checks.some(c=>c.result==="no")?"Not eligible":checks.some(c=>c.result==="unknown")?"More information needed":"Eligible";
 return {verdict,checks,summary:verdict==="Not eligible"?"At least one documented criterion does not match. Check for official exceptions.":verdict==="Eligible"?"All stored source-backed criteria match, but admission is never guaranteed.":"Some requirements or personal details are not confirmed. Review the source before applying."};
}
