const {chromium}=require('playwright');(async()=>{const [,,url,w,h,out]=process.argv;const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:+w,height:+h}});
await p.goto(url,{waitUntil:'networkidle'});await p.waitForTimeout(1500);await p.screenshot({path:out});await b.close()})()
