import { z } from "zod";
import { opportunitySchema } from "@/lib/catalogue";
import { body,guarded,error,json } from "@/lib/http";
import { database } from "@/lib/server";
type Context={params:Promise<{id:string}>};
export async function PUT(r:Request,c:Context){return guarded(r,true,async()=>{
 const {id}=await c.params;const {op,version}=z.object({op:opportunitySchema,version:z.number().int().min(0)}).parse(await body(r));
 if(op.id!==id)return error("The listing address must match its ID.",400);
 const db=database(),args=[op.category,op.country,op.fundingType,op.route,op.deadline,JSON.stringify(op),id];
 const q=version===0?db.prepare("INSERT INTO opportunities(category,country,funding,route,deadline,details,id) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING").bind(...args):db.prepare("UPDATE opportunities SET category=?,country=?,funding=?,route=?,deadline=?,details=?,version=version+1 WHERE id=? AND version=?").bind(...args,version);
 const result=await q.run();return result.meta.changes?json({ok:true,version:version+1}):error("This listing changed or its ID is in use. Reload before editing.",409);
 });}
export async function DELETE(r:Request,c:Context){return guarded(r,true,async()=>{
 const v=Number(new URL(r.url).searchParams.get("version"));if(!Number.isInteger(v)||v<1)return error("Reload this record.",400);
 const result=await database().prepare("DELETE FROM opportunities WHERE id=? AND version=?").bind((await c.params).id,v).run();return result.meta.changes?json({ok:true}):error("This listing changed. Reload before removing it.",409);
 });}
