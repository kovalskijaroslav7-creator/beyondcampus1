import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:{default:"BeyondCampus — Your next opportunity starts here",template:"%s · BeyondCampus"},description:"Explore scholarships, exchanges, internships and international opportunities. Compare costs, requirements and official application routes.",icons:{icon:"/favicon.svg"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
