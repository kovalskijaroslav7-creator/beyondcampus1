import fs from "node:fs";
import assert from "node:assert/strict";
import {z} from "zod";

const data=JSON.parse(fs.readFileSync("data/himalayas-snapshot.json","utf8"));
assert.equal(data.source,"Himalayas","Provider attribution must be present");
assert.ok(data.fetchedAt&&Number.isFinite(Date.parse(data.fetchedAt)),"Snapshot must have genuine fetch date");
assert.ok(Date.now()-Date.parse(data.fetchedAt)<72*3600000,"Snapshot is stale; source listings must not be shown");
assert.ok(Array.isArray(data.jobs),"Jobs must be a real array");
assert.equal(data.jobs.length,data.count,"Stored count must match actual entries");
assert.ok(data.count>=1000,"At least 1,000 records must pass schema checks");

const jobSchema=z.object({
 guid:z.string().url().refine(s=>new URL(s).hostname==="himalayas.app"),
 title:z.string().trim().min(1).max(140),companyName:z.string().trim().min(1).max(160),
 applicationLink:z.string().url().refine(s=>new URL(s).protocol==="https:"),
 expiryDate:z.number().positive().optional(),
 locationRestrictions:z.array(z.union([z.string(),z.object({name:z.string(),alpha2:z.string()}).passthrough()])),
}).passthrough();
const guids=new Set(),expired=[];
for(const [i,raw] of data.jobs.entries()){
 const checked=jobSchema.safeParse(raw);
 if(!checked.success)throw new Error("Malformed real source record "+i+": "+checked.error.issues[0].message);
 const j=checked.data;
 assert.ok(!guids.has(j.guid),"Duplicate external job ID: "+j.guid);
 guids.add(j.guid);
 const expiry=j.expiryDate&&(j.expiryDate<1e12?j.expiryDate*1000:j.expiryDate);
 if(expiry&&expiry<Date.now())expired.push(j.guid);
}
if(expired.length)throw new Error(expired.length+" expired listings need removal from current snapshot");
const restricted=data.jobs.filter(j=>j.locationRestrictions.length>0).length;
console.log("Himalayas snapshot verification passed",JSON.stringify({total:data.count,unique:guids.size,restricted,worldwide:data.count-restricted,sourceDate:data.fetchedAt}));
