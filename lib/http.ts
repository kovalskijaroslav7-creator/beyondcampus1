import { z } from "zod";
import { session } from "./server";
export async function guarded(req:Request,editor:boolean,action:(id:string)=>Promise<Response>){
 try{
  if(req.headers.get("origin")!==new URL(req.url).origin)return error("Refresh this page and try again.",403);
  if(req.method!=="DELETE"&&!req.headers.get("content-type")?.startsWith("application/json"))return error("Expected JSON.",415);
  const s=await session();if(!s)return error("Please sign in first.",401);
  if(editor&&!s.editor)return error("Editor access is required.",403);
  return await action(s.userId);
 }catch(e){if(e instanceof z.ZodError)return error(e.issues.map(i=>i.path.join(".")+" "+i.message).join(" · ").slice(0,420),400);
  if(e instanceof SyntaxError)return error("The submitted form could not be read.",400);
  if(e instanceof RangeError)return error("The submitted form is too large.",413);
  return error("The change could not be saved. Please try again.",500);}
}
export async function body(req:Request){const reader=req.body?.getReader();if(!reader)throw new SyntaxError();let n=0,s="";const decoder=new TextDecoder();while(true){const {value,done}=await reader.read();if(done)break;n+=value.byteLength;if(n>65536){await reader.cancel();throw new RangeError();}s+=decoder.decode(value,{stream:true});}return JSON.parse(s+decoder.decode());}
export function json(value:unknown,status=200){return Response.json(value,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});}
export function error(message:string,status:number){return json({error:message},status);}
