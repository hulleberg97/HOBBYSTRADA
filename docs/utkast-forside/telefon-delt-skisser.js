// Skisser: PC-oppsettet (tekst til venstre, vifte til høyre) på telefon. 1) i dag, 2) helt likt og nedskalert, 3) samme oppsett tilpasset telefon.
const { chromium, devices } = require("playwright");
const L = "http://localhost:3718";
const TEL = {viewport:{width:390,height:780},deviceScaleFactor:2.5,isMobile:true,hasTouch:true,userAgent:devices["iPhone 13"].userAgent,locale:"nb-NO"};
(async()=>{ const b=await chromium.launch();
 // PC-toppen som bilde, til den nedskalerte utgaven
 const pc=await b.newPage({viewport:{width:1440,height:860},deviceScaleFactor:2}); await pc.goto(L+"/",{waitUntil:"networkidle"}); await pc.waitForTimeout(600);
 const r=await pc.evaluate(()=>{const m=document.querySelector(".mag").getBoundingClientRect();return {x:0,y:m.top,width:1440,height:m.height}});
 const bilde=(await pc.screenshot({clip:r})).toString("base64"); await pc.close();
 const V={
  "0":{css:"",js:""},
  "1":{css:`.kun-mobil .fb-topp,.kun-mobil>.fs,.kun-mobil .fb-under{display:none!important}.ned{display:block;width:100%;height:auto}`,
       js:`const i=document.createElement("img");i.className="ned";i.src="data:image/png;base64,${bilde}";document.querySelector(".kun-mobil").prepend(i);`},
  "2":{css:`
    .delt{display:grid;grid-template-columns:minmax(0,.84fr) minmax(0,1.16fr);align-items:center;padding:10px 0 0 16px}
    .delt .fb-topp{text-align:left!important;padding:0!important;margin:0!important}
    .delt .fb-h1{font-size:30px!important;line-height:1.02!important;white-space:normal!important;text-align:left!important}
    .delt .fb-h1 .l{display:block;white-space:nowrap}
    .delt .fb-topp p{text-align:left!important;font-size:12.5px!important;line-height:1.35!important;margin-top:8px!important;max-width:150px}
    .delt .fb-under{padding:12px 6px 0 0!important;margin:0!important}
    .delt .fb-to{display:grid!important;grid-template-columns:1fr!important;gap:8px!important}
    .delt .fb-to a{height:40px!important;font-size:13px!important;padding-inline:10px!important;justify-content:center}
    .delt .h{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 9%,#000 100%);mask-image:linear-gradient(90deg,transparent 0,#000 9%,#000 100%)}
    .delt .fs{margin:0!important;max-width:none!important;--kw:138px!important;padding-bottom:6px!important}
    .kun-mobil>.fs-info{margin:8px 16px 0!important}`,
       js:`const k=document.querySelector(".kun-mobil"),t=k.querySelector(".fb-topp"),f=k.querySelector(":scope>.fs"),u=k.querySelector(".fb-under"),inf=f.querySelector(".fs-info");
           const d=document.createElement("div");d.className="delt";const v=document.createElement("div");v.className="v";const h=document.createElement("div");h.className="h";d.append(v,h);t.before(d);v.append(t,u);h.append(f);d.after(inf);
           t.querySelector(".fb-h1").innerHTML='<span class="l">Finn ditt</span><span class="l"><em class="mt-strek"><span>neste</span></em> kort</span>';window.dispatchEvent(new Event("resize"));`},
 };
 for (const [id,v] of Object.entries(V)) { const c=await b.newContext(TEL); const p=await c.newPage(); await p.goto(L+"/",{waitUntil:"networkidle"});
  if (v.css) await p.addStyleTag({content:v.css}); if (v.js) await p.evaluate(v.js); await p.waitForTimeout(700); await p.screenshot({path:`t-${id}.png`});
  console.log(id, JSON.stringify(await p.evaluate(()=>{const q=s=>document.querySelector(s)?.getBoundingClientRect();const f=document.querySelector(".kun-mobil button.h-10").getBoundingClientRect();const kn=[...document.querySelectorAll(".kun-mobil .fb-to a")].map(a=>Math.round(a.getBoundingClientRect().height));const h=document.querySelector(".kun-mobil .fb-h1");return {fanerTopp:Math.round(f.top),knappHoyde:kn,h1:h?.offsetParent?Math.round(parseFloat(getComputedStyle(h).fontSize)):null,rull:document.documentElement.scrollWidth>innerWidth}}))); await c.close(); }
 await b.close();})().catch(e=>{console.log("FEIL",e.message.split("\n").slice(0,4).join(" | "));process.exit(1)});
