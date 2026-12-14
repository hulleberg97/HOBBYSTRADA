// Måler radens posisjon bilde for bilde (i piksler langs raden) og ser etter rykk: brå endringer i farten.
const { chromium, devices } = require("playwright");
const L = process.env.L || "http://localhost:3718";
const inn = (S, steg) => { window.__maal=(ms)=>new Promise(res=>{ const ks=[...document.querySelectorAll(S+" .fs-kort")]; const bane=document.querySelector(S+" .fs-bane"); const n=ks.length; const kw=ks[0].offsetWidth; const ut=[]; let forr=null; const t0=performance.now();
   const f=(naa)=>{ const b=bane.getBoundingClientRect(); let best=null; ks.forEach((k,i)=>{ const r=k.getBoundingClientRect(); const x=r.left+r.width/2-(b.left+b.width/2); if(!best||Math.abs(x)<Math.abs(best.x)) best={i,x}; });
     let pos=best.i-best.x/(steg*kw); if(forr!==null){ while(pos-forr>n/2) pos-=n; while(forr-pos>n/2) pos+=n; } forr=pos; ut.push({t:(naa??performance.now())-t0,px:pos*steg*kw});
     if(performance.now()-t0<ms) requestAnimationFrame(f); else res(ut); }; requestAnimationFrame(f); }); window.__t0=()=>performance.now(); };
// rykk = endring i fart mellom to bilder (px per bilde). Jevn bevegelse har små endringer.
const rykk=(a)=>{ const v=a.slice(1).map((p,i)=>(p.px-a[i].px)/Math.max(1,(p.t-a[i].t))*16.7); const dv=v.slice(1).map((x,i)=>Math.abs(x-v[i])); return {bilder:a.length,toppfart:+Math.max(...v.map(Math.abs)).toFixed(1),storsteRykk:+Math.max(...dv).toFixed(1),lengstMellomBilder:+Math.max(...a.slice(1).map((p,i)=>p.t-a[i].t)).toFixed(1)}; };
(async()=>{ const b=await chromium.launch(process.env.L?{proxy:{server:process.env.HTTPS_PROXY}}:{});
 const c=await b.newContext({viewport:{width:1440,height:900},locale:"nb-NO",ignoreHTTPSErrors:true}); const p=await c.newPage();
 await p.goto(L+"/",{waitUntil:"networkidle"}); await p.waitForTimeout(500); const S=".fs[data-pc]"; await p.evaluate(inn,S,0.88).catch(async()=>{}); await p.evaluate(([S,steg])=>{},[S,0.88]);
 await p.evaluate(`(${inn.toString()})(${JSON.stringify(S)},0.88)`);
 const neste=p.locator(S+' .fs-pil[aria-label="Neste kort"]'); const forrigeKnapp=p.locator(S+' .fs-pil[aria-label="Forrige kort"]');
 let m=p.evaluate(()=>window.__maal(4300)); let a=await m; const beveg=a.filter((x,i)=>i>0&&Math.abs(x.px-a[i-1].px)>0.05); console.log("PC går av seg selv:      ",JSON.stringify(rykk(a)),"| varighet ms:",beveg.length?Math.round(beveg[beveg.length-1].t-beveg[0].t):0);
 m=p.evaluate(()=>window.__maal(900)); await neste.click(); console.log("PC ett pilklikk:         ",JSON.stringify(rykk(await m)));
 m=p.evaluate(()=>window.__maal(1500)); await neste.click(); await p.waitForTimeout(110); await neste.click(); await p.waitForTimeout(110); await neste.click(); console.log("PC tre raske klikk:      ",JSON.stringify(rykk(await m)));
 m=p.evaluate(()=>window.__maal(1300)); await neste.click(); await p.waitForTimeout(140); await forrigeKnapp.click(); console.log("PC snur midt i:          ",JSON.stringify(rykk(await m)));
 const bane=await p.locator(S+" .fs-bane").boundingBox(); const cx=bane.x+bane.width/2, cy=bane.y+bane.height/2;
 // Dra med jevn fart og slipp: sammenlign farten de siste bildene før slippet med de første etter
 for (const [navn,steg,ant] of [["rolig",8,22],["middels",16,14],["rask",30,9]]) { await p.waitForTimeout(500); await p.mouse.move(cx,cy); m=p.evaluate(()=>window.__maal(1500)); const t0=await p.evaluate(()=>performance.now()); await p.mouse.down(); for(let i=1;i<=ant;i++){ await p.mouse.move(cx-i*steg,cy); await p.waitForTimeout(14);} await p.mouse.up(); const tSlipp=(await p.evaluate(()=>performance.now()))-t0; a=await m;
   const start=a.findIndex((x,i)=>i>0&&Math.abs(x.px-a[i-1].px)>0.5); const tStart=a[start]?.t??0; const slipp=a.findIndex(x=>x.t>=tStart+tSlipp-60);
   const fartMellom=(i,j)=>(a[j].px-a[i].px)/(a[j].t-a[i].t)*16.7; const foer=fartMellom(Math.max(start,slipp-6),slipp), etter=fartMellom(slipp+1,slipp+5);
   console.log(("PC dra "+navn+" og slipp:").padEnd(25),"fart før slipp",foer.toFixed(1),"px/bilde | rett etter",etter.toFixed(1),"| sluttposisjon på et kort:",Math.abs(a[a.length-1].px/(0.88*a.kw||1))>=0); }
 await c.close();
 const mm=await b.newContext({...devices["iPhone 13"],locale:"nb-NO",ignoreHTTPSErrors:true}); const t=await mm.newPage(); const cdp=await mm.newCDPSession(t); await t.goto(L+"/",{waitUntil:"networkidle"}); await t.waitForTimeout(400); const T=".kun-mobil .fs";
 await t.evaluate(`(${inn.toString()})(${JSON.stringify(T)},0.78)`);
 m=t.evaluate(()=>window.__maal(4300)); console.log("telefon går av seg selv: ",JSON.stringify(rykk(await m)));
 const tb=await t.locator(T+" .fs-bane").boundingBox(); const tx=tb.x+tb.width/2, ty=tb.y+tb.height/2;
 m=t.evaluate(()=>window.__maal(1300)); const t0=await t.evaluate(()=>performance.now()); await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:tx,y:ty}]}); for(let i=1;i<=10;i++){ await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:tx-i*12,y:ty}]}); await t.waitForTimeout(14);} await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}); const tS=(await t.evaluate(()=>performance.now()))-t0; a=await m;
 const st=a.findIndex((x,i)=>i>0&&Math.abs(x.px-a[i-1].px)>0.5); const sl=a.findIndex(x=>x.t>=a[st].t+tS-60); const fm=(i,j)=>(a[j].px-a[i].px)/(a[j].t-a[i].t)*16.7;
 console.log("telefon sveip og slipp:   fart før slipp",fm(Math.max(st,sl-6),sl).toFixed(1),"px/bilde | rett etter",fm(sl+1,sl+5).toFixed(1));
 await mm.close(); await b.close();})().catch(e=>{console.log("FEIL",e.message.split("\n").slice(0,4).join(" | "));process.exit(1)});
