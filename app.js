"use strict";
/* The Vice Key: shared behaviour for every page. */
const BUSINESS_PHONE = "17867890902"; // the business line, digits with country code, e.g. 13055550123. Empty hides the call and text buttons.
const WHATSAPP_NUMBER = BUSINESS_PHONE;
const LIVE_HOST = /(^|\.)thevicekey\.com$/i.test(location.hostname); // on the real domain every page loads normally
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const el = (t, p={}, kids=[]) => { const e=document.createElement(t); for (const k in p){ if(k==="text") e.textContent=p[k]; else if(k in e) e[k]=p[k]; else e.setAttribute(k,p[k]); } kids.forEach(c=>e.append(c)); return e; };
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;

/* ---------- shared markup: action bar, inquiry dialog, team view ---------- */
document.body.insertAdjacentHTML("beforeend", `
<aside class="bar" aria-label="Quick actions"><button class="btn" data-open>Request the Key</button>
<a class="btn wa" data-call hidden href="#" aria-label="Call us"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.800.7 2.700a2 2 0 0 1-.5 2.100L8 9.800a16 16 0 0 0 6 6l1.300-1.300a2 2 0 0 1 2.100-.5c.9.3 1.800.6 2.700.7a2 2 0 0 1 1.700 2z"/></svg></a></aside>
<div class="sheet-bg" id="sheetBg"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shTitle">
<header><div class="prog" id="prog"><i></i><i></i><i></i><span id="progTxt">Step 1 of 3</span></div><button class="x" id="shClose" aria-label="Close request form">✕</button></header>
<ul id="ctx" class="ctx" aria-label="Your selections"></ul>
<form id="f" novalidate>
<div data-step="1"><h2 id="shTitle" tabindex="-1">What should the key open?</h2>
<fieldset class="field"><legend>Pick anything that applies</legend><div class="chips" id="needs"></div></fieldset>
<fieldset class="field"><legend>When are you coming?</legend><div class="chips" id="whenMode"><button type="button" class="chip" data-mode="dates" aria-pressed="true">I have dates</button><button type="button" class="chip" data-mode="month" aria-pressed="false">Roughly a month</button></div>
<div class="two" id="datesBox"><label for="dFrom">Arriving<input class="inp" type="date" id="dFrom"></label><label for="dTo">Leaving<input class="inp" type="date" id="dTo"></label></div>
<label for="dMonth" class="sr">Month</label><select class="inp" id="dMonth" hidden></select>
<label class="check" for="dFlex"><input type="checkbox" id="dFlex"> My dates are flexible</label></fieldset>
<div class="field" role="group" aria-labelledby="fgLab"><span class="lab" id="fgLab" style="color:var(--bone);letter-spacing:0;text-transform:none;font-size:.96rem">How many of you?</span><div class="stepper"><button type="button" id="fgMinus" aria-label="One fewer guest">−</button><output id="fgOut" aria-live="polite">2</output><button type="button" id="fgPlus" aria-label="One more guest">+</button></div></div></div>
<div data-step="2" hidden><h2 tabindex="-1">Whose name goes on it?</h2>
<div class="field"><label for="fName">Your name (required)</label><input class="inp" id="fName" autocomplete="name" aria-required="true" aria-describedby="err"></div>
<fieldset class="field"><legend>Best way to reach you</legend><div class="chips" id="method"></div>
<label for="fContact" id="fContactLab">Mobile number with country code (required)</label><input class="inp" id="fContact" aria-required="true" aria-describedby="err"></fieldset>
<fieldset class="field"><legend>Estimated total group budget in US dollars (optional)</legend><div class="chips" id="budget"></div></fieldset></div>
<div data-step="3" hidden><h2 tabindex="-1">What would make this trip?</h2>
<div class="field"><label for="fNote">Anything we should know (optional)</label><p class="hint" id="noteHint">Music, crowd, mood, a surprise, anything you want handled.</p><textarea class="inp" id="fNote" aria-describedby="noteHint"></textarea></div></div>
<div data-step="done" hidden role="status"><p class="kicker">Request received</p><h2 tabindex="-1" style="margin-bottom:8px">Consider it started, <span id="okName"></span>.</h2>
<p class="ref" id="okRef"></p><p id="okText" style="margin:12px 0 22px;color:var(--mute)"></p>
<div class="acts"><button type="button" class="btn" id="okClose">Done</button></div></div>
<p class="err" id="err" role="alert"></p>
<div class="acts" id="acts"><button type="button" class="btn ghost" id="back">Back</button><button type="submit" class="btn" id="next">Continue</button></div>
<p style="text-align:center;margin-top:16px" id="waAlt" hidden>Prefer to talk? <a data-call href="#">Call</a>, <a data-text href="#">text</a> or <a data-wa href="#">WhatsApp us</a>.</p>
</form></div></div>
<div id="team"><div class="wrap"><p><a href="index.html">Back to the site</a></p>
<p class="kicker" style="margin-top:20px">Private · team only</p><h1 style="font-size:2.6rem">Lead tracker</h1><p id="tState" style="color:var(--mute);margin-top:8px" role="status">Loading leads…</p>
<div class="tiles" id="tiles"></div>
<div style="display:flex;flex-wrap:wrap;gap:12px 24px;align-items:end"><label for="split" style="display:grid;gap:6px;font-size:.9rem;color:var(--mute)">Our share of commission, %<input class="inp" id="split" type="number" min="0" max="100" step="1" style="width:130px"></label><p style="color:var(--mute);font-size:.92rem" id="waCount"></p></div>
<div id="leadList"></div></div></div>
<div class="sr" id="live" aria-live="polite"></div>`);

