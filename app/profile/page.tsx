import { Screen,type Query } from "@/app/atlas/screen";
export const dynamic="force-dynamic";
export const metadata={title:"Your profile"};
export default function Page({searchParams}:{searchParams:Query}){return <Screen view="profile" query={searchParams}/>;}
