import {z} from "zod";
import {body,guarded,json,error} from "@/lib/http";
import {database,oneListing} from "@/lib/server";
type Context={params:Promise<{id:string}>};
const schema=z.object({
 status:z.enum(["Interested","Preparing","Applied","Interview","Offer","Rejected","Withdrawn"]),
 notes:z.string().max(2000).default(""),
});
export async function PUT(request:Request,ctx:Context){
 return guarded(request,false,async userId=>{
  const {id}=await ctx.params;
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))return error("Invalid opportunity ID.",400);
  const data=schema.parse(await body(request)),o=await oneListing(id);
  if(!o)return error("This opportunity is unavailable.",404);
  const db=database(),now=new Date().toISOString();
  await db.batch([
    db.prepare("INSERT OR IGNORE INTO profiles(user_id,age,level,interests) VALUES(?,NULL,'','[]')").bind(userId),
    db.prepare("INSERT INTO applications(user_id,opportunity_id,status,notes,title,provider,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(user_id,opportunity_id) DO UPDATE SET status=excluded.status,notes=excluded.notes,updated_at=excluded.updated_at")
      .bind(userId,id,data.status,data.notes,o.title,o.provider,now),
  ]);
  return json({id,...data,title:o.title,provider:o.provider,updatedAt:now});
 });
}
export async function DELETE(request:Request,ctx:Context){
 return guarded(request,false,async userId=>{
  await database().prepare("DELETE FROM applications WHERE user_id=? AND opportunity_id=?").bind(userId,(await ctx.params).id).run();
  return json({ok:true});
 });
}
