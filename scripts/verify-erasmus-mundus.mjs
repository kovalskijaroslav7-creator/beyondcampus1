import fs from "node:fs";
import assert from "node:assert/strict";
const p="data/erasmus-mundus-snapshot.json";
const data=JSON.parse(fs.readFileSync(p,"utf8"));
assert.equal(data.source,"European Commission / EACEA");
assert.equal(data.count,data.programmes.length);
if(data.count===0){console.log("Mundus source not yet imported: zero verified records (not advertised).");process.exit(0);}
assert.ok(data.count>=150,"A complete catalogue must contain at least 150 real programmes");
assert.ok(Date.now()-Date.parse(data.fetchedAt)<35*86400000,"Mundus source is too old for publication");
const ids=new Set();
for(const p of data.programmes){
 assert.match(p.id,/^\d{6,12}$/);
 assert.ok(!ids.has(p.id),"Duplicate project ID");
 ids.add(p.id);
 assert.equal(p.projectUrl,"https://erasmus-plus.ec.europa.eu/projects/search/details/"+p.id);
 assert.ok(p.title.length>1&&p.title.length<=140);
 const u=new URL(p.programmeUrl);
 assert.ok(["https:","http:"].includes(u.protocol));
}
console.log("Verified official Erasmus Mundus programmes:",data.count);