const NEEDS = ["The whole trip","A place to stay","Yacht or boat day","Dinner or a table","A night out","Cars or transfers","A big-weekend arrival","Something private"];
const METHODS = [["Text message","Mobile number with country code (required)","tel"],["WhatsApp","WhatsApp number (required)","tel"],["Phone call","Phone number (required)","tel"],["Email","Email address (required)","email"]];
const BUDGETS = ["Under $5k","$5k to $15k","$15k to $50k","$50k and up","I’d like guidance"];
const S = {needs:new Set(["The whole trip"]), context:[], group:2, mode:"dates", method:"Text message", budget:"", step:1};
const SRC = (() => { const q=new URLSearchParams(location.search); let ref=""; try{ ref=document.referrer?new URL(document.referrer).hostname:""; }catch(e){}
  const h=location.hash.slice(1), tag=h.startsWith("from-")?h.slice(5):"";
  return {source:q.get("utm_source")||tag||ref||"direct", medium:q.get("utm_medium")||"", campaign:q.get("utm_campaign")||"", referrer:ref}; })();
const mainEl = () => $("main"), pageName = () => (mainEl()&&mainEl().dataset.page)||"Home";

function chips(box, items, isOn, onPick){ box.textContent=""; items.forEach(it=>{ const b=el("button",{type:"button",className:"chip",text:it}); b.setAttribute("aria-pressed",isOn(it)); b.onclick=()=>{ onPick(it); $$(".chip",box).forEach((c,i)=>c.setAttribute("aria-pressed",isOn(items[i]))); }; box.append(b); }); }

/* ---------- focus handling for the two overlays ---------- */
const FOCUSABLE='a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
function trap(box){ box.addEventListener("keydown",e=>{ if(e.key!=="Tab") return; const f=$$(FOCUSABLE,box).filter(x=>x.offsetParent!==null); if(!f.length) return;
  const a=f[0], z=f[f.length-1]; if(e.shiftKey&&document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&document.activeElement===z){ e.preventDefault(); a.focus(); } }); }
function background(off){ $$(".hd,main,footer,.bar").forEach(n=>{ n.inert=off; }); }
let lastFocus=null;

/* ---------- inquiry dialog ---------- */
const bg=$("#sheetBg"); trap(bg);
function openSheet(pre={}){ closeMenu(true); if(pre.needs) S.needs=new Set(pre.needs); S.context=pre.context||[]; if(pre.group) S.group=pre.group; if(pre.guest) $("#fName").value=pre.guest;
  lastFocus=document.activeElement; S.step=1; renderSheet(); bg.classList.add("on"); background(true); stepFocus(); }
