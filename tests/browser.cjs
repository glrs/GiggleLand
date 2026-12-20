// Optional development check: node tests/browser.cjs with Playwright + Chrome.
// Send a complete recorded input trace through the bundled controller. This
// isolates simulation time from real frame rate and never changes level state.
const {chromium}=require('playwright');
const {play}=require('./playthrough.cjs');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const out=process.env.CAPTURE;
const url=pathToFileURL(resolve(__dirname,'../index.html')).href;
const errors=[];
async function check(browser) {
  const page=await browser.newPage({viewport:{width:1152,height:648}});
  page.on('pageerror',err=>errors.push(String(err)));
  await page.addInitScript(()=>{
    // Capture the controller through its normal draw call, then drive it at 120 Hz.
    const queued=[];
    window.requestAnimationFrame=cb=>queued.push(cb);
    Object.defineProperty(window,'UI',{set(UI){
      Object.defineProperty(window,'UI',{value:UI});
      const draw=UI.prototype.draw;
      UI.prototype.draw=function(game) {window.g=game;draw.call(this,game);};
    },configurable:true});
  });
  const ready=async()=>page.waitForFunction(()=>window.g&&document.getElementById('status').textContent==='',null,{polling:25,timeout:6000});
  await page.goto(url);await ready();
  const shot=async label=>{
    await page.evaluate(()=>g.ui.draw(g));
    if(!out)return;
    const frame=await page.evaluate(()=>document.querySelector('canvas').toDataURL().split(',')[1]);
    fs.writeFileSync(resolve(out,label+'.png'),Buffer.from(frame,'base64'));
  };
  const key=async code=>{await page.keyboard.press(code);await page.evaluate(()=>g.ui.draw(g));};
  const mode=async()=>page.evaluate(()=>g.mode);
  assert.equal(await mode(),'title');
  await shot('title');
  await key('ArrowDown');await key('ArrowDown');await key('Enter');assert.equal(await mode(),'help');
  await shot('help');await key('Escape');await key('ArrowDown');await key('Enter');
  assert.equal(await page.evaluate(()=>g.save.muted),true);
  await key('m');await key('ArrowDown');await key('ArrowDown');await key('Enter');
  assert.equal(await mode(),'dialogue');
  for(const i of [0,1,2,3]){
    const {frames,events}=play(i);
    const segments=new Set([100,Math.floor(frames.length*.55),...events.filter(e=>['meeting','finish','gate'].includes(e.name)).map(e=>e.tick)]);
    if(i===3)segments.add(4390);
    if(i===0)segments.add(749);
    await shot('intro'+i);await key('Escape');
    let tick=0;
    for(const to of [...segments].sort((a,b)=>a-b)){
      await page.evaluate(inputs=>{
        const buttons=['left','right','down'];
        for(const input of inputs){
          if(g.mode!=='play')throw Error('Early stop in '+g.mode+' at '+g.stage.t);
          for(const key of buttons) {
            if(input[key]&&!g.has(key))g.press(key,key);
            else if(!input[key])g.held.delete(key);
          }
          if(input.jump)g.press('jump','jump');
          if(!input.hold)g.held.delete('jump');
          if(input.pulse){g.press('pulse','pulse');g.held.delete('pulse');}
          g.tick();
        }
      },frames.slice(tick,to));
      tick=to;
      await shot('level'+i+'-'+tick);
      if(await mode()==='dialogue') {
        while(await mode()==='dialogue') await key('Enter');
      }
    }
    assert.equal(await mode(),'transition');
    await page.evaluate(()=>{for(let k=0;k<110;k++)g.tick()});
    await shot('complete'+i);
    assert.equal(await mode(),i===3?'ending':'clear');
    console.log('Finished chapter',i+1,await page.evaluate(()=>g.save.best[g.stage.index]));
    if(i<3)await key('Enter');
  }
  await key('ArrowDown');await key('Enter');assert.equal(await mode(),'music');
  assert.equal(await page.evaluate(()=>g.tracks().length),6);
  for (const note of 'asdfghjk') {
    await key(note);
    await page.evaluate(()=>{for(let k=0;k<10;k++)g.tick()});
  }
  await shot('music');
  await key('ArrowLeft');await key('Enter');await shot('gloommix');
  assert.deepEqual(await page.evaluate(()=>[g.track,g.mix]),[4,false]);
  await key('Escape');assert.equal(await mode(),'ending');
  await key('ArrowUp');await key('Enter');await shot('chapters');
  await page.reload();await ready();
  assert.deepEqual(await page.evaluate(()=>[g.save.unlocked,g.save.best.map(b=>b.stars),g.save.current]),[3,[7,7,7,7],null]);
  await page.close();
}
async function touch(browser) {
  const p=await browser.newPage({viewport:{width:960,height:540},hasTouch:true,isMobile:true});
  p.on('pageerror',err=>errors.push(String(err)));
  await p.goto(url);await p.waitForFunction(()=>!document.querySelector('#status').textContent);
  const tap=async(x,y)=>{await p.touchscreen.tap(x*2,y*2);await p.waitForTimeout(100);};
  await tap(105,170);await tap(240,120);await tap(240,120);
  const dev=await p.context().newCDPSession(p);
  const hold=async(points)=>dev.send('Input.dispatchTouchEvent',{type:points.length?'touchStart':'touchEnd',touchPoints:points.map(([x,y],id)=>({x:x*2,y:y*2,id}))});
  await hold([[82,232]]);await p.waitForTimeout(855);await hold([[82,232],[449,219]]);
  await p.waitForTimeout(190);
  if(out)await p.screenshot({path:resolve(out,'touch.png')});
  await hold([]);await tap(458,19);
  const save=await p.evaluate(()=>JSON.parse(localStorage.getItem('giggleland.adventure.v1')));
  assert.equal(save.slots[0].stones,1);
  await tap(240,133);await tap(240,226);await tap(240,201);
  await p.reload();await p.waitForFunction(()=>!document.querySelector('#status').textContent);
  await tap(100,166);await tap(458,19);
  if(out)await p.screenshot({path:resolve(out,'resume.png')});
  await p.close();console.log('Touch sequence and reload complete');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {await check(browser);await touch(browser);assert.deepEqual(errors,[]);}
  finally{await browser.close();}
})().catch(err=>{console.error(err,errors);process.exit(1);});
