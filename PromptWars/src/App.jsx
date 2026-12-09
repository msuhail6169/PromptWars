import React, { useEffect, useState } from "react";
import {
  Fingerprint, Search, Plus, Package, ShieldCheck, ArrowRight, Sparkles, MapPin,
  Clock3, ImagePlus, X, CheckCircle2, AlertCircle, MessageCircle, FileSearch,
  LockKeyhole, ClipboardList, RefreshCw, LogOut, ChevronRight, UploadCloud
} from "lucide-react";
import { api } from "./api";

const initialContact = localStorage.getItem("lfd_contact") || "";
const fmt = (value) => value ? new Date(value).toLocaleString() : "—";

function Header({ page, setPage }) {
  return <header className="topbar">
    <div className="brand" onClick={() => setPage("home")}><span className="brand-icon"><Fingerprint size={22}/></span><span>Lost & Found <b>Detective</b></span></div>
    <nav>
      <button className={page === "cases" ? "nav active" : "nav"} onClick={() => setPage("cases")}>My cases</button>
      <button className={page === "lost" ? "nav active" : "nav"} onClick={() => setPage("lost")}>Report lost</button>
      <button className={page === "found" ? "nav active" : "nav"} onClick={() => setPage("found")}>Report found</button>
      <button className={page === "admin" ? "nav active" : "nav"} onClick={() => setPage("admin")}><ShieldCheck size={15}/> Admin</button>
    </nav>
    <span className="avatar">LF</span>
  </header>;
}

function Notice({ notice, clear }) {
  if (!notice) return null;
  return <div className={`notice ${notice.type || "info"}`}><span>{notice.message}</span><button onClick={clear}><X size={16}/></button></div>;
}

function FilePicker({ file, setFile }) {
  return <label className="upload-box">
    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => setFile(e.target.files?.[0] || null)} />
    {file ? <><img className="preview" src={URL.createObjectURL(file)} alt="Selected item"/> <span>{file.name}</span><button type="button" className="text-button" onClick={e => {e.preventDefault(); setFile(null);}}>Remove</button></> :
      <><ImagePlus size={24}/><strong>Add an item photo (optional)</strong><small>JPG, PNG or WEBP · helps the detective compare visual details</small></>}
  </label>;
}

function Field({ label, children, wide = false, hint }) {
  return <label className={`field ${wide ? "wide" : ""}`}><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

function LostForm({ done, notify }) {
  const [form, setForm] = useState({ itemName: "", category: "Other", color: "", description: "", brand: "", location: "", dateLost: "", timeLost: "", name: "", contact: "" });
  const [file, setFile] = useState(null); const [busy, setBusy] = useState(false);
  const change = (k, v) => setForm(p => ({ ...p, [k]: v }));
  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try {
      if (!form.itemName || !form.description || !form.location || !form.contact) throw new Error("Please complete item name, description, last-seen location and contact.");
      const result = await api.createLost({ ...form, image: file });
      localStorage.setItem("lfd_contact", form.contact);
      notify("Lost-item case created. The detective is investigating the private archive.", "success");
      done(result.case);
    } catch (err) { notify(err.message, "error"); } finally { setBusy(false); }
  }
  return <form className="form-card" onSubmit={submit}>
    <div className="form-heading"><div><span className="eyebrow">START AN INVESTIGATION</span><h2>What did you lose?</h2><p>Describe it naturally. You can add a photo if you have one.</p></div><span className="step-badge">01 / LOST</span></div>
    <div className="form-grid">
      <Field label="Item name"><input value={form.itemName} onChange={e=>change("itemName",e.target.value)} placeholder="e.g. Blue water bottle" required/></Field>
      <Field label="Category"><select value={form.category} onChange={e=>change("category",e.target.value)}>{["Electronics","Wallet / Bag","ID / Cards","Clothing","Bottle","Books / Stationery","Keys","Jewellery","Other"].map(x=><option key={x}>{x}</option>)}</select></Field>
      <Field label="Colour"><input value={form.color} onChange={e=>change("color",e.target.value)} placeholder="e.g. Navy blue"/></Field>
      <Field label="Brand or label"><input value={form.brand} onChange={e=>change("brand",e.target.value)} placeholder="If known"/></Field>
      <Field label="Description" wide><textarea value={form.description} onChange={e=>change("description",e.target.value)} placeholder="Describe marks, stickers, shape, material or anything distinctive..." required/></Field>
      <Field label="Upload reference photo" wide><FilePicker file={file} setFile={setFile}/></Field>
      <Field label="Where did you last see it?"><input value={form.location} onChange={e=>change("location",e.target.value)} placeholder="e.g. Room 204" required/></Field>
      <Field label="Date lost"><input type="date" value={form.dateLost} onChange={e=>change("dateLost",e.target.value)}/></Field>
      <Field label="Approximate time"><input type="time" value={form.timeLost} onChange={e=>change("timeLost",e.target.value)}/></Field>
      <Field label="Your name"><input value={form.name} onChange={e=>change("name",e.target.value)} placeholder="Your name"/></Field>
      <Field label="Contact (email or phone)"><input value={form.contact} onChange={e=>change("contact",e.target.value)} placeholder="Used to find your cases" required/></Field>
    </div>
    <div className="privacy-note"><LockKeyhole size={16}/> Your report is private. Found-item details are never shown in a public gallery.</div>
    <button className="primary full" disabled={busy}>{busy ? "Creating investigation…" : "Create case & investigate"} <ArrowRight size={17}/></button>
  </form>;
}

