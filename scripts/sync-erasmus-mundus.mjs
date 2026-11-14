import fs from "node:fs/promises";
import {setTimeout as pause} from "node:timers/promises";

const source="https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en";
const output="data/erasmus-mundus-snapshot.json";
function decodeHtml(s){
 return s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,n)=>String.fromCodePoint(n[0].toLowerCase()==="x"?parseInt(n.slice(1),16):parseInt(n,10)))
  .replace(/&(amp|quot|apos|lt|gt|nbsp|#039);/gi,(_,n)=>({amp:"&",quot:'"',apos:"'",lt:"<",gt:">",nbsp:" ","#039":"'"}[n]||_))
  .replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
}
function parsePage(raw){
 // EACEA renders a multiline ECL component tree. Normalise whitespace in HTML
 // tags before reading the source card, without changing text inside labels.
 const html=raw.replace(/<[^>]*>/gs,tag=>tag.replace(/\s+/g," "));
 const blocks=[...html.matchAll(/<div class="ecl-content-block__title">([\s\S]*?)<\/div>[\s\S]{0,1500}?<div class="ecl-content-block__description">([\s\S]*?)<\/div>/g)];
 const items=[];
 for(const [,header,description] of blocks){
  const title=header.match(/<a [^>]*href="([^"]+)"[^>]*>[\s\S]*?<span class="ecl-link__label">([\s\S]*?)<\/span>/i);
  const detail=description.match(/href="(https:\/\/erasmus-plus\.ec\.europa\.eu\/projects\/search\/details\/(\d+))"/i);
  if(!title||!detail)continue;
  const name=decodeHtml(title[2]).slice(0,140),url=decodeHtml(title[1]);
  if(!name||!url.startsWith("http"))continue;
  let programmeUrl;try{programmeUrl=new URL(url);}catch{continue;}
  if(!["http:","https:"].includes(programmeUrl.protocol))continue;
  items.push({id:detail[2],title:name,programmeUrl:programmeUrl.toString(),projectUrl:detail[1]});
 }
 return items;
}
async function download(page){
 const url=new URL(source);url.searchParams.set("page",String(page));
 for(let retry=0;retry<3;retry++){
  try {
   const response=await fetch(url,{headers:{Accept:"text/html","User-Agent":"BeyondCampus/1.0 (+source attribution; official programmes)"},signal:AbortSignal.timeout(18000)});
   if(response.status===429||response.status>=500){await pause(2000*(retry+1));continue;}
   if(!response.ok)throw Error("EACEA source returned "+response.status);
   return await response.text();
  }catch(e){if(retry>=2)throw e;await pause(2000*(retry+1));}
 }
 throw Error("Source is unavailable");
}
const first=await download(0);
const pagination=[...first.matchAll(/href="\?page=(\d+)"/g)].map(x=>Number(x[1]));
const maxPage=Math.min(Math.max(0,...pagination),19);
if(!maxPage)throw Error("Official catalogue pagination not found: refuse partial import");
const seen=new Map();
for(let page=0;page<=maxPage;page++){
 const html=page?await download(page):first;
 const items=parsePage(html);
 if(items.length<1){if(seen.size>=150){console.log("Catalogue returned no further records at page",page,"; stopping at",seen.size,"source-backed programmes");break;}throw Error("Missing programme cards on source page "+page+"; preserving previous snapshot");}
 for(const record of items)seen.set(record.id,record);
 console.log("EACEA page",page+1,"programmes",items.length,"unique total",seen.size);
 await pause(550);
}
if(seen.size<150)throw Error("Only "+seen.size+" real programmes; refuse an incomplete official catalogue");
const snapshot={source:"European Commission / EACEA",catalogueUrl:source,fetchedAt:new Date().toISOString(),count:seen.size,programmes:[...seen.values()]};
await fs.writeFile(output,JSON.stringify(snapshot)+"\n");
console.log("Verified official Erasmus Mundus catalogue records:",snapshot.count);
