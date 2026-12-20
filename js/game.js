(() => {
  'use strict';
  const audio=window.GiggleAudio, screen=document.getElementById('screen');
  const storageKey='giggleland.adventure.v1';
  const dt=1/120;
  const piano=['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK'];
  const keys={
    ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'down',KeyS:'down',
    ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyZ:'jump',KeyX:'pulse',ShiftLeft:'pulse',ShiftRight:'pulse',
    Enter:'confirm',NumpadEnter:'confirm',Escape:'back',KeyP:'pause',KeyF:'fullscreen',KeyM:'mute'
  };
  function load() {
    try {
      const o=JSON.parse(localStorage.getItem(storageKey));
      if(o && Number.isInteger(o.unlocked) && Chapters[o.unlocked] && Array.isArray(o.best) && Array.isArray(o.slots)
        && (!o.current || (Number.isInteger(o.current.index) && Chapters[o.current.index] && o.current.index<=o.unlocked))) {
        o.best=Chapters.map((_,i)=>{
          const b=o.best[i];
          return b && Number.isFinite(b.time) && b.time>=0 ? {time:b.time,stars:b.stars&7} : null;
        });
        return o;
      }
    } catch {}
    return {unlocked:0,best:[],slots:[],current:null,muted:false};
  }
  class Game {
    constructor(art) {
      this.c=screen.getContext('2d',{alpha:false});
      this.c.scale(3,3);
      this.c.imageSmoothingEnabled=false;
      this.c.imageSmoothingQuality='high';
      this.ui=new UI(this.c,art);
      this.world=new Paint.World(this.c,art);
      this.save=load();this.persist=true;
      this.time=0; this.clock=0;
      this.touch=matchMedia('(pointer:coarse)').matches;
      this.held=new Map();this.pressed=new Set();this.pad=new Set();
      this.write();
      audio.mute(this.save.muted);
      this.set('title');
      this.listen();
      this.ui.draw(this);
    }
    write() {
      try {localStorage.setItem(storageKey,JSON.stringify(this.save));}
      catch {this.persist=false;}
    }
    remember() {
      const s=this.stage;
      if (!s || s.done) return;
      this.save.slots[s.index]=s.snapshot();
      this.save.current={index:s.index};
      this.write();
    }
    set(mode) {
      this.mode=mode; this.changed=this.time;
      this.held.clear();this.pressed.clear();
      this.ui.hits=[];
      this.focus=this.menu()[0];
      screen.style.cursor='default';
      audio.pause(mode==='pause'||mode==='help'&&!!this.stage||document.hidden);
      const live=document.getElementById('accessible');
      live.textContent=mode==='dialogue'?this.lines[this.line].slice(0,2).join('. '):mode==='title'?'GiggleLand. Start game, Chapters, How to Play.':
        (this.stage?.data.name||'GiggleLand')+' '+mode;
      if(mode==='dialogue' && this.lines[this.line][2]) audio.sfx(this.lines[this.line][2],this.stage.index);
    }
    menu() {
      const saved=this.save;
      return ({
        title:['begin','chapters','help','mute',...(document.fullscreenEnabled?['fullscreen']:[])],
        chapters:[...Chapters.slice(0,saved.unlocked+1).map((_,i)=>'chapter'+i),'music','back'],
        music:['mix','back','mute',...(document.fullscreenEnabled?['fullscreen']:[])],
        help:['back'],pause:['resume','help','retry','home','mute',...(document.fullscreenEnabled?['fullscreen']:[])],
        clear:['advance'],dialogue:['next'],ending:['chapters','music','home']
      })[this.mode] || [];
    }
    say(lines) {this.lines=lines;this.line=0;this.set('dialogue');}
    start(i,resume) {
      const slot=resume?this.save.slots[i]:null;
      this.stage=new Stage(i,slot,(...args)=>this.event(...args));
      this.world.particles=[];this.world.waves=[]; this.toast=null; this.clock=0;
      audio.scene(this.stage.data.id);audio.joy(this.stage.amount);
      this.remember();
      if (slot && (slot.elapsed||slot.stones)) this.set('play');
      else this.say(this.stage.data.intro);
    }
    home() {
      this.remember();
      this.stage=null;this.set('title');audio.scene('title');
    }
    complete() {
      const {index,elapsed}=this.stage;
      const best=this.save.best[index];
      this.save.best[index]={time:Math.min(elapsed,best?.time??Infinity),stars:(best?.stars||0)|this.stage.snapshot().stars};
      this.save.slots[index]=null;
      this.save.unlocked=Math.max(this.save.unlocked,Math.min(index+1,3));
      this.save.current=index===3?null:{index:index+1};
      this.write(); this.set('transition');
    }
    message(text,len=1.6) {this.toast={text,until:this.time+len};}
    tracks() {
      const songs=[{id:'title',name:'A Little Laugh',view:0}];
      Chapters.forEach(({id,name},view)=>{
        if(this.save.best[view]?.stars===7)songs.push({id,name,view});
      });
      if(this.save.best[3])songs.push({id:'ending',name:'A Squeaky Duet',view:2});
      return songs;
    }
    song(dir) {
      const list=this.tracks();
      this.track=(this.track+dir+list.length)%list.length;
      audio.scene(list[this.track].id);
      audio.joy(this.mix?1:0);
    }
    note(i) {
      audio.unlock();
      audio.sfx('key',i);
      this.taps[i]=this.time;
      this.world.effect('note',100+i*40,177,this.clock);
    }
    event(name,x,y,n) {
      const s=this.stage;
      if (name==='meeting' || name==='finish') {
        this.say(s.data[name]);return;
      }
      this.world.effect(name,x,y,this.clock);
      if(name==='star') {audio.sfx('clear');this.message('Bonus star!     '+s.stars.filter(o=>o.taken).length+' / 3');}
      else if(name==='calm') audio.sfx('collect',n?n-1:0);
      else if(name==='chorus') { audio.sfx('redeem');this.message(Chapters[n-1].friend+' joins in!',1); }
      else if(name==='land' && s.index===2) audio.sfx('key',n%8);
      else audio.sfx(name,n);
      if (name==='checkpoint') this.message('Checkpoint!   Hearts refilled.',1.2);
      if (name==='respawn') this.message(s.flag<0?'One more try!':'Back at the flag!',1);
      if (name==='gate') this.complete();
      if(['checkpoint','redeem','collect','star'].includes(name)) {
        this.remember();audio.joy(s.amount);
      }
    }
    activate(id) {
      if(!id)return;
      if(id==='mute') {
        this.save.muted=!this.save.muted;this.write();
        audio.mute(this.save.muted);audio.sfx('menu');return;
      }
      if(id==='fullscreen') {
        if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
        else document.getElementById('cabinet').requestFullscreen?.().catch(()=>{});
        return;
      }
      if(id==='back'){
        if(this.mode==='music') {
          this.world.particles=[];this.world.waves=[];
          audio.scene(this.musicReturn==='ending'?'ending':'title');audio.joy(this.musicReturn==='ending'?1:.5);
          this.set(this.musicReturn);this.focus='music';return;
        }
        if(this.mode==='dialogue') return this.set('play');
        if(this.mode==='play') id='pause';
        else if(this.mode==='pause') id='resume';
        else if(this.mode==='help' && this.stage) {this.set('pause'); this.focus='help';return;}
        else if(['clear','help','chapters','ending'].includes(this.mode)) {
          const prev=this.mode; this.home();
          if(['chapters','help'].includes(prev))this.focus=prev;
          return;
        }else return;
      }
      if(id==='pause' && this.mode!=='play')return;
      if(id.startsWith('note'))return this.note(+id.at(-1));
      audio.sfx(id==='next'?'talk':'confirm');
      if(id==='begin')this.start(this.save.current?.index??0,true);
      else if(id==='music') {
        this.musicReturn=this.mode;
        this.track=this.tracks().length-1;this.mix=true;
        this.taps=Array(8).fill(-10);
        this.song(0);this.set('music');
      }
      else if(id==='mix') {this.mix=!this.mix;audio.joy(this.mix?1:0);}
      else if(id==='previous'||id==='following')this.song(id==='previous'?-1:1);
      else if(id==='chapters') {
        this.stage=null;audio.scene('title');this.set('chapters');
        this.focus='chapter'+(this.save.current?.index??this.save.unlocked);
      }
      else if(/^chapter[0-3]$/.test(id)) this.start(+id.at(-1),true);
      else if(id==='advance')this.start(this.stage.index+1,true);
      else if(id==='retry')this.start(this.stage.index,false);
      else if(id==='pause') {this.remember(); this.set('pause');}
      else if(id==='resume')this.set('play');
      else if(id==='next') {
        if(++this.line===this.lines.length)this.set('play');
        else this.set('dialogue');
      }
      else if(id==='help')this.set('help');
      else if(id==='home')this.home();
    }
    has(action) {return [...this.held.values()].includes(action);}
    press(code,key) {
      audio.unlock();
      const mode=this.mode;
      if(mode==='music' && ['left','right'].includes(key))return this.activate(key==='left'?'previous':'following');
      if(['mute','fullscreen','back'].includes(key))return this.activate(key);
      if(key==='pause')return this.activate(mode==='pause'?'resume':'pause');
      if(mode==='play') {
        this.held.set(code,key);this.pressed.add(key);return;
      }
      if(mode==='dialogue' && ['jump','confirm','pulse','right','down'].includes(key)) return this.activate('next');
      const menu=this.menu();
      if(!menu.length)return;
      if(key==='confirm' || code==='Space' || code==='KeyZ' || code==='pad0')return this.activate(this.focus);
      const n=key==='left'||key==='jump'?-1:key==='right'||key==='down'?1:0;
      if(n){
        this.focus=menu[(menu.indexOf(this.focus)+n+menu.length)%menu.length];
        audio.sfx('menu');
      }
    }
    target(e) {
      const b=screen.getBoundingClientRect();
      const x=(e.clientX-b.left)*480/b.width, y=(e.clientY-b.top)*270/b.height;
      return this.ui.hits.find(a=>x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h)?.id;
    }
    listen() {
      addEventListener('keydown',e=>{
        if(this.mode==='music' && !e.metaKey && !e.ctrlKey && !e.altKey && piano.includes(e.code)){
          if(!e.repeat)this.note(piano.indexOf(e.code));
          e.preventDefault();return;
        }
        if(e.metaKey||e.altKey||e.ctrlKey||!keys[e.code])return;
        e.preventDefault();
        if(!e.repeat)this.press(e.code,keys[e.code]);
      });
      addEventListener('keyup',e=>this.held.delete(e.code));
      screen.addEventListener('contextmenu',e=>e.preventDefault());
      screen.addEventListener('pointermove',e=>{
        const id=this.target(e);
        if(e.pointerType==='touch'){
          if(['left','right'].includes(this.held.get(e.pointerId)) && ['touch-left','touch-right'].includes(id))
            this.held.set(e.pointerId,id.slice(6));
          return;
        }
        screen.style.cursor=id?'pointer':'default';
        if(id&&this.menu().includes(id)&&this.focus!==id) {this.focus=id;audio.sfx('menu');}
      });
      screen.addEventListener('pointerdown',e=>{
        if(e.button!==0)return;
        e.preventDefault();audio.unlock();
        if(e.pointerType==='touch')this.touch=true;
        const id=this.target(e);
        if(!id)return;
        screen.setPointerCapture(e.pointerId);
        if(id.startsWith('touch-'))this.press(e.pointerId,id.slice(6));
        else this.activate(id);
      });
      for(const name of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(name,e=>this.held.delete(e.pointerId));
      addEventListener('blur',()=>{
        this.held.clear();this.pressed.clear();
        if(this.mode==='play') {this.remember();this.set('pause');}
      });
      document.addEventListener('visibilitychange',()=>audio.pause(document.hidden||this.mode==='pause'||this.mode==='help'&&!!this.stage));
      addEventListener('pagehide',()=>this.remember());
    }
    gamepad() {
      let pad;
      try {pad=navigator.getGamepads?.()?.[0];} catch {return;}
      const next=new Set();
      if(pad) {
        const axis=[pad.axes[0]||0,pad.axes[1]||0];
        for(const [b,key,stick] of [[0,'jump'],[2,'pulse'],[1,this.mode==='play'?'pulse':'back'],[9,'pause'],
          [12,'jump',-axis[1]],[13,'down',axis[1]],[14,'left',-axis[0]],[15,'right',axis[0]]]) {
          if(pad.buttons[b]?.pressed||stick>.55) {
            const id='pad'+b;next.add(id);
            if(!this.pad.has(id))this.press(id,key);
          }
        }
      }
      for(const id of this.pad)if(!next.has(id))this.held.delete(id);
      this.pad=next;
    }
    tick() {
      this.time+=dt;
      if(!['pause','help'].includes(this.mode))this.clock+=dt;
      if(this.mode==='play') {
        const input={left:this.has('left'),right:this.has('right'),down:this.has('down'),jump:this.pressed.has('jump'),
          hold:this.has('jump'),pulse:this.pressed.has('pulse')};
        this.pressed.clear();
        this.stage.step(dt,input);
      } else if(this.mode==='transition' && this.time-this.changed>.75) {
        if(this.stage.index===3) {
          this.set('ending');audio.scene('ending');audio.joy(1);audio.sfx('victory');
        } else {this.set('clear');audio.sfx('clear');}
      }
    }
    run() {
      let last=performance.now(),acc=0;
      const frame=now=>{
        this.gamepad();
        acc+=Math.max(0,Math.min(.08,(now-last)/1000));
        last=now;
        while(acc>=dt) {this.tick();acc-=dt;}
        this.ui.draw(this);
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }
  }
  loadArt().then(art=>{
    const game=new Game(art);
    document.getElementById('status').textContent='';
    game.run();
  }).catch(err=>{
    document.getElementById('status').textContent='GiggleLand couldn’t load. Try reopening the file.';
    console.error(err);
  });
})();