function closeSheet(){ if(!bg.classList.contains("on")) return; bg.classList.remove("on"); background(false); if(lastFocus&&lastFocus.focus) lastFocus.focus(); }
$("#shClose").onclick=closeSheet; $("#okClose").onclick=closeSheet; bg.addEventListener("pointerdown",e=>{ if(e.target===bg) closeSheet(); });
const mSel=$("#dMonth"); (()=>{ const d=new Date(); d.setDate(1); for(let i=0;i<14;i++){ mSel.append(el("option",{text:d.toLocaleString("en-US",{month:"long",year:"numeric"})})); d.setMonth(d.getMonth()+1); } })();
$$("#whenMode .chip").forEach(b=>b.onclick=()=>{ S.mode=b.dataset.mode; $$("#whenMode .chip").forEach(c=>c.setAttribute("aria-pressed",c===b)); $("#datesBox").hidden=S.mode!=="dates"; mSel.hidden=S.mode!=="month"; });
const setFG=n=>{ S.group=Math.max(1,Math.min(80,n)); $("#fgOut").textContent=S.group; };
$("#fgMinus").onclick=()=>setFG(S.group-1); $("#fgPlus").onclick=()=>setFG(S.group+1);
function setMethod(m){ S.method=m; const row=METHODS.find(x=>x[0]===m), c=$("#fContact"); $("#fContactLab").textContent=row[1]; c.type=row[2]; c.autocomplete=row[2]; c.inputMode=row[2]==="tel"?"tel":"email"; }
function renderSheet(){ chips($("#needs"), NEEDS, n=>S.needs.has(n), n=>{ S.needs.has(n)?S.needs.delete(n):S.needs.add(n); });
  chips($("#method"), METHODS.map(m=>m[0]), m=>S.method===m, setMethod); setMethod(S.method);
  chips($("#budget"), BUDGETS, b=>S.budget===b, b=>{ S.budget=S.budget===b?"":b; }); setFG(S.group);
  const cx=$("#ctx"); cx.textContent=""; ctxList().forEach(t=>cx.append(el("li",{text:t}))); cx.hidden=!cx.children.length; showStep(); }
const ctxList=()=>{ const p=pageName(); return [...(p!=="Home"?[p]:[]),...S.context].filter((v,i,a)=>v&&a.indexOf(v)===i); };
function showStep(){ $$("#f [data-step]").forEach(d=>d.hidden=String(S.step)!==d.dataset.step); const done=S.step==="done";
  $$("#prog i").forEach((i,j)=>i.classList.toggle("on",done||j<S.step)); $("#progTxt").textContent=done?"Sent":"Step "+S.step+" of 3";
  $("#acts").hidden=done; $("#waAlt").hidden=done||!BUSINESS_PHONE; if(done) $("#ctx").hidden=true;
  $("#back").hidden=S.step===1; $("#next").textContent=S.step===3?"Send my request":"Continue"; $("#next").disabled=false; setErr(""); }
function stepFocus(){ const h=$('#f [data-step="'+S.step+'"] h2'); if(h) h.focus(); $(".sheet").scrollTop=0; }
function setErr(msg, field){ $("#err").textContent=msg; $$("#f [aria-invalid]").forEach(n=>n.removeAttribute("aria-invalid")); if(field){ field.setAttribute("aria-invalid","true"); field.focus(); } }
$("#back").onclick=()=>{ S.step--; showStep(); stepFocus(); };
function whenText(){ let w=""; if(S.mode==="dates"){ const a=$("#dFrom").value,b=$("#dTo").value; w=a&&b?a+" to "+b:(a||b||""); } else w=mSel.value; if($("#dFlex").checked) w=w?w+" (flexible)":"Flexible dates"; return w; }
function collect(){ return {page:pageName(), services:[...S.needs], selections:ctxList(), dates:whenText(), flexible:$("#dFlex").checked, groupSize:S.group,
  name:$("#fName").value.trim(), contactMethod:S.method, contact:$("#fContact").value.trim(), budget:S.budget, note:$("#fNote").value.trim()}; }
