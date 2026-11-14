import {allListings,snapshotListings,mundusListings} from "@/lib/server";
import {statusOf} from "@/lib/catalogue";
export const dynamic="force-dynamic";
export async function GET(){
 const list=await allListings();
 const categories:Record<string,number>={};
 let himalayas=0,erasmusMundus=0,open=0,review=0;
 for(const o of list){
  categories[String(o.category)]=(categories[String(o.category)]||0)+1;
  if(o.sourceName==="Himalayas")himalayas++;
  else if(o.sourceName==="European Commission / EACEA")erasmusMundus++;
  const s=statusOf(o);if(s==="Open")open++;
  if(s==="Review due"||s==="Unverified")review++;
 }
 const editorial=list.length-himalayas-erasmusMundus;
 return Response.json({
  total:list.length,externalSourceRecords:himalayas+erasmusMundus,
  editorialRecords:editorial,visibleSnapshotJobs:snapshotListings().size,
  visibleMundusProgrammes:mundusListings().size,
  bySource:{himalayasJobs:himalayas,erasmusMundusMasters:erasmusMundus,originalEditorial:editorial},
  availability:{open,requiringReview:review},byCategory:categories,
  meaning:"These are real catalogue records, not proof of application openings, funding or eligibility",
 },{headers:{"Cache-Control":"public,max-age=180","X-Content-Type-Options":"nosniff"}});
}
