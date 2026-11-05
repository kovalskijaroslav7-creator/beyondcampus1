import { Screen,type Query } from "@/app/atlas/screen";
export const dynamic="force-dynamic";
export const metadata={title:"Saved opportunities"};
export default function Page({searchParams}:{searchParams:Query}){return <Screen view="saved" query={searchParams}/>;}
