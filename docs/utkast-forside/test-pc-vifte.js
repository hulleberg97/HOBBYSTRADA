const { chromium } = require("playwright");
const L = process.env.L || "http://localhost:3718";
(async()=>{ const b=await chromium.launch(process.env.L?{proxy:{server:process.env.HTTPS_PROXY}}:{});
 for (const [w,h] of [[1440,900],[1440,790],[1366,768],[1366,650],[1920,1080],[1100,800],[1280,720]]) { const c=await b.newContext({viewport:{width:w,height:h},locale:"nb-NO",ignoreHTTPSErrors:true}); const p=await c.newPage();
  await p.goto(L+"/",{waitUntil:"networkidle"}); await p.waitForTimeout(400); await p.screenshot({path:`ny-${w}.png`});
  console.log(w,h,JSON.stringify(await p.evaluate(()=>{const m=document.querySelector(".mag").getBoundingClientRect();const i=document.querySelector(".fs[data-pc] .fs-info").getBoundingClientRect();return {luftOver:Math.round(document.querySelector(".mag h1").getBoundingClientRect().y-m.y),luftUnder:Math.round(m.bottom-i.bottom),kortbredde:Math.round(document.querySelector(".fs[data-pc] .fs-kort").getBoundingClientRect().width),infoBunnInnenfor:i.bottom<=innerHeight,over:document.documentElement.scrollWidth>innerWidth}}))); await c.close(); }
 const c=await b.newContext({viewport:{width:1440,height:900},locale:"nb-NO",ignoreHTTPSErrors:true}); const p=await c.newPage(); const feil=[]; p.on("pageerror",e=>feil.push(e.message)); p.on("console",x=>{if(x.type()==="error")feil.push(x.text())});
 await p.goto(L+"/",{waitUntil:"networkidle"});
 const S=".mag .fs[data-pc]"; const navn=()=>p.locator(S+" .fs-info b").innerText(); const ut={};
 // Venter til raden står stille. Navnet leses bare da, ellers kan det leses midt i en bevegelse.
 const ro=async()=>{ let f=null; for(let i=0;i<50;i++){ const x=await p.evaluate((S)=>[...document.querySelectorAll(S+" .fs-kort")].map(k=>k.style.transform).join("|"),S); if(x===f) return; f=x; await p.waitForTimeout(120);} };
 const n0=await navn();
 // 1 går av seg selv
 await p.mouse.move(10,10); await p.waitForTimeout(4700); let n1=await navn(); ut.gaarAvSegSelv = n1!==n0;
 const bane=await p.locator(S+" .fs-bane").boundingBox(); await p.mouse.move(bane.x+bane.width/2, bane.y+bane.height/2); await p.waitForTimeout(4700); await ro(); { const x=await navn(); ut.gaarOgsaaMedMusOver = x!==n1; n1=x; }
 // 3 pil høyre / venstre
 await p.locator(S+' .fs-pil[aria-label="Neste kort"]').click(); await p.waitForTimeout(700); const n2=await navn(); ut.pilNeste = n2!==n1;
 await p.locator(S+' .fs-pil[aria-label="Forrige kort"]').click(); await p.waitForTimeout(700); ut.pilForrige = (await navn())===n1;
 // 4 etter bruk venter den litt, og går så videre av seg selv igjen
 await p.mouse.move(10,10); await p.waitForTimeout(4200); ut.venterEtterBruk = (await navn())===n1; await p.waitForTimeout(9000); await ro(); { const x=await navn(); ut.gaarVidereEtterPause = x!==n1; n1=x; }
 // 5 piltaster
 await p.locator(S+' .fs-pil[aria-label="Neste kort"]').focus(); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(700); const n3=await navn(); ut.piltastHoyre = n3!==n1; await p.keyboard.press("ArrowLeft"); await p.waitForTimeout(700); ut.piltastVenstre=(await navn())===n1;
 // 6 dra med musa
 const cx=bane.x+bane.width/2, cy=bane.y+bane.height/2; await p.mouse.move(cx,cy); await p.mouse.down(); for(let i=1;i<=12;i++){ await p.mouse.move(cx-i*22,cy); await p.waitForTimeout(16);} await p.mouse.up(); await p.waitForTimeout(800); const n4=await navn(); ut.draMedMus = n4!==n1 && p.url().replace(/\/$/,"")===L; 
 // 7 klikk på sidekort henter det frem, åpner ikke annonsen
 const side=await p.evaluate((S)=>{const k=[...document.querySelectorAll(S+" .fs-kort")].map(e=>({r:e.getBoundingClientRect(),z:+getComputedStyle(e).zIndex,l:e.getAttribute("aria-label")})).filter(k=>k.z===16).sort((a,b)=>b.r.x-a.r.x)[0];const sc=document.querySelector(S).parentElement.getBoundingClientRect();return {x:Math.min(k.r.right,sc.right,innerWidth)-40,y:k.r.y+k.r.height/2,l:k.l}},S);
 await p.mouse.click(side.x,side.y); await p.waitForTimeout(800); ut.klikkSidekort = side.l.startsWith(await navn()) && p.url().replace(/\/$/,"")===L;
 // 8 reduced motion + skjult telefonutgave
 ut.telefonutgaveSkjult = await p.evaluate(()=>document.querySelector(".kun-mobil")?getComputedStyle(document.querySelector(".kun-mobil")).display==="none":true);
 ut.synligeKort = await p.evaluate((S)=>[...document.querySelectorAll(S+" .fs-kort")].filter(k=>getComputedStyle(k).visibility!=="hidden"&&+getComputedStyle(k).opacity>0.9).length,S);
 // 9 klikk på midtkortet åpner annonsen
 const midt=await p.evaluate((S)=>{const k=[...document.querySelectorAll(S+" .fs-kort")].map(e=>({r:e.getBoundingClientRect(),z:+getComputedStyle(e).zIndex,h:e.getAttribute("href")})).find(k=>k.z===20);return {x:k.r.x+k.r.width/2,y:k.r.y+k.r.height/2,h:k.h}},S);
 await p.mouse.click(midt.x,midt.y); await p.waitForURL("**/annonse/**",{timeout:8000}).catch(()=>{}); ut.midtkortAapnerAnnonse = p.url().endsWith(midt.h);
 await p.goBack({waitUntil:"networkidle"}); const hInfo=await p.locator(S+" .fs-info").getAttribute("href"); await p.locator(S+" .fs-info").click(); await p.waitForURL("**/annonse/**",{timeout:8000}).catch(()=>{}); ut.infolinjeAapnerAnnonse = p.url().endsWith(hInfo);
 console.log(JSON.stringify(ut)); console.log("feil:",feil.length,feil.slice(0,3)); await c.close();
 const r=await b.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce",locale:"nb-NO",ignoreHTTPSErrors:true}); const q=await r.newPage(); await q.goto(L+"/",{waitUntil:"networkidle"}); const a=await q.locator(S+" .fs-info b").innerText();
 // Med «mindre bevegelse» skal vifta gå akkurat som ellers (bryteren ROLIG_VED_MINDRE_BEVEGELSE er av): kortene glir mellom plassene
 const mellom=await q.evaluate((S)=>new Promise(res=>{let verst=0;const t0=performance.now();const maal=()=>{const b=document.querySelector(S+" .fs-bane");const syn=parseFloat(getComputedStyle(b).opacity);const midt=[...document.querySelectorAll(S+" .fs-kort")].find(e=>+getComputedStyle(e).zIndex===20);if(!midt&&syn>0.05)verst=Math.max(verst,1);if(performance.now()-t0<4700)requestAnimationFrame(maal);else res(verst)};maal()}),S);
 const a2=await q.locator(S+" .fs-info b").innerText(); await q.waitForTimeout(600);
 console.log("mindre bevegelse: bytter kort av seg selv:", a!==a2, "| glir som ellers (er synlig mellom to plasser underveis):", mellom===1, "| raden synlig igjen:", await q.evaluate((S)=>getComputedStyle(document.querySelector(S+" .fs-bane")).opacity==="1",S));
 await q.locator(S+' .fs-pil[aria-label="Neste kort"]').click(); await q.waitForTimeout(300); console.log("mindre bevegelse: pil bytter kort:", a2!==await q.locator(S+" .fs-info b").innerText()); await r.close();
 { const { devices } = require("playwright"); const m=await b.newContext({...devices["iPhone 13"],reducedMotion:"reduce",locale:"nb-NO",ignoreHTTPSErrors:true}); const t=await m.newPage(); await t.goto(L+"/",{waitUntil:"networkidle"}); const x=await t.locator(".kun-mobil .fs-info b").innerText(); await t.waitForTimeout(4700); console.log("telefon med mindre bevegelse: bytter kort av seg selv:", x!==await t.locator(".kun-mobil .fs-info b").innerText()); await m.close(); }
 // telefon uendret
 const { devices } = require("playwright"); const m=await b.newContext({...devices["iPhone 13"],locale:"nb-NO",ignoreHTTPSErrors:true}); const t=await m.newPage(); await t.goto(L+"/",{waitUntil:"networkidle"}); console.log("telefon:",JSON.stringify(await t.evaluate(()=>({mobil:getComputedStyle(document.querySelector(".kun-mobil")).display!=="none",pcSkjult:getComputedStyle(document.querySelector(".mag")).display==="none",piler:[...document.querySelectorAll(".fs-pil")].filter(e=>e.offsetParent!==null).length,kw:Math.round(document.querySelector(".kun-mobil .fs-kort").getBoundingClientRect().width)})))); await m.close();
 await b.close();})().catch(e=>{console.log("FEIL",e.message.split("\n").slice(0,4).join(" | "));process.exit(1)});