function waText(id){ const d=collect(), open=bg.classList.contains("on"), L=["Hi, I’d like The Vice Key to plan Miami for me."];
  if(d.selections.length) L.push("Interested in: "+d.selections.join(", ")); if(open||id){ if(d.services.length) L.push("Looking for: "+d.services.join(", ")); if(d.dates) L.push("When: "+d.dates); L.push("Group size: "+d.groupSize); }
  if(d.budget) L.push("Budget: "+d.budget); if(d.note) L.push("Notes: "+d.note); if(d.name) L.push("Name: "+d.name); if(id) L.push("Reference: "+id); return L.join("\n"); }
const waUrl=id=>"https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent(waText(id));

/* ---------- data ---------- */
const hasClaude=!!(window.claude&&window.claude.use);
const dbP=hasClaude?window.claude.use("db"):Promise.resolve(null), userP=hasClaude?window.claude.use("user"):Promise.resolve(null);
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),ms))]);
const newId=()=>{ const d=new Date(), p=n=>String(n).padStart(2,"0"), A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let r=""; for(let i=0;i<4;i++) r+=A[Math.floor(Math.random()*A.length)]; return "VK-"+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+"-"+r; };
const LEAD_EMAIL = "thevicekey@gmail.com"; // where inquiries are emailed on the live site
async function emailLead(lead){ const body={_subject:"New Vice Key request "+lead.id+" ("+lead.name+")",_template:"table",_captcha:"false"};
  const lab={id:"Reference",name:"Name",contactMethod:"Contact by",contact:"Contact",page:"Sent from page",selections:"Selections",services:"Looking for",dates:"When",groupSize:"Group size",budget:"Budget",note:"Notes",source:"Source",campaign:"Campaign",medium:"Medium",referrer:"Referrer",createdAt:"Received"};
  for(const k in lab){ const v=lead[k]; body[lab[k]]=Array.isArray(v)?v.join(", "):(v==null?"":String(v)); }
  const r=await withTimeout(fetch("https://formsubmit.co/ajax/"+LEAD_EMAIL,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(body)}),15000);
  const d=await r.json().catch(()=>({})); if(!r.ok||String(d.success)!=="true") throw new Error("not sent"); }
async function saveLead(lead){ if(!hasClaude) return emailLead(lead); const db=await withTimeout(dbP,12000); if(!db) throw new Error("no store"); await withTimeout(db.collection("leads").doc(lead.id).set(lead),15000); }
async function logWaClick(){ try{ const db=await withTimeout(dbP,8000); if(!db) return; await db.collection("waclicks").add({at:new Date().toISOString(),source:SRC.source,campaign:SRC.campaign,page:pageName()}); }catch(e){} }
$("#f").addEventListener("submit", async e=>{ e.preventDefault();
  if(S.step===1){ if(!S.needs.size) return setErr("Pick at least one thing for us to open."); if(!whenText()) return setErr("Add your dates or a month, or tick “My dates are flexible”.", S.mode==="dates"?$("#dFrom"):mSel); S.step=2; showStep(); stepFocus(); return; }
  if(S.step===2){ const n=$("#fName"), c=$("#fContact"); if(!n.value.trim()) return setErr("Enter your name so we know who to ask for.", n);
    if(!c.value.trim()) return setErr("Enter your "+(S.method==="Email"?"email address":"number")+" so we can reply.", c);
    if(S.method==="Email"&&!/^\S+@\S+\.\S+$/.test(c.value.trim())) return setErr("That email address looks incomplete. Check it and try again.", c);
    if(S.method!=="Email"&&c.value.replace(/\D/g,"").length<7) return setErr("That number looks too short. Include the country code.", c);
    S.step=3; showStep(); stepFocus(); return; }
  const btn=$("#next"); btn.disabled=true; btn.textContent="Saving…";
  const lead=Object.assign(collect(),{id:newId(),createdAt:new Date().toISOString(),status:"new",bookingValue:0,commissionReceived:0},SRC);
  try{ await saveLead(lead); try{ window.gtag&&gtag("event","generate_lead",{lead_id:lead.id,page:pageName(),contact_method:lead.method||""}); }catch(_){} $("#okName").textContent=lead.name.split(" ")[0]; $("#okRef").textContent=lead.id;
    $("#okText").textContent="Your request is with The Vice Key team. Expect a reply by "+lead.contactMethod.toLowerCase()+" at "+lead.contact+". Quote the reference above if you message us.";
    S.step="done"; showStep(); stepFocus(); }
  catch(x){ btn.disabled=false; btn.textContent="Send my request"; setErr("We couldn’t save your request just now. Try again in a moment."); }
});

