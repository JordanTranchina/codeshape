// End-to-end test: loads the unpacked extension in Chromium, serves test/sample.html on :8765 (run: python3 -m http.server 8765 -d test), then drives panel.html.
// Run: CHROME=/path/to/chromium node test/e2e.js
const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const path=require('path');const EXT=path.resolve(__dirname,'..');
(async()=>{
const ctx=await chromium.launchPersistentContext(require('os').tmpdir()+'/csprof'+Date.now(),{headless:true,channel:'chromium',executablePath:process.env.CHROME||undefined,args:['--headless=new',`--disable-extensions-except=${EXT}`,`--load-extension=${EXT}`],viewport:{width:1000,height:800}});
let [sw]=ctx.serviceWorkers(); if(!sw) sw=await ctx.waitForEvent('serviceworker');
const id=sw.url().split('/')[2]; console.log('ext id',id);
const errs=[];
const page=await ctx.newPage(); await page.goto('http://localhost:8765/sample.html'); await page.waitForTimeout(800);
const tab=await sw.evaluate(async()=>{const t=await chrome.tabs.query({url:'http://localhost:8765/*'});return t[0].id;});
const panel=await ctx.newPage(); panel.on('pageerror',e=>errs.push(e.message)); panel.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await panel.setViewportSize({width:400,height:800});
await panel.goto(`chrome-extension://${id}/panel.html`); await panel.waitForTimeout(500);
// panel runs in a tab here, so point "active tab" at the article tab
await panel.evaluate((t)=>{const q=chrome.tabs.query.bind(chrome.tabs);chrome.tabs.query=async(o)=>o&&o.active?[{id:t}]:q(o);tabId=t;},tab);
console.log('empty visible',await panel.$eval('#empty',e=>!e.hidden));
await panel.screenshot({path:require('os').tmpdir()+'/e_empty.png'});
// 1) Select all body text button
await panel.click('#selAllEmpty'); await panel.waitForTimeout(800);
const dump=async()=>panel.$$eval('#code .ln',ls=>ls.map(l=>l.querySelectorAll('.ind').length+'|'+(l.querySelector('.txt')?.textContent||'')).join('\n'));
console.log('--- body:\n'+await dump());
console.log('page selection:',JSON.stringify(await page.evaluate(()=>String(getSelection()).slice(0,60))));
await panel.screenshot({path:require('os').tmpdir()+'/e_body.png'});
// 2) live selection of the list from the page (follow mode)
await page.bringToFront();
await page.evaluate(()=>{const r=document.createRange();r.setStartBefore(document.querySelector('h2'));r.setEndAfter(document.querySelector('ul'));getSelection().removeAllRanges();getSelection().addRange(r);});
await page.waitForTimeout(1200);
console.log('--- list selection:\n'+await dump());
console.log('toast',await panel.$eval('#toast',e=>e.className));
await panel.screenshot({path:require('os').tmpdir()+'/e_list.png'});
// 3) settings checkboxes
await panel.click('#settingsBtn'); await panel.click('#optNums'); await panel.waitForTimeout(300);
console.log('nums hidden',await panel.$eval('#code .no',e=>e.style.display));
await panel.screenshot({path:require('os').tmpdir()+'/e_set.png'});
await panel.click('#optNums');
// 4) toolbar select-all with follow paused
await panel.keyboard.press('Escape'); await panel.click('#follow');
await panel.click('#selAll'); await panel.waitForTimeout(800);
console.log('after toolbar selAll lines',(await dump()).split('\n').length);
console.log('errors',errs);
await ctx.close();})().catch(e=>{console.error(e);process.exit(1)});
