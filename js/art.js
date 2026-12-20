// The supplied pose / HUD sheets use a light paper background. Treat only
// the edge-connected paper as transparent, preserving highlights on the cap.
(() => {
  'use strict';
  function surface(w,h) {
    const can=document.createElement('canvas');
    can.width=w; can.height=h;
    return can;
  }
  function frame(img, [x,y,w,h], mask) {
    const canvas=surface(w,h), c=canvas.getContext('2d');
    c.drawImage(img,x,y,w,h,0,0,w,h);
    if (!mask) return canvas;
    const px=c.getImageData(0,0,w,h), d=px.data;
    const queue=[];
    function add(i) {
      const o=i*4;
      if (d[o+3] && d[o]>=213 && d[o+1]>=204 && d[o+2]>=192 && d[o]-d[o+2]<41) {
        d[o+3]=0;queue.push(i);
      }
    }
    for (let i=0;i<w;i++) {add(i);add(i+(h-1)*w);}
    for (let i=0;i<h;i++) {add(i*w);add(i*w+w-1);}
    for (let j=0;j<queue.length;j++) {
      const i=queue[j];
      if (i%w) add(i-1);
      if (i%w<w-1) add(i+1);
      if (i>=w) add(i-w);
      if (i<w*(h-1)) add(i+w);
    }
    c.putImageData(px,0,0);
    return canvas;
  }

  function landscape(img, index) {
    const top = index===3 ? 516 : index%2 ? 515 : 0;
    const lit=frame(img,[0,top,1536,index===2?506:508]);
    // Derive two lighting states from the same panorama; smoothly crossfade at runtime.
    const dim=surface(lit.width,lit.height), c=dim.getContext('2d');
    c.drawImage(lit,0,0);
    const px=c.getImageData(0,0,lit.width,lit.height), d=px.data;
    for (let i=0;i<d.length;i+=4) {
      const l=.26*d[i]+.55*d[i+1]+.19*d[i+2];
      d[i]=22+.28*d[i]+.29*l;
      d[i+1]=20+.29*d[i+1]+.29*l;
      d[i+2]=52+.33*d[i+2]+.32*l;
    }
    c.putImageData(px,0,0);
    return {lit,dim};
  }

  window.loadArt=async function () {
    const art={};
    const font=document.fonts.load('36px Jersey');
    await Promise.all(Object.entries(window.Sheets).map(async ([name,src])=>{
      const img = new Image();
      img.src=src;
      await img.decode();
      art[name]=img;
    }));
    delete window.Sheets;
    await font;
    art.hero=[[174,71,264,364],[619,92,279,347],[1057,46,259,352],
      [155,527,293,351],[609,590,299,327],[1056,611,298,321]]
      .map(cell=>frame(art.giggle,cell,true));
    art.faces=[[48,22,290,462],[384,165,348,319],[800,14,301,470],[1155,60,347,424],
      [22,532,325,464],[364,670,368,326],[759,518,351,478],[1143,559,378,437]]
      .map(cell=>frame(art.friends,cell));
    art.portrait=frame(art.hud,[697,41,284,279],true);
    art.hearts=[[77,68,147,134],[243,218,143,124],[411,218,140,124]].map(cell=>frame(art.hud,cell,true));
    art.star=frame(art.hud,[1109,395,95,89],true);
    // Keep just the glass orb. The painted drop shadows on the sheet belong to the ground.
    art.gems=[[80,67,232,236],[370,67,231,236],[661,67,225,236],[941,67,226,236],
      [1215,67,230,236],[81,563,226,232]].map(cell=>{
        const tile=frame(art.jewels,cell), ctx=tile.getContext('2d');
        ctx.globalCompositeOperation='destination-in';
        ctx.beginPath(); ctx.ellipse(cell[2]/2,cell[3]/2,cell[2]*.497,cell[3]*.497,0,0,Math.PI*2); ctx.fill();
        return tile;
      });
    art.views=[0,1,2,3].map(i=>landscape(i<2?art.day:art.night,i));
    const favicon=surface(48,48);
    favicon.getContext('2d').drawImage(art.portrait,0,0,48,48);
    document.querySelector('link[rel=icon]').href=favicon.toDataURL();
    return art;
  };
})();
