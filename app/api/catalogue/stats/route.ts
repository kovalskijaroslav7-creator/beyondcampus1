import {allListings,snapshotListings} from "@/lib/server";
import {statusOf} from "@/lib/catalogue";
export const dynamic="force-dynamic";

export async function GET(){
 const list=await allListings();
 const categories:Record<string,number>={};
 let sourced=0,open=0,review=0;
 for(const o of list){
  categories[String(o.category)]=(categories[String(o.category)]||0)+1;
  if(o.sourceName==="Himalayas")sourced++;
  const s=statusOf(o);if(s==="Open")open++;
  if(s==="Review due"||s==="Unverified")review++;
 }
 const payload={
  total:list.length,externalSourceRecords:sourced,
  editorialRecords:list.length-sourced,visibleSnapshotJobs:snapshotListings().size,
  availability:{open,requiringReview:review},
  byCategory:categories,
  meaning:"Real source records in the visible catalogue, not guaranteed applicant eligibility",
 };
 return Response.json(payload,{headers:{"Cache-Control":"public,max-age=180","X-Content-Type-Options":"nosniff"}});
}