/* ---------- menu ---------- */
const menu=$("#menu"), menuB=$("#menuB"); if(menu) trap(menu);
function openMenu(){ lastFocus=menuB; menu.classList.add("on"); menuB.setAttribute("aria-expanded","true"); background(true); $("#menuX").focus(); }
function closeMenu(quiet){ if(!menu||!menu.classList.contains("on")) return; menu.classList.remove("on"); menuB.setAttribute("aria-expanded","false"); background(false); if(!quiet) menuB.focus(); }
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ if(bg.classList.contains("on")) closeSheet(); else closeMenu(); } });

/* ---------- clicks ---------- */
document.addEventListener("click", e=>{
  const o=e.target.closest("[data-open]"); if(o){ e.preventDefault(); openSheet({needs:o.dataset.need?[o.dataset.need]:undefined, context:o.dataset.ctx?[o.dataset.ctx]:[]}); return; }
  const w=e.target.closest("[data-call],[data-text],[data-wa]"); if(w){ logWaClick(); return; }
  if(e.target.closest("#menuB")) return openMenu(); if(e.target.closest("#menuX")) return closeMenu();
  const mq=e.target.closest(".mq-b"); if(mq){ const on=mq.parentElement.classList.toggle("paused"); mq.setAttribute("aria-pressed",on); mq.textContent=on?"Play":"Pause"; return; }
  const a=e.target.closest("a[href]"); if(!a||LIVE_HOST) return; const h=a.getAttribute("href");
  if(/^[a-z0-9-]+\.html$/.test(h)){ e.preventDefault(); closeMenu(true); go(h.replace(".html","")); }
});

/* ---------- page-to-page inside the preview (the real domain uses normal links) ---------- */
let current=(location.pathname.split("/").pop()||"index.html").replace(".html","")||"index", pagesP=null;
if(!/^[a-z0-9-]+$/.test(current)) current="index";
function pages(){ if(!pagesP) pagesP=new Promise(res=>{ if(window.VK_PAGES) return res(window.VK_PAGES); const s=document.createElement("script"); s.src="pages.js"; s.onload=()=>res(window.VK_PAGES||null); s.onerror=()=>res(null); document.head.append(s); }); return pagesP; }
async function load(slug, push){ let p=null; try{ p=((await pages())||{})[slug]||null; }catch(x){}
  if(!p){ try{ const r=await fetch(slug+".html"); if(r.ok){ const doc=new DOMParser().parseFromString(await r.text(),"text/html"), nm=doc.querySelector("main"); if(nm) p={title:doc.title,name:nm.dataset.page||"",main:nm.innerHTML}; } }catch(x){} }
  if(!p) return; const m=mainEl(); m.innerHTML=p.main; m.dataset.page=p.name; document.title=p.title; current=slug; phoneLinks(m); init(m); marks();
  scrollTo(0,0); m.focus({preventScroll:true}); $("#live").textContent=p.title; if(push) location.hash=slug==="index"?"":slug; }
