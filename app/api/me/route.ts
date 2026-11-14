import { z } from "zod";
import { body,guarded,json } from "@/lib/http";
import { database,session,userData } from "@/lib/server";
import { levels,passportSchema } from "@/lib/catalogue";
export const dynamic="force-dynamic";
const schema=z.object({age:z.number().int().min(16).max(120).nullable(),level:z.string().refine(x=>!x||levels.includes(x)),interests:z.array(z.number().int().min(1).max(10)).max(10),passport:passportSchema.optional()});
export async function GET(){const s=await session();if(!s)return json({error:"Sign in first."},401);const data=await userData(s);const {results}=await database().prepare("SELECT opportunity_id AS id,status,notes,title,provider,updated_at AS updatedAt FROM applications WHERE user_id=?").bind(s.userId).all();const prefs=await database().prepare("SELECT new_matches AS newMatches,deadline_alerts AS deadlineAlerts,funding_alerts AS fundingAlerts FROM notification_preferences WHERE user_id=?").bind(s.userId).first();return json({...data,applications:results,notificationPreferences:prefs});}
export async function PUT(r:Request){return guarded(r,false,async id=>{const p=schema.parse(await body(r));
 await database().batch([database().prepare("INSERT INTO profiles(user_id,age,level,interests) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET age=excluded.age, level=excluded.level, interests=excluded.interests").bind(id,p.age,p.level,JSON.stringify([...new Set(p.interests)])),...(p.passport?[database().prepare("INSERT INTO student_passports(user_id,details) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET details=excluded.details").bind(id,JSON.stringify(p.passport))]:[])]);
 return json({ok:true});});}
export async function DELETE(r:Request){return guarded(r,false,async id=>{await database().batch([database().prepare("DELETE FROM notification_preferences WHERE user_id=?").bind(id),database().prepare("DELETE FROM applications WHERE user_id=?").bind(id),database().prepare("DELETE FROM saved WHERE user_id=?").bind(id),database().prepare("DELETE FROM student_passports WHERE user_id=?").bind(id),database().prepare("DELETE FROM profiles WHERE user_id=?").bind(id)]);return json({ok:true});});}