function FoundForm({ notify, done }) {
  const [form, setForm] = useState({ itemName:"", category:"Other", color:"", description:"", brand:"", privateDetails:"", foundLocation:"", heldAt:"", collectionPoint:"", dateFound:new Date().toISOString().slice(0,10), timeFound:"", finderName:"", contact:"" });
  const [file,setFile] = useState(null); const [busy,setBusy] = useState(false);
  const change=(k,v)=>setForm(p=>({...p,[k]:v}));
  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try {
      if (!form.itemName || !form.description || !form.foundLocation || !form.heldAt || !form.privateDetails) throw new Error("Complete the item, description, found location, custody location and private identifying details.");
      const result=await api.createFound({...form,image:file});
      notify(`Found item securely recorded. ${result.rematched || 0} open case(s) re-investigated.`, "success");
      done();
    } catch(err){notify(err.message,"error");} finally{setBusy(false);}
  }
  return <form className="form-card" onSubmit={submit}>
    <div className="form-heading"><div><span className="eyebrow">CONTRIBUTE EVIDENCE</span><h2>Report a found item</h2><p>Record enough detail to help its owner prove it belongs to them.</p></div><span className="step-badge">02 / FOUND</span></div>
    <div className="form-grid">
      <Field label="Item name"><input value={form.itemName} onChange={e=>change("itemName",e.target.value)} placeholder="e.g. Blue water bottle" required/></Field>
      <Field label="Category"><select value={form.category} onChange={e=>change("category",e.target.value)}>{["Electronics","Wallet / Bag","ID / Cards","Clothing","Bottle","Books / Stationery","Keys","Jewellery","Other"].map(x=><option key={x}>{x}</option>)}</select></Field>
      <Field label="Colour"><input value={form.color} onChange={e=>change("color",e.target.value)} placeholder="e.g. Blue"/></Field>
      <Field label="Brand or label"><input value={form.brand} onChange={e=>change("brand",e.target.value)} placeholder="If visible"/></Field>
      <Field label="Description" wide><textarea value={form.description} onChange={e=>change("description",e.target.value)} placeholder="Describe what is visible without revealing every private detail..." required/></Field>
      <Field label="Item photograph" wide><FilePicker file={file} setFile={setFile}/></Field>
      <Field label="Private identifying details" wide hint="Only used to generate ownership questions. Never shown to claimants."><textarea value={form.privateDetails} onChange={e=>change("privateDetails",e.target.value)} placeholder="Example: small star sticker on the base; dent near the lid..." required/></Field>
      <Field label="Where was it found?"><input value={form.foundLocation} onChange={e=>change("foundLocation",e.target.value)} placeholder="e.g. Room 204" required/></Field>
      <Field label="Where is it currently kept?"><input value={form.heldAt} onChange={e=>change("heldAt",e.target.value)} placeholder="e.g. Security office" required/></Field>
      <Field label="Where can the owner collect it?" hint="Kept private until ownership is verified."><input value={form.collectionPoint} onChange={e=>change("collectionPoint",e.target.value)} placeholder="e.g. Site Access Desk, Level 1"/></Field>
      <Field label="Date found"><input type="date" value={form.dateFound} onChange={e=>change("dateFound",e.target.value)}/></Field>
      <Field label="Time found"><input type="time" value={form.timeFound} onChange={e=>change("timeFound",e.target.value)}/></Field>
      <Field label="Finder name"><input value={form.finderName} onChange={e=>change("finderName",e.target.value)} placeholder="Your name"/></Field>
      <Field label="Finder contact"><input value={form.contact} onChange={e=>change("contact",e.target.value)} placeholder="Email or phone"/></Field>
    </div>
    <div className="privacy-note"><ShieldCheck size={16}/> The photograph and private details are stored for investigation. Ordinary users cannot browse found records.</div>
    <button className="primary full" disabled={busy}>{busy?"Securing found-item report…":"Submit found item"} <ArrowRight size={17}/></button>
  </form>;
}

