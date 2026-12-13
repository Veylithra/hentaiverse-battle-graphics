'use strict';
// Usage: node tools/test-global-controls.cjs <built-side-scroll> <built-card-battle>
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {chromium}=require(process.env.HVS_PLAYWRIGHT||'playwright');
const read=f=>fs.readFileSync(f,'utf8');
const bg=read(path.join(__dirname,'../HentaiVerse-Battle-Graphics.user.js'));
const locales={
  'ko':['수동','자동','전투 스타일'],'en':['Manual','Auto','Battle style'],
  'ja':['手動','自動','戦闘スタイル'],'zh-CN':['手动','自动','战斗风格'],'zh-TW':['手動','自動','戰鬥風格']
};
const roots=process.argv.slice(2,4);
const commands=['attack','skill','items','spirit','defend','focus'];
async function run(browser,locale,plus){
  const [manual,auto,style]=locales[locale];
  const page=await browser.newPage({locale,viewport:plus?{width:1280,height:720}:{width:390,height:844},hasTouch:true,isMobile:!plus});
  page.setDefaultTimeout(4500);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const native='<div id="ctrl-widget" style="position:fixed;right:0;top:0">'+
    (plus?'<div id="mode" class="jpx-widget-info" role="button"><div data-row-id="isActiveBattle"><span class="jpx-widget-info-value">'+manual+'</span></div></div>':
    '<div>Mode: <button id="mode">'+manual+'</button></div>')+'<div>'+style+': Staff</div></div>';
  const fixture='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><main id="battle_main" style="isolation:isolate"><div id="battle_left"><div id="pane_vitals"></div>'+
    commands.map(k=>'<button id="ckey_'+k+'" onclick="trace.push(this.id)">'+k+'</button>').join('')+
    '</div><div id="infopane"></div><div id="battle_right"><div class="btm1" id="mkey_1" onclick="trace.push(this.id)"><div class="btm2">Goblin</div></div></div><table id="textlog"><tbody><tr><td>Round 1 / 25</td></tr></tbody></table></main><div id="original-host">'+native+'</div>';
  await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(r.request().isNavigationRequest())return r.fulfill({contentType:'text/html',body:fixture});
    const m=u.pathname.match(/^\/Veylithra\/hentaiverse-(side-scroll|card-battle)\/main\/((?:dist\/packs|assets\/(?:cardfx|bgm))\/[\w/.-]+)$/);
    if(!m||m[2].includes('..'))return r.abort();
    return r.fulfill({path:path.join(roots[Number(m[1]==='card-battle')],m[2]),headers:{'Access-Control-Allow-Origin':'*'}});
  });
  try{
    await page.goto('https://hentaiverse.org/battle');
    await page.evaluate(({plus,manual,auto})=>{
      window.trace=[];
      window.choices=[];
      // Delayed native menus, with delegation on the original parent and hover-gated commands.
      const pane=document.getElementById('infopane');
      pane.style.cssText='transform:translateZ(0);overflow:hidden;height:1px';
      for(const key of ['skill','items']){
        const button=document.getElementById('ckey_'+key);
        let ready=false;
        button.onmouseover=()=>{ready=true};
        button.addEventListener('click',()=>{
          if(!ready)return;
          ready=false;
          setTimeout(()=>{
            const rows=key==='skill'?'bts':'bti3';
            const list=document.createElement(plus?'table':'div');
            if(plus)list.id=key==='skill'?'table_magic':'table_item';
            else list.className=rows;
            const content='<div style="height:750px">List</div><div role="button" data-choice="'+key+'" style="padding:10px">'+key+'</div>';
            if(plus){
              const cell=list.insertRow().insertCell();
              cell.innerHTML=content;
            }else list.innerHTML=content;
            pane.replaceChildren(list);
          },80);
        });
      }
      pane.addEventListener('click',e=>{
        const choice=e.target.dataset.choice;
        if(choice){
          choices.push(choice);
          pane.replaceChildren();
        }
      });
      const mode=document.getElementById('mode');
      window.original=mode;
      mode.addEventListener(plus?'pointerdown':'click',event=>{
        trace.push(event.isTrusted?'mode':'synthetic');
        const node=mode.querySelector('span')||mode;
        setTimeout(()=>{node.textContent=node.textContent===manual?auto:manual;},120);
      });
    },{plus,manual,auto});
    async function choose(key){
      if(!['skill','items'].includes(key))return;
      const choice=page.locator('[data-choice='+key+']');
      if(plus)await choice.click({timeout:2300});else await choice.tap({timeout:2300});
      await choice.waitFor({state:'detached',timeout:1000});
      assert.deepEqual(await page.evaluate(()=>choices.splice(0)),[key]);
      await page.waitForFunction(()=>!document.querySelector('#infopane[popover], #infopane [popover]'),null,{timeout:1200});
    }
    async function checkStop(f){
      const prefix={ko:'일시 정지',en:'Stop',ja:'停止','zh-CN':'暂停','zh-TW':'暫停'}[locale];
      const state=async text=>page.evaluate(({text,plus})=>{
        let ready=document.querySelector('#ready-value');
        if(!ready){
          const row=document.createElement('div');
          if(plus)row.dataset.rowId='readyNext';
          else row.textContent='Ready next: ';
          ready=document.createElement('span');
          ready.className='jpx-widget-info-value';
          ready.id='ready-value';
          row.append(ready);
          document.querySelector('#ctrl-widget').append(row);
        }
        ready.textContent=text;
        window.dispatchEvent(new Event('jpx_ctrlWidget_update'));
      },{text,plus});
      const view=f||page;
      const selector=f?'#jpx-main.jpx-stop':'.hv-jpx-warning';
      const notice=f?'#jpx-reason':'#hv-jpx-warning-notice';
      for(const [text,part] of [[prefix+"：Can't use Spirit Elixir",'Spirit Elixir'],['No available action.','available action'],[prefix+': MP <10%','MP <10%']]){
        await state(text);
        await view.waitForSelector(selector,{timeout:1800});
        await view.waitForFunction(([s,v])=>document.querySelector(s)?.innerText.includes(v),[notice,part],{timeout:1800});
        assert(await view.locator(notice).isVisible());
        const orange=await view.locator(selector).first().evaluate(el=>{
          const s=getComputedStyle(el);
          return s.backgroundImage.includes('rgb(189, 84, 12)') || s.backgroundColor==='rgb(168, 67, 4)';
        });
        assert(orange,'stop state needs an orange button');
        if(f)assert.equal(await page.locator('#hv-jpx-warning-notice').count(),0);
      }
      for(const text of ['Cure','0','-1']){
        await state(text);
        await view.waitForSelector(selector,{state:'detached',timeout:1800});
        assert(!await view.locator(notice).isVisible());
      }
    }
    const bundles=roots.map(dir=>{
      const file=fs.readdirSync(path.join(dir,'src')).find(f=>f.endsWith('.user.js'));
      return read(path.join(dir,'dist',file.replace('.user.js',(locale==='ko'?'':'.'+locale)+'.user.js')));
    });
    await page.addScriptTag({content:bg});
    await page.waitForSelector('.hv-modern-commands button');
    const initial=await page.locator('#ctrl-widget').evaluate(el=>[el.parentElement.className,el.style.position,el.style.opacity]);
    if(locale==='ja' && !plus){
      // JPX was pinned, then an AJAX refresh retired its original parent.
      await page.waitForSelector('.hv-jpx-slot-12 #ctrl-widget');
      await page.locator('#original-host').evaluate(el=>el.remove());
    }
    await page.evaluate(scripts=>{for(const src of scripts){const script=document.createElement('script');script.textContent=src;document.head.append(script);script.remove();}},plus?bundles.reverse():bundles);
    await page.waitForSelector('iframe');
    const first=await page.locator('iframe').evaluate(el=>el.parentElement.id.split('-')[0]);
    for(const id of [first,first==='hvss'?'hvcb':'hvss']){
      if(!await page.locator('iframe').count())await page.locator('#'+id+'-launcher button').click();
      await page.waitForSelector('#'+id+'-overlay iframe');
      assert.equal(await page.locator('iframe').count(),1);
      const f=page.frames()[1];
      await f.waitForFunction(n=>document.querySelector('#res-status')?.textContent.includes(n+'/'+n),id==='hvss'?36:6,{timeout:9000});
      await page.waitForTimeout(450);
      await page.evaluate(()=>trace.length=0);
      await checkStop(f);
      for(const mode of ['AUTO','MANUAL']){
        const box=await f.locator('#jpx-main').boundingBox();
        const x=box.x+box.width/2,y=box.y+box.height/2;
        if(!await page.evaluate(([x,y])=>original.contains(document.elementFromPoint(x,y)),[x,y])){
          console.log(id,x,y,await page.evaluate(([x,y])=>[document.elementFromPoint(x,y)?.outerHTML.slice(0,120),...['#ctrl-widget','#mode','.hv-jpx-slot-12'].map(q=>{const e=document.querySelector(q);return [q,e?.getBoundingClientRect().toJSON(),e?.getAttribute('style'),e?.parentElement.className]})],[x,y]));
          throw Error('Native mode button covered');
        }
        if(plus)await page.mouse.click(x,y);else await page.touchscreen.tap(x,y);
        await f.waitForFunction(m=>document.querySelector('#jpx-mode').textContent===m,mode,{timeout:1800});
      }
      for(const key of commands){
        await f.locator('#command-toggle').click();
        await f.locator('[data-cmd='+key+']').click();
        await page.waitForFunction(k=>trace.at(-1)==='ckey_'+k,key,{timeout:1500});
        await choose(key);
        if(key==='attack'){
          await f.locator(id==='hvss'?'#roster .roster-card':'#foes .foe').first().click();
          await page.waitForFunction(()=>trace.at(-1)==='mkey_1',null,{timeout:1500});
        }
      }
      assert.deepEqual(await page.evaluate(()=>trace),['mode','mode','ckey_attack','mkey_1',...commands.slice(1).map(k=>'ckey_'+k)]);
      await f.locator('#close-button').click();
      await page.waitForTimeout(330);
      assert.equal(await page.locator('iframe').count(),0);
      assert(await page.evaluate(()=>original===document.querySelector('#mode')&&document.querySelectorAll('#ctrl-widget').length===1));
      assert.deepEqual(await page.locator('#ctrl-widget').evaluate(el=>[el.parentElement.className,el.style.position,el.style.opacity]),initial);
    }
    await page.evaluate(()=>trace.length=0);
    await checkStop(null);
    for(const [idx,btn] of (await page.locator('.hv-modern-commands button').all()).entries()){
      await btn.click();
      await choose(commands[idx]);
    }
    assert.deepEqual(await page.evaluate(()=>trace),commands.map(k=>'ckey_'+k));
    assert.deepEqual(errors,[]);
    console.log(locale,plus?'JPX+ desktop':'JPX mobile',first,'PASS');
  }catch(e){
    console.error(locale,plus,await page.evaluate(()=>[window.trace,document.characterSet,original.innerText,document.querySelector('#ctrl-widget').innerText]),errors,await page.frames()[1]?.evaluate(()=>document.querySelector('#jpx-mode')?.textContent));
    throw e;
  }finally{await page.close();}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HVS_CHROME});
 try{for(const locale of Object.keys(locales))for(const plus of [false,true])await run(browser,locale,plus);}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
