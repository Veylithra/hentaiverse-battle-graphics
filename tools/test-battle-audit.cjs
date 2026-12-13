'use strict';
// Run against a bundled userscript, in a fresh offline Chromium profile.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.HVS_PLAYWRIGHT||'playwright');
const bundle=fs.readFileSync(process.argv[2] || path.join(__dirname,'..','HentaiVerse-Battle-Graphics.user.js'),'utf8');
(async()=>{
  const b=await chromium.launch({executablePath:process.env.HVS_CHROME});
  try{
    const page=await b.newPage({viewport:{width:1440,height:900}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<main id="battle_main"><div id="battle_left"></div><div id="battle_right"></div><table id="textlog" hidden><tbody></tbody></table></main><div id="ctrl-widget">Battle style: Staff</div>'}):r.abort());
    await page.goto('https://hentaiverse.org/battle');
    await page.evaluate(()=>{
      window.calls={};window.hits=[];
      window.spawn=()=>{
        const root=document.querySelector('#battle_right');
        root.querySelectorAll('.btm1').forEach(el=>el.remove());
        root.insertAdjacentHTML('beforeend',Array.from({length:8},(_,i)=>'<div class="btm1" id="mkey_'+(i+1)+'"><div class="btm2">Goblin '+i+'</div><img src="/nbarfg.png" width="120"><img src="/nbargreen.png" width="120"></div>').join(''));
      };
      spawn();
      document.querySelector('tbody').innerHTML='<tr><td>You hit Goblin 1 for 17 fire damage.</td></tr>'.repeat(30000);
    });
    const src=bundle.replace('function schedule() {','window.audit={refresh,pauseBattleVisuals,resumeBattleVisuals,sizes:()=>[nativeCardHomes.size, cards.size,damageSnapshot.length],avatar:()=>chosenAvatar}; function schedule() {')
      .replace(/function (syncAvatar|activePortraitArt|refresh)\([^)]*\) \{/g,'$& calls.$1=(calls.$1||0)+1;')
      .replace('function queueCombatVisuals(hits, playerHits, soundHits) {','$& window.hits.push(...soundHits.map(hit=>hit.amount));');
    await page.addScriptTag({content:src});
    await page.waitForTimeout(400);
    const stats=await page.evaluate(async()=>{
      const idleStart=calls.refresh;
      await new Promise(r=>setTimeout(r,350));
      const idleRefreshes=calls.refresh-idleStart;
      const times=[];
      for(let i=0;i<16;i++){
        calls={};
        const t=performance.now(); audit.refresh(); times.push(performance.now()-t);
      }
      const merges=calls.activePortraitArt;
      const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));
      for(let i=0;i<20;i++){spawn();await frame();}
      const retained=audit.sizes();
      audit.pauseBattleVisuals();
      const t=performance.now();audit.resumeBattleVisuals();
      const resumeMs=performance.now()-t, resumed=audit.sizes();
      await frame();calls={};hits=[];
      const tbody=document.querySelector('tbody');
      tbody.insertAdjacentHTML('afterbegin','<tr><td>You hit Goblin 1 for 42 fire damage.</td></tr>'.repeat(12));
      await frame();
      const burst=[...hits],syncs=calls.syncAvatar;
      hits=[];
      tbody.rows[120].cells[0].textContent='You hit Goblin 1 for 123 fire damage.';
      await frame();
      const edited=[...hits];
      hits=[];
      tbody.rows[120].cells[0].textContent='You hit Goblin 1 for 123 fire damage.';
      await frame();
      const replay=[...hits];
      document.querySelector('#ctrl-widget').textContent='战斗风格: One-Handed';
      window.dispatchEvent(new Event('jpx_ctrlWidget_update'));
      await frame();
      return {idleRefreshes,medianMs:times.slice(4).sort((a,b)=>a-b)[6],merges,retained,resumeMs,resumed,burst,syncs,edited,replay,avatar:audit.avatar()};
    });
    await page.setViewportSize({width:390,height:844});
    await page.waitForTimeout(150);
    assert.equal(await page.locator('.hv-battle-face').count(),8);
    console.log(stats,errors);
    assert.deepEqual(errors,[]);
    if(!process.argv[2]){
      assert.equal(stats.avatar,'shield-knight');
      assert(stats.idleRefreshes<4,'refresh should not reschedule itself');
      assert.deepEqual(stats.retained,[8,8,160]);
      assert.equal(stats.resumed[2],160);
      assert.deepEqual(stats.burst,Array(12).fill('42'));
      assert.deepEqual(stats.edited,['123']);
      assert.deepEqual(stats.replay,[]);
      assert.equal(stats.merges,1);
    }
  } finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