function CaseResult({ item, onBack, notify }) {
  const [answer,setAnswer]=useState(""); const [details,setDetails]=useState(item); const [busy,setBusy]=useState(false);
  useEffect(()=>{api.caseDetails(item.id).then(setDetails).catch(()=>{});},[item.id]);
  async function investigate(){setBusy(true);try{const r=await api.investigate(item.id);setDetails(r.case);notify("Investigation completed.", "success");}catch(e){notify(e.message,"error");}finally{setBusy(false);}}
  async function verify(){setBusy(true);try{const r=await api.verify(item.id,answer);setDetails(r.case);setAnswer("");notify(r.message,r.success?"success":"info");}catch(e){notify(e.message,"error");}finally{setBusy(false);}}
  const matches=details.matches||[];
  return <section className="case-view">
    <button className="back-link" onClick={onBack}>← Back</button>
    <div className="case-title"><div><span className="eyebrow">INVESTIGATION FILE</span><h2>{details.caseNumber || details.id}</h2><p>{details.itemName} · {details.status?.replaceAll("_"," ")}</p></div><span className="status-pill">{details.status?.replaceAll("_"," ")}</span></div>
    <div className="timeline">
      {(details.timeline||[]).map((ev,i)=><div className="timeline-row" key={i}><span className="timeline-dot"/><div><b>{ev.title}</b><p>{ev.detail}</p><small>{fmt(ev.at)}</small></div></div>)}
    </div>
    <div className="section-head"><div><span className="eyebrow">DETECTIVE FINDINGS</span><h3>Potential matches</h3></div><button className="secondary" onClick={investigate} disabled={busy}><RefreshCw size={15}/> Investigate again</button></div>
    {matches.length ? matches.map(m=><div className="match-card" key={m.foundId}><div className="match-top"><div><span className="match-label">POTENTIAL MATCH</span><h3>{m.itemName}</h3></div><strong>{m.score}%<small> evidence score</small></strong></div><p>{m.reason}</p><div className="evidence">{(m.evidence||[]).map((x,i)=><span key={i}>{x}</span>)}</div>{m.claimStatus==="VERIFICATION_PENDING" && <div className="verify-box"><h4>Ownership check</h4><p>{m.question || "Answer the question sent by the verification agent."}</p><input value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Your answer"/><button className="primary" onClick={verify} disabled={busy||!answer.trim()}>Submit answer</button></div>}</div>) : <div className="empty-state"><FileSearch size={28}/><h3>No potential match yet</h3><p>Your case remains open. New found-item reports will trigger another investigation.</p></div>}
  </section>;
}

function MyCases({ notify, openCase }) {
  const [contact,setContact]=useState(initialContact); const [items,setItems]=useState([]); const [busy,setBusy]=useState(false);
  async function search(e){e.preventDefault();setBusy(true);try{const r=await api.myCases(contact);setItems(r.cases);localStorage.setItem("lfd_contact",contact);}catch(err){notify(err.message,"error");}finally{setBusy(false);}}
  return <section className="form-card"><div className="form-heading"><div><span className="eyebrow">YOUR INVESTIGATIONS</span><h2>Track my cases</h2><p>Enter the contact used when you submitted your lost-item report.</p></div></div><form className="inline-form" onSubmit={search}><input value={contact} onChange={e=>setContact(e.target.value)} placeholder="Email or phone number"/><button className="primary" disabled={busy}>Find cases <Search size={16}/></button></form>
    {items.map(c=><button className="case-list-item" key={c.id} onClick={()=>openCase(c)}><span className="case-icon"><Package/></span><span><b>{c.itemName}</b><small>{c.caseNumber} · {c.status?.replaceAll("_"," ")}</small></span><ChevronRight/></button>)}
    {!items.length&&<div className="empty-state compact"><ClipboardList/><p>Look up your open and previous investigations.</p></div>}
  </section>;
}

function Admin({ notify }) {
  const [token,setToken]=useState(sessionStorage.getItem("lfd_admin")||""); const [authed,setAuthed]=useState(false); const [data,setData]=useState(null);
  async function login(e){e.preventDefault();try{await api.adminLogin(token);sessionStorage.setItem("lfd_admin",token);setAuthed(true);const d=await api.adminData(token);setData(d);}catch(err){notify(err.message,"error");}}
  async function decide(id,decision){try{await api.adminDecision(token,id,decision);setData(await api.adminData(token));notify(`Claim ${decision.toLowerCase()}.`,"success");}catch(e){notify(e.message,"error");}}
  useEffect(()=>{if(token&&sessionStorage.getItem("lfd_admin")===token)login({preventDefault:()=>{}});},[]);
  if(!authed)return <form className="form-card narrow" onSubmit={login}><span className="eyebrow">RESTRICTED ACCESS</span><h2>Administrator sign in</h2><p>Use the admin token configured on the server.</p><Field label="Admin token"><input type="password" value={token} onChange={e=>setToken(e.target.value)}/></Field><button className="primary full">Access admin console</button></form>;
  return <section className="admin-panel"><div className="stats">{Object.entries(data?.stats||{}).map(([k,v])=><div className="stat" key={k}><small>{k.replaceAll("_"," ")}</small><b>{v}</b></div>)}</div><div className="section-head"><div><span className="eyebrow">REVIEW QUEUE</span><h2>Claims awaiting decision</h2></div><button className="secondary" onClick={()=>api.adminData(token).then(setData)}><RefreshCw size={15}/> Refresh</button></div>{(data?.claims||[]).map(c=><div className="claim-row" key={c.id}><div><b>{c.itemName}</b><p>{c.caseNumber} · claimant {c.claimantContact}</p><small>Verification: {c.verificationStatus}</small></div><div className="actions"><button className="secondary" onClick={()=>decide(c.id,"REJECTED")}>Reject</button><button className="primary" onClick={()=>decide(c.id,"APPROVED")}>Approve handover</button></div></div>)}</section>;
}

export default function App(){
  const [page,setPage]=useState("home"); const [notice,setNotice]=useState(null); const [activeCase,setActiveCase]=useState(null);
  const notify=(message,type="info")=>{setNotice({message,type});window.scrollTo({top:0,behavior:"smooth"});};
  const openCase=c=>{setActiveCase(c);setPage("case");};
  return <div className="app-shell"><Header page={page} setPage={setPage}/><main>
    <Notice notice={notice} clear={()=>setNotice(null)}/>
    {page==="home"&&<><section className="hero"><div className="hero-copy"><span className="eyebrow"><Sparkles size={14}/> PRIVACY-FIRST AI INVESTIGATION</span><h1>Lost something?<br/><em>Let us investigate.</em></h1><p>You describe what you've lost. Our AI detective searches the private archive, finds potential matches and helps verify ownership.</p><div className="hero-actions"><button className="primary" onClick={()=>setPage("lost")}>I lost something <ArrowRight size={17}/></button><button className="secondary" onClick={()=>setPage("found")}>I found something <Plus size={17}/></button></div><div className="trust-row"><span><LockKeyhole size={14}/> Private archive</span><span><Fingerprint size={14}/> Evidence-led matching</span><span><ShieldCheck size={14}/> Verified recovery</span></div></div><div className="hero-visual"><div className="orb"><Fingerprint size={92}/></div><div className="scan-line"/><div className="floating-card card-a"><span className="pulse"/> DETECTIVE ONLINE <b>Investigating</b></div><div className="floating-card card-b"><Search size={16}/> Private archive <b>Protected</b></div><div className="visual-grid"/></div></section><section className="how"><div><span className="eyebrow">HOW IT WORKS</span><h2>Three steps.<br/>One less thing to worry about.</h2></div><div className="how-grid"><article><span>01</span><MessageCircle/><h3>Tell us what you lost</h3><p>Describe your item in your own words. Add a reference photo if available.</p></article><article><span>02</span><FileSearch/><h3>AI investigates</h3><p>Specialised agents search private reports and explain potential evidence.</p></article><article><span>03</span><ShieldCheck/><h3>Verify & recover</h3><p>Answer private ownership questions. An authorised person coordinates handover.</p></article></div></section></>}
    {page==="lost"&&<LostForm notify={notify} done={openCase}/>}
    {page==="found"&&<FoundForm notify={notify} done={()=>setPage("home")}/>}
    {page==="cases"&&<MyCases notify={notify} openCase={openCase}/>}
    {page==="case"&&activeCase&&<CaseResult item={activeCase} onBack={()=>setPage("cases")} notify={notify}/>}
    {page==="admin"&&<Admin notify={notify}/>}
  </main><footer><div className="brand"><span className="brand-icon"><Fingerprint size={18}/></span>Lost & Found <b>Detective</b></div><span>Private by design · Evidence before handover</span></footer></div>;
}