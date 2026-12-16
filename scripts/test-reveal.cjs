// Tar bilder av ScrollGradientReveal ved ulike scrollposisjoner
const {chromium}=require('playwright');
(async()=>{const out=process.argv[2];const b=await chromium.launch({channel:'chrome'});const errs=[];
for(const [w,h] of [[1280,800],[375,812]]){
  const p=await b.newPage({viewport:{width:w,height:h}});
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
  await p.goto('http://localhost:4322/',{waitUntil:'networkidle'});
  const top=await p.evaluate(()=>{const s=document.querySelector('section[aria-label="Fra første samtale til ferdig nettside"]');return s.getBoundingClientRect().top+scrollY});
  const len=await p.evaluate(()=>document.querySelector('section[aria-label="Fra første samtale til ferdig nettside"] > div').offsetHeight-innerHeight);
  for(const f of [0,0.15,0.45,0.75,1]){
    await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),top+len*f);await p.waitForTimeout(f===0?1500:900);
    await p.screenshot({path:`${out}/reveal-${w}-${Math.round(f*100)}.png`});
  }
}
console.log('konsoll:',errs.join(' | ')||'ok');await b.close()})();
