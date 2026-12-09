import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const dir=path.dirname(fileURLToPath(import.meta.url));
const file=path.join(dir,"data.json");
let data={lost:[],found:[]};
try{if(fs.existsSync(file))data=JSON.parse(fs.readFileSync(file,"utf8"));}catch{data={lost:[],found:[]};}
const persist=()=>fs.writeFileSync(file,JSON.stringify(data,null,2));
export const store={
  save:persist,
  addLost(c){data.lost.push(c);persist();},
  addFound(f){data.found.push(f);persist();},
  getLost(id){return data.lost.find(x=>x.id===id);},
  getFound(id){return data.found.find(x=>x.id===id);},
  getAllLost(){return data.lost;},
  getAllFound(){return data.found;},
  getOpenLost(){return data.lost.filter(x=>!["RECOVERED","CASE_CLOSED"].includes(x.status));},
  getLostByContact(contact){return data.lost.filter(x=>String(x.contact||"").toLowerCase()===contact);},
  verify(foundId,answer){
    const f=this.getFound(foundId);if(!f)return{ok:false,message:"Potential item is no longer available."};
    f.attempts=(f.attempts||0)+1;
    const expected=String(f.privateDetails||"").toLowerCase();
    const submitted=String(answer||"").toLowerCase().trim();
    const words=expected.split(/[^a-z0-9]+/).filter(x=>x.length>2);
    const correct=words.some(w=>submitted.includes(w)) && submitted.length>2;
    if(correct){f.claimStatus="AWAITING_ADMIN";persist();return{ok:true,approved:true,message:"Your answer has been recorded. Administrator review is required before handover."};}
    if(f.attempts>=3){f.claimStatus="REVIEW_REQUIRED";persist();return{ok:true,locked:true,message:"Verification attempts exhausted. The case has been escalated for human review."};}
    persist();return{ok:true,approved:false,message:`That answer did not provide enough evidence. ${3-f.attempts} attempt(s) remaining.`};
  }
};