import {guarded,json,error} from "@/lib/http";
import {database} from "@/lib/server";
import {HIMALAYAS_SOURCE,fetchHimalayasPage,importHimalayasJob} from "@/lib/himalayas";
export const dynamic="force-dynamic";
export async function POST(request:Request){
 return guarded(request,true,async()=>{
  const db=database(),now=new Date(),today=now.toISOString();
  const old=await db.prepare("SELECT cursor,run_id,pages,imported,finished_at FROM source_sync_state WHERE source_key=?")
   .bind(HIMALAYAS_SOURCE).first<{cursor:string|null;run_id:string;pages:number;imported:number;finished_at:string|null}>();
  if(old?.finished_at&&today.slice(0,10)===old.finished_at.slice(0,10))
    return json({done:true,pages:old.pages,imported:old.imported,message:"Today's full sync already completed."});
  const cursor=old?.cursor||null,runId=old?.run_id&&cursor?old.run_id:crypto.randomUUID();
  const pages=cursor?(old?.pages||0):0,imported=cursor?(old?.imported||0):0;
  if(pages>=100)return error("Source page limit reached; inspect the import before continuing.",429);
  const response=await fetchHimalayasPage(cursor);
  if(response.jobs.length===0&&response.nextCursor)return error("Source returned an empty page with another cursor; stopping to prevent a loop.",502);
  const fresh=new Map<string,{op:NonNullable<ReturnType<typeof importHimalayasJob>>;guid:string}>();
  for(const job of response.jobs){
   const op=importHimalayasJob(job,now);
   if(op)fresh.set(op.id,{op,guid:job.guid});
  }
  const queries=[...fresh.values()].flatMap(({op,guid})=>[
   db.prepare("INSERT INTO opportunities(id,category,country,funding,route,deadline,details) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET category=excluded.category,country=excluded.country,funding=excluded.funding,route=excluded.route,deadline=excluded.deadline,details=excluded.details,version=opportunities.version+1 WHERE opportunities.details<>excluded.details")
    .bind(op.id,op.category,op.country,op.fundingType,op.route,op.deadline,JSON.stringify(op)),
   db.prepare("INSERT INTO external_source_items(opportunity_id,source_key,external_id,last_seen_run,last_seen_at) VALUES(?,?,?,?,?) ON CONFLICT(opportunity_id) DO UPDATE SET last_seen_run=excluded.last_seen_run,last_seen_at=excluded.last_seen_at")
    .bind(op.id,HIMALAYAS_SOURCE,guid,runId,today),
  ]);
  const done=!response.nextCursor;
  // On full sync completion, purge records missing from the current feed as required by source terms.
  // The tracker keeps the applicant's snapshot separately even if a source item expires.
  if(done)queries.push(db.prepare("DELETE FROM opportunities WHERE id IN (SELECT opportunity_id FROM external_source_items WHERE source_key=? AND last_seen_run<>?)").bind(HIMALAYAS_SOURCE,runId));
  queries.push(db.prepare("INSERT INTO source_sync_state(source_key,cursor,run_id,pages,imported,finished_at,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(source_key) DO UPDATE SET cursor=excluded.cursor,run_id=excluded.run_id,pages=excluded.pages,imported=excluded.imported,finished_at=excluded.finished_at,updated_at=excluded.updated_at")
   .bind(HIMALAYAS_SOURCE,response.nextCursor||null,runId,pages+1,imported+fresh.size,done?today:null,today));
  await db.batch(queries);
  const total=await db.prepare("SELECT COUNT(*) AS n FROM opportunities").first<{n:number}>();
  return json({source:"Himalayas",done,pages:pages+1,imported:imported+fresh.size,available:total?.n||0,totalProvider:response.totalCount||null});
 });
}
