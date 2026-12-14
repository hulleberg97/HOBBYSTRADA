// Filmer PC-utkastet bilde for bilde med styrt klokke, og tegner en musepeker så man ser hva som trykkes på.
const { chromium } = require("playwright"); const fs=require("fs");
(async()=>{const b=await chromium.launch(); const L="http://localhost:3718"; const V={width:1440,height:900};
 const c0=await b.newContext({viewport:V,locale:"nb-NO"}); const p0=await c0.newPage(); await p0.goto(L+"/",{waitUntil:"networkidle"}); const k=p0.getByRole("button",{name:"Bare nødvendige"}).first(); if (await k.count()) await k.click(); await p0.waitForTimeout(300); const lager=await c0.storageState(); await c0.close();
 const c=await b.newContext({viewport:V,deviceScaleFactor:1.5,locale:"nb-NO",storageState:lager}); const p=await c.newPage();
 const T0=new Date("2026-12-14T12:00:00Z"); await p.clock.install({time:T0}); await p.clock.pauseAt(new Date(T0.getTime()+1));
 await p.goto(L+"/",{waitUntil:"networkidle"}); await p.evaluate(()=>document.fonts.ready);
 await p.evaluate(()=>{ window.__t0=new WeakMap(); const m=document.createElement("div"); m.id="__mus"; m.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 3l14 8-6.2 1.6L9.6 19z" fill="#0b1426" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>'; m.style.cssText="position:fixed;left:0;top:0;z-index:99999;pointer-events:none;transform:translate(1500px,300px);filter:drop-shadow(0 2px 3px rgb(0 0 0 / .35))"; document.body.appendChild(m); });
 const S=".fs[data-pc]"; const midt=async(sel)=>{const r=await p.locator(sel).boundingBox(); return [r.x+r.width/2, r.y+r.height/2];};
 const neste=await midt(S+' .fs-pil[aria-label="Neste kort"]'); const bane=await p.locator(S+" .fs-bane").boundingBox(); const cx=bane.x+bane.width/2, cy=bane.y+bane.height/2;
 // Tidslinje for musa: [sekund, x, y]
 const vei=[[0,1380,250],[8.3,1380,250],[9.2,neste[0],neste[1]],[10.9,neste[0],neste[1]],[11.8,cx-250,cy+10],[12.9,cx-250,cy+10],[13.6,cx+10,cy+30],[16,cx+10,cy+30]];
 const klikk=[[9.5,"neste"],[10.4,"neste"],[12.1,"side"]];
 const pos=(t)=>{ for(let i=1;i<vei.length;i++){ if(t<=vei[i][0]){ const [t0,x0,y0]=vei[i-1],[t1,x1,y1]=vei[i]; const u=t1===t0?1:(t-t0)/(t1-t0); const e=0.5-0.5*Math.cos(Math.PI*u); return [x0+(x1-x0)*e,y0+(y1-y0)*e]; } } return vei[vei.length-1].slice(1); };
 const SEK=15, FPS=30, N=SEK*FPS, dir="ff"; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir); let gjort=0;
 for (let i=0;i<N;i++){ const t=i/FPS; const [x,y]=pos(t);
  await p.mouse.move(x,y);
  while (gjort<klikk.length && t>=klikk[gjort][0]) { await p.mouse.down(); await p.mouse.up(); gjort++; }
  await p.clock.runFor(1000/FPS);
  await p.evaluate(([t,x,y,trykk])=>{ const m=document.getElementById("__mus"); m.style.transform=`translate(${x-5}px,${y-3}px) scale(${trykk?0.86:1})`;
   for (const a of document.getAnimations()) { if (a.timeline!==document.timeline) continue; a.pause(); if(!window.__t0.has(a)) window.__t0.set(a, a instanceof CSSTransition || /fs-inn/.test(a.animationName||"") ? t : 0); a.currentTime=(t-window.__t0.get(a))*1000; } },[t,x,y,klikk.some(k=>t>=k[0]&&t<k[0]+0.15)]);
  await p.screenshot({path:`${dir}/${String(i).padStart(4,"0")}.png`}); }
 await b.close(); console.log("ok",N);})().catch(e=>{console.log("FEIL",e.message.split("\n").slice(0,3).join(" | "));process.exit(1)});
