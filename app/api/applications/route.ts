import {json} from "@/lib/http";
import {database,session} from "@/lib/server";
export const dynamic="force-dynamic";
export async function GET(){
 const s=await session();if(!s)return json({error:"Sign in first."},401);
 const {results}=await database().prepare("SELECT opportunity_id AS id,status,notes,title,provider,updated_at AS updatedAt FROM applications WHERE user_id=? ORDER BY updated_at DESC").bind(s.userId).all();
 return json({applications:results});
}
