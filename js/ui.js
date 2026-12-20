(() => {
  'use strict';
  const ink='#381332', cream='#fff8dc', gold='#ffdc61', white='#fffbf1';
  const icons={
    start:['##.......','####.....','######...','########.','#########','########.','######...','####.....','##.......'],
    book:['.#####.#####.','##...###...##','##...###...##','##...###...##','##...###...##','##...###...##','##...###...##','######.######','.....###.....'],
    pad:['..#########..','.###########.','###.######.##','##...####.###','###.#######.#','#############','####.....####','###.......###'],
    music:['.......###','...#######','##########','##......##','##......##','##....####','##...#####','##...####.','##........'],
    sound:['.....#....','....##..#.','...###...#','######.#.#','######.#.#','######.#.#','...###...#','....##..#.','.....#....'],
    muted:['.....#......','....##......','...###.#...#','######..#.#.','######...#..','######..#.#.','...###.#...#','....##......','.....#......'],
    screen:['####..####','#........#','#........#','..........','..........','#........#','#........#','####..####'],
    exit:['...#..#...','#..#..#..#','####..####','..........','..........','####..####','#..#..#..#','...#..#...'],
    pause:['###..###','###..###','###..###','###..###','###..###','###..###','###..###','###..###'],
    left:['....##..','...###..','..####..','.#######','########','.#######','..####..','...###..','....##..'],
    lock:['..####..','.##..##.','.##..##.','########','########','###..###','###..###','########'],
    up:['....#....','...###...','..#####..','.#######.','#########','...###...','...###...','...###...'],
    heart:['.###.###.','#########','#########','#########','.#######.','..#####..','...###...','....#....']
  };
  const timeStr = s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const bitCount = m=>(m&1)+((m>>1)&1)+((m>>2)&1);
  function box(c,x,y,w,h,fill,k=3) {
    c.fillStyle=fill;
    c.fillRect(x,y+k,w,h-2*k);
    for(let i=0;i<k;i++){
      const n=k-i+(i===0&&k>2?1:0);
      c.fillRect(x+n,y+i,w-n*2,1);
      c.fillRect(x+n,y+h-i-1,w-n*2,1);
    }
  }
  class UI {
    constructor(c,art) { this.c=c; this.art=art; this.hits=[]; }
    label(str,x,y,size,color=cream,align='center',shadow=0,edge=0) {
      const c=this.c;
      c.save();c.textAlign=align;c.textBaseline='middle';
      c.font=size+'px Jersey, monospace';c.lineJoin='round';
      if(edge){c.lineWidth=edge;c.strokeStyle=ink;c.strokeText(str,x,y);}
      if(shadow) {c.fillStyle=ink;c.fillText(str,x,y+shadow);}
      c.fillStyle=color;c.fillText(str,x,y);c.restore();
    }
    paragraph(str,x,y,w,size,lh,align='left',color=white) {
      const c=this.c;
      c.font=size+'px Jersey, monospace';
      let l='';
      for(const word of str.split(' ')) {
        const next=l?l+' '+word:word;
        if(l && c.measureText(next).width>w) {
          this.label(l,x,y,size,color,align); y+=lh;l=word;
        } else l=next;
      }
      this.label(l,x,y,size,color,align);
    }
    icon(id,x,y,fill,scale=1) {
      const c=this.c, rows=icons[id];
      c.save();c.translate(Math.round(x-rows[0].length*scale/2),Math.round(y-rows.length*scale/2));
      c.fillStyle=fill;c.scale(scale,scale);
      for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++)if(rows[j][i]==='#')c.fillRect(i,j,1.01,1.01);
      c.restore();
    }
    panel(x,y,w,h,color='#392148',rim='#ec82a3') {
      const c=this.c;
      box(c,x,y+2,w,h,'#2a0d38ad',6);
      box(c,x,y,w,h,ink,6);
      box(c,x+1,y+1,w-2,h-2,rim,5);
      box(c,x+2,y+2,w-4,h-5,'#692a54',4);
      box(c,x+3,y+3,w-6,h-7,color,3);
      c.fillStyle=cream;c.fillRect(x+8,y+1,12,1);c.fillRect(x+w-17,y+1,7,1);
    }
    button(id,caption,cx,y,w,h,icon,primary=false) {
      const c=this.c, g=this.game, small=!caption;
      const active=g.focus===id, x=Math.round(cx-w/2), cy=y+h/2;
      this.hits.push({x,y,w,h:h+2,id});
      const yellow=primary||active;
      const high=yellow?'#fffb9a':'#ffa6b2',mid=yellow?'#ffce36':'#f45378',
        deep=yellow?'#eb7222':'#b42a64',shade=yellow?'#a13731':'#7c1b52';
      c.save();
      const clipped=small?4:6;
      box(c,x-1,y+1,w+2,h+3,'#290d35a3',clipped+1);
      box(c,x-1,y-1,w+2,h+3,'#fff6dc',clipped+1);
      box(c,x,y,w,h+1,ink,clipped);
      box(c,x+1.5,y+1.5,w-3,h-2,shade,clipped-1);
      box(c,x+2,y+2,w-4,h-4,deep,clipped-1);
      box(c,x+2,y+2,w-4,h-6,mid,clipped-1);
      box(c,x+3,y+2,w-6,h-8,high,clipped-2);
      box(c,x+3,y+4,w-6,h-9,mid,clipped-2);
      c.fillStyle='#fffcde';c.fillRect(x+clipped+1,y+2,small?3:9,1.5);
      c.fillRect(x+clipped-1,y+4,2,1);
      if(!small)c.fillRect(x+w-16,y+2,7,1);
      const color=yellow?'#561737':'#fff9db';
      if(small) this.icon(icon,cx,cy-1,color);
      else {
        const scale=h>29?1.32:1;
        if(icon) this.icon(icon,x+16+(h>29?3:0),cy-1,color,scale);
        this.label(caption,cx+(icon?7:0),cy, h>29?21:h>=25?17:15,color,'center',yellow?0:1);
        if(h>29) {
          Paint.shine(c,x+w-11,cy-4,2,'#fffcd4');
          Paint.shine(c,x+w-15,cy+3,1,'#fffcd4');
        }
      }
      if(active && !small) {
        const xx=x-10+Math.round(1.5*Math.sin(g.time*7));
        this.icon('start',xx,cy,ink,1.19);this.icon('start',xx-1,cy,cream,.86);
      }
      c.restore();
    }
    chrome(pause=false) {
      const g=this.game;
      if(pause)this.button('pause','',458,10,23,22,'pause');
      else {
        this.button('mute','',429,10,23,22,g.save.muted?'muted':'sound');
        if(document.fullscreenEnabled)this.button('fullscreen','',458,10,23,22,document.fullscreenElement?'exit':'screen');
      }
    }
    dim(alpha=.54) {this.c.fillStyle='rgba(25,11,45,'+alpha+')';this.c.fillRect(0,0,480,270);}
    title() {
      const c=this.c,g=this.game,t=g.time;
      c.save();c.imageSmoothingEnabled=true;
      c.drawImage(this.art.title,0,0,480,270);c.restore();
      Paint.glow(c,236,71,29,'rgba(255,235,151,'+(.34+.22*Math.sin(t*3))+')');
      for(let i=0;i<16;i++){
        const a=i*2.39+t*.32, r=24+(i%6)*2, s=1+1.3*Math.sin(i*1.7+t*4);
        if(s>.5) Paint.shine(c,236+r*Math.cos(a),71+r*Math.sin(a),s,white);
      }
      for(let i=0;i<29;i++) {
        const x=(1020+i*147.2-15*t+12*Math.sin(i+t))%515-12;
        const y=(i*93.9+t*(12+i%5))%290-8;
        if (x<193 && y<250) continue;
        c.fillStyle=i%3?'#ffc9df':'#fff9ab';c.fillRect(Math.round(x),Math.round(y),2,1);
        c.fillStyle='#fffade';c.fillRect(Math.round(x)+1,Math.round(y)-1,1,1);
      }
      if(g.mode!=='title') return;
      this.button('begin',g.save.current?'Continue':g.save.best[3]?'Play Again':'Start Game',105,154,140,32,'start',true);
      this.button('chapters','Chapters',105,194,122,25,'book');
      this.button('help','How to Play',105,227,122,25,'pad');
      this.chrome();
    }
    chapters() {
      const c=this.c,g=this.game;
      this.dim();this.panel(90,9,300,251);
      this.label('Chapters',240,30,25,gold,'center',1);
      for (let i=0;i<4;i++) {
        const y=49+i*42, id='chapter'+i;
        const lock=i>g.save.unlocked, on=g.focus===id;
        box(c,103,y,274,37,on?gold:'#945481',4);box(c,104,y+1,272,35,on?'#713960':'#281b40',3);
        c.save();c.imageSmoothingEnabled=true;
        c.drawImage(this.art.views[i][lock?'dim':'lit'],360,0,820,504,108,y+4,51,29);
        if(lock) {c.fillStyle='#33234699';c.fillRect(108,y+4,51,29);this.icon('lock',133,y+18,cream);}
        c.restore();
        this.label((i+1)+'.  '+Chapters[i].name,167,y+13,15,lock?'#bb9eb8':white,'left');
        const b=g.save.best[i];
        const desc=lock?'Finish chapter '+i+' to unlock':b?'Best   '+timeStr(b.time):g.save.current?.index===i?'In progress':'Ready to play';
        this.label(desc,168,y+27,11,lock?'#bb9eb8':'#ffd890','left');
        if(!lock){
          for(let k=0;k<3;k++) Paint.star(c,327+k*17,y+18,13,!!(b?.stars & 1<<k));
          this.hits.push({id,x:103,y,w:274,h:37});
        }
      }
      this.button('music','Music Box',187,223,109,24,'music');
      this.button('back','Back',306,223,88,24,'left');
    }
    music() {
      const g=this.game,c=this.c,t=g.time,songs=g.tracks(),song=songs[g.track];
      g.world.backdrop(song.view,g.mix?1:.05,.45+.25*Math.sin(t*.13),t);
      this.label('Dr. Gloom’s Music Box',240,21,24,cream,'center',1,3);
      this.chrome();
      this.panel(121,42,238,46);
      this.label(song.name,240,59,18,gold);
      this.label(songs.length+' / 6 songs     ·     '+(g.touch?'Tap the keys':'Play along with A S D F G H J K'),240,76,11,cream);
      if(songs.length>1){
        this.button('previous','',102,52,24,24,'left');
        this.button('following','',378,52,24,24,'start');
      }
      Terrain.platform(c,Chapters[song.view].id,42,147,396,'ground',g.mix?1:.1,t);
      Terrain.prop(c,Chapters[song.view].id,64,147,3,1,t);
      Terrain.prop(c,Chapters[song.view].id,416,147,3,1,t);
      for (let i=0;i<4;i++) {
        const x=[119,177,303,361][i];
        const since=t-Math.max(g.taps[i*2],g.taps[i*2+1]);
        const lift=Math.max(0,1-since*3)*11;
        if(g.save.best[i])g.world.friend(i,true,x,147-lift,t,i<2?-1:1);
        else Magic.wisp(c,'city',x,129+Math.round(4*Math.sin(t*5+i)-lift),t,1);
      }
      const age=t-Math.max(...g.taps);
      Paint.actor(c,this.art.hero[age<.29?2:0],240,147-Math.max(0,1-age*3.5)*15,36);
      this.panel(55,152,370,108);
      this.label(songs.length===6?'All six songs unlocked!':'Earn three stars in a chapter to unlock its song.',240,165,13,gold);
      for(let i=0;i<8;i++){
        const x=80+i*40, on=t-g.taps[i]<.21;
        box(c,x,176,39,42,ink,3);box(c,x+1,177,37,40,on?'#cb5070':'#b992b2',2);
        box(c,x+1,177,37,on?38:35,on?'#ffd976':cream,2);
        this.label('ASDFGHJK'[i],x+20,on?208:204,15,ink);
        this.hits.push({x,y:176,w:40,h:42,id:'note'+i});
      }
      for(const i of [1,2,4,5,6]){
        box(c,73+40*i,176,14,20,ink,1);box(c,75+40*i,177,10,15,'#653b62',1);
      }
      g.world.effects(0,g.clock);
      this.button('mix',g.mix?'Play Gloom Mix':'Play Joy Mix',190,225,129,24);
      this.button('back','Back',320,225,85,24,'left');
    }
    help() {
      const g=this.game,c=this.c;
      this.dim();this.panel(78,15,324,238);
      this.label('How to Play',240,37,24,gold,'center',1);
      this.label('Find six Gigglestones, cheer up a friend, then enter the gate.',240,58,13);
      const rows = g.touch?[['Left / Right','Run across platforms'],['Up','Jump higher by holding'],['Heart','Calm clouds or boost in midair'],['Pause','Save and take a break']]:
        [['Arrows / WASD','Move and crouch'],['Space / Up','Jump higher by holding'],['X / Shift','Calm clouds or boost in midair'],['Esc / P','Pause and save']];
      rows.forEach(([key,desc],i)=>{
        const y=80+i*24;
        box(c,98,y-9,94,18,'#793664',3);
        this.label(key,145,y+1,13,gold);this.label(desc,201,y+1,13,cream,'left');
      });
      Paint.star(c,108,178,14);
      this.label('Three stars unlock a song in the Music Box.',123,179,13,cream,'left');
      c.save();c.translate(103,206);c.scale(.41,.41);
      Magic.flag(c,'candy',0,0,true,g.time);
      c.restore();
      this.label('Flags refill your hearts and mark your return.',123,198,13,cream,'left');
      this.button('back','Back',240,216,88,24,'left');
    }
    pause() {
      const g=this.game;
      this.dim();this.panel(145,26,190,218);
      this.label('Paused',240,48,25,gold,'center',1);
      this.label(g.stage.data.name+'     '+timeStr(g.stage.elapsed),240,68,14);
      this.button('resume','Resume',240,83,132,27,'start',true);
      this.button('help','How to Play',240,120,132,25,'pad');
      this.button('retry','Restart Chapter',240,155,132,25);
      this.button('home','Title Screen',240,190,132,25);
      this.label(g.persist?'Progress saved':'Session only',240,231,11,'#ffd3c6');
      this.chrome();
    }
    dialogue() {
      const g=this.game,c=this.c, s=g.stage, d=s.data;
      const [speaker,line]=g.lines[g.line];
      this.dim(.15);
      this.label('Chapter '+(s.index+1)+'   ·   '+d.name,240,22,21,cream,'center',1,3);
      this.panel(30,40,420,90,'#3b214c');
      const i=Chapters.findIndex(k=>k.friend===speaker);
      box(c,40,52,60,64,'#662d59',5);
      box(c,41,53,58,62,'#9b5279',4);
      if(i!==-1) Paint.actor(c,this.art.faces[i+(i!==s.index||s.friendly?4:0)],70,111,i===1?41:55,-1);
      else if(speaker==='Giggle') Paint.actor(c,this.art.hero[0],70,112,55);
      else {c.drawImage(this.art.gems[0],49,62,42,42);Paint.shine(c,87,68,3,cream);}
      this.label(speaker,110,56,17,gold,'left');
      this.paragraph(line,110,75,325,14,14.4);
      this.label((g.line+1)+' / '+g.lines.length,111,116,11,'#d7a8d0','left');
      this.label(g.line===g.lines.length-1?'Let’s go!':'Next',415,116,13,cream,'right');
      this.icon('start',426,115+Math.sin(6*g.time),gold,.82);
      this.hits.push({id:'next',x:0,y:0,w:480,h:270});
      this.label(g.touch?'Tap to continue':'Enter to continue    ·    Esc to skip',240,250,13,white,'center',1,2);
    }
    tip(str,y,limit=390) {
      const c=this.c;
      let sz=13; c.font=sz+'px Jersey';
      while(c.measureText(str).width>limit && sz>9)c.font=(--sz)+'px Jersey';
      const w=Math.ceil(c.measureText(str).width)+19;
      box(c,Math.round(240-w/2),y-10,w,20,'#251637e8',4);
      this.label(str,240,y+1,sz,white);
    }
    hud() {
      const g=this.game,c=this.c,s=g.stage,p=s.player,d=s.data;
      const t=g.time;
      box(c,8,8,131,33,'#281739e8',5);
      box(c,10,10,127,29,'#53294c',4);
      c.save();c.imageSmoothingEnabled=true;
      c.drawImage(this.art.portrait,8,7,35,35);
      for(let i=0;i<3;i++) {
        const n=Math.max(0,Math.min(2,2-p.hp+2*i));
        c.drawImage(this.art.hearts[n],47+14*i,12,13,12);
        Paint.star(c,97+i*15,18,11,s.stars[i].taken);
      }
      for(const o of s.stones) {
        const x=48+o.i*14;
        box(c,x,26,11,11,'#a96585',3);box(c,x+1,27,9,9,'#301331',2);
        if(o.taken)c.drawImage(this.art.gems[[4,1,2,5,3,0][o.i]],x-1,25,13,13);
      }
      c.restore();
      box(c,322,10,116,22,'#281739df',4);
      this.label(d.name,380,22,14,cream);
      this.chrome(true);
      if(p.cool>0 || !p.boost){
        const x=Math.round(p.x-s.cam),y=Math.round(p.y+s.lift-43);
        if(y>42){
          box(c,x-8,y,16,3,ink,1);c.fillStyle=p.boost?'#5efff1':'#c289ce';
          c.fillRect(x-7,y+1,Math.round((1-p.cool/.57)*14),1);
        }
      }
      const skipped=s.stones.find(o=>!o.taken && o.x<p.x-51);
      let msg=null;
      if(g.toast && g.toast.until>t) msg=g.toast.text;
      else if (s.friendly) msg='The gate is open!';
      else if (s.storm) msg=(g.touch?'Tap the heart':'Press X')+' near each cloud!     '+s.storm.cleared+' / 6';
      else if (s.full) msg=(p.x>s.friendX+28?'Go left to ':'Share your laughter with ')+d.friend+'!';
      else if (skipped) msg='Back to the left! You missed a Gigglestone.';
      else if (p.x>d.npc-110) msg='Find all six Gigglestones to cheer up '+d.friend+'.';
      else msg=d.tips.find(a=>p.x>=a[0]&&p.x<=a[1])?.[g.touch?3:2];
      if (msg) this.tip(msg,250,g.touch?239:400);
      if(g.touch) {
        for(const [id,x,y,icon] of [['left',31,232,'left'],['right',82,232,'start'],['pulse',395,232,'heart'],['jump',449,219,'up']]) {
          const down=g.has(id);
          c.save();c.globalAlpha=down?1:.8;
          box(c,x-20,y-20,40,40,cream,6);box(c,x-19,y-19,38,38,ink,6);
          box(c,x-17,y-17,34,32,down?'#e3427a':'#633a6a',5);
          this.icon(icon,x,y-1,id==='pulse'?'#ffb0ac':cream,2);c.restore();
          this.hits.push({id:'touch-'+id,x:x-24,y:y-25,w:48,h:52});
        }
      }
      if(p.out>0)this.dim(.7*Math.sin(p.out/.52*Math.PI));
    }
    clear() {
      const g=this.game,s=g.stage,d=s.data;
      this.dim();this.panel(87,28,306,214);
      this.label('Chapter '+(s.index+1)+' restored!',240,52,18,gold);
      this.label(d.name,240,78,27,cream,'center',1);
      for(let k=0;k<3;k++) Paint.star(this.c,209+k*31,108,k===1?25:20,s.stars[k].taken);
      this.paragraph(d.outro,240,136,260,14,15,'center');
      this.label('6 / 6 Gigglestones     ·     '+timeStr(s.elapsed)+(g.save.best[s.index].stars===7?'     ·     Song unlocked!':''),240,173,13,gold);
      this.button('advance','Next Chapter',240,190,145,26,'start',true);
      this.label(g.touch?'Title Screen':'Esc   Title Screen',240,230,11,'#edcbe0');
      this.hits.push({x:193,y:219,w:94,h:19,id:'home'});
    }
    ending() {
      const g=this.game,c=this.c,w=g.world,t=g.time;
      w.backdrop(0,1,.4,t);
      Terrain.platform(c,'candy',0,206,480,'ground',1,t);
      for(const x of [19,58,423,461]) Terrain.prop(c,'candy',x,206,x===19||x===461?3:2,1,t);
      for(let i=0;i<4;i++) w.friend(i,true,[136,188,340,288][i],206,t,i<2?-1:1);
      Paint.actor(c,this.art.hero[2],240,188+Math.sin(6*t)*12,40);
      for(let i=0;i<90;i++) {
        c.fillStyle=Paint.colors[i%6];
        c.fillRect(Math.floor((i*71+t*17)%482),Math.floor((i*53+t*(24+i%11))%270),i%3+1,2);
      }
      this.panel(78,15,324,108);
      this.label('GiggleLand laughs again!',240,40,26,gold,'center',1);
      this.paragraph(Chapters[3].outro,240,65,278,15,15,'center');
      const n=g.save.best.reduce((sum,b)=>sum+bitCount(b?.stars),0);
      this.label('24 Gigglestones    ·    '+n+' / 12 stars'+(n===12?'    ·    Perfect!':''),240,105,14,'#ffc397');
      this.button('chapters','Chapters',111,222,110,26,'book');
      this.button('music','Music Box',240,222,110,26,'music');
      this.button('home','Title Screen',369,222,110,26);
    }
    draw(game) {
      this.hits=[];this.game=game;
      const mode=game.mode;
      if(mode==='music') {this.music();return;}
      if(mode==='ending') {this.ending();return;}
      if(game.stage)game.world.draw(game.stage,game.clock);
      else this.title();
      if(mode==='play')this.hud();
      else if(mode==='transition')this.dim(.55*Math.min(1,(game.time-game.changed)*1.8));
      else if(mode!=='title')this[mode]();
    }
  }
  window.UI=UI;
})();
