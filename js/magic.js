// The gate, pennant and cloud are drawn on the same one-pixel grid as the terrain.
(() => {
  'use strict';
  const ink = '#301538', plum = '#682951', ivory = '#fff8d9', sun = '#fff49b',
    gold = '#ffcb44', ochre = '#e27930', bronze = '#994035', white = '#fffefa';
  const trim = {
    candy:  ['#fff8e5','#ffbfd6','#ff6498','#c62e68','#922354'],
    beach:  ['#f5fff0','#8cffe7','#29e1d3','#2085b9','#38488c'],
    city:   ['#fffecc','#ffe76c','#ffb332','#a45527','#225077'],
    castle: ['#f8e4ff','#c48cf9','#8254d4','#573399','#392260']
  };
  const tau = Math.PI * 2;
  const round = Math.round;
  function box(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x,y,w,h);
  }
  function disk(c, x, y, radius, color) {
    c.fillStyle = color;
    for (let dy = -radius; dy <= radius; dy++) {
      const w = Math.floor(Math.sqrt((radius+.35)**2 - dy*dy));
      c.fillRect(x-w,y+dy,w*2+1,1);
    }
  }
  function line(c,x,y,u,v,color) {
    const n = Math.max(1,Math.abs(u-x),Math.abs(v-y));
    c.fillStyle = color;
    for(let i=0;i<=n;i++) c.fillRect(round(x+(u-x)*i/n),round(y+(v-y)*i/n),1,1);
  }
  function glint(c, x, y, r, color) {
    x=round(x); y=round(y);
    box(c,x-r,y,r*2+1,1,color);
    box(c,x,y-r,1,2*r+1,color);
    if (r >= 3) box(c,x-1,y-1,3,3,color);
    box(c,x,y,1,1,white);
  }
  function jewel(c,x,y,colors) {
    const [light,mid,dark] = colors;
    box(c,x-3,y-2,7,5,ink);
    box(c,x-2,y-3,5,7,ink);
    box(c,x-2,y-2,5,5,dark);
    box(c,x-2,y-2,4,4,mid);
    box(c,x-1,y-2,2,1,light);
    box(c,x-2,y-1,2,2,white);
    box(c,x,y+1,2,1,light);
  }
  function halo(c,x,y,r,color) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,'rgba(255,235,184,0)');
    box(c,x-r,y-r,r*2,r*2,g);
  }

  // Prepaint the architectural details once. Only the portal and glints change.
  const gates = new Map();
  function frame(theme, open) {
    const key = theme + open;
    if (gates.has(key)) return gates.get(key);
    const canvas = document.createElement('canvas');
    canvas.width = 57; canvas.height = 70;
    const c = canvas.getContext('2d');
    c.translate(28,70);
    const colors = trim[theme];
    const gem = open ? ['#fffee0','#64ffdc','#0097ad'] : ['#ffc17b','#fb476d','#ae1b50'];
    for (const side of [-1,1]) {
      c.save();
      c.scale(side,1);
      if (theme === 'city') {
        // Stepped organ pipes behind the keyboard arch.
        for (let i=0; i<5; i++) {
          const x = 7+i*4, y = -62 + i*4;
          box(c,x-2,y-1,5,30,ink);
          box(c,x-1,y,3,26,ochre);
          box(c,x-1,y,2,25,gold);
          box(c,x-1,y,1,23,sun);
          box(c,x-1,y+2,3,2,colors[4]);
          box(c,x-1,y-1,3,1,gold);
        }
      } else if (theme === 'castle') {
        box(c,19,-51,7,16,ink);
        box(c,20,-51,5,16,colors[2]);
        box(c,23,-51,2,16,colors[3]);
        box(c,21,-47,3,6,colors[4]);
        box(c,22,-46,1,4,open?sun:colors[1]);
        for(let i=0;i<13;i++){
          const w=round(i*i/30);
          box(c,22-w,-62+i,2*w+1,1,ink);
          if(w) box(c,23-w,-62+i,2*w-1,1,colors[3]);
          if(w>1) box(c,23-w,-62+i,1,1,colors[1]);
        }
        box(c,18,-51,9,1,colors[1]);
        disk(c,22,-62,2,ink);
        disk(c,22,-62,1,gold);
      }
      c.restore();
    }

    // Arch centre is 36 pixels above the floor, clear opening 29 pixels.
    disk(c,0,-36,24,ink);
    disk(c,0,-36,23,colors[0]);
    disk(c,0,-36,22,colors[1]);
    disk(c,0,-36,20,colors[2]);
    disk(c,0,-36,17,colors[4]);
    if (theme==='city') {
      disk(c,0,-36,22,colors[4]);
      disk(c,0,-36,21,ivory);
      for (let i=0;i<=16;i++) {
        const a = i*Math.PI/16, u=Math.cos(a), v=Math.sin(a);
        line(c,round(16*u),-36-round(16*v),round(21*u),-36-round(21*v),colors[4]);
        if (i%7!==3 && i%7!==0) {
          line(c,round(19*u),-36-round(19*v),round(21*u),-36-round(21*v),ink);
          line(c,round(19*u)+1,-36-round(19*v),round(21*u)+1,-36-round(21*v),ink);
        }
      }
    } else {
      for (const side of [-1,1]) {
        for (let i=0;i<5;i++) {
          const a=.16+i*.23, x=round(19*Math.cos(a))*side, y=-36-round(19*Math.sin(a));
          if (theme==='candy') {
            disk(c,x,y,2,colors[3]);
            disk(c,x,y-1,2,colors[1]);
            box(c,x-1,y-2,2,1,ivory);
            box(c,x,y,1,1,[gold,colors[3],'#1199ba'][i%3]);
          } else if (theme==='beach') {
            disk(c,x,y,2,colors[3]);
            disk(c,x,y-1,1,ivory);
            box(c,x-1,y-2,1,1,white);
          } else {
            line(c,round(17*Math.cos(a))*side,-36-round(17*Math.sin(a)),
              round(22*Math.cos(a))*side,-36-round(22*Math.sin(a)),colors[3]);
          }
        }
      }
    }
    disk(c,0,-36,16,ink);
    disk(c,0,-36,15,open?ivory:ochre);
    box(c,-15,-36,31,34,open?ivory:ochre);
    disk(c,0,-36,14,ink);
    box(c,-14,-36,29,34,ink);
    if (!open) door(c);

    for (const side of [-1,1]) {
      c.save();
      c.scale(side,1);
      // Fluted columns and their brass collars.
      box(c,16,-38,9,36,ink);
      box(c,17,-37,7,33,colors[3]);
      box(c,17,-37,5,33,colors[2]);
      box(c,18,-37,2,33,colors[1]);
      if (theme === 'candy' || theme === 'beach') {
        for (let i=0; i<7; i++) {
          for (let y=-33+Math.floor(i/2); y<=-12; y+=8) {
            box(c,17+i,y,1,4,i<4?colors[0]:colors[1]);
          }
        }
      } else {
        for(const x of [18,21]) {
          box(c,x,-32,1,24,colors[0]);
          box(c,x+1,-32,1,24,colors[4]);
        }
      }
      for(const y of [-39,-8]) {
        box(c,14,y,13,6,ink);
        box(c,15,y+1,11,4,ochre);
        box(c,15,y+1,9,3,gold);
        box(c,15,y+1,9,1,ivory);
        box(c,16,y+5,9,1,bronze);
      }
      jewel(c,20,-36,gem);
      c.restore();
    }
    box(c,-27,-4,55,4,ink);
    box(c,-26,-3,53,2,bronze);
    box(c,-25,-3,51,1,gold);
    box(c,-14,-3,29,2,open?ivory:ochre);
    box(c,-12,-2,25,1,open?'#92ffe7':bronze);

    crest(c,theme,open);
    gates.set(key,canvas);
    return canvas;
  }

  function crest(c,theme,open) {
    const p = trim[theme];
    if (theme === 'candy') {
      // A cherry on a swirl of vanilla icing.
      for(const s of [-1,1]) {
        disk(c,s*6,-57,5,ink);
        disk(c,s*6,-57,4,ivory);
        disk(c,s*6,-58,3,white);
        box(c,s*6-1,-55,3,1,p[1]);
      }
      disk(c,0,-58,6,ink);
      disk(c,0,-58,5,ivory);
      box(c,0,-66,2,6,ink);
      box(c,1,-67,3,2,ink);
      box(c,4,-68,4,2,ink);
      box(c,3,-66,5,3,ink);
      box(c,4,-66,3,2,'#58bd52');
      box(c,5,-67,2,1,'#e1fc6d');
      disk(c,0,-60,5,ink);
      disk(c,0,-60,4,'#c11554');
      disk(c,-1,-61,3,'#ff4245');
      box(c,-3,-62,2,2,white);
      box(c,-1,-63,2,1,sun);
      box(c,1,-59,2,1,p[2]);
      box(c,-1,-58,2,1,p[2]);
    } else if (theme === 'beach') {
      // Scallop shell and pearl.
      for(const i of [-2,2,-1,1,0]) {
        const x=i*4, y=-64+Math.abs(i)*2;
        disk(c,x,y,4,ink);
        disk(c,x,y,3,'#ff8498');
        disk(c,x,y-1,2,'#ffd3ac');
        for (let j=-2;j<3;j++)
          line(c,x+j,y,round(x*.5)+j,-55, j===2 ? '#c13968' : j<0 ? '#ffd3ac' : '#ff8b89');
      }
      disk(c,0,-55,5,ink);
      disk(c,0,-55,4,'#f3a5b0');
      disk(c,0,-56,3,ivory);
      box(c,-2,-58,2,2,white);
    } else {
      disk(c,0,-59,9,ink);
      disk(c,0,-59,8,ochre);
      disk(c,0,-60,7,gold);
      disk(c,0,-59,6,theme==='city'?p[4]:ivory);
      box(c,-5,-65,4,1,sun);
      if(theme==='city'){
        box(c,-1,-63,2,8,gold);
        box(c,0,-63,3,2,sun);
        box(c,2,-62,2,3,gold);
        disk(c,-2,-56,2,gold);
        box(c,-3,-57,2,1,ivory);
      } else {
        for (const s of [-1,1]) {
          box(c,5*s,-59,1,1,bronze);
          box(c,0,-59+5*s,1,1,bronze);
        }
        line(c,0,-59,0,-63,ink);
        line(c,0,-59,open?3:-3,-62,ink);
        box(c,0,-59,1,1,plum);
      }
    }
  }

  function door(c) {
    for(let x=-13;x<=13;x++){
      const y=-36-Math.floor(Math.sqrt(13.5**2-x*x));
      const plank = ['#6b4d83','#584274','#453461','#473362','#342448','#231b3b'];
      box(c,x,y,1,-y-4,x===0 ? ink : plank[(x+14)%6]);
    }
    for (const x of [-13,6]) {
      for (const y of [-34,-13]) {
        box(c,x,y,8,4,ink);
        box(c,x,y+1,7,2,'#9b789a');
        box(c,x+2,y+1,1,1,ivory);
      }
    }
    // A brass padlock, silhouetted against the door.
    disk(c,0,-27,6,ink);
    disk(c,0,-27,5,ivory);
    disk(c,0,-27,3,ink);
    box(c,-8,-26,17,13,ink);
    box(c,-7,-25,15,11,bronze);
    box(c,-7,-25,14,10,ochre);
    box(c,-6,-25,12,8,gold);
    box(c,-5,-25,10,1,ivory);
    box(c,-6,-24,1,5,sun);
    box(c,4,-20,1,2,sun);
    disk(c,0,-21,2,ink);
    box(c,-1,-20,3,3,ink);
  }

  // Reuse a short cycle of indexed whirlpool frames for every door.
  const swirl = [];
  function portal(n) {
    if (swirl[n]) return swirl[n];
    const c = document.createElement('canvas');
    c.width=29; c.height=47;
    const g = c.getContext('2d');
    const colors = ['#6230bf','#6356ed','#407bfd','#1cb6fb','#2fe3fb',
      '#66f7fa','#9afff7','#d8fff9','#fffde8'];
    const phase=n*tau/24;
    for(let y=-50; y < -3; y++){
      for(let x=-14; x<=14; x++){
        if(y < -36 && x*x+(y+36)**2 > 14.45**2) continue;
        const u=x/14, v=(y+26)/22, r=Math.hypot(u,v);
        const wave = Math.sin(2*Math.atan2(v,u)-phase+r*10);
        let value = 7-5*r + wave*1.65;
        if(r<.27) value+=2;
        if(y>-12) value+= (y+12)*.72;
        if(Math.abs(x)===14 || y<-47) value+=1;
        box(g,x+14,y+50,1,1,colors[Math.max(0,Math.min(8,round(value)))]);
      }
    }
    swirl[n]=c;
    return c;
  }
  function gate(c,theme,x,y,open,t) {
    c.save();
    c.translate(x,y);
    if(open) halo(c,0,-32,48,'rgba(255,251,154,.75)');
    c.drawImage(frame(theme,open),-28,-70);
    if(open) {
      c.drawImage(portal(Math.floor(t*13)%24),-14,-50);
      halo(c,0,-25,20,'rgba(201,255,255,.50)');
      for(let i=0;i<9;i++){
        const a=t*2.7+i*2.4, r=3+i*1.22;
        glint(c,Math.cos(a)*r,-26+Math.sin(a)*r*1.48,1+round((1+Math.sin(i+t*6))*.7),ivory);
      }
      for(let i=0;i<10;i++){
        const f=(t*.45+i*.397)%1;
        if(f>.9) continue;
        const xx=(16+i%4*4+Math.sin(7*f)*3)*(i%2?1:-1);
        glint(c,xx,-2-f*74,round(2.5*Math.sin(f*3.4)),i%3?sun:'#92fff5');
      }
    } else {
      const s=Math.sin(t*2.7);
      if(s>.72) glint(c,-5,-24,round(9*(s-.72)),sun);
    }
    c.restore();
  }

  // Draw each column of the pennant at a slightly different wave phase.
  function flag(c,theme,x,y,active,t) {
    const p=trim[theme];
    c.save();
    c.translate(x,y);
    box(c,-2,-37,5,36,ink);
    box(c,-1,-37,3,36,active?ochre:'#846587');
    box(c,-1,-37,1,35,active?sun:'#c4b8da');
    box(c,-4,-5,9,5,ink);
    box(c,-3,-4,7,3,p[3]);
    box(c,-3,-4,7,1,p[1]);
    box(c,-2,-3,2,1,p[0]);
    box(c,-5,-2,11,2,ink);
    box(c,-4,-1,9,1,ochre);
    const top=active?-34:-29;
    // Paint the outline first so the moving folds always have a solid edge.
    const folds=[];
    for (let i=0; i<22; i++){
      const h=14-Math.max(0,round((i-12)*.71))*2;
      const wave=t*(active?6:3)-i*.33;
      const left = 2+i;
      const y0=top+round(Math.sin(wave)*(i/13))+(14-h)/2+(active?0:Math.floor(i/6));
      const pale=Math.cos(wave)>.15;
      box(c,left-1,y0+1,3,h-1,ink);
      box(c,left,y0,1,h+1,ink);
      folds.push([left,y0,h,pale]);
    }
    for (const [left,y0,h,pale] of folds) {
      box(c,left,y0+1,1,h-1,active?'#ba1d55':'#5c457b');
      box(c,left,y0+1,1,Math.max(1,h-3),active?(pale?'#ff466e':'#f32655'):(pale?'#ac96c3':'#8674a8'));
      box(c,left,y0+1,1,1,active?'#ffb268':'#dbcae4');
    }
    const fy=top+7+round(Math.sin(t*(active?6:3)-2.4)*.6);
    if(active) {
      box(c,6,fy-2,8,3,white);
      box(c,7,fy-3,2,1,white);
      box(c,11,fy-3,2,1,white);
      box(c,7,fy+1,6,1,white);
      box(c,8,fy+2,4,1,white);
      box(c,9,fy+3,2,1,white);
      halo(c,0,-38,9,'rgba(255,242,113,.75)');
      const f=(t*.95)%1;
      glint(c,17+f*7,-31-f*13,round(2*Math.sin(Math.PI*f)),sun);
    } else {
      for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++)
        if((i+j)%2===0) box(c,9+i*2,fy-1+j*2,2,2,ivory);
    }
    jewel(c,0,-38,active?[sun,gold,ochre]:['#ece0ff','#b3a5cf','#695686']);
    if(active) glint(c,0,-38,2+round(Math.sin(t*5)),sun);
    c.restore();
  }

  const cloud = [
    '          #####          ',
    '        ##11112##        ',
    '       #12222223#        ',
    '    ###1122233332####    ',
    '   #11232223333333112#   ',
    '  #1122233333333332234#  ',
    '  #1222333333333333334#  ',
    ' #123333333333333333324# ',
    '#12333333333333333333334#',
    '#22333333333333333333445#',
    '#23333333333333333344445#',
    '#34333333333333334444455#',
    ' #444433333333334444455# ',
    '  ##55444444444444555##  ',
    '    #55554444455555##    ',
    '     ####555555####      ',
    '         ######          '
  ];
  const fluff = [ ['#dcb6ff','#b27bf9','#7241ae','#4d2d84','#341958'],
                  [white,'#fff9ec','#fff0e3','#ffcfdc','#fa92b8'] ];
  const faces = new Map(), shadow = '#261130';
  function face(calm) {
    if(faces.has(calm)) return faces.get(calm);
    const canvas=document.createElement('canvas');
    canvas.width=25; canvas.height=17;
    const c=canvas.getContext('2d');
    c.translate(12,8);
    const p = fluff[calm?1:0];
    for(let j=0;j<cloud.length;j++) {
      const row = cloud[j];
      for(let i=0;i<row.length;) {
        const first=i;
        const ch=row[i++];
        while(ch===row[i]) i++;
        if(ch!==' ') box(c,first-12,j-8,i-first,1,ch==='#'?shadow:p[+ch-1]);
      }
    }
    for(const s of [-1,1]) {
      c.save();
      c.scale(s,1);
      if(calm) {
        box(c,3,-1,5,2,ink);
        box(c,4,-2,3,1,ink);
        box(c,5,-1,1,2,p[2]);
        box(c,7,1,3,2,p[4]);
      } else {
        box(c,2,-3,6,6,shadow);
        box(c,3,-2,4,4,'#ff486a');
        box(c,3,-2,4,3,'#ffdd48');
        box(c,3,0,2,2,white);
        box(c,2,-3,3,3,shadow);
        box(c,5,-3,2,2,shadow);
        box(c,7,-4,2,2,shadow);
        box(c,1,-2,2,2,shadow);
        box(c,6,-3,2,1,'#9b69ea');
        box(c,8,2,2,1,'#ff6894');
      }
      c.restore();
    }
    if(calm){
      box(c,-2,1,5,2,ink);
      box(c,-1,3,3,1,plum);
      box(c,-1,2,3,1,'#ff4775');
    } else {
      box(c,-2,4,5,1,shadow);
      box(c,-1,3,3,1,shadow);
    }
    faces.set(calm,canvas);
    return canvas;
  }
  function wisp(c,theme,x,y,t,dispel) {
    c.save();
    c.translate(round(x),round(y));
    const calm = dispel>0;
    c.drawImage(face(calm),-12,-8);
    if(calm) {
      const yy=-14+round(Math.sin(t*5));
      c.globalAlpha *= Math.min(1,dispel*5);
      box(c,-3,yy,7,2,plum);
      box(c,-2,yy-1,2,1,plum);
      box(c,1,yy-1,2,1,plum);
      box(c,-2,yy+2,5,1,plum);
      box(c,-1,yy+3,3,1,plum);
      box(c,0,yy+4,1,1,plum);
      box(c,-2,yy,2,1,'#ff628e');
      box(c,1,yy,2,1,'#ff628e');
      box(c,-2,yy+1,5,1,'#ff466e');
      box(c,-1,yy+2,3,1,'#ff466e');
      box(c,0,yy+3,1,1,'#ff466e');
    } else {
      const flash = Math.sin(t*14)>.35;
      const bolt = flash?white:gold;
      box(c,-3,7,5,2,shadow);
      box(c,-4,9,8,2,shadow);
      box(c,-2,11,4,2,shadow);
      box(c,-3,13,2,1,shadow);
      box(c,-2,7,3,1,bolt);
      box(c,-3,8,3,2,bolt);
      box(c,-3,9,6,1,bolt);
      box(c,0,10,2,1,gold);
      box(c,-1,11,2,1,gold);
      box(c,-2,12,2,1,gold);
      if(flash) glint(c,Math.cos(t*2.8)>0?-13:13,-3,2,sun);
    }
    c.restore();
  }

  window.Magic={gate,flag,wisp};
})();
