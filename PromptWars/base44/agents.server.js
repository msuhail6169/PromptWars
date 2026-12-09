/**
 * Server-side orchestration reference for Base44.
 * Adapt the persistence calls to the generated Base44 entity SDK in your project.
 * Do not import this module into browser code.
 */
export async function runInvestigation({ lostReport, foundItems, analyseVision, saveCandidate, appendEvent }) {
  await appendEvent("INTAKE_COMPLETED", "Lost-item details validated and structured.");
  const lostVision = lostReport.imageFile ? await analyseVision(lostReport.imageFile) : null;
  await appendEvent("VISION_COMPLETED", lostVision ? "Lost-item image analysed." : "No reference image supplied; text matching will be used.");
  const candidates = [];
  for (const found of foundItems) {
    const score = compareEvidence(lostReport, found, lostVision);
    if (score.value >= 45) candidates.push({ foundItemId: found.id, ...score });
  }
  candidates.sort((a,b)=>b.value-a.value);
  for (const candidate of candidates.slice(0,5)) await saveCandidate(candidate);
  await appendEvent("DETECTIVE_COMPLETED", `${candidates.length} potential candidate(s) ranked.`);
  return candidates.slice(0,5);
}
function norm(s=""){return String(s).toLowerCase().replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();}
function compareEvidence(a,b){
  const left=norm([a.itemName,a.description,a.color].join(" "));
  const right=norm([b.itemName,b.description,b.color].join(" "));
  const exact=left && right && (left===right||left.includes(right)||right.includes(left));
  const A=new Set(left.split(" ").filter(x=>x.length>1)),B=new Set(right.split(" ").filter(x=>x.length>1));
  const common=[...A].filter(x=>B.has(x)).length;
  const text=exact?1:common/Math.max(A.size,B.size,1);
  const score=Math.round(text*75 + (norm(a.color)===norm(b.color)&&a.color?15:0) + (norm(a.category)===norm(b.category)&&a.category&&b.category?10:0));
  return {value:score,evidence:[exact?"Exact/near-exact description":"Description token overlap", "Score is evidence ranking, not ownership probability"]};
}
