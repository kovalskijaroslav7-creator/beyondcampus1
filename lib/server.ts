import { env } from "cloudflare:workers";
import seed from "@/data/opportunities.json";
import { emptyProfile,passportSchema, opportunitySchema, type Listing, type Profile, type Session, type Saved } from "./catalogue";
import { getChatGPTUser } from "@/app/chatgpt-auth";

export function database(){if(!env.DB)throw new Error("The catalogue database is unavailable.");return env.DB;}
const seedVersion="ireland-pilot-2026-11-05-v1";
export async function ensureCatalogue(){
 const db=database();
 if(await db.prepare("SELECT id FROM catalogue_imports WHERE id=?").bind(seedVersion).first()) return;
 const statements=seed.map(raw=>{
   const o=opportunitySchema.parse(raw);
   return db.prepare("INSERT INTO opportunities(id,category,country,funding,route,deadline,details) SELECT ?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM catalogue_imports WHERE id=?) ON CONFLICT(id) DO NOTHING").bind(o.id,o.category,o.country,o.fundingType,o.route,o.deadline,JSON.stringify(o),seedVersion);
 });
 await db.batch([...statements,db.prepare("INSERT OR IGNORE INTO catalogue_imports(id) VALUES(?)").bind(seedVersion)]);
}
export async function allListings():Promise<Listing[]>{
 await ensureCatalogue();
 const {results}=await database().prepare("SELECT details, version FROM opportunities ORDER BY category,id").all<{details:string,version:number}>();
 return results.map(r=>({...JSON.parse(r.details),version:r.version}));
}
export async function oneListing(id:string):Promise<Listing|null>{
 await ensureCatalogue();const row=await database().prepare("SELECT details,version FROM opportunities WHERE id=?").bind(id).first<{details:string,version:number}>();
 return row?{...JSON.parse(row.details),version:row.version}:null;
}
export async function session():Promise<Session>{
 const user=await getChatGPTUser();if(!user)return null;
 const row=await database().prepare("SELECT user_id FROM editors WHERE user_id=?").bind(user.userId).first();
 const owner=(env as Cloudflare.Env & {BEYONDCAMPUS_EDITOR_ID?:string}).BEYONDCAMPUS_EDITOR_ID;
 return {userId:user.userId, name:user.fullName||"My account",editor:!!row||!!owner&&owner===user.userId};
}
export async function userData(s:Session):Promise<{profile:Profile;saved:Saved[]}>{
 if(!s)return {profile:emptyProfile,saved:[]};
 const db=database();const [profile,items,passport]=await db.batch([db.prepare("SELECT age,level,interests FROM profiles WHERE user_id=?").bind(s.userId),db.prepare("SELECT opportunity_id AS id,reminder FROM saved WHERE user_id=? ORDER BY created DESC").bind(s.userId),db.prepare("SELECT details FROM student_passports WHERE user_id=?").bind(s.userId)]);
 const p=profile.results[0] as {age:number|null;level:string|null;interests:string}|undefined;const passportRow=passport.results[0] as {details:string}|undefined;const personal=passportRow?passportSchema.safeParse(JSON.parse(passportRow.details)):null;const extra=personal?.success?personal.data:emptyProfile.passport;return {profile:p?{age:p.age as number|null,level:String(p.level||""),interests:JSON.parse(String(p.interests)),passport:extra}:{...emptyProfile,passport:extra},saved:items.results as unknown as Saved[]};
}
export async function pageData(){
 const [list,viewer]=await Promise.all([allListings(),session()]);
 return {list,viewer,...await userData(viewer)};
}
