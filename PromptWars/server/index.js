import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { v4 as uuid } from "uuid";
import { store } from "./store.js";
import { investigateCase, analyseImage } from "./workflow.js";
import { scoreCandidate } from "./matching.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 4000;
const uploadDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({ destination: uploadDir, filename: (_req, file, cb) => cb(null, `${uuid()}${path.extname(file.originalname).toLowerCase()}`) }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, ["image/jpeg","image/png","image/webp"].includes(file.mimetype))
});
app.use(cors({ origin: process.env.APP_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(uploadDir)); // For production replace with private object storage and signed URLs.

const safeCase = c => ({ id:c.id, caseNumber:c.caseNumber, itemName:c.itemName, status:c.status, createdAt:c.createdAt, timeline:c.timeline, matches:c.matches || [] });
const admin = (req,res,next) => {
  if (!process.env.ADMIN_TOKEN || req.headers["x-admin-token"] !== process.env.ADMIN_TOKEN) return res.status(401).json({error:"Administrator access denied."});
  next();
};
const fileUrl = req => req.file ? `/uploads/${req.file.filename}` : "";

app.get("/api/health", (_req,res)=>res.json({ok:true,service:"lost-found-detective"}));

app.post("/api/lost", upload.single("image"), async (req,res) => {
  try {
    const b=req.body; const id=uuid();
    const report={id,caseNumber:`LFD-${Date.now().toString().slice(-7)}`,type:"LOST",itemName:b.itemName,category:b.category||"Other",color:b.color||"",description:b.description||"",brand:b.brand||"",location:b.location||"",dateLost:b.dateLost||"",timeLost:b.timeLost||"",name:b.name||"",contact:b.contact||"",imageUrl:fileUrl(req),vision:null,status:"SEARCHING",matches:[],createdAt:new Date().toISOString(),timeline:[]};
    if(report.imageUrl) report.vision=await analyseImage(path.join(uploadDir,path.basename(report.imageUrl)));
    report.timeline.push(event("Case created","Lost-item report securely recorded."));
    if(report.vision) report.timeline.push(event("Vision Agent completed","Reference photograph analysed."));
    store.addLost(report);
    const result=await investigateCase(report.id);
    res.json({case:safeCase(result)});
  } catch(e){res.status(500).json({error:e.message||"Could not create lost report."});}
});

app.post("/api/found", upload.single("image"), async (req,res) => {
  try {
    const b=req.body; const report={id:uuid(),type:"FOUND",itemName:b.itemName,category:b.category||"Other",color:b.color||"",description:b.description||"",brand:b.brand||"",privateDetails:b.privateDetails||"",foundLocation:b.foundLocation||"",heldAt:b.heldAt||"",collectionPoint:b.collectionPoint||"",dateFound:b.dateFound||"",timeFound:b.timeFound||"",finderName:b.finderName||"",contact:b.contact||"",imageUrl:fileUrl(req),vision:null,status:"HELD",createdAt:new Date().toISOString()};
    if(report.imageUrl) report.vision=await analyseImage(path.join(uploadDir,path.basename(report.imageUrl)));
    store.addFound(report);
    const open=store.getOpenLost();
    let rematched=0;
    for(const c of open){await investigateCase(c.id);rematched++;}
    res.json({ok:true,rematched});
  } catch(e){res.status(500).json({error:e.message||"Could not create found report."});}
});

app.get("/api/my-cases", (req,res)=>{
  const contact=String(req.query.contact||"").trim().toLowerCase();
  if(!contact) return res.json({cases:[]});
  res.json({cases:store.getLostByContact(contact).map(safeCase)});
});
app.get("/api/cases/:id", (req,res)=>{
  const c=store.getLost(req.params.id);
  if(!c) return res.status(404).json({error:"Case not found."});
  // Owner lookup by case id is limited in this local sample; production must enforce authenticated ownership.
  res.json(safeCase(c));
});
app.post("/api/cases/:id/investigate",async(req,res)=>{
  try{const c=await investigateCase(req.params.id);if(!c)return res.status(404).json({error:"Case not found."});res.json({case:safeCase(c)});}
  catch(e){res.status(500).json({error:e.message});}
});
app.post("/api/cases/:id/verify",(req,res)=>{
  const c=store.getLost(req.params.id);if(!c)return res.status(404).json({error:"Case not found."});
  const match=(c.matches||[]).find(m=>m.claimStatus==="VERIFICATION_PENDING"||m.claimStatus==="QUESTION_READY");
  if(!match)return res.status(400).json({error:"No verification question is currently available."});
  const result=store.verify(match.foundId,String(req.body.answer||""));
  if(!result.ok)return res.status(400).json({error:result.message});
  c.timeline.push(event("Verification response received",result.message));
  if(result.approved){match.claimStatus="AWAITING_ADMIN";match.question="Your answer has been received. An authorised administrator will review the handover.";}
  else {match.claimStatus=result.locked?"REVIEW_REQUIRED":"VERIFICATION_PENDING";}
  store.save();
  res.json({success:result.approved, message:result.message, case:safeCase(c)});
});
app.post("/api/admin/login",(req,res)=>{
  if(!process.env.ADMIN_TOKEN || req.body.token!==process.env.ADMIN_TOKEN)return res.status(401).json({error:"Invalid administrator token."});
  res.json({ok:true});
});
app.get("/api/admin/overview",admin,(_req,res)=>{
  const found=store.getAllFound();
  const lost=store.getAllLost();
  const claims=found.filter(f=>f.claimStatus==="AWAITING_ADMIN").map(f=>({id:f.id,itemName:f.itemName,caseNumber:f.claimCaseNumber,claimantContact:f.claimantContact,verificationStatus:f.claimStatus}));
  res.json({stats:{lost_reports:lost.length,found_reports:found.length,active_cases:lost.filter(x=>x.status!=="CASE_CLOSED").length,pending_claims:claims.length,recovered:lost.filter(x=>x.status==="RECOVERED").length},claims});
});
app.patch("/api/admin/claims/:id",admin,(req,res)=>{
  const found=store.getFound(req.params.id);if(!found)return res.status(404).json({error:"Claim not found."});
  const decision=req.body.decision;
  if(!["APPROVED","REJECTED"].includes(decision))return res.status(400).json({error:"Invalid decision."});
  found.claimStatus=decision;found.status=decision==="APPROVED"?"READY_FOR_HANDOVER":"HELD";
  const c=store.getLost(found.claimCaseId);
  if(c){c.status=decision==="APPROVED"?"HANDOVER_SCHEDULED":"SEARCHING";c.timeline.push(event("Administrator decision",decision==="APPROVED"?"Handover approved. Collection instructions can now be shared securely.":"Claim rejected; case remains open."));}
  store.save();res.json({ok:true});
});
function event(title,detail){return {title,detail,at:new Date().toISOString()};}

app.listen(port,()=>console.log(`Lost & Found Detective API listening on ${port}`));
