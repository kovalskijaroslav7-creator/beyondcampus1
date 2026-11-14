const url="https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en?page=0";
const r=await fetch(url,{headers:{"Accept":"text/html","User-Agent":"BeyondCampus/1.0"},signal:AbortSignal.timeout(20000)});
const body=await r.text();
for(const str of ["Erasmus Mundus Joint Master in Multilingualism and Cultural Diversity","MultiDiverse - Project overview","www.multidiverse.eu","Projects ("]){
 const i=body.indexOf(str);
 console.log("PATTERN "+str+" INDEX "+i+" CONTEXT "+(i>=0?body.slice(Math.max(0,i-1100),i+1700):"").replace(/\s+/g," ").slice(0,3000));
}
