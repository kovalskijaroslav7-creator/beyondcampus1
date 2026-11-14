import {Screen,type Query} from "@/app/atlas/screen";
export const dynamic="force-dynamic";
export default function Page({searchParams}:{searchParams:Query}){return <Screen view="calendar" query={searchParams}/>;}
