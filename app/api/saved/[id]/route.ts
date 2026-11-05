import { z } from "zod";
import { dateOnly } from "@/lib/catalogue";
import { body,guarded,error,json } from "@/lib/http";
import { database } from "@/lib/server";
type Context={params:Promise<{id:string}>};
export async function PUT(r:Request,c:Context){return guarded(r,false,async user=>{
 const {id}=await c.params;const p=z.object({reminder:dateOnly.nullable().optional()}).parse(await body(r));const db=database();
 if(!await db.prepare("SELECT id FROM opportunities WHERE id=?").bind(id).first())return error("This listing has been removed.",404);
 await db.batch([db.prepare("INSERT OR IGNORE INTO profiles(user_id) VALUES(?)").bind(user),
 db.prepare("INSERT INTO saved(user_id,opportunity_id,created,reminder) VALUES(?,?,?,?) ON CONFLICT(user_id,opportunity_id) "+(p.reminder===undefined?"DO NOTHING":"DO UPDATE SET reminder=excluded.reminder")).bind(user,id,new Date().toISOString(),p.reminder??null)]);
 return json({ok:true});});}
export async function DELETE(r:Request,c:Context){return guarded(r,false,async user=>{await database().prepare("DELETE FROM saved WHERE user_id=? AND opportunity_id=?").bind(user,(await c.params).id).run();return json({ok:true});});}
