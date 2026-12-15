// Måler det delte PC-oppsettet i femten vindusstørrelser: alt på første skjermbilde, to linjer i overskriften, tekst på linje med logoen
const { chromium } = require("playwright");
const L = process.env.L || "http://localhost:3718";
const ST = [[1024,700],[1024,900],[1180,820],[1280,650],[1280,720],[1280,800],[1366,650],[1366,768],[1440,790],[1440,900],[1536,864],[1680,1050],[1920,1080],[2560,1440],[3840,2000]];
(async()=>{ const b=await chromium.launch(L.startsWith("https")?{proxy:{server:process.env.HTTPS_PROXY}}:{});
 for (const [w,h] of ST) { const c=await b.newContext({viewport:{width:w,height:h},ignoreHTTPSErrors:true,locale:"nb-NO"}); const p=await c.newPage(); await p.goto(L+"/",{waitUntil:"networkidle"}); await p.waitForTimeout(400);
  const d=await p.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect();const h1=document.querySelector(".mag .mt-h");const kort=[...document.querySelectorAll(".mag .fs[data-pc] .fs-kort")].map(k=>k.getBoundingClientRect());const midt=kort.reduce((a,k)=>k.width>a.width?k:a,kort[0]);const sc=r(".mag-kortscene");const logo=document.querySelector("header a[href='/']")?.getBoundingClientRect();
   return {logoX:Math.round(logo?.left??-1),tekstX:Math.round(r(".mag .mt-h").left),h1:Math.round(parseFloat(getComputedStyle(h1).fontSize)),linjer:Math.round(r(".mag .mt-h").height/parseFloat(getComputedStyle(h1).lineHeight)),h1Hoyre:Math.round(Math.max(...[...h1.querySelectorAll(".mag-l")].map(e=>e.getBoundingClientRect().right))),sceneV:Math.round(sc.left),kort:Math.round(midt.width),midtV:Math.round(midt.left),midtH:Math.round(midt.right),knappB:Math.round(r(".mag .mag-knapper").bottom),infoBunn:Math.round(r(".mag .fs[data-pc] .fs-info").bottom),magBunn:Math.round(r(".mag").bottom),rull:document.documentElement.scrollWidth>innerWidth}});
  const ok = d.infoBunn<=h && d.linjer===2 && d.h1Hoyre<=d.sceneV+ (d.midtV-d.sceneV) && !d.rull;
  console.log(w+"x"+h, JSON.stringify(d), ok?"✓":"✗"); await c.close(); }
 await b.close();})().catch(e=>{console.log("FEIL",e.message.split("\n").slice(0,3).join(" | "));process.exit(1)});
