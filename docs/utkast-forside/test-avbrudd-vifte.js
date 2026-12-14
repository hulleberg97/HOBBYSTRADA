// Kontrollerer at vifta tåler å bli avbrutt midt i en bevegelse, og at bevegelsen er jevn (ingen hopp mellom to bilder).
const { chromium, devices } = require("playwright");
const L = process.env.L || "http://localhost:3718";
(async()=>{ const b=await chromium.launch(process.env.L?{proxy:{server:process.env.HTTPS_PROXY}}:{});
 const c=await b.newContext({viewport:{width:1440,height:900},locale:"nb-NO",ignoreHTTPSErrors:true}); const p=await c.newPage(); const feil=[]; p.on("pageerror",e=>feil.push(e.message));
 await p.goto(L+"/",{waitUntil:"networkidle"}); await p.waitForTimeout(500);
 const S=".fs[data-pc]";
 // Leser av hvor raden står: midtkortets avstand fra midten, målt i kortbredder, for kortet med høyest z-indeks
 await p.evaluate((S)=>{ window.__les=()=>{ const ks=[...document.querySelectorAll(S+" .fs-kort")]; const bane=document.querySelector(S+" .fs-bane").getBoundingClientRect(); return ks.map((k,i)=>{const r=k.getBoundingClientRect(); return {i,x:(r.left+r.width/2-(bane.left+bane.width/2)),w:r.width,z:+getComputedStyle(k).zIndex}}); };
  window.__spor=(ms)=>new Promise(res=>{ const ut=[]; const t0=performance.now(); const f=()=>{ const k=window.__les().find(k=>k.i===0); ut.push(k.x); if(performance.now()-t0<ms) requestAnimationFrame(f); else res(ut); }; requestAnimationFrame(f); }); },S);
 const paaPlass=()=>p.evaluate(()=>{ const m=window.__les().sort((a,b)=>Math.abs(a.x)-Math.abs(b.x))[0]; return Math.abs(m.x)<0.6; });
 const navn=()=>p.locator(S+" .fs-info b").innerText();
 const jevn=(x)=>{ const d=x.slice(1).map((v,i)=>v-x[i]); const maks=Math.max(...d.map(Math.abs)); let hopp=0; for(let i=1;i<d.length;i++){ if(Math.abs(d[i]-d[i-1])>Math.max(14,maks*0.45)) hopp++; } return {bilder:x.length,storsteStegPx:+maks.toFixed(1),bråEndringer:hopp}; };
 const neste=p.locator(S+' .fs-pil[aria-label="Neste kort"]');
 // 1 ett pilklikk: jevn bevegelse, lander nøyaktig
 let spor=p.evaluate(()=>window.__spor(900)); await neste.click(); let x=await spor; console.log("1) ett pilklikk:",JSON.stringify(jevn(x)),"| lander nøyaktig:",await paaPlass());
 // 2 tre raske pilklikk: alle teller, og bevegelsen henger sammen
 const n0=await navn(); const rekke=await p.evaluate((S)=>[...document.querySelectorAll(S+" .fs-kort")].filter(k=>!k.hasAttribute("aria-hidden")).map(k=>k.getAttribute("aria-label").split(",")[0]),S);
 spor=p.evaluate(()=>window.__spor(1500)); await neste.click(); await p.waitForTimeout(110); await neste.click(); await p.waitForTimeout(110); await neste.click(); x=await spor;
 const n1=await navn(); console.log("2) tre raske klikk:",JSON.stringify(jevn(x)),"| gikk tre kort frem:", rekke[(rekke.indexOf(n0)+3)%rekke.length]===n1,"| lander nøyaktig:",await paaPlass());
 // 3 klikk tilbake midt i en bevegelse fremover: snur mykt
 spor=p.evaluate(()=>window.__spor(1300)); await neste.click(); await p.waitForTimeout(140); await p.locator(S+' .fs-pil[aria-label="Forrige kort"]').click(); x=await spor;
 console.log("3) snur midt i bevegelsen:",JSON.stringify(jevn(x)),"| tilbake på samme kort:",(await navn())===n1,"| lander nøyaktig:",await paaPlass());
 // 4 tar tak i raden midt i en bevegelse, drar og slipper i fart
 const bane=await p.locator(S+" .fs-bane").boundingBox(); const cx=bane.x+bane.width/2, cy=bane.y+bane.height/2;
 await neste.click(); await p.waitForTimeout(120); spor=p.evaluate(()=>window.__spor(1400));
 await p.mouse.move(cx,cy); await p.mouse.down(); for(let i=1;i<=14;i++){ await p.mouse.move(cx-i*14,cy); await p.waitForTimeout(16);} await p.mouse.up(); x=await spor;
 console.log("4) grep midt i bevegelsen, dro og slapp i fart:",JSON.stringify(jevn(x)),"| lander nøyaktig:",await paaPlass(),"| fortsatt på forsiden:",p.url().replace(/\/$/,"")===L);
 // 5 slipp i fart: farten rett før og rett etter slippet henger sammen
 await p.waitForTimeout(400); spor=p.evaluate(()=>window.__spor(1200)); await p.mouse.move(cx,cy); await p.mouse.down(); for(let i=1;i<=10;i++){ await p.mouse.move(cx-i*18,cy); await p.waitForTimeout(16);} await p.mouse.up(); x=await spor;
 console.log("5) slipp i fart:",JSON.stringify(jevn(x)),"| lander nøyaktig:",await paaPlass());
 // 6 trykk på tom plass i raden midt i en bevegelse: faller på plass
 await p.waitForTimeout(300); await neste.click(); await p.waitForTimeout(150); await p.mouse.click(bane.x+bane.width/2, bane.y+bane.height-3); await p.waitForTimeout(900);
 console.log("6) trykk på tom plass midt i bevegelsen: lander nøyaktig:",await paaPlass(),"| fortsatt på forsiden:",p.url().replace(/\/$/,"")===L);
 // 7 usynlige kort kan ikke klikkes og synes ikke
 console.log("7) usynlige kort:",JSON.stringify(await p.evaluate((S)=>{const u=[...document.querySelectorAll(S+" .fs-kort")].filter(k=>parseFloat(getComputedStyle(k).opacity)<0.01);return {antall:u.length,kanKlikkes:u.filter(k=>getComputedStyle(k).pointerEvents!=="none").length}},S)));
 console.log("feil:",feil.length,feil.slice(0,2)); await c.close();
 // telefon: slipp i fart
 const m=await b.newContext({...devices["iPhone 13"],locale:"nb-NO",ignoreHTTPSErrors:true}); const t=await m.newPage(); const cdp=await m.newCDPSession(t); await t.goto(L+"/",{waitUntil:"networkidle"}); await t.waitForTimeout(400);
 await t.evaluate(()=>{ const S=".kun-mobil .fs"; window.__spor=(ms)=>new Promise(res=>{ const ut=[]; const t0=performance.now(); const k=document.querySelector(S+" .fs-kort"); const bane=document.querySelector(S+" .fs-bane"); const f=()=>{ const r=k.getBoundingClientRect(); const b=bane.getBoundingClientRect(); ut.push(r.left+r.width/2-(b.left+b.width/2)); if(performance.now()-t0<ms) requestAnimationFrame(f); else res(ut); }; requestAnimationFrame(f); }); });
 const tb=await t.locator(".kun-mobil .fs-bane").boundingBox(); const tx=tb.x+tb.width/2, ty=tb.y+tb.height/2;
 const s2=t.evaluate(()=>window.__spor(1200)); await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:tx,y:ty}]}); for(let i=1;i<=9;i++){ await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:tx-i*13,y:ty}]}); await t.waitForTimeout(16);} await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}); const tx2=await s2;
 console.log("telefon, sveip og slipp i fart:",JSON.stringify(jevn(tx2)),"| feil:",feil.length); await m.close();
 await b.close();})().catch(e=>{console.log("FEIL",e.message.split("\n").slice(0,4).join(" | "));process.exit(1)});
