import { Screen } from "@/app/atlas/screen";
import { oneListing } from "@/lib/server";
export const dynamic="force-dynamic";
type Props={params:Promise<{id:string}>};
export async function generateMetadata({params}:Props){const op=await oneListing((await params).id);return op?{title:op.title,description:op.summary,alternates:{canonical:"https://beyondcampus-atlas.khakiibex4.chatgpt.site/opportunities/"+op.id}}:{title:"Listing unavailable"};}
export default async function Page({params}:Props){return <Screen view="detail" id={(await params).id}/>;}
