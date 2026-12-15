// Clean Carz er ikke lenger publisert; ta skjermbilder fra lokal kildekode.
import { chromium } from 'playwright';
const base = 'file:///D:/Emilius%20Lius/Clean%20Carz/';
const out = 'src/assets/arbeid';
const b = await chromium.launch({ channel: 'chrome' });
async function settle(p){ const h=await p.evaluate(()=>document.body.scrollHeight); for(let y=0;y<h;y+=400){await p.evaluate(v=>scrollTo(0,v),y);await p.waitForTimeout(120);} await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(1500); }
const d = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:1.5 });
for (const [f,n] of [['index.html','forside'],['tjenester.html','tjenester'],['om-oss.html','om-oss'],['bestill.html','bestill']]) {
  await d.goto(base+f,{waitUntil:'load'}); await settle(d); await d.screenshot({path:`${out}/clean-carz-${n}.png`});
}
const m = await b.newPage({ viewport:{width:390,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true });
await m.goto(base+'index.html',{waitUntil:'load'}); await settle(m); await m.screenshot({path:`${out}/clean-carz-mobil.png`});
await b.close();
