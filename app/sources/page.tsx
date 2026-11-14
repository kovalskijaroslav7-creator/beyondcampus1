import {allListings} from "@/lib/server";
import {sourceRegistry} from "@/lib/himalayas";
export const dynamic="force-dynamic";
export default async function SourcesPage(){
 const list=await allListings();
 const map=new Map<string,{count:number;latest:string|null;names:Set<string>}>();
 for(const o of list){
  const host=new URL(o.sourceUrl).hostname.toLowerCase();
  const x=map.get(host)||{count:0,latest:null,names:new Set<string>()};
  x.count++;
  if(o.checked&&(!x.latest||o.checked>x.latest))x.latest=o.checked;
  x.names.add(o.sourceName||o.provider);map.set(host,x);
 }
 const externalSources=[...sourceRegistry,{
 id:"erasmus-mundus-catalogue",name:"European Commission Erasmus Mundus Catalogue",
 kind:"Official European Commission programme catalogue",url:"https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en",
 cadence:"weekly",trustedFor:"Confirmed listed programmes only; not current scholarship availability or application status",
 license:"Source-linked short metadata and original consortium links with clear EACEA attribution"
}];
 const sources=[...map.entries()].sort((a,b)=>b[1].count-a[1].count);
 return <main className="wrap innerpage"><a className="backlink" href="/explore">← Back to opportunities</a><div className="kicker">SOURCE TRANSPARENCY</div>
 <h1>Where listings come from</h1><p className="lead">{list.length.toLocaleString("en-IE")} catalogue records from {sources.length} linked source domains. These counts reflect stored and current feed records, not guaranteed personal eligibility.</p>
 <section className="sheet"><h2>Licensed automated sources</h2>{externalSources.map(s=><div className="rec" key={s.id}><b>{s.name}</b><p>{s.kind} · {s.cadence} updates</p><p>{s.trustedFor}. {s.license}.</p><a href={s.url} target="_blank" rel="noreferrer">API details and licence ↗</a></div>)}</section>
 <section className="sheet"><h2>Source directory</h2><div className="editorlist">{sources.map(([host,r])=><div key={host}><div><a href={"https://"+host} target="_blank" rel="noreferrer"><b>{host}</b> ↗</a><small>{r.count} listing{r.count!==1?"s":""} · latest source check {r.latest||"not recorded"}</small></div></div>)}</div></section>
 <p className="sub">BeyondCampus does not issue admission, employment, immigration or funding decisions. Read the original provider's criteria before applying. Imported jobs may be removed without notice when their source expires.</p></main>;
}
