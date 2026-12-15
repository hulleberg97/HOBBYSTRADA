// Tegner fire varianter av forslag A (tekst til venstre, vifte til høyre) oppå den ekte forsiden. Endrer ingenting på nettsiden.
const { chromium, devices } = require("playwright");
const L = "http://localhost:3718";
const O = "Der samlere finner *hverandre*";
const H = (pc, html) => pc ? `document.querySelector(".mag .mt-d h1").innerHTML=${JSON.stringify(html.replace(/\*(.+?)\*/g,'<span class="mt-strek">$1</span>'))};`
                           : `document.querySelector(".kun-mobil .fb-h1").innerHTML=${JSON.stringify(html.replace(/\*(.+?)\*/g,'<em class="mt-strek"><span>$1</span></em>'))};`;
const PC = `
 .mag{display:grid!important;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);align-items:center;padding-left:max(56px,calc((100vw - 1320px)/2))}
 .mag .mag-topp{max-width:none!important;margin:0!important;padding:0 16px 24px 0!important;display:block!important}
 .mag .mag-topp,.mag .mag-topp *{text-align:left!important}
 .mag .mt-h{font-size:calc(var(--u)*9.6)!important;line-height:1!important}
 .mag .mag-topp p{font-size:calc(7px + var(--u)*1.5)!important;margin-top:calc(var(--u)*2.4)!important}
 .mag .mag-knapper{justify-content:flex-start!important;margin-top:calc(var(--u)*3.4)!important}
 .mag .mag-kortscene{overflow:hidden;padding-bottom:0!important;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 7%,#000 100%);mask-image:linear-gradient(90deg,transparent 0,#000 7%,#000 100%)}
 .mag .fs[data-pc]{--kw:clamp(200px,calc((100svh - 73px - 170px)/1.61),400px)!important}`;