function go(slug){ load(slug,true); }
function marks(){ $$(".hd nav a,.menu a,footer a").forEach(a=>{ a.getAttribute("href")===current+".html"?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"); }); }
function route(){ const h=location.hash.slice(1), team=h==="leads"&&canEdit; $("#team").style.display=team?"block":"none"; $$("main,.hd,footer,.bar").forEach(n=>n.style.display=team?"none":""); if(team){ startTracker(); scrollTo(0,0); return; }
  if(LIVE_HOST||h==="leads"||h==="main"||h.startsWith("from-")) return; const want=h||(current==="index"?"index":current); if(h&&/^[a-z0-9-]+$/.test(want)&&want!==current) load(want,false); else if(!h&&current!=="index"&&location.pathname.endsWith("index.html")) load("index",false); }
addEventListener("hashchange",route);

/* ---------- per-page widgets ---------- */
function init(root){
  $$("[data-quick]",root).forEach(q=>{ const cfg=JSON.parse(q.dataset.quick), st={}; const h=el("h2"); h.innerHTML=cfg.title; h.style.fontSize="2rem"; q.textContent=""; q.append(h);
    cfg.fields.forEach((f,i)=>{ const id="q"+i+Math.random().toString(36).slice(2,7);
      if(f.t==="step"){ st[i]=f.d; const out=el("output",{text:String(f.d)}); out.setAttribute("aria-live","polite");
        const mk=(t,dv,lab)=>{ const b=el("button",{type:"button",text:t}); b.setAttribute("aria-label",lab+" ("+f.l+")"); b.onclick=()=>{ st[i]=Math.max(1,Math.min(80,st[i]+dv)); out.textContent=st[i]; }; return b; };
        const row=el("div",{className:"q-row",role:"group"},[el("span",{className:"lab",id,text:f.l}),el("div",{className:"stepper"},[mk("−",-1,"One fewer"),out,mk("+",1,"One more")])]); row.setAttribute("aria-labelledby",id); q.append(row); }
      else { st[i]=f.m?new Set():f.o[0]; const box=el("div",{className:"chips"}); chips(box,f.o,o=>f.m?st[i].has(o):st[i]===o,o=>{ if(f.m){ st[i].has(o)?st[i].delete(o):st[i].add(o); } else st[i]=o; });
        q.append(el("fieldset",{className:"q-row"},[el("legend",{className:"lab",text:f.l+(f.m?" (pick any)":"")}),box])); } });
    const goB=el("button",{type:"button",className:"btn",text:cfg.cta||"Request this"}); goB.onclick=()=>{ const ctx=[]; let group;
      cfg.fields.forEach((f,i)=>{ if(f.t==="step"){ if(f.g) group=st[i]; else ctx.push(f.l+": "+st[i]); } else { const v=f.m?[...st[i]].join(", "):st[i]; if(v) ctx.push(f.l+": "+v); } });
      openSheet({needs:[cfg.need],context:ctx,group}); }; q.append(goB); });
  const kc=$(".kc",root); if(kc){ const inp=$("#kcName",root), nm=$(".nm",kc); inp.oninput=()=>{ nm.textContent=inp.value.trim()||"Your name here"; };
    $("#kcGo",root).onclick=()=>openSheet({guest:inp.value.trim()});
    if(fine){ const stg=kc.parentElement; stg.onpointermove=e=>{ const r=stg.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5; kc.style.setProperty("--ry",x*30+"deg"); kc.style.setProperty("--rx",-y*22+"deg"); kc.style.setProperty("--sh",x*60+"%"); };
      stg.onpointerleave=()=>{ kc.style.removeProperty("--rx"); kc.style.removeProperty("--ry"); kc.style.removeProperty("--sh"); }; } }
}
function phoneLinks(root){ if(!BUSINESS_PHONE) return; const n="+"+BUSINESS_PHONE.replace(/\D/g,"");
  $$("[data-call]",root).forEach(a=>{ a.href="tel:"+n; a.hidden=false; }); $$("[data-text]",root).forEach(a=>{ a.href="sms:"+n; a.hidden=false; }); $$("[data-wa]",root).forEach(a=>{ a.href="https://wa.me/"+n.slice(1); a.target="_blank"; a.rel="noopener"; a.hidden=false; }); }
phoneLinks(document); init(document); marks();

/* ---------- team tracker ---------- */
const STATUSES=["new","contacted","quoted","booked","lost"]; let leads=[], splitPct=50, trackerOn=false, canEdit=false;
const usd=n=>"$"+Math.round(n||0).toLocaleString("en-US");
function renderLeads(){ const t=$("#tiles"); t.textContent=""; const booked=leads.filter(l=>l.status==="booked"), comm=leads.reduce((a,l)=>a+(+l.commissionReceived||0),0);
  [["New",leads.filter(l=>l.status==="new").length],["Booked",booked.length],["Booking value",usd(booked.reduce((a,l)=>a+(+l.bookingValue||0),0))],["Commission received",usd(comm)],["Payout due to us",usd(comm*splitPct/100)]].forEach(([a,b])=>t.append(el("div",{className:"tile"},[el("b",{text:String(b)}),el("span",{text:a})])));
  const box=$("#leadList"); box.textContent=""; $("#tState").textContent=leads.length?leads.length+" inquiries saved, newest first.":"No inquiries yet. Send one from the site and it appears here.";
  leads.forEach(l=>{ const sel=el("select",{className:"inp",id:"st-"+l.id,style:"width:auto;min-height:46px"}); sel.setAttribute("aria-label","Status for "+l.id);
    STATUSES.forEach(s=>sel.append(el("option",{value:s,text:s[0].toUpperCase()+s.slice(1),selected:s===l.status}))); sel.onchange=()=>patch(l.id,{status:sel.value});
    const dl=el("dl"); [["Guest",l.name],["Contact",(l.contactMethod||"")+" · "+(l.contact||"")],["From page",l.page],["Selections",(l.selections||[]).join(", ")],["Needs",(l.services||[]).join(", ")],["When",l.dates],["Group",l.groupSize],["Budget",l.budget],["Notes",l.note],["Source",[l.source,l.campaign,l.medium].filter(Boolean).join(" · ")],["Received",new Date(l.createdAt).toLocaleString()]]
      .forEach(([a,b])=>{ if(b!==""&&b!=null){ dl.append(el("dt",{text:a}),el("dd",{text:String(b)})); } });
    const num=(key,lab)=>{ const i=el("input",{className:"inp",type:"number",min:"0",step:"1",value:l[key]||"",id:key+"-"+l.id}); i.onchange=()=>patch(l.id,{[key]:Math.max(0,+i.value||0)}); return el("label",{},[lab,i]); };
    const card=el("article",{className:"lcard"},[el("div",{className:"top"},[el("span",{className:"id",text:l.id}),sel]),dl,el("div",{className:"money"},[num("bookingValue","Booking value, USD"),num("commissionReceived","Commission received, USD"),el("label",{},["Our payout",el("output",{text:usd((+l.commissionReceived||0)*splitPct/100)})])])]);
    card.dataset.s=l.status; box.append(card); }); }
async function patch(id,data){ try{ const db=await dbP; await db.collection("leads").doc(id).update(data); }catch(e){ $("#tState").textContent="That change did not save. Check your connection and try again."; } }
async function startTracker(){ if(trackerOn) return; trackerOn=true; const db=await dbP; if(!db){ $("#tState").textContent="The tracker can’t be reached from this view. Open the page signed in as the owner."; return; }
  const timer=setTimeout(()=>{ $("#tState").textContent="Leads can’t be reached yet. Still trying…"; },10000);
  db.collection("leads").onSnapshot(s=>{ if(!s.metadata.fromCache) clearTimeout(timer); leads=s.docs.map(d=>Object.assign({},d.data())).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))); renderLeads(); },()=>{ clearTimeout(timer); $("#tState").textContent="Leads could not be loaded. Reopen the page to try again."; });
  db.doc("config/tracker").onSnapshot(s=>{ if(s.exists&&typeof s.data().splitPct==="number") splitPct=s.data().splitPct; if(document.activeElement!==$("#split")) $("#split").value=splitPct; renderLeads(); },()=>{});
  db.collection("waclicks").onSnapshot(s=>{ $("#waCount").textContent=s.size+" call or text taps logged. A tap is not an inquiry until they actually reach you."; },()=>{});
  $("#split").onchange=async()=>{ splitPct=Math.max(0,Math.min(100,+$("#split").value||0)); renderLeads(); try{ await db.doc("config/tracker").set({splitPct}); }catch(e){} }; }
userP.then(async u=>{ canEdit=!!(u&&await u.canEdit()); $$(".teamLink").forEach(a=>a.hidden=!canEdit); route(); }).catch(()=>{});
route();

document.addEventListener("click",e=>{ const a=e.target.closest("a[href]"); if(!a||!window.gtag) return; const h=a.getAttribute("href"); const t=h.startsWith("tel:")?"call":h.startsWith("sms:")?"text":h.includes("wa.me/")?"whatsapp":h.startsWith("mailto:")?"email":""; if(t) gtag("event","contact_click",{method:t,page:pageName()}); });
