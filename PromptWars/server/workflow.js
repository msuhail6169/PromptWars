import fs from "fs";
import { store } from "./store.js";
import { scoreCandidate } from "./matching.js";
const event=(title,detail)=>({title,detail,at:new Date().toISOString()});

export async function analyseImage(filePath){
  if(!process.env.GEMINI_API_KEY)return null;
  const bytes=fs.readFileSync(filePath);
  const base64=bytes.toString("base64");
  const mime=filePath.toLowerCase().endsWith(".png")?"image/png":filePath.toLowerCase().endsWith(".webp")?"image/webp":"image/jpeg";
  const model=process.env.GEMINI_MODEL||"gemini-2.5-flash";
  const response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,{
    method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({contents:[{parts:[{text:"Analyse this lost/found object photo. Return only JSON with objectCategory, visibleColors (array), shape, brandOrLabel, visualDescription, distinctiveVisibleFeatures (array). Do not infer hidden details or ownership."},{inline_data:{mime_type:mime,data:base64}}]}],generationConfig:{responseMimeType:"application/json"}})
  });
  if(!response.ok)throw new Error("Image analysis service failed. Check server-side Gemini configuration.");
  const payload=await response.json();const text=payload.candidates?.[0]?.content?.parts?.[0]?.text||"{}";
  try{return JSON.parse(text);}catch{return{visualDescription:text};}
}

export async function investigateCase(caseId){
  const c=store.getLost(caseId);if(!c)return null;
  c.timeline.push(event("Detective Agent started","Searching private found-item records."));
  const ranked=store.getAllFound().map(f=>({found:f,match:scoreCandidate(c,f)})).filter(x=>x.match.eligible).sort((a,b)=>b.match.score-a.match.score).slice(0,5);
  c.matches=ranked.map(({found:f,match:m})=>{
    const existing=c.matches?.find(x=>x.foundId===f.id);
    if(existing)return existing;
    const words=String(f.privateDetails||"").split(/[.;,]/).map(x=>x.trim()).filter(x=>x.length>4);
    const question=words.length?`To help verify ownership, describe one private identifying detail of your item.`:"Please provide another distinctive detail about your item.";
    f.claimCaseId=c.id;f.claimantContact=c.contact;f.claimStatus="VERIFICATION_PENDING";f.attempts=f.attempts||0;
    return {foundId:f.id,itemName:f.itemName,score:m.score,reason:m.reason,evidence:m.evidence,concerns:m.concerns,claimStatus:"VERIFICATION_PENDING",question};
  });
  c.status=c.matches.length?"POTENTIAL_MATCH_FOUND":"SEARCHING";
  c.timeline.push(event("Detective Agent completed",c.matches.length?`${c.matches.length} potential candidate(s) identified.`:"No sufficient candidate found. Case remains open for automatic rematching."));
  store.save();
  return c;
}