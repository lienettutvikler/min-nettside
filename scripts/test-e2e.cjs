// Ende-til-ende: fyller ut kontaktskjema og konfigurator mot lokal server (port 4322)
const {chromium}=require('playwright');
(async()=>{const out=process.argv[2];const base='http://localhost:4322';const b=await chromium.launch({channel:'chrome'});
const errs=[];
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
// Kontaktskjema
await p.goto(base+'/kontakt',{waitUntil:'networkidle'});
await p.fill('#k-navn','Kari Nordmann');await p.fill('#k-epost','kari@example.com');await p.fill('#k-melding','Hei, jeg trenger en ny nettside for salongen.');
await p.check('input[name="consent"]');await Promise.all([p.waitForURL('**/takk'),p.click('[data-contact] button[type="submit"]')]);
console.log('kontakt →', new URL(p.url()).pathname, '|', (await p.textContent('h1')).trim());
// Konfigurator
await p.goto(base+'/start?pakke=bedrift',{waitUntil:'networkidle'});
await p.click('[data-next]');await p.check('input[value="tekst"]',{force:true});await p.click('[data-addon="tekst"] [data-qty-inc]');await p.click('[data-addon="tekst"] [data-qty-inc]');
console.log('bedrift + tekst×3:', await p.textContent('[data-total]'));
await p.click('[data-next]');
await p.fill('#s-firma','Salong Kari');await p.fill('#s-bransje','Frisør');await p.fill('#s-beskrivelse','Ny side med bookinglenke og galleri.');
await p.click('[data-next]');await p.fill('#s-navn','Kari Nordmann');await p.fill('#s-epost','kari@example.com');await p.check('input[name="consent"]');
if(out) await p.screenshot({path:out+'/e2e-start-mobil.png',fullPage:false});
await Promise.all([p.waitForURL('**/takk'),p.click('[data-next]')]);
await p.waitForTimeout(600);
console.log('start →', new URL(p.url()).pathname, '|', (await p.textContent('h1')).trim(), '|', await p.textContent('[data-sum-price]'));
if(out) await p.screenshot({path:out+'/e2e-takk-mobil.png',fullPage:true});
console.log('konsoll:', errs.join(' | ')||'ok');await b.close()})();
