// Fixed-step simulation. Distances are in world pixels, time in seconds.
// x/y on the player are the centre of the feet, on pickups they are the centre.
(function () {
  'use strict';
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const approach = (x, y, d) => x + clamp(y - x, -d, d);
  const items = (points, mask) => points.map(([x, y], i) => ({x, y, i, taken: !!(mask & 1 << i)}));
  const bits = list => list.reduce((mask, o) => o.taken ? mask | 1 << o.i : mask, 0);
  const count = list => list.filter(o => o.taken).length;
  function platform([x,y,w,kind],i) {
    return {x,y,w,i,homeX:x,homeY:y,kind:!kind?'ledge':kind==='ground'?kind:'moving',
      motion:typeof kind==='object'?kind:null, hit:0};
  }

  class Stage {
    constructor(index, save, send) {
      this.index = index;
      this.data = window.Chapters[index];
      const d = this.data;
      this.send = send;
      this.t = 0;
      this.elapsed = Number.isFinite(save?.elapsed) && save.elapsed>=0 ? save.elapsed : 0;
      this.platforms = d.platforms.map(platform);
      this.width = Math.max(...this.platforms.map(p=>p.x+p.w));
      this.stones = items(d.stones,save?.stones);
      this.stars = items(d.stars,save?.stars);
      this.springs = d.springs.map(([x,y])=>({x,y,hit:0}));
      this.clouds = d.clouds.map(([x,y,rx,ry,speed],i) => ({cx:x,cy:y,x,y,rx,ry,speed,phase:i*3.5,calm:0}));
      this.flag = Number.isInteger(save?.flag) && d.flags[save.flag] ? save.flag : -1;
      this.friendly = !!save?.friendly && this.full;
      this.friendX = d.npc;
      this.storm = null;
      this.done = false;
      this.restoration = this.amount;
      this.player = {hp:6, facing:1};
      this.cam = 0;
      this.lift = 0;
      this.respawn();
      this.cam = clamp(this.player.x-154, 0, this.width-480);
    }
    get total() { return count(this.stones); }
    get full() { return this.total === this.stones.length; }
    get amount() {
      if (this.friendly) return 1;
      return this.total / this.stones.length * .88 + (this.storm?.cleared || 0)*.02;
    }
    snapshot() {
      return {index:this.index,flag:this.flag,stones:bits(this.stones),stars:bits(this.stars),
        friendly:this.friendly,elapsed:Math.round(this.elapsed*100)/100};
    }
    respawn() {
      const [x,y] = this.data.flags[this.flag] || [50,this.platforms[0].y];
      const ground = this.platforms.find(q => q.y===y && q.x<=x && q.x+q.w>=x);
      Object.assign(this.player,{x,y,ground,vx:0,vy:0,coyote:.12,buffer:0,inv:0,stun:0,
        out:0,step:0,land:0,boost:true,cool:0,cut:false,duck:false,facing:1});
    }
    lose() {
      const p = this.player;
      if (p.out) return;
      p.out = .52;
      p.vx = 0;
      p.vy = 0;
      this.send('lost',p.x,p.y-14);
    }
    hurt(x) {
      const p = this.player;
      if (p.inv>0 || p.out) return;
      p.hp--;
      if (p.hp <= 0) { this.lose(); return; }
      p.inv = 1.45;
      p.stun = .19;
      p.vx = p.x<x?-88:88;
      p.vy = -164;
      p.ground = null;
      p.coyote = 0;
      p.cut = false;
      this.send('hurt',p.x,p.y-16);
    }
    redeem() {
      if (this.friendly || this.storm) return;
      const d = this.data;
      if (d.finish) {
        this.storm = {cleared:0,orbs:[],delay:.4, wave:0};
        this.friendX = d.npc;
        this.player.vx = 0;
        this.send('meeting');
      } else {
        this.friendly = true;
        this.send('redeem',this.friendX,d.floor-24);
        this.send('meeting');
      }
    }
    updateStorm(dt) {
      const s = this.storm, d = this.data;
      if (!s || this.friendly) return;
      // Each friend brings a new voice to the last chord, one cloud more per wave.
      if (!s.orbs.length) {
        s.delay -= dt;
        if (s.delay > 0) return;
        if (s.wave===3) {
          this.friendly = true;
          this.storm = null;
          this.send('redeem',this.friendX,d.floor-24);
          this.send('finish');
          return;
        }
        s.wave++;
        for (let i=0;i<s.wave;i++) {
          const cx = d.npc - 216 + i*119 + (3-s.wave)*53;
          s.orbs.push({x:cx,cx,y:62,age:0,phase:i*2.7});
        }
      }
      for (const o of s.orbs) {
        o.age += dt;
        o.x = o.cx+Math.sin(o.age*1.9+o.phase)*38;
        o.y = d.floor-57+Math.sin(o.age*2.6+o.phase)*35-Math.max(0,1-o.age)*90;
      }
    }
    pulse() {
      const p = this.player, s = this.storm;
      if (p.cool > 0 || p.stun>0) return;
      p.cool = .57;
      if (!p.ground && p.boost) {
        p.vy = Math.min(-255,p.vy);
        p.boost = false;
        p.cut = false;
        p.coyote = 0;
      }
      const close = o => Math.hypot(o.x-p.x,o.y-p.y+16) <= 86;
      this.send('pulse',p.x,p.y-16);
      for (const c of this.clouds) if (close(c) && c.calm<1) {
        c.calm = 5;
        this.send('calm',c.x,c.y);
      }
      if (s) {
        s.orbs = s.orbs.filter(o=>{
          if (!close(o)) return true;
          s.cleared++;
          this.send('calm',o.x,o.y,s.cleared);
          return false;
        });
        if (!s.orbs.length && s.wave > 0 && s.delay<=0) {
          s.delay = 1.05;
          this.send('chorus',this.data.npc-274+42*(s.wave-1),this.data.floor-25,s.wave);
        }
      } else if (this.full && !this.friendly && close({x:this.friendX,y:this.data.floor-17})) this.redeem();
    }
    motion(dt, input) {
      const p = this.player, was = p.ground;
      for (const q of this.platforms) {
        q.hit = Math.max(0, q.hit-dt);
        if (!q.motion) continue;
        const k = Math.sin(q.motion.speed*this.t);
        const x = q.homeX+q.motion.dx*k, y = q.homeY+q.motion.dy*k;
        q.prevY = q.y;
        if (was===q) {p.x+=x-q.x; p.y+=y-q.y;}
        q.x=x; q.y=y;
      }
      for (const s of this.springs) s.hit = Math.max(0,s.hit-dt);
      for (const c of this.clouds) {
        c.x = c.cx+c.rx*Math.sin(c.phase+this.t*c.speed);
        c.y = c.cy+c.ry*Math.cos(c.phase+this.t*c.speed*1.3);
        c.calm = Math.max(0,c.calm-dt);
      }
      p.inv = Math.max(0,p.inv-dt);
      p.land = Math.max(0,p.land-dt);
      p.cool = Math.max(0,p.cool-dt);
      p.stun = Math.max(0,p.stun-dt);
      p.coyote = was ? .12 : Math.max(0,p.coyote-dt);
      p.buffer = input.jump ? .14 : Math.max(0,p.buffer-dt);
      const dir = (input.right?1:0) - (input.left?1:0);
      p.duck = !!input.down && !!was && !p.stun;
      if (!p.stun) {
        if (dir) p.facing=dir;
        p.vx = approach(p.vx,dir*(p.duck?58:158),dt*(was?(dir?1420:1690):1090));
        if (p.buffer && p.coyote) {
          p.vy = -330;
          p.buffer = p.coyote = p.land = 0;
          p.ground = null;
          p.cut = true;
          p.duck = false;
          this.send('jump',p.x,p.y);
        }
        if (!input.hold && p.cut) { p.vy = Math.max(-230,p.vy); p.cut = false; }
        if (input.pulse) this.pulse();
      }
      const minX = this.storm?this.width-461:10;
      p.x = clamp(p.x+p.vx*dt,minX,this.width-10);
      const prevY = p.y;
      p.vy = Math.min(440, p.vy+830*dt);
      p.y += p.vy*dt;
      p.ground = null;
      if (p.vy>=0) {
        for (const q of this.platforms) {
          if (p.x+7<=q.x || p.x-7>=q.x+q.w) continue;
          if (p.y<q.y || prevY>(was===q?q.y:q.prevY??q.y)+.05) continue;
          p.y=q.y; p.ground=q;
        }
      }
      if (p.ground) {
        if (!was && p.vy>70) {
          p.land = .125;
          p.ground.hit = .18;
          this.send('land',p.x,p.y,p.ground.i);
        }
        p.boost = true;
        p.vy=0;
        p.step += Math.abs(p.vx)*dt;
        for (const spring of this.springs) if (spring.y===p.y && Math.abs(p.x-spring.x)<15) {
          p.vy = -445; p.ground=null; p.y-=5; p.coyote=0; p.cut=false; p.land=0;
          spring.hit=.28;
          this.send('bounce',spring.x,spring.y);
        }
      }
    }
    interact(gateWasOpen) {
      const p=this.player, d=this.data;
      const near = (x,y,w,h) => Math.abs(p.x-x)<w+8 && p.y>y-h && p.y-(p.duck?17:28)<y+h;
      if (p.y>300) {this.lose();return;}
      for (const [x,y,w] of d.spikes) if (near(x+w/2,y-5,w/2-3,5)) this.hurt(x+w/2);
      for (const o of this.clouds) if (!o.calm && near(o.x,o.y,9,7)) this.hurt(o.x);
      if (this.storm) for (const o of this.storm.orbs) if (near(o.x,o.y,9,7)) this.hurt(o.x);
      if (p.out) return;
      for (const item of this.stones) if (!item.taken && near(item.x,item.y,11,12)) {
        item.taken=true;
        this.send('collect',item.x,item.y,this.total-1);
      }
      for (const item of this.stars) if (!item.taken && near(item.x,item.y,9,10)) {
        item.taken=true;
        this.send('star',item.x,item.y,item.i);
      }
      d.flags.forEach(([x,y],i)=>{
        if (i>this.flag && p.x>=x-10 && p.x<x+130 && p.y<=y+4) {
          this.flag=i; p.hp=6;
          this.send('checkpoint',x,y-33);
        }
      });
      if (!this.friendly && !this.storm) {
        this.friendX = d.npc + Math.sin(this.t*1.9)*(d.finish?0:22);
        if (this.full && near(this.friendX,d.floor-18,15,20)) this.redeem();
      }
      // Redemption opens the gate and starts a conversation. A player already
      // standing at the door should hear the dialogue before changing scenes.
      if (gateWasOpen && this.friendly && near(d.gate,d.floor-21,13,22)) {
        this.done=true;
        this.send('gate',d.gate,d.floor-30);
      }
    }
    step(dt, input) {
      if (this.done) return;
      this.t+=dt;
      this.elapsed+=dt;
      this.restoration=approach(this.restoration,this.amount,dt*.46);
      const p = this.player;
      if (p.out>0) {
        p.out-=dt;
        if (p.out<=0) {
          this.respawn(); p.hp=6; p.inv=1.5;
          this.cam=clamp(p.x-154,0,this.width-480);
          this.send('respawn',p.x,p.y);
        }
        return;
      }
      const gateWasOpen=this.friendly;
      this.updateStorm(dt);
      this.motion(dt,input);
      this.interact(gateWasOpen);
      const target = this.storm?this.width-480:clamp(p.x-211 + p.vx*.19,0,this.width-480);
      this.cam += (target-this.cam)*(1-Math.exp(-dt*7));
      // Follow big spring jumps early so both the hat and landing site stay visible.
      const desired = clamp(73-p.y-Math.min(0,p.vy)*.10,0,45);
      this.lift += (desired-this.lift)*(1-Math.exp(-dt*10));
    }
  }
  window.Stage=Stage;
})();
