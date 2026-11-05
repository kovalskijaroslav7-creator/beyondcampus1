import { Screen,type Query } from "@/app/atlas/screen";
export const dynamic="force-dynamic";
export const metadata={title:"Privacy and sources"};
export default function Page({searchParams}:{searchParams:Query}){return <Screen view="privacy" query={searchParams}/>;}
