/* GiggleLand • scenery tiles. Coordinates are physical pixels in the 480×270 world. */
(() => {
  'use strict';

  const ink = '#391c44', cream = '#fff8d8', gold = '#ffcb47';
  const copper = '#a34534', orange = '#f78634';
  const lilac = '#9b80e0', blue = '#404382', navy = '#2c1c50';
  const ivory = '#fffaff', red = '#e7375b';
  const sprites = new Map(), muted = new Map();

  // Build two palettes for the same geometry. Fading the finished tiles keeps
  // color changes continuous without redrawing hundreds of tiny details per frame.
  function dusk(hex) {
    if (!muted.has(hex)) {
      const n = parseInt(hex.slice(1), 16);
      const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
      const l = r * .26 + g * .56 + b * .18;
      muted.set(hex, 'rgb(' + [
        13 + r * .39 + l * .30,
        14 + g * .42 + l * .33,
        38 + b * .43 + l * .36
      ].map(Math.round).join(',') + ')');
    }
    return muted.get(hex);
  }

  function brush(ctx, dim = false) {
    function rect(c, x, y, w = 1, h = 1) {
      ctx.fillStyle = dim ? dusk(c) : c;
      ctx.fillRect(x, y, w, h);
    }
    function box(c, x, y, w, h, k = 1) {
      rect(c, x, y + k, w, h - 2 * k);
      for (let i = 1; i <= k; ++i) {
        rect(c, x + i, y + k - i, w - i * 2);
        rect(c, x + i, y + h - k + i - 1, w - i * 2);
      }
    }
    function oval(c, x, y, w, h = w) {
      for (let i = -h; i <= h; ++i) {
        const d = Math.floor((w + .4) * Math.sqrt(1 - (i / (h + .4)) ** 2));
        rect(c, x - d, y + i, 2 * d + 1);
      }
    }
    function stamp(x, y, pattern, palette, dx = 1) {
      pattern.forEach((row, i) => {
        for (let j = 0; j < row.length; ++j) {
          const color = palette[row[j]];
          if (color) rect(color, x + j * dx, y + i);
        }
      });
    }
    return { rect, box, oval, stamp, ctx, dim };
  }

  function draw(ctx, key, x, y, w, h, joy, paint) {
    if (x + w <= 0 || y + h <= 0 || x >= 480 || y >= 270) return;
    if (!sprites.has(key)) {
      if (sprites.size >= 180) sprites.delete(sprites.keys().next().value);
      sprites.set(key, [true, false].map(dim => {
        const tile = document.createElement('canvas');
        tile.width = w;
        tile.height = h;
        paint(brush(tile.getContext('2d'), dim));
        return tile;
      }));
    }
    const [cold, warm] = sprites.get(key);
    if (joy < 1) ctx.drawImage(cold, x, y);
    if (joy > 0) {
      const alpha = ctx.globalAlpha;
      ctx.globalAlpha = alpha * Math.min(1, joy);
      ctx.drawImage(warm, x, y);
      ctx.globalAlpha = alpha;
    }
  }

  function cake({ rect: r }, w, h) {
    // Victoria sponge, layers of jam, and strawberry icing.
    r('#e78446', 0, 0, w, h);
    for (let y = 10; y < h; y += 22) {
      r('#ffc267', 0, y, w, 14);
      r('#ffdf8a', 0, y + 1, w, 2);
      for (let x = -12; x < w; x += 17) {
        for (let j = 0; j < 11; j++) {
          r('#ffab54', x + j, y + 13 - j, 4);
        }
        r('#f69a47', x + 2, y + 5, 2, 2);
        r('#ffe091', x + 2, y + 7, 2);
        r('#df7442', x + 8, y + 11, 2);
        r('#ffe596', x + 11, y + 6, 2);
        r('#e59140', x + 14, y + 8, 1, 2);
      }
      r('#b75346', 0, y + 15, w, 6);
      r(cream, 0, y + 16, w);
      r('#f88e91', 0, y + 17, w, 3);
      r('#d74864', 0, y + 18, w);
    }
    const edge = [10,11,11,11,10,9,9,9,10,12,14,15,15,14,11,10,9,9,9,10,11,12,12,12,11,10,9,9,9,9,10];
    for (let x = 0; x < w; x++) {
      const n = edge[x % edge.length];
      r('#df7849', x, n, 1, 2);
      r('#84294a', x, 0, 1, n + 1);
      r('#dc346b', x, 0, 1, n);
      r('#ff72a1', x, 0, 1, n - 2);
      r('#ffb6c0', x, 0, 1, Math.min(6, n - 5));
    }
    for (let x = 0; x < w; x += 31) {
      r('#ffc5d4', x + 10, 7, 1, 4);
      r(cream, x + 10, 10, 1, 2);
      r('#ffd6d8', x + 21, 8, 2);
    }
    for (let i = 0; i * 7 + 4 < w; ++i) {
      const x = 4 + i * 7, y = 4 + (i * 3 % 4);
      const c = ['#d33455', '#27b1c6', '#9d4db1', '#ffed51', ivory][i % 5];
      r(c, x, y, 2);
      r(c, x + 1, y + (i % 2 ? 1 : -1), 2);
    }
    r('#ffe1ce', 0, 1, w, 2);
    for (let x = 0; x < w; x += 16) r(ivory, x, 2, 6);
  }

  function sandstone({ rect: r, box, stamp }, w, h) {
    r('#994032', 0, 0, w, h);
    for (let y = 9, row = 0; y < h; y += 15, ++row) {
      for (let x = -((row * 11) % 29); x < w; x += 29) {
        box('#d76931', x, y, 29, 15, 3);
        box('#f29647', x, y, 27, 12, 3);
        box('#ffb459', x + 2, y, 22, 8, 3);
        r('#ffcf70', x + 3, y + 1, 15);
        r('#f29647', x + 1, y + 6, 7);
        r('#d76931', x + 19, y + 9, 8);
        r('#f29647', x + 12, y + 12, 7);
        r('#db8139', x + 9, y + 4, 2);
        r('#db8139', x + 12, y + 3);
        if ((x + row) % 3 === 0) {
          stamp(x + 15, y + 2, [
            '..aaa..', '.abbba.', 'abcaaba', 'aba.bba', 'ababbaa',
            'aba.aa.', '.abba..', '..aaa..'
          ], { a:'#bf562a', b:'#ffce69', c:cream });
        }
      }
    }
    // A scalloped, sunlit sand shelf with traces of sea foam.
    for (let x = 0; x < w; ++x) {
      const n = Math.round(10 + Math.sin(.34 * x) + Math.cos(.55 * x));
      r('#b34f2d', x, 0, 1, n + 1);
      r(orange, x, 0, 1, n);
      r('#ffce55', x, 0, 1, n - 2);
      r('#ffea8b', x, 0, 1, 5);
    }
    r(cream, 0, 1, w, 2);
    for (let x = 3; x < w; x += 21) {
      r('#fa932e', x, 5, 2);
      r('#d47a31', x + 3, 4);
      r('#fffcd7', x + 8, 3, 7);
      r('#fffcd7', x + 10, 4, 4);
      r('#fffcd7', x + 16, 5, 2);
      r('#ffefac', x + 3, 7, 2);
    }
  }

  function concert({ rect: r, box, dim }, w, h) {
    // Gold moulding over the long windows of a concert hall.
    r(navy, 0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
      box('#795076', x + 1, 21, 29, h, 5);
      box('#e48646', x + 2, 22, 27, h, 5);
      box('#3c255d', x + 3, 23, 25, h, 5);
      box(dim ? '#1b2456' : '#0e6785', x + 4, 25, 23, h, 5);
      box(dim ? '#1c3459' : '#43bbc2', x + 7, 27, 17, h, 5);
      box(dim ? '#283b67' : '#b2ece3', x + 10, 30, 11, h, 4);
      for (let j = -1; j <= 1; ++j) {
        const k = x + 15 + j * 6;
        r('#204574', k - 1, 27 + 2 * Math.abs(j), 3, h);
        r('#f6ac5e', k, 27 + 2 * Math.abs(j), 1, h);
      }
      for (let y = 38; y < h; y += 19) {
        r('#234378', x + 4, y, 23, 3);
        r('#fcac5d', x + 4, y + 1, 23);
      }
      r('#b35c43', x - 1, 21, 2, h);
      r(gold, x - 1, 21, 1, h);
      box(copper, x - 4, 19, 8, 8);
      box(gold, x - 3, 19, 6, 6);
      r(cream, x - 2, 21, 3);
    }
    r(copper, 0, 13, w, 6);
    r(gold, 0, 14, w, 3);
    r(cream, 0, 14, w);
    r('#8a4356', 0, 18, w);
    for (let x = 2; x < w; x += 7) {
      r('#c58588', x, 1, 6, 11);
      r('#ffdfb4', x, 1, 6, 10);
      r(cream, x, 1, 6, 8);
      r(ivory, x, 1, 6, 2);
    }
    for (let i = 0; 7 * i < w; ++i) {
      if (i % 7 === 2 || i % 7 === 6) continue;
      const x = 6 + 7 * i;
      r(navy, x, 1, 5, 7);
      r(blue, x + 1, 1, 3, 5);
      r(lilac, x + 1, 2, 3);
    }
  }

  function clockwork({ rect: r, box, stamp }, w, h) {
    r('#261938', 0, 0, w, h);
    for (let y = 10, row = 0; y < h; y += 12, ++row) {
      for (let x = (row % 2) * -12; x < w; x += 24) {
        box('#403263', x, y, 23, 11, 2);
        box('#7859a9', x, y, 22, 9);
        box('#594181', x + 1, y + 1, 21, 8);
        r('#9d6bc3', x + 2, y, 10);
        r('#7957a2', x + 3, y + 3, 3);
        r('#473472', x + 15, y + 7, 6);
        r('#473472', x + 18, y + 6, 3);
      }
    }
    // Sunken brass clock gears lodged in the masonry.
    for (let x = 9; x + 26 < w && h > 49; x += 68) {
      const y = 20 + (x % 3) * 4;
      for (const [k, c] of [[2,navy],[1,'#9b5254'],[0,'#e89754']]) {
        stamp(x, y + k, [
          '......xx.......','..x...xx...x...','.xxx.xxxx.xxx..','..xxxxxxxxxx...',
          '...xx....xx....','..xx......xx...','xxxx..xx..xxxx.','xxxx..xx..xxxx.',
          '..xx......xx...','...xx....xx....','..xxxxxxxxxx...','.xxx.xxxx.xxx..',
          '..x...xx...x...','......xx.......'
        ], { x:c });
      }
      r(gold, x + 3, y + 3, 6);
      r(gold, x + 6, y + 6, 2);
    }
    r(navy, 0, 0, w, 13);
    for (let x = 1; x < w; x += 18) {
      box('#724893', x, 1, 17, 8);
      box('#b886df', x, 1, 16, 6);
      r('#dab0f7', x + 1, 1, 14, 3);
      r('#fff1da', x + 1, 1, 14);
      r('#f7d8f6', x + 2, 2, 5);
      r('#9761c0', x + 9, 5, 7);
    }
    r('#ee8e52', 0, 10, w, 2);
    r('#ffdc83', 0, 10, w);
    for (let x = 8; x < w; x += 36) {
      stamp(x, 8, ['...a...', '..aba..', '.abcba.', 'abcdcba', '.abcba.', '..aba..', '...a...'],
        { a:copper, b:gold, c:'#41b0da', d:ivory });
    }
  }

  const textures = { candy:cake, beach:sandstone, city:concert, castle:clockwork };
  const walls = {
    candy:['#72253e', '#f69456', '#b85737'],
    beach:['#7e302b', '#ffbd52', '#be5f30'],
    city:[navy, gold, copper],
    castle:[navy, lilac, '#60378c']
  };

  const wing = [
    '...........aa', '.........aawa', '......aaawwwa',
    '....aawwwwwpa', '..aawwwwwppa.', '.awwwwpppaaa.',
    'awwwwppawwwa.', 'awwwpwwwwpa..', 'awppwwwppaa..',
    'awwwwppwwa...', 'awpppwwpa....', '.awwwppa.....',
    '..aaaaa......'
  ];
  function platform(ctx, theme, x, y, w, kind, joy, t) {
    const h = kind === 'ground' ? Math.max(32, Math.ceil((275 - y) / 16) * 16) : 25;
    draw(ctx, theme + '-' + w + '-' + h, x, y, w, h, joy, p => {
      const [edge, light, shade] = walls[theme];
      p.box(edge, 0, 0, w, h, 3);
      p.box(shade, 1, 1, w - 2, h - 4, 2);
      p.rect(light, 1, 3, 1, h - 8);
      p.ctx.save();
      p.ctx.beginPath();
      p.ctx.rect(2, 1, w - 4, h - 5);
      p.ctx.clip();
      textures[theme](p, w, h);
      p.ctx.restore();
      p.rect(edge, 2, 1);
      p.rect(edge, w - 3, 1);
    });
    if (kind === 'moving') {
      const lift = Math.round(Math.sin(t * 11) * 2);
      draw(ctx, 'wings-' + w + '-' + lift, x - 13, y, w + 26, 22, 1, ({ rect:r, oval, stamp }) => {
        for (const d of [-1, 1]) {
          const start = d < 0 ? 14 : w + 11;
          stamp(start + d, 4 + lift, wing, {a:ink, p:'#c099e1', w:ivory}, d);
          oval(ink, start, 13, 3, 4);
          oval(orange, start, 13, 2, 3);
          oval(gold, start, 12, 2, 2);
          r(cream, start - 1, 11, 2);
        }
      });
    }
  }

  function spikes(ctx, theme, x, y, w, t) {
    const n = Math.max(1, Math.round(w / 10));
    draw(ctx, 'spikes-' + w, x, y - 12, w, 12, 1, ({ rect:r, box }) => {
      const border = '#3a0c37';
      box(border, 0, 9, w, 4);
      r('#bb2856', 1, 10, w - 2);
      for (let i = 0; i < n; ++i) {
        const a = Math.round(i * w / n), b = Math.round((i + 1) * w / n);
        const mid = Math.floor((a + b) / 2);
        for (let j = 0; j < 11; ++j) {
          const left = mid - Math.round((mid - a) * j / 10);
          const right = mid + Math.round((b - mid - 1) * j / 10);
          r(border, left, j, right - left + 1);
          if (left + 1 < right) {
            r(j < 5 ? ivory : '#ff7077', left + 1, j, right - left - 1);
            if (j >= 4) r(j < 7 ? red : '#c8244d', mid, j, right - mid);
            if (j >= 6) r(cream, left + 1, j);
          }
        }
      }
    });
    const beat = t * .8 % 1;
    if (beat < .2) {
      const color = ctx.fillStyle;
      const tip = x + Math.floor((Math.floor(t * .8) % n + .5) * w / n);
      ctx.fillStyle = ivory;
      ctx.fillRect(tip, y - 11, 1, 3);
      if (beat < .1) ctx.fillRect(tip - 1, y - 10, 3, 1);
      ctx.fillStyle = color;
    }
  }

  function spring(ctx, theme, x, y, compression, t) {
    const dy = Math.round(Math.min(1, Math.max(0, compression)) * 3);
    const bob = Math.round(1.5 * (1 + Math.sin(t * 7)));
    draw(ctx, 'spring-' + dy + '-' + bob, x - 12, y - 21, 24, 21, 1, ({ box, rect:r, stamp }) => {
      box(ink, 1, 18, 22, 4);
      r('#7b5997', 3, 19, 18);
      for (let i = 4; i < 21; i += 4) r(cream, i, 19, 2);
      box(ink, 0, 14 + dy, 24, 5);
      box(red, 1, 15 + dy, 22, 3);
      r('#ff8c70', 2, 15 + dy, 20);
      for (let i = 3; i < 21; i += 6) r(cream, i, 15 + dy, 3, 2);
      stamp(6, bob + dy, [
        '....aaaa....','...abbbba...','..abccccba..','.abccccccba.',
        'abccdaadccba','acddaaaaddca','.aaa....aaa.'
      ], { a:ink, b:cream, c:gold, d:orange });
      stamp(7, bob + dy + 8, ['...aaaa...', '..abbbba..', '.abbccbba.', 'abbaaaabba'],
        { a:ink, b:gold, c:cream });
    });
  }

  const leaf = '#16524d', fern = '#37833c', lime = '#8cca38', lemon = '#ddf45b';

  function grass(p, x, y, theme) {
    const colors = {
      candy:[leaf,fern,lime,lemon], beach:['#03655e','#008568','#40cb82','#c9ed56'],
      city:[navy,'#356094','#22b8b2','#67edf0'], castle:[navy,'#583381','#b052bb','#f9a4f6']
    }[theme];
    p.stamp(x - 7, y - 8, [
      '.....a.........','....ada.....da.','....adca..adca.',
      '.aaa.accaadba..','.adca.acacbaa..','..adcacbba.ccda',
      '...abcbbabcbba.','...aabaaabbba..'
    ], { a:colors[0], b:colors[1], c:colors[2], d:colors[3] });
  }

  function flowers(p, x, y, theme) {
    const petals = theme === 'castle' ? ['#99e3fe','#f68cee'] : [cream,'#ff778b'];
    grass(p, x, y, theme);
    for (const i of [0,1]) {
      const k = x + i * 7 - 3, h = y - 11 + i * 4;
      p.rect(leaf, k, h, 2, y - h);
      p.rect(fern, k, h, 1, y - h);
      p.stamp(k - 4, h - 4, [
        '...aaa...', '..abbaa..', '.aabbaba.', 'abbcccbba', 'aabcddbba',
        '.aabdbba.', '..abbba..', '...aaa...'
      ], { a:i ? '#8a2851' : '#994847', b:petals[i], c:gold, d:orange });
    }
  }

  function candyProp(p, type, x, y) {
    const { rect:r, oval } = p;
    if (type === 2) {
      for (const [k, h, a, b, c] of [
        [x - 5, y - 11, '#353e85','#478ece','#61ddd1'],
        [x + 5, y - 7, '#65265f','#c74781','#ff719c']
      ]) {
        oval(a, k, h, 8, y - h);
        oval(b, k, h, 7, y - h - 1);
        oval(c, k - 1, h - 2, 6, y - h - 3);
        r(cream, k - 4, 2 * h - y + 5, 2, 2);
        r(cream, k - 2, 2 * h - y + 4, 2);
        for (let i = 0; i < 6; ++i) r('#ffe3f0', k - 4 + i * 7 % 10, h + i % 4);
      }
      grass(p, x - 10, y, 'candy');
      return;
    }
    const h = y - 48;
    r('#681f43', x - 3, h, 7, y - h);
    r('#f39796', x - 2, h, 5, y - h);
    r(cream, x - 2, h, 3, y - h);
    for (let i = 0; i < 6; ++i) {
      for (let j = 0; j < 5; j++) r(j < 3 ? red : '#a1244d', x + j - 2, y - 1 - i * 7 - j, 1, 3);
    }
    oval('#60173b', x, h, 18);
    oval('#af2351', x, h, 17);
    oval('#fa4776', x, h - 1, 16);
    oval('#ff81a2', x - 2, h - 4, 13);
    for (const [dy, color, size] of [[1,'#cf194e',2],[0,'#ffb788',2],[-1,cream,1]]) {
      for (let a = 0; a < 4.5 * Math.PI; a += .045) {
        const u = x + Math.round(a * 1.04 * Math.cos(a));
        const v = h - 1 + Math.round(a * 1.04 * Math.sin(a));
        oval(color, u, v + dy, size);
      }
    }
    r(ivory, x - 11, h - 11, 3, 2);
    r(ivory, x - 13, h - 9, 3, 3);
    r(ivory, x - 8, h - 13, 3, 2);
    for (const dx of [1,-1]) {
      p.stamp(x + dx, h + 18, [
        '........aaaaa', '.....aaaddcca', '...aaddcccbba',
        '..addccbbbaa.', '.accbbbbba...', '.abbaaaa.....'
      ], { a:leaf,b:fern,c:lime,d:lemon }, dx);
    }
    flowers(p, x - 6, y, 'candy');
    grass(p, x + 5, y, 'candy');
  }

  function beachProp(p, type, x, y) {
    const { rect:r, oval, stamp } = p;
    if (type === 1) {
      stamp(x - 7, y - 11, [
        '.....aa.aa....', '...aabbaaaba..', '..ababbabbaba.',
        '.abbaccaccacca', 'abacdbcacdcaca', 'abbadccacddcda',
        '.acdadcacdada.', '..adaacacada..', '...adadadda...',
        '....acccca....', '.....aaaa.....'
      ], { a:'#90304a',b:cream,c:'#ffa781',d:'#e55059' });
      return;
    }
    if (type === 2) {
      oval(ink, x, y - 12, 12);
      oval('#dc3860', x, y - 12, 11);
      oval('#ff6161', x - 2, y - 14, 9);
      oval('#a52c51', x + 2, y - 9, 8, 7);
      oval('#ffd399', x, y - 12, 7, 11);
      oval(cream, x - 1, y - 14, 6, 9);
      oval('#207688', x + 1, y - 12, 4, 11);
      oval('#57d4da', x, y - 14, 4, 9);
      oval('#88f8ee', x - 1, y - 17, 3, 5);
      oval('#ffd14b', x, y - 21, 4, 2);
      r(ivory, x - 7, y - 19, 3, 3);
      r(ivory, x - 8, y - 16, 2, 2);
      return;
    }
    // A leaning palm with fronds in front of and behind the coconuts.
    for (let i = 0; i < 8; ++i) {
      const k = x + Math.floor(i * i / 5) - 5, h = y - 8 - i * 6;
      p.box('#70303c', k - 5, h, 10, 9, 2);
      p.box('#bd5634', k - 4, h + 1, 8, 6);
      p.box('#e49443', k - 4, h + 1, 6, 5);
      r('#ffd371', k - 3, h + 2, 3);
    }
    const h = y - 49, k = x + 6;
    function frond(dx, len, up, droop, a, b, c) {
      for (let i = len; i >= 0; --i) {
        const s = i / len, px = k + dx * i;
        const py = h + Math.round(s * droop - Math.sin(Math.PI * s) * up);
        const z = Math.round(1 + Math.sin(Math.PI * s) * (i % 5 === 3 ? 1 : 4));
        r(a, px, py - z, 1, 2 * z);
        r(b, px, py - z + 1, 1, z);
        if (z > 2) r(c, px, py - z + 1, 1, 2);
      }
    }
    frond(-1, 15, 11, -9, leaf,fern,lime);
    frond(1, 17, 10, -8, leaf,fern,lime);
    frond(-1, 29, 11, 6, leaf,lime,lemon);
    frond(1, 24, 10, 8, leaf,lime,lemon);
    frond(-1, 23, 8, 14, leaf,fern,lime);
    for (const off of [5,-3]) {
      oval('#582134', k + off, h + 5, 5, 6);
      oval('#96372c', k + off, h + 4, 4, 5);
      oval('#cd6533', k + off - 1, h + 2, 3);
      r('#fcac51', k + off - 2, h, 2, 2);
    }
    frond(1, 14, 6, 19, leaf,fern,lime);
    frond(-1, 11, 5, 16, leaf,lime,lemon);
    grass(p, x - 9, y, 'beach');
    grass(p, x + 1, y, 'beach');
  }

  function theatreProp(p, type, x, y, castle) {
    const { box, rect:r, oval, stamp } = p;
    if (type === 2) {
      if (castle) {
        box(navy, x - 11, y - 6, 22, 7);
        box(lilac, x - 10, y - 5, 20, 2);
        for (const [k, h] of [[x - 6, 18], [x + 6, 14], [x, 27]]) {
          r(navy, k - 4, y - h + 6, 9, h - 9);
          r('#963cb3', k - 3, y - h + 6, 7, h - 10);
          r('#ec8be9', k - 2, y - h + 6, 2, h - 10);
          stamp(k - 4, y - h, [
            '....a....','...aba...','...aba...','..adbca..',
            '.addbcca.','.addecca.','adddeccca','aaaaeaaaa'
          ], { a:navy,b:'#f4fcff',c:'#8bd7fd',d:'#58a4d5',e:'#dac2fc' });
        }
        return;
      }
      box(navy, x - 10, y - 27, 21, 28, 2);
      box(blue, x - 9, y - 26, 19, 25);
      r(lilac, x - 8, y - 26, 16);
      for (const [h, d] of [[y - 21, 4], [y - 10, 7]]) {
        oval(navy, x, h, d + 1);
        oval(copper, x, h, d);
        oval(gold, x, h - 1, d - 1);
        oval(navy, x, h, d - 2);
        oval('#6382b5', x, h, Math.floor(d / 3));
        r(cream, x - 1, h - 1);
      }
      return;
    }
    const h = y - 46;
    r(navy, x - 2, h, 5, 46);
    r('#715081', x - 1, h, 3, 46);
    r('#fdad4a', x - 1, h, 1, 46);
    for (const [k, w] of [[y - 6, 4], [y - 3, 7], [y - 12, 3], [h, 6], [h + 3, 4]]) {
      box(navy, x - w, k - 2, 2 * w + 1, 5);
      r(copper, x - w + 1, k - 1, 2 * w - 1, 3);
      r(gold, x - w + 1, k - 1, 2 * w - 1);
      r(cream, x - w + 2, k - 1, w - 1);
    }
    if (castle) {
      for (let i = 0; i < 10; ++i) {
        r(navy, x - i, h - 24 + i, 2 * i + 1);
        if (i > 3) r('#7b548b', x - i + 2, h - 24 + i, i - 2);
      }
      r(copper, x - 8, h - 15, 17);
      r(gold, x - 8, h - 15, 11);
      for (let i = 0; i < 12; ++i) {
        const d = 8 - Math.floor(i / 4);
        r(navy, x - d, h - 14 + i, 2 * d + 1);
        r(orange, x - d + 2, h - 14 + i, 2 * d - 3);
        if (i > 1 && i < 10) r(gold, x - d + 3, h - 14 + i, 2 * d - 5);
        if (i > 3 && i < 9) r(cream, x - 2, h - 14 + i, 5);
        r(copper, x, h - 14 + i);
      }
    } else {
      oval(navy, x, h - 10, 12);
      oval(copper, x, h - 10, 11);
      oval(gold, x, h - 11, 10);
      oval(orange, x, h - 10, 9);
      oval(cream, x, h - 10, 8);
      stamp(x - 5, h - 16, [
        '......aa...', '......aba..','......abbaa','......aaaba',
        '......aa..a','......aa...','......aa...','...aaaaa...',
        '.aabbaaa...', 'aabbbaaa...', 'aaaaaaa....','.aaaaa.....'
      ], { a:navy,b:blue });
    }
  }

  function prop(ctx, theme, x, y, type, joy, t) {
    draw(ctx, 'prop-' + theme + type, x - 32, y - 74, 65, 74, joy, p => {
      if (type === 0) grass(p, 32, 74, theme);
      else if (type === 1 && theme !== 'beach') flowers(p, 32, 74, theme);
      else if (theme === 'candy') candyProp(p, type, 32, 74);
      else if (theme === 'beach') beachProp(p, type, 32, 74);
      else theatreProp(p, type, 32, 74, theme === 'castle');
    });
    if (type === 3 && (theme === 'city' || theme === 'castle') && joy > 0 && x > -16 && x < 496) {
      const alpha = ctx.globalAlpha, c = ctx.fillStyle;
      ctx.globalAlpha *= joy * (.09 + .03 * Math.sin(4 * t));
      brush(ctx).oval(gold, x, y - 55, 16);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = c;
    }
  }

  window.Terrain = { platform, prop, spikes, spring };
})();
