// Måler hvor mye nettleseren må jobbe mens vifta beveger seg: bilder som tar for lang tid, omtegninger og stilberegninger.
const { chromium, devices } = require("playwright");
const L = process.env.L || "http://localhost:3718";
const tel = process.argv[2] === "telefon";
(async()=>{ const b=await chromium.launch(process.env.L?{proxy:{server:process.env.HTTPS_PROXY}}:{});
 const c=await b.newContext(tel?{...devices["iPhone 13"],locale:"nb-NO",ignoreHTTPSErrors:true}:{viewport:{width:1440,height:900},deviceScaleFactor:2,locale:"nb-NO",ignoreHTTPSErrors:true}); const p=await c.newPage();
 const cdp=await c.newCDPSession(p); await cdp.send("Performance.enable");
 await p.goto(L+"/",{waitUntil:"networkidle"}); await p.waitForTimeout(800);
 await cdp.send("Emulation.setCPUThrottlingRate",{rate:Number(process.env.CPU||4)});
 const S=tel?".kun-mobil .fs":".fs[data-pc]";
 const met=async()=>Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map(m=>[m.name,m.value]));
 const startRam=()=>p.evaluate(()=>{window.__d=[];let s=performance.now();window.__paa=true;const f=t=>{window.__d.push(t-s);s=t;if(window.__paa)requestAnimationFrame(f)};requestAnimationFrame(f)});
 const stoppRam=()=>p.evaluate(()=>{window.__paa=false;const d=window.__d.slice(2);const sort=[...d].sort((a,b)=>a-b);return {bilder:d.length,snitt:+(d.reduce((a,b)=>a+b,0)/d.length).toFixed(1),p95:+sort[Math.floor(sort.length*0.95)].toFixed(1),verst:+sort[sort.length-1].toFixed(1),over25:d.filter(x=>x>25).length,over40:d.filter(x=>x>40).length}});
 const spor=async(navn,fn)=>{ const hend=[]; const paaData=e=>hend.push(...e.value); cdp.on("Tracing.dataCollected",paaData);
  await cdp.send("Tracing.start",{categories:"devtools.timeline,disabled-by-default-devtools.timeline",transferMode:"ReportEvents"});
  const m0=await met(); await startRam(); await fn(); const ram=await stoppRam(); const m1=await met();
  const ferdig=new Promise(r=>cdp.once("Tracing.tracingComplete",r)); await cdp.send("Tracing.end"); await ferdig; cdp.off("Tracing.dataCollected",paaData);
  const sum=n=>{const e=hend.filter(x=>x.name===n&&x.ph==="X");return e.length+" stk / "+(e.reduce((a,x)=>a+(x.dur||0),0)/1000).toFixed(0)+" ms"};
  console.log(navn.padEnd(22),JSON.stringify(ram),"| stil:",Math.round(m1.RecalcStyleCount-m0.RecalcStyleCount),"stk",((m1.RecalcStyleDuration-m0.RecalcStyleDuration)*1000).toFixed(0),"ms | oppsett:",Math.round(m1.LayoutCount-m0.LayoutCount),"stk | skript:",((m1.ScriptDuration-m0.ScriptDuration)*1000).toFixed(0),"ms | tegning:",sum("Paint"),"| raster:",sum("RasterTask"),"| bilde-dekoding:",sum("Decode Image")); };
 const bane=await p.locator(S+" .fs-bane").boundingBox(); const cx=bane.x+bane.width/2, cy=bane.y+bane.height/2;
 if(!tel) await p.mouse.move(cx,cy);
 await spor("går av seg selv ×3", async()=>{ await p.waitForTimeout(12000); });
 if(!tel){ await spor("pil ×6", async()=>{ for(let i=0;i<6;i++){ await p.locator(S+' .fs-pil[aria-label="Neste kort"]').click(); await p.waitForTimeout(650);} });
  await spor("dra rolig + slipp ×3", async()=>{ for(let r=0;r<3;r++){ await p.mouse.move(cx,cy); await p.mouse.down(); for(let i=1;i<=40;i++){ await p.mouse.move(cx-i*9,cy); await p.waitForTimeout(16);} await p.mouse.up(); await p.waitForTimeout(700);} });
  await spor("rask slengbevegelse ×3", async()=>{ for(let r=0;r<3;r++){ await p.mouse.move(cx+150,cy); await p.mouse.down(); for(let i=1;i<=8;i++){ await p.mouse.move(cx+150-i*40,cy); await p.waitForTimeout(12);} await p.mouse.up(); await p.waitForTimeout(800);} });
 } else {
  const dra=async(dx,steg,ms)=>{ await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:cx,y:cy}]}); for(let i=1;i<=steg;i++){ await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:cx+dx*i/steg,y:cy}]}); await p.waitForTimeout(ms);} await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}); };
  await spor("sveip rolig ×3", async()=>{ for(let r=0;r<3;r++){ await dra(-150,30,16); await p.waitForTimeout(700);} });
  await spor("rask sveip ×3", async()=>{ for(let r=0;r<3;r++){ await dra(-160,7,12); await p.waitForTimeout(800);} });
 }
 await b.close();})().catch(e=>{console.log("FEIL",e.message.split("\n").slice(0,4).join(" | "));process.exit(1)});