const TEL = `.kun-mobil .fb-topp{text-align:left!important;padding-inline:16px}.kun-mobil .fb-h1{font-size:36px!important;line-height:1.04!important;white-space:normal!important;text-align:left!important;text-wrap:balance}.kun-mobil .fb-topp p{text-align:left!important}`;
const HAKE = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="#b8862b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg>';
const PUNKTER = ["Innlogging med Vipps","Chat rett fra annonsen","Kjøper og selger avtaler direkte"];
const V = [
 { id:"A2D", pc:{ js:H(true,"Finn ditt<br>*neste* kort")+`const kn=document.querySelector(".mag .mag-knapper");const faner=[...document.querySelectorAll(".kun-mobil button.h-10")];const r=document.createElement("div");r.className="a-kat";r.innerHTML='<span class="a-l">Finn etter type</span><div>'+faner.map(f=>'<a class="chip" href="#">'+f.innerHTML+'</a>').join("")+'</div>';kn.after(r);`, css:PC+`
    .mag .mt-h{font-size:calc(var(--u)*10.2)!important}.mag .mag-topp>div{align-items:flex-start!important}
    .a-kat{margin-top:calc(var(--u)*3.6);max-width:430px}
    .a-kat .a-l{display:block;font-size:12px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#6b7385;margin-bottom:10px}
    .a-kat>div{display:flex;flex-wrap:wrap;gap:8px}
    .a-kat a.chip{display:inline-flex;align-items:center;gap:7px;height:40px;padding-inline:15px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px rgb(11 20 38 / .16);font-size:14.5px;font-weight:600;color:#0b1426}
    .a-kat a.chip svg{width:1.15em;height:1.15em}` },
   tel:{ js:H(false,"Finn ditt<br>*neste* kort")+`const k=document.querySelector(".kun-mobil");const f=k.querySelector("button.h-10");let c=f.parentElement;while(c.parentElement&&c.parentElement!==k&&c.parentElement.children.length===1)c=c.parentElement;window.__c=c.className;k.querySelector(".fb-topp").after(c);`, css:TEL+`.kun-mobil .fb-h1{font-size:44px!important;line-height:1.02!important;text-wrap:initial!important}.kun-mobil .fb-topp p{margin-top:8px!important}.kun-mobil .fb-under{display:none!important}.kun-mobil .fs{padding-bottom:4px!important}` } },
 { id:"A2E", pc:{ js:H(true,"Finn ditt<br>*neste* kort")+`const kn=document.querySelector(".mag .mag-knapper");const faner=[...document.querySelectorAll(".kun-mobil button.h-10")];const r=document.createElement("div");r.className="a-kat";r.innerHTML='<span class="a-l">Finn etter type</span><div>'+faner.map(f=>'<a class="chip" href="#">'+f.innerHTML+'</a>').join("")+'</div>';kn.after(r);`, css:PC+`
    .mag .mt-h{font-size:calc(var(--u)*8.6)!important}
    .a-kat{margin-top:calc(var(--u)*3.6);max-width:430px}
    .a-kat .a-l{display:block;font-size:12px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#6b7385;margin-bottom:10px}
    .a-kat>div{display:flex;flex-wrap:wrap;gap:8px}
    .a-kat a.chip{display:inline-flex;align-items:center;gap:7px;height:40px;padding-inline:15px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px rgb(11 20 38 / .16);font-size:14.5px;font-weight:600;color:#0b1426}
    .a-kat a.chip svg{width:1.15em;height:1.15em}` },
   tel:{ js:H(false,"Finn ditt *neste* kort")+`const k=document.querySelector(".kun-mobil");const f=k.querySelector("button.h-10");let c=f.parentElement;while(c.parentElement&&c.parentElement!==k&&c.parentElement.children.length===1)c=c.parentElement;window.__c=c.className;k.querySelector(".fb-topp").after(c);`, css:TEL+`.kun-mobil .fb-under{display:none!important}.kun-mobil .fs{padding-bottom:4px!important}` } },
];
(async()=>{ const b=await chromium.launch();
 for (const v of V) {
  const c=await b.newContext({viewport:{width:1440,height:860},deviceScaleFactor:1.5,locale:"nb-NO"}); const p=await c.newPage(); await p.goto(L+"/",{waitUntil:"networkidle"});
  await p.addStyleTag({content:v.pc.css}); await p.evaluate(v.pc.js); await p.evaluate(()=>window.dispatchEvent(new Event("resize"))); await p.waitForTimeout(500); await p.screenshot({path:`pc-${v.id}.png`});
  const d=await p.evaluate(()=>{const t=document.querySelector(".mag .mag-topp>div").getBoundingClientRect();const m=document.querySelector(".mag").getBoundingClientRect();const s=document.querySelector(".fs[data-pc] .fs-styr").getBoundingClientRect();return {tekstTopp:Math.round(t.top),tekstBunn:Math.round(t.bottom),magBunn:Math.round(m.bottom),styrBunn:Math.round(s.bottom),kort:Math.round(Math.max(...[...document.querySelectorAll(".fs[data-pc] .fs-kort")].map(k=>k.getBoundingClientRect().width))),rull:document.documentElement.scrollWidth>innerWidth}}); console.log(v.id,"PC",JSON.stringify(d)); await c.close();
  const m=await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:2.5,isMobile:true,hasTouch:true,userAgent:devices["iPhone 13"].userAgent,locale:"nb-NO"}); const t=await m.newPage(); await t.goto(L+"/",{waitUntil:"networkidle"});
  await t.addStyleTag({content:v.tel.css}); await t.evaluate(v.tel.js); await t.waitForTimeout(500); await t.screenshot({path:`tel-${v.id}.png`});
  console.log(v.id,"telefon",JSON.stringify(await t.evaluate(()=>({flyttet:window.__c||"",rull:document.documentElement.scrollWidth>innerWidth})))); await m.close();
 }
 await b.close();})().catch(e=>{console.log("FEIL",e.message.split("\n").slice(0,4).join(" | "));process.exit(1)});
