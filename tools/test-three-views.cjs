'use strict';
// Pass the built Side Scroll and Card Battle directories, optionally a baseline graphics file.
const {chromium}=require(process.env.HVS_PLAYWRIGHT||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(f,'utf8');
const graphics=read(process.argv[4]||path.resolve(__dirname,'../HentaiVerse-Battle-Graphics.user.js'))
  .replace('function queueCombatVisuals(hits, playerHits, soundHits) {','function queueCombatVisuals(hits, playerHits, soundHits) { if (soundHits.length) window.bgHits++;');
const scripts={bg:graphics};
const dirs=process.argv.slice(2,4);
for(const [i,key] of ['hvss','hvcb'].entries()){
  const entry=fs.readdirSync(path.join(dirs[i],'src')).find(f=>f.endsWith('.user.js'));
  scripts[key]=read(path.join(dirs[i],'dist',entry)).replace('function sync() {','function sync() { window.ticks=(window.ticks||0)+1;').replace('previousLogRows=rows;', 'window.logSeen=rows[0]?.line; previousLogRows=rows;').replace('function post(type, payload = {}) {','function post(type, payload = {}) { if(type==="events") window.damage.push(...payload.events.filter(e=>e.kind==="monster-hit"));');
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HVS_CHROME});
 try{
  for(const order of [
    ['bg','hvss','hvcb'], ['bg','hvcb','hvss'],
    ['hvss','bg','hvcb'], ['hvcb','bg','hvss'],
    ['hvss','hvcb','bg'], ['hvcb','hvss','bg']
  ]){
   const page=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(6000);
   await page.route('**/*',route=>{
     const u=new URL(route.request().url());
     if(route.request().isNavigationRequest())return route.fulfill({contentType:'text/html',body:'<main id="battle_main"><div id="battle_left"></div><div id="battle_right"><div class="btm1" id="mkey_1"><div class="btm2">Goblin</div><img src="/nbargreen.png" width="100"></div></div><table id="textlog"><tbody><tr><td>Round 1 / 10</td></tr></tbody></table></main><div id="ctrl-widget">Battle style: Staff</div>'});
     const m=u.pathname.match(/^\/Veylithra\/hentaiverse-(side-scroll|card-battle)\/main\/((?:dist\/packs|assets\/(?:bgm|cardfx))\/[\w/-]+\.(?:json|webp|opus))$/);
     if(m)return route.fulfill({path:path.join(dirs[Number(m[1]==='card-battle')],m[2]),headers:{'Access-Control-Allow-Origin':'*'}});
     return route.abort();
   });
   await page.goto('https://hentaiverse.org/battle');
   await page.evaluate(()=>{window.bgHits=0;window.damage=[];});
   for(const id of order)await page.addScriptTag({content:scripts[id]});
   await page.waitForSelector('iframe');
   const first=await page.locator('iframe').evaluate(el=>el.parentElement.id.split('-')[0]);
   const hit=async n=>{
     await page.evaluate(n=>document.querySelector('tbody').insertAdjacentHTML('afterbegin','<tr><td>You hit Goblin for '+n+' fire damage.</td></tr>'),n);
     await page.waitForTimeout(1000);
   };
   for(const [index,key] of [first,first==='hvss'?'hvcb':'hvss'].entries()){
     if(index){
       await page.setViewportSize({width:390,height:844});
       await page.locator('#'+key+'-launcher button').evaluate(b=>b.click());
     }
     await page.waitForSelector('#'+key+'-overlay iframe');
     assert.equal(await page.locator('iframe').count(),1);
     await page.waitForFunction(()=>window.logSeen);
     await page.waitForTimeout(950);
     const prior=await page.evaluate(()=>window.ticks);
     await hit(500+index);
     const seen=await page.evaluate(()=>[bgHits,damage.map(h=>h.amount)]);
     const ticks=(await page.evaluate(()=>window.ticks))-prior;
     console.log(order,key,seen,{ticks});
     assert.equal(seen[1].length,index+1);
     if(!process.argv[4]){
       assert.equal(seen[0],0);
       assert(ticks<10,'JPX/graphics must not cause continuous foreground sync');
     }
     await page.frames()[1].locator('#close-button').click();
     await page.waitForTimeout(400);
     assert.equal(await page.locator('iframe').count(),0);
   }
   await hit(502);
   const result=await page.evaluate(()=>[bgHits,damage.length,document.querySelectorAll('#ctrl-widget').length,document.querySelectorAll('.hv-battle-face').length]);
   console.log('native',result,errors);
   assert.deepEqual(result,[process.argv[4]?3:1,2,1,1]);
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
