(() => {
  'use strict';
  const rnd = Math.round, tau=Math.PI*2;
  const colors = ['#ff6c95','#fdf38d','#9cffff','#bca2ff','#ffffff','#ffad35'];
  function glow(c,x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'#ffffff00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function shine(c,x,y,r,color) {
    x=rnd(x);y=rnd(y);r=rnd(r);
    c.fillStyle=color;
    c.fillRect(x-r,y,r*2+1,1);c.fillRect(x,y-r,1,2*r+1);
    if (r>2) c.fillRect(x-1,y-1,3,3);
  }
  function star(c,x,y,scale,lit=true) {
    const rows=['.....aa.....','....abba....','....abba....','aaaaqbbqaaaa','abbbbbbbbbba',
      '.abbbbbbbba.','..abbbbbba..','..abbbbbba..','..abbccbba..','..aca..aca..','.aa......aa.'];
    const ink=lit?{a:'#902450',b:'#ffce39',c:'#ff8a24',q:'#fffede'}:{a:'#200d35',b:'#805278',q:'#936083',c:'#543155'};
    const size=scale/12;
    c.save();c.translate(x-scale/2,y-5.5*size);
    for(let i=0;i<rows.length;i++) for(let j=0;j<rows[i].length;j++) {
      const col=ink[rows[i][j]];
      if (col){c.fillStyle=col;c.fillRect(j*size,i*size,size+.22,size+.22);}
    }
    if(lit){c.fillStyle='#fffdba';c.fillRect(3*size,4*size,4*size,size);c.fillRect(5*size,2*size,size,2*size);}
    c.restore();
  }
  function actor(c,img,x,y,h,dir=1) {
    const w=rnd(h*img.width/img.height);
    c.save();c.translate(rnd(x),rnd(y));c.scale(dir,1);
    c.imageSmoothingEnabled=true;
    c.drawImage(img,-rnd(w/2),-h,w,h);c.restore();
  }
  class World {
    constructor(c,art) {
      this.c=c; this.art=art;
      this.particles=[];this.waves=[];
    }
    effect(name,x,y,t) {
      const pulse = name==='pulse';
      const joy = ['collect','star','redeem','gate','chorus'].includes(name);
      const n = name==='redeem'?70:joy?24:pulse?14:name==='land'?4:9;
      const dust=['jump','land','bounce','respawn'].includes(name);
      for(let i=0;i<n;i++) {
        const a=i/n*tau, v=(dust?14:38)+Math.random()*(dust?14:71);
        this.particles.push({x,y,vx:Math.cos(a)*v,vy:dust?-Math.random()*30:Math.sin(a)*v-20,
          t, life:dust?.26:.48+Math.random()*.55,color:dust?'#fff5ce':name==='hurt'?'#ff5256':colors[i%6],dust});
      }
      if(pulse||joy) this.waves.push({x,y,t,pulse,life:pulse?.36:.78});
    }
    effects(cam,t) {
      const c=this.c;
      this.particles=this.particles.filter(o=>t-o.t<o.life);
      this.waves=this.waves.filter(o=>t-o.t<o.life);
      c.save();
      for(const o of this.waves) {
        const u=(t-o.t)/o.life, r=(1-(1-u)**3)*(o.pulse?86:151);
        c.globalAlpha=(1-u)*.86;
        c.strokeStyle=o.pulse?'#8cfff3':'#fff3a4'; c.lineWidth=2.5-u*2;
        c.beginPath();c.arc(o.x-cam,o.y,r,0,tau);c.stroke();
        c.globalAlpha*=.6;c.strokeStyle='#fff9ff';c.lineWidth=1;
        c.beginPath();c.arc(o.x-cam,o.y,r*.89,0,tau);c.stroke();
        if (o.pulse) for(let j=0;j<10;j++) shine(c,o.x-cam+Math.sin(j*.628)*r,o.y+Math.cos(j*.628)*r,2,'white');
      }
      for(const o of this.particles){
        const age=t-o.t,u=age/o.life;
        const x=o.x-cam+o.vx*age,y=o.y+o.vy*age+age*age*63;
        c.globalAlpha=1-u;
        if(o.dust){c.fillStyle=o.color;c.fillRect(rnd(x),rnd(y),3,2);}
        else shine(c,x,y,2-2*u,o.color);
      }
      c.restore();
    }
    backdrop(i,joy,progress,t) {
      const c=this.c, bg=this.art.views[i];
      const sx=rnd((bg.lit.width-900)*progress);
      c.save();
      c.imageSmoothingEnabled=true;
      c.drawImage(bg.dim,sx,0,900,bg.dim.height,0,0,480,270);
      if(joy>0) {
        c.globalAlpha=joy;
        c.drawImage(bg.lit,sx,0,900,bg.lit.height,0,0,480,270);
      }
      c.globalAlpha=1;
      const wash=c.createLinearGradient(0,0,0,270);
      wash.addColorStop(0,'#2d1e501c');wash.addColorStop(.6,'#41235727');wash.addColorStop(1,'#1c15427a');
      c.fillStyle=wash;c.fillRect(0,0,480,270);
      for(let j=0;j<44;j++) {
        const a=j*7.39;
        const x=(j*133+5000+Math.cos(a+t*.8)*9-progress*750-t*5)%515-16;
        const y=(j*71+t*(7+j%6))%288-8;
        c.globalAlpha=.22+.18*Math.cos(a+t*3)+.42*joy;
        if(j%3===0) shine(c,x,y,.6+Math.sin(t*3+a),joy>.55?'#ffffa0':'#eef7ff');
        else {c.fillStyle=joy>.25?colors[j%6]:'#b7ccff';c.fillRect(rnd(x),rnd(y),1+j%2,1);}
      }
      c.restore();
    }
    hero(s,cam) {
      const {player:p,t}=s, c=this.c;
      let img=0, h=35, x=rnd(p.x-cam), y=rnd(p.y);
      if (p.stun || p.out>0) {img=5;h=31;}
      else if (!p.ground) {img=p.vy>55?3:2;}
      else if (p.duck) {img=4;h=24;}
      else if (Math.abs(p.vx)>12) {
        const step=Math.floor(p.step/9)%4;
        img=[1,0,1,0][step]; y-=step%2?0:2;
        h+=step%2?-1:0;
        if (step===2) h++;
      } else h+=Math.sin(t*4)>0?1:0;
      if(p.ground) {
        c.fillStyle='#4b1f4966';c.fillRect(x-11,rnd(p.y)-1,22,3);
        if(p.land>.04 && !p.duck) h-=3;
      }
      if(y>290) return;
      c.save();
      if(p.inv && !p.stun && Math.floor(p.inv*14)%2)c.globalAlpha=.45;
      if(p.out>0) c.globalAlpha=p.out/.52;
      if (!p.cool && p.boost && !p.ground && p.vy>50) {
        shine(c,x-13*p.facing,y-16+Math.sin(10*t)*3,2,'#acffff');
      }
      actor(c,this.art.hero[img],x,y,h,p.facing);
      c.restore();
    }
    friend(i,happy,x,y,t,dir=1) {
      const bounce=happy?Math.max(0,Math.sin(t*5+i)*4):0;
      actor(this.c,this.art.faces[i+(happy?4:0)],x,y-bounce,[37,27,40,44][i]+(Math.sin(t*3+i)>0?1:0),dir);
    }
    draw(s, time) {
      const c=this.c, d=s.data, cam=rnd(s.cam), j=s.restoration, id=d.id;
      const t=time;
      this.backdrop(s.index,j,cam/(s.width-480),t);
      c.save();c.translate(0,rnd(s.lift));
      for (const q of s.platforms) {
        const x=rnd(q.x)-cam,y=rnd(q.y);
        if (x>512 || x+q.w < -32) continue;
        if (q.kind==='ground') {
          if (q.i===0) {
            Terrain.prop(c,id,x+12,y,3,j,t);
            Terrain.prop(c,id,x+83,y,1,j,t);
            Terrain.prop(c,id,x+q.w-15,y,2,j,t);
          } else if (q.x+q.w===s.width) {
            Terrain.prop(c,id,x+q.w-14,y,3,j,t);
            Terrain.prop(c,id,x+95,y,2,j,t);
            Terrain.prop(c,id,x+q.w-104,y,1,j,t);
          } else {
            Terrain.prop(c,id,x+22,y,2,j,t);
            Terrain.prop(c,id,x+q.w-13,y,0,j,t);
          }
          for (let k=0;k<q.w;k+=40) Terrain.prop(c,id,x+k+8,y,0,j,t);
        } else if(q.kind==='ledge') {
          Terrain.prop(c,id,x+(q.i%2?14:q.w-12),y,q.i%3===0?1:0,j,t);
        }
        Terrain.platform(c,id,x,y,q.w,q.kind,j,t);
        if (q.hit && id==='city') {
          c.fillStyle='#ffffba7a';c.fillRect(x+3,y+1,q.w-6,5);
          c.fillStyle='#fffa99';c.font='15px Jersey';c.textAlign='center';c.fillText('♪',x+q.w/2,y-14+(q.hit-.18)*102);
        }
      }
      for(const [x,y,w] of d.spikes) if (x+w>cam && x<cam+480) Terrain.spikes(c,id,x-cam,y,w,t);
      for(const a of s.springs) Terrain.spring(c,id,a.x-cam,a.y,a.hit/.28,t);
      d.flags.forEach(([x,y],i)=>{if(x>cam-32&&x<cam+480)Magic.flag(c,id,x-cam,y,i<=s.flag,t);});
      if (d.gate-cam<520) Magic.gate(c,id,d.gate-cam,d.floor,s.friendly,t);
      for (const stone of s.stones) {
        const x=stone.x-cam, y=rnd(stone.y+3*Math.sin(t*3+stone.i));
        if (stone.taken || x< -16 || x>496) continue;
        glow(c,x,y,22,'#fff8adf0');
        c.save();c.fillStyle='#fff9d8';c.beginPath();c.arc(x,y,10.6,0,tau);c.fill();
        c.imageSmoothingEnabled=true;c.drawImage(this.art.gems[[4,1,2,5,3,0][stone.i]],x-10,y-10,20,20);c.restore();
        shine(c,x+Math.cos(t*2)*12,y+Math.sin(t*2)*12,2,'#fff8bf');
      }
      for(const a of s.stars) if(!a.taken && a.x>cam-10 && a.x<cam+490) {
        const x=a.x-cam, y=rnd(a.y+Math.cos(t*3+a.i)*2);
        glow(c,x,y,17,'#ffff94e0');star(c,x,y,15);
        shine(c,x+7,y-5,Math.sin(t*6)+1,'#fffde0');
      }
      for (const a of s.clouds) if (a.x>cam-20 && a.x<cam+504)
        Magic.wisp(c,id,rnd(a.x)-cam,rnd(a.y),t,a.calm/5);
      if (d.npc-cam<523) {
        const x=rnd(s.friendX)-cam;
        this.friend(s.index,s.friendly,x,d.floor,t,s.player.x>s.friendX? -1:1);
        if(!s.friendly && !s.storm) {
          const y=d.floor-57+rnd(Math.sin(t*4)*2);
          if(s.full) { c.drawImage(this.art.hearts[0],x-6,y-5,12,11); }
          else {c.fillStyle='#fff';c.font='16px Jersey';c.textAlign='center';c.fillText('...',x,y);}
        }
      }
      if (s.storm) {
        for(const a of s.storm.orbs) Magic.wisp(c,id,rnd(a.x)-cam,rnd(a.y),t,0);
      }
      if (s.index===3 && (s.friendly||s.storm)) {
        const n=s.friendly?3:s.storm.cleared>=3?2:s.storm.cleared>=1?1:0;
        for(let i=0;i<n;i++) this.friend(i,true,d.npc-225+42*i-cam,d.floor,t,-1);
      }
      if(!s.done) this.hero(s,cam);
      this.effects(cam,t);
      c.restore();
    }
  }
  window.Paint={World,actor,star,shine,glow,colors};
})();
