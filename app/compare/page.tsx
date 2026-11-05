import { Screen,type Query } from "@/app/atlas/screen";
export const dynamic="force-dynamic";
export const metadata={title:"Compare opportunities"};
export default function Page({searchParams}:{searchParams:Query}){return <Screen view="compare" query={searchParams}/>;}
