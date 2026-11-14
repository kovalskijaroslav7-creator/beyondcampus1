const urls=[
"https://www.eacea.ec.europa.eu/node/253/rss_en",
"https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en?page=0",
"https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en?page=10"
];
for(const url of urls){
 try {
 const r=await fetch(url,{headers:{"Accept":"application/rss+xml,text/xml,text/html,application/xhtml+xml","User-Agent":"BeyondCampus/1.0 (official programme source attribution)"},signal:AbortSignal.timeout(20000)});
 const body=await r.text();
 const sample=body.slice(0,450).replace(/\s+/g," ");
 console.log(JSON.stringify({url,status:r.status,contentType:r.headers.get("content-type"),size:body.length,rssItems:(body.match(/<item(?:\s|>)/gi)||[]).length,links:(body.match(/erasmus-plus\.ec\.europa\.eu\/projects\/search\/details/g)||[]).length,preview:sample}));
 }catch(e){console.log("ERROR "+url+" "+String(e));}
}
