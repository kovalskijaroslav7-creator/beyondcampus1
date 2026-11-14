import {allListings} from "@/lib/server";
import {categories,shortNames,statusOf} from "@/lib/catalogue";
export const dynamic="force-dynamic";
export default async function InsightsPage(){
 const list=await allListings(),total=list.length;
 const bySource=new Map<string,number>(),byCategory=new Map<number,number>(),byFunding=new Map<string,number>();
 const now=Date.now(),recent=now-7*86400000;
 let recentCount=0,deadlineCount=0,remote=0;
 const today=new Date(now).toISOString().slice(0,10),next=new Date(now+30*86400000).toISOString().slice(0,10);
 for(const o of list){
  const source=o.sourceName||"Original curated catalogue";
  bySource.set(source,(bySource.get(source)||0)+1);
  byCategory.set(o.category,(byCategory.get(o.category)||0)+1);
  byFunding.set(o.fundingType,(byFunding.get(o.fundingType)||0)+1);
  if(o.postedAt&&Date.parse(o.postedAt+"T00:00:00Z")>=recent)recentCount++;
  if(o.deadline&&o.deadline>=today&&o.deadline<=next&&statusOf(o)!=="Closed")deadlineCount++;
  if(o.format==="Remote")remote++;
 }
 const count=(n:number)=>new Intl.NumberFormat("en-IE").format(n);
 const ranking=[...byCategory.entries()].sort((a,b)=>b[1]-a[1]);
 const sourceRanking=[...bySource.entries()].sort((a,b)=>b[1]-a[1]);
 return <main className="wrap innerpage">
  <a className="backlink" href="/explore">← Back to opportunities</a>
  <div className="kicker">LIVE CATALOGUE INSIGHTS</div>
  <h1>Opportunity insights</h1>
  <p className="lead">A transparent overview of the programmes currently visible in BeyondCampus. Listings are not guarantees of admission, funding, immigration permission or a presently open application window.</p>
  <div className="cards">
   <section className="sheet"><h2>{count(total)}</h2><p>Visible opportunities across all sources</p></section>
   <section className="sheet"><h2>{count(remote)}</h2><p>Remote jobs or programmes (work restrictions may apply)</p></section>
   <section className="sheet"><h2>{count(recentCount)}</h2><p>Records with a provider-reported posting date within 7 days</p></section>
   <section className="sheet"><h2>{count(deadlineCount)}</h2><p>Recorded deadlines in the next 30 days</p></section>
  </div>
  <section className="sheet"><h2>Programme categories</h2>
   <div style={{display:"grid",gap:16}}>
   {ranking.map(([i,value])=><div key={i}>
    <div className="headingrow"><a href={"/explore?category="+i+"#directory"}><b>{categories[i-1]}</b></a><strong>{count(value)}</strong></div>
    <div role="meter" aria-label={categories[i-1]} aria-valuemin={0} aria-valuemax={total} aria-valuenow={value} style={{height:8,background:"var(--line)",borderRadius:20,overflow:"hidden"}}>
     <div style={{height:"100%",width:Math.max(.5,value/Math.max(total,1)*100)+"%",background:"var(--blue)",borderRadius:20}}/>
    </div></div>)}
   </div></section>
  <section className="sheet"><h2>Source transparency</h2>
   {sourceRanking.map(([name,value])=><div className="rec" key={name}>
    <b>{name}</b> <span>· {count(value)} listings</span>
    <p>Read the source notes and original provider's eligibility requirements before applying.</p>
    </div>)}
   <a className="textbtn" href="/sources">Full source directory →</a></section>
  <section className="sheet"><h2>Funding labels as supplied</h2>
   <p>These labels describe available source metadata. For example, “Varies” does not mean a role is unpaid; it means that the funding could not be confirmed from the listing.</p>
   <div className="editorlist">{[...byFunding.entries()].sort((a,b)=>b[1]-a[1]).map(([label,n])=><div key={label}><b>{label}</b><span>{count(n)}</span></div>)}</div>
  </section>
  <div className="actions"><a className="blue" href="/explore">Explore the catalogue</a><a className="outline" href="/profile">Personalise results</a><a className="outline" href="/saved">Saved opportunities</a></div>
 </main>;
}
