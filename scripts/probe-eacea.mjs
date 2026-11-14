const urls=["https://www.eacea.ec.europa.eu/node/253/rss_en",...([1,2,5,7,8]).map(i=>"https://www.eacea.ec.europa.eu/node/253/rss_en?page="+i)];
for(const url of urls){
 try {
 const r=await fetch(url,{headers:{"Accept":"application/rss+xml,text/xml","User-Agent":"BeyondCampus/1.0 (official programme source attribution)"},signal:AbortSignal.timeout(20000)});
 const body=await r.text();const first=body.match(/<item>[^]*?<\/item>/i)?.[0]||"";
 console.log(JSON.stringify({url,status:r.status,bytes:body.length,items:(body.match(/<item(?:\s|>)/gi)||[]).length,hasNext:body.match(/<atom:link[^>]*rel="next"[^>]*>/i)?.[0]||null,itemPreview:first.slice(0,2300).replace(/\s+/g," ")}));
 }catch(e){console.log("ERROR "+url+" "+String(e));}
}
