const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:640,height:220}});
await p.setContent('<body style="margin:0;background:#2a2a2a;padding:30px;display:flex;gap:30px;align-items:center">'+fs.readFileSync('public/logo.svg','utf8')+'<img src="data:image/png;base64,'+fs.readFileSync('public/icon-192.png').toString('base64')+'" width=96><img src="data:image/png;base64,'+fs.readFileSync('public/favicon-32.png').toString('base64')+'" width=32></body>');
await p.screenshot({path:process.argv[2]});await b.close()})();
