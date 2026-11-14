"use client";
import {useEffect,useState} from "react";
import {ArrowUpRight,Bookmark,Check,Compass,LogIn,Menu,UserRound,X,ArrowRight,Moon,Sun} from "lucide-react";
import {Directory} from "./directory";
import {Compare,Detail} from "./detail";
import {ProfilePage,SavedPage} from "./account";
import {Editor} from "./editor";
import {ApplicationsPage} from "./applications";
import {CalendarPage} from "./calendar";
import {NotificationsPage} from "./notifications";
import {Guide,Privacy} from "./guide";
import {Mark,Modal,send,signIn} from "./ui";
import type {Listing,Session,Saved,Profile} from "@/lib/catalogue";
import {readableLanguage,translations,type Language} from "@/lib/i18n";
export type View="home"|"explore"|"saved"|"profile"|"detail"|"admin"|"compare"|"guide"|"privacy"|"applications"|"calendar"|"notifications";
type Props={view:View;list:Listing[];viewer:Session;saved:Saved[];profile:Profile;detail?:Listing;initial?:Record<string,string>};
export default function Atlas(props:Props){
 const {view,viewer,list,detail,initial={}}=props;const [language,setLanguage]=useState<Language>("en");const [theme,setTheme]=useState<"light"|"dark">("light");const tr=translations[language];const [saved,setSaved]=useState(props.saved),[profile,setProfile]=useState(props.profile),[notice,setNotice]=useState(""),[login,setLogin]=useState(""),[busy,setBusy]=useState(false),[menu,setMenu]=useState(false);
 useEffect(()=>{try{setLanguage(readableLanguage(localStorage.getItem("beyondcampus-language")||"en"));}catch{}},[]);
 function chooseLanguage(next:Language){setLanguage(next);try{localStorage.setItem("beyondcampus-language",next);}catch{}}
 useEffect(()=>{try{const stored=localStorage.getItem("beyondcampus-theme");if(stored==="dark"){setTheme("dark");document.documentElement.dataset.bcTheme="dark";}}catch{}},[]);
 function chooseTheme(){const next=theme==="dark"?"light":"dark";setTheme(next);document.documentElement.dataset.bcTheme=next;try{localStorage.setItem("beyondcampus-theme",next);}catch{}}
 useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(""),5500);return()=>clearTimeout(timer);},[notice]);
 async function toggle(o:Listing){if(!viewer){setLogin(o.title);return;}if(busy)return;setBusy(true);const had=saved.some(s=>s.id===o.id);
 try{await send("/api/saved/"+o.id,had?"DELETE":"PUT",had?undefined:{});setSaved(prev=>had?prev.filter(s=>s.id!==o.id):[...prev,{id:o.id,reminder:null}]);setNotice(had?"Removed from saved opportunities.":"Added to saved opportunities.");}catch(e){setNotice((e as Error).message);}finally{setBusy(false);}}
 const nav=[["/",tr.discover,["home","explore","detail"]],["/saved",tr.saved,["saved"]],["/applications",tr.applications,["applications"]],["/calendar",language==="uk"?"Календар":language==="ru"?"Календарь":"Calendar",["calendar"]],["/notifications",language==="uk"?"Сповіщення":language==="ru"?"Уведомления":"Updates",["notifications"]],["/guide",tr.fieldGuide,["guide"]]] as const;
 return <><a className="skip" href="#main">Skip to content</a><header className="topbar"><div className="wrap navwrap"><Mark/><nav aria-label="Main navigation" className={menu?"shown":""}>{nav.map(([href,name,views])=><a key={href} href={href} className={(views as readonly string[]).includes(view)?"current":""} aria-current={(views as readonly string[]).includes(view)?"page":undefined}>{name===tr.saved&&<Bookmark size={15}/>} {name}{name===tr.saved&&saved.length>0&&<small>{saved.length}</small>}</a>)}</nav><div className="navright"><span className="edition"><i/>{tr.global}</span><button type="button" className="iconbtn" onClick={chooseTheme} aria-label={theme==="dark"?"Switch to light theme":"Switch to dark theme"} title={theme==="dark"?"Light theme":"Dark theme"}>{theme==="dark"?<Sun size={17}/>:<Moon size={17}/>}</button><label className="edition" aria-label="Interface language"><select aria-label="Interface language" value={language} onChange={e=>chooseLanguage(readableLanguage(e.target.value))}><option value="en">EN</option><option value="uk">УКР</option><option value="ru">РУС</option></select></label><a className="signbtn" target="_top" href={viewer?"/profile":signIn("/profile")}>{viewer?<UserRound size={15}/>:null}{viewer?tr.myProfile:tr.signIn}{!viewer&&<ArrowUpRight size={15}/>}</a><button className="mobmenu iconbtn" onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-label="Navigation menu">{menu?<X/>:<Menu/>}</button></div></div></header>
 <main id="main">{(view==="home"||view==="explore")&&<Directory home={view==="home"} initial={initial} list={list} saved={saved.map(s=>s.id)} onSave={toggle} busy={busy} language={language} profile={profile}/>}
 {view==="detail"&&detail&&<Detail o={detail} profile={profile} saved={saved.some(s=>s.id===detail.id)} onSave={toggle} busy={busy}/>}
 {view==="compare"&&<Compare list={list} first={initial.first||""} second={initial.second||""}/>}
 {view==="saved"&&<SavedPage list={list} saved={saved} viewer={viewer} onSave={toggle} busy={busy} update={setSaved} notify={setNotice}/>}
 {view==="profile"&&<ProfilePage list={list} viewer={viewer} profile={profile} update={setProfile} notify={setNotice}/>}
 {view==="admin"&&<Editor viewer={viewer} list={list} notify={setNotice}/>}
 {view==="applications"&&<ApplicationsPage list={list} viewer={viewer} selected={initial.add}/>}
 {view==="calendar"&&<CalendarPage list={list} saved={saved} viewer={viewer}/>}
 {view==="notifications"&&<NotificationsPage viewer={viewer}/>}
 {view==="guide"&&<Guide/>}{view==="privacy"&&<Privacy/>}</main>
 <footer><div className="wrap foot"><Mark/><div><a href="/compare">Compare</a><a href="/guide">Field guide</a><a href="/privacy">Privacy & credits</a><a href="/sources">Sources</a><a href="/insights">Insights</a>{viewer?.editor&&<a href="/admin">Editorial</a>}</div></div></footer>
 {notice&&<div className="toast" role="status">{notice}<button aria-label="Dismiss message" onClick={()=>setNotice("")}><X size={14}/></button></div>}
 {login&&<Modal title="Save this opportunity" onClose={()=>setLogin("")}><p>Sign in to add <strong>{login}</strong> to your shortlist and set a reminder for later.</p><div className="actions"><button className="outline" onClick={()=>setLogin("")}>Keep exploring</button><a className="blue" target="_top" href={signIn(location.pathname+location.search)}>Continue with ChatGPT <ArrowRight size={15}/></a></div></Modal>}</>;
}
