const normal = s => String(s||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();
const tokens = s => new Set(normal(s).split(" ").filter(w=>w.length>1));
const overlap = (a,b) => {
  const A=tokens(a),B=tokens(b);if(!A.size||!B.size)return null;
  let common=0;for(const w of A)if(B.has(w))common++;
  return common/Math.max(A.size,B.size);
};
const includesEither=(a,b)=>{const A=normal(a),B=normal(b);return !!A&&!!B&&(A===B||A.includes(B)||B.includes(A));};
const locationScore=(a,b)=>{if(!a||!b)return null;return includesEither(a,b)?1:(overlap(a,b)??0)*.7;};
const dateScore=(a,b)=>{if(!a||!b)return null;const d=Math.abs(new Date(a)-new Date(b))/86400000;return d<=1?1:d<=3?.8:d<=7?.55:d<=30?.25:0.05;};
export function scoreCandidate(lost,found){
  const textA=[lost.itemName,lost.description,lost.color,lost.brand].filter(Boolean).join(" ");
  const textB=[found.itemName,found.description,found.color,found.brand].filter(Boolean).join(" ");
  let text=includesEither(textA,textB)?1:(overlap(textA,textB)??0);
  // Item names are weighted separately so an exact item name is not diluted by longer descriptions.
  const name=includesEither(lost.itemName,found.itemName)?1:(overlap(lost.itemName,found.itemName)??0);
  text=Math.max(text,name*.96);
  const category=(lost.category&&found.category&&lost.category!=="Other"&&found.category!=="Other")?(normal(lost.category)===normal(found.category)?1:.35):null;
  const color=(lost.color&&found.color)?(includesEither(lost.color,found.color)?1:0):null;
  const loc=locationScore(lost.location,found.foundLocation);
  const time=dateScore(lost.dateLost,found.dateFound);
  const vision=(lost.vision?.visualDescription&&found.vision?.visualDescription)?(overlap(lost.vision.visualDescription,found.vision.visualDescription)??null):null;
  const signals=[{name:"Description",value:text,weight:.42},{name:"Category",value:category,weight:.10},{name:"Colour",value:color,weight:.13},{name:"Location",value:loc,weight:.12},{name:"Time",value:time,weight:.08},{name:"Visual features",value:vision,weight:.15}].filter(x=>x.value!==null);
  const weight=signals.reduce((s,x)=>s+x.weight,0);
  const score=weight?Math.round(signals.reduce((s,x)=>s+x.value*x.weight,0)/weight*100):0;
  const exact=includesEither(lost.itemName,found.itemName)||includesEither(lost.description,found.description);
  const threshold=exact?45:52;
  const evidence=signals.filter(x=>x.value>=.65).map(x=>`${x.name}: strong compatibility`);
  const concerns=signals.filter(x=>x.value<.35).map(x=>`${x.name}: limited compatibility`);
  return {score,eligible:score>=threshold,signals,evidence,concerns,reason:score>=threshold?`Ranked as a potential match from ${signals.length} available evidence signals. This is not proof of ownership.`:"Available evidence is not strong enough yet; this case will remain open."};
}