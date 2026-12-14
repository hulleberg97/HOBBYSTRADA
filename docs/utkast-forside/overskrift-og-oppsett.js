// Tegner fire forslag til ny overskrift og nytt oppsett oppå den ekte forsiden (PC og telefon). Endrer ingenting på nettsiden.
const { chromium, devices } = require("playwright");
const L = "http://localhost:3718";
const H = (pc, html) => pc ? `document.querySelector(".mag .mt-d h1").innerHTML=${JSON.stringify(html.replace(/\*(.+?)\*/g,'<span class="mt-strek">$1</span>'))};`
                           : `document.querySelector(".kun-mobil .fb-h1").innerHTML=${JSON.stringify(html.replace(/\*(.+?)\*/g,'<em class="mt-strek"><span>$1</span></em>'))};`;
const V = [
 { id:"A", navn:"A – «Der samlere finner hverandre»", pc:{ js:H(true,"Der samlere finner *hverandre*"), css:`
    .mag{display:grid!important;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);align-items:center;padding-left:max(56px,calc((100vw - 1320px)/2))}
    .mag .mag-topp{max-width:none!important;margin:0!important;padding:0 16px 24px 0!important;display:block!important}
    .mag .mag-topp,.mag .mag-topp *{text-align:left!important}
    .mag .mt-h{font-size:calc(var(--u)*9.6)!important;line-height:1!important}
    .mag .mag-topp p{font-size:calc(7px + var(--u)*1.5)!important;margin-top:calc(var(--u)*2.4)!important}
    .mag .mag-knapper{justify-content:flex-start!important;margin-top:calc(var(--u)*3.4)!important}
    .mag .mag-kortscene{overflow:hidden;padding-bottom:0!important;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 7%,#000 100%);mask-image:linear-gradient(90deg,transparent 0,#000 7%,#000 100%)}
    .mag .fs[data-pc]{--kw:clamp(200px,calc((100svh - 73px - 170px)/1.61),400px)!important}` },
   tel:{ js:H(false,"Der samlere finner *hverandre*"), css:`.kun-mobil .fb-topp{text-align:left!important;padding-inline:16px}.kun-mobil .fb-h1{font-size:36px!important;line-height:1.04!important;white-space:normal!important;text-align:left!important;text-wrap:balance}.kun-mobil .fb-topp p{text-align:left!important}` } },
 { id:"B", navn:"B – «Finn kortet. Gjør avtalen.»", pc:{ js:H(true,"Finn kortet. Gjør *avtalen*."), css:`
    .mag{flex-direction:column-reverse!important}
    .mag .mag-topp{max-width:1080px!important;padding:calc(var(--u)*1.2) 24px calc(var(--u)*2.6)!important;display:block!important}
    .mag .mag-topp>div{display:flex;align-items:center;justify-content:space-between;gap:32px;width:100%}
    .mag .mag-topp,.mag .mag-topp *{text-align:left!important}
    .mag .mt-h{font-size:calc(var(--u)*6)!important}
    .mag .mag-topp p{margin-top:calc(var(--u)*.9)!important}
    .mag .mag-knapper{margin-top:0!important;flex:none}
    .mag .mag-kortscene{padding-bottom:0!important;padding-top:calc(var(--u)*1)}
    .mag .fs[data-pc]{--kw:clamp(200px,min(calc((100svh - 73px - 62px - var(--u)*24.5)/1.61),24vw),430px)!important}` },
   tel:{ js:H(false,"Finn kortet.<br>Gjør *avtalen*.")+`const k=document.querySelector(".kun-mobil");const t=k.querySelector(".fb-topp");k.querySelector(".fs").after(t);`, css:`.kun-mobil .fs{margin-top:8px!important}.kun-mobil .fb-topp{text-align:left!important;padding:16px 16px 0!important}.kun-mobil .fb-h1{font-size:31px!important;white-space:normal!important;text-align:left!important}.kun-mobil .fb-topp p{text-align:left!important;margin-top:4px!important}.kun-mobil .fb-under{padding-top:12px!important}` } },
 { id:"C", navn:"C – «Fotballkortene du leter etter»", pc:{ js:H(true,"Fotballkortene du *leter* etter")+`const kn=document.querySelector(".mag .mag-knapper");const faner=[...document.querySelectorAll(".kun-mobil button.h-10")];kn.innerHTML=faner.map(f=>'<a class="chip" href="#">'+f.innerHTML+'</a>').join("");`, css:`
    .mag .mag-knapper{gap:8px!important;margin-top:calc(var(--u)*2.3)!important}
    .mag .mag-knapper>a.chip{display:inline-flex;align-items:center;gap:7px;height:calc(16px + var(--u)*3.1)!important;padding-inline:calc(8px + var(--u)*1.3)!important;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px rgb(11 20 38 / .18);font-size:calc(6px + var(--u)*1.05)!important;font-weight:600;color:#0b1426}
    .mag .mag-knapper>a.chip:first-child{background:#0b1426;color:#fff}
    .mag .mag-knapper>a.chip svg{width:1.15em;height:1.15em}` },
   tel:{ js:H(false,"Fotballkortene du *leter* etter"), css:`.kun-mobil .fb-h1{font-size:33px!important;line-height:1.05!important;white-space:normal!important;text-wrap:balance}.kun-mobil .fb-under{display:none!important}.kun-mobil .fs{padding-bottom:0!important}` } },
 { id:"D", navn:"D – «Samlingen din starter her»", pc:{ js:H(true,"*Samlingen* din starter her")+`const kn=[...document.querySelectorAll(".mag .mag-knapper>a")];const st=document.querySelector(".mag .fs-styr");st.prepend(kn[0]);st.append(kn[1]);`, css:`
    .mag .mt-h{font-size:calc(var(--u)*9)!important}
    .mag .mag-knapper{display:none!important}
    .mag .fs-styr>a:not(.fs-info){display:inline-flex;align-items:center;gap:8px;height:calc(var(--u)*7.2);padding-inline:calc(var(--u)*3.2);border-radius:999px;font-size:calc(6px + var(--u)*1.15);font-weight:600;white-space:nowrap}
    .mag .fs-styr>a:first-child{margin-right:calc(var(--u)*2)}.mag .fs-styr>a:last-child{margin-left:calc(var(--u)*2)}
    .mag .fs[data-pc] .fs-styr .fs-info{flex-basis:440px!important;max-width:440px!important}
    .mag .fs[data-pc]{--kw:clamp(200px,min(calc((100svh - 116px - var(--u)*26)/1.61),24vw),430px)!important}` },
   tel:{ js:H(false,"*Samlingen* din<br>starter her"), css:`.kun-mobil .fb-h1{font-size:42px!important;line-height:1.02!important;white-space:normal!important}.kun-mobil .fb-topp p{display:none}.kun-mobil .fb-topp{padding-bottom:4px}` } },
];
(async()=>{ const b=await chromium.launch();
 for (const v of V) {
  const c=await b.newContext({viewport:{width:1440,height:860},deviceScaleFactor:1.5,locale:"nb-NO"}); const p=await c.newPage(); await p.goto(L+"/",{waitUntil:"networkidle"});
  await p.addStyleTag({content:v.pc.css}); await p.evaluate(v.pc.js); await p.evaluate(()=>window.dispatchEvent(new Event("resize"))); await p.waitForTimeout(500); await p.screenshot({path:`pc-${v.id}.png`});
  const d=await p.evaluate(()=>{const i=document.querySelector(".fs[data-pc] .fs-info").getBoundingClientRect();const t=document.querySelector(".mag .mag-topp").getBoundingClientRect();return {infoBunn:Math.round(i.bottom),toppBunn:Math.round(t.bottom),kort:Math.round(Math.max(...[...document.querySelectorAll(".fs[data-pc] .fs-kort")].map(k=>k.getBoundingClientRect().width))),rull:document.documentElement.scrollWidth>innerWidth}}); console.log(v.id,"PC",JSON.stringify(d)); await c.close();
  const m=await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:2.5,isMobile:true,hasTouch:true,userAgent:devices["iPhone 13"].userAgent,locale:"nb-NO"}); const t=await m.newPage(); await t.goto(L+"/",{waitUntil:"networkidle"});
  await t.addStyleTag({content:v.tel.css}); await t.evaluate(v.tel.js); await t.waitForTimeout(500); await t.screenshot({path:`tel-${v.id}.png`});
  console.log(v.id,"telefon",JSON.stringify(await t.evaluate(()=>({h1Linjer:Math.round(document.querySelector(".kun-mobil .fb-h1").getBoundingClientRect().height/parseFloat(getComputedStyle(document.querySelector(".kun-mobil .fb-h1")).lineHeight)),rull:document.documentElement.scrollWidth>innerWidth})))); await m.close();
 }
 // dagens
 const c=await b.newContext({viewport:{width:1440,height:860},deviceScaleFactor:1.5,locale:"nb-NO"}); const p=await c.newPage(); await p.goto(L+"/",{waitUntil:"networkidle"}); await p.waitForTimeout(500); await p.screenshot({path:"pc-0.png"}); await c.close();
 const m=await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:2.5,isMobile:true,hasTouch:true,userAgent:devices["iPhone 13"].userAgent,locale:"nb-NO"}); const t=await m.newPage(); await t.goto(L+"/",{waitUntil:"networkidle"}); await t.waitForTimeout(500); await t.screenshot({path:"tel-0.png"}); await m.close();
 await b.close();})().catch(e=>{console.log("FEIL",e.message.split("\n").slice(0,4).join(" | "));process.exit(1)});
