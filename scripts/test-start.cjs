// Klikker gjennom konfiguratoren og sjekker pris + feilvisning
const {chromium}=require('playwright');
(async()=>{const [,,out,w='1280']=process.argv;const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:+w,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:4321/start?pakke=start',{waitUntil:'networkidle'});
const t=async()=>p.textContent('[data-total]');
console.log('start-pakke:',await t());
await p.click('label.pkg-opt:has(input[value="premium"])');console.log('premium:',await t());
await p.click('[data-next]');
await p.check('input[value="side"]',{force:true});await p.click('[data-addon="side"] [data-qty-inc]');
await p.check('input[value="epost"]',{force:true});
console.log('premium + 2 sider + epost:',await t(), '| logo disabled:', await p.isDisabled('input[value="logo"]'));
await p.click('label.care-opt:has(input[value="pluss"])');
if(out) await p.screenshot({path:out+'/start-step2-'+w+'.png',fullPage:true});
await p.click('[data-next]');
await p.click('[data-next]'); // skal feile validering
console.log('feil steg3:', await p.textContent('[data-error-for="company"]'));
await p.fill('#s-firma','Testfirma AS');await p.fill('#s-bransje','Rørlegger');await p.fill('#s-beskrivelse','Vi trenger en ny nettside med booking.');
await p.click('[data-next]');
await p.fill('#s-navn','Test Testesen');await p.fill('#s-epost','test@example.com');
await p.check('input[name="consent"]');
console.log('oppsummering:', (await p.textContent('[data-summary]')).replace(/\s+/g,' '));
if(out) await p.screenshot({path:out+'/start-step4-'+w+'.png',fullPage:true});
await p.click('[data-next]');await p.waitForTimeout(1500);
console.log('feilboks synlig:', await p.isVisible('[data-form-error]'), '|', (await p.textContent('[data-form-error]')).replace(/\s+/g,' ').trim());
if(out) await p.screenshot({path:out+'/start-error-'+w+'.png'});
console.log('konsoll:', errs.filter(e=>!e.includes('404')&&!e.includes('405')).join(' | ')||'ok');
await b.close()})();
