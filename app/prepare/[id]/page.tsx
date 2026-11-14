import {notFound} from "next/navigation";
import {oneListing,session} from "@/lib/server";
import {PrepareClient} from "@/app/atlas/prepare";
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const [op,viewer]=await Promise.all([oneListing(id),session()]);
 if(!op)notFound();return <PrepareClient op={op} viewer={viewer}/>;
}
