import { z } from "zod";
import { body,guarded,json } from "@/lib/http";
import { database,session,userData } from "@/lib/server";
import { levels } from "@/lib/catalogue";
export const dynamic="force-dynamic";
const schema=z.object({age:z.number().int().min(16).max(120).nullable(),level:z.string().refine(x=>!x||levels.includes(x)),interests:z.array(z.number().int().min(1).max(10)).max(10)});
export async function GET(){const s=await session();if(!s)return json({error:"Sign in first."},401);return json(await userData(s));}
export async function PUT(r:Request){return guarded(r,false,async id=>{const p=schema.parse(await body(r));
 await database().prepare("INSERT INTO profiles(user_id,age,level,interests) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET age=excluded.age, level=excluded.level, interests=excluded.interests").bind(id,p.age,p.level,JSON.stringify([...new Set(p.interests)])).run();
 return json({ok:true});});}
export async function DELETE(r:Request){return guarded(r,false,async id=>{await database().batch([database().prepare("DELETE FROM saved WHERE user_id=?").bind(id),database().prepare("DELETE FROM profiles WHERE user_id=?").bind(id)]);return json({ok:true});});}
