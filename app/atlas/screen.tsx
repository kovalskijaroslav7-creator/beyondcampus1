import {notFound} from "next/navigation";
import Atlas,{type View} from "./atlas";
import {pageData} from "@/lib/server";
export type Query=Promise<Record<string,string|string[]|undefined>>;
export async function Screen({view,query,id}:{view:View;query?:Query;id?:string}){
 const data=await pageData();const detail=id?data.list.find(o=>o.id===id):undefined;if(id&&!detail)notFound();
 const initial=Object.fromEntries(Object.entries(await query||{}).filter((x):x is [string,string]=>typeof x[1]==="string"));
 return <Atlas view={view} {...data} detail={detail} initial={initial}/>;
}
