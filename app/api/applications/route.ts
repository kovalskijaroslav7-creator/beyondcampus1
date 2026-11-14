import {guarded,json} from "@/lib/http";
import {database} from "@/lib/server";
export const dynamic="force-dynamic";
export async function GET(request:Request){
 return guarded(new Request(request.url,{method:"DELETE",headers:request.headers}),false,async id=>{
  const {results}=await database().prepare("SELECT opportunity_id AS id,status,notes,title,provider,updated_at AS updatedAt FROM applications WHERE user_id=? ORDER BY updated_at DESC").bind(id).all();
  return json({applications:results});
 });
}
