'use strict';
// Run with node tests/playthrough.cjs. Add a chapter index (0–3) to trace it.
// The same 120 Hz inputs can be replayed
// against the browser game via require('./tests/playthrough.cjs').play(i).frames.
const assert = require('node:assert/strict');
global.window = global;
require('../js/chapters.js');
require('../js/stage.js');

function play(index, trace = false) {
  assert.ok(Chapters[index], 'Expected a chapter index from 0 to 3');
  const events = [], frames = [];
  const stage = new Stage(index, null, (name, x, y, value) => {
    events.push({tick: frames.length, name, x, y, value});
    if (trace) console.error(frames.length, name, ...[x,y,value].filter(Number.isFinite).map(Math.round));
  });
  const p = stage.player;
  function tick(input) {
    const previous = frames.at(-1);
    if (input.jump) assert.ok(!previous?.hold && input.hold);
    if (input.pulse) assert.ok(!previous?.pulse);
    frames.push(input);
    stage.step(1 / 120, input);
    if (p.out || p.hp < 6 || frames.length > 7200) {
      throw Error(`${stage.data.id}: route failed at tick ${frames.length} (${p.x}, ${p.y})`);
    }
  }
  function walk(x) {
    const right = p.x < x;
    while ((right ? p.x < x : p.x > x) && !stage.done) tick({right, left:!right});
  }
  function steer(x) {
    // Start braking a little before the target.
    const delta = x - p.x - p.vx * Math.abs(p.vx) / (2 * (p.ground ? 1690 : 1090));
    return {right: delta > 1, left: delta < -1};
  }
  function fly(x, boost, jump) {
    let n = 0;
    do {
      tick({...steer(x), jump:jump && n === 0, hold:jump && n < 35, pulse:n === boost});
      n++;
    } while (!p.ground);
    if (trace) console.error('  ->', x, Math.round(p.x), Math.round(p.y));
  }
  // Walk to the takeoff x, aim for a landing x, and optionally press
  // the laugh button a fixed number of ticks after leaving the ground.
  function hop(from, to, boost) {
    walk(from);
    fly(to, boost, true);
  }
  function spring(to) {
    while (p.ground) tick({right:true});
    assert.equal(events.at(-1).name, 'bounce');
    fly(to, undefined, false);
  }
  function drop(x) {
    walk(x);
    while (!p.ground) tick(steer(x));
  }

  if (index === 0) {
    hop(216,350,45); hop(404,495,37); hop(534,646);
    hop(664,715,42); hop(735,903,80); tick({pulse:true}); hop(952,1051);
    hop(1075,1163); hop(1175,1348,50); spring(1401);
    hop(1416,1599,64); hop(1628,1751,45); hop(1756,1938,54);
    hop(1980,2100);
  } else if (index === 1) {
    hop(178,282,48); hop(320,461,48); hop(498,648,43);
    spring(816); hop(836,975,66); hop(991,1120,4);
    spring(1195); hop(1221,1410,60); tick({pulse:true}); hop(1430,1560,54);
    hop(1611,1733,48); hop(1760,1870);
    spring(1949); drop(1995); walk(1967);
    hop(1995,2125,20); hop(2148,2273,51); hop(2300,2388);
    hop(2400,2550,48);
  } else if (index === 2) {
    hop(76,242,48); hop(303,409,30); hop(431,550,48);
    hop(578,699,7); spring(753); hop(781,944,65);
    hop(945,1100,48); hop(1120,1259,66); tick({pulse:true}); hop(1289,1414,51);
    hop(1430,1504,46); hop(1524,1654,66); tick({pulse:true}); hop(1670,1808,55);
    hop(1857,1952,45); hop(1958,2115,52); spring(2205);
    drop(2254); hop(2265,2380,49); hop(2393,2516,51);
    hop(2533,2649,59); hop(2675,2766,32); hop(2767,2900,50);
  } else {
    hop(84,265,50); hop(315,423,16); hop(453,540,42);
    hop(540,684,42); spring(734); hop(756,936,67);
    hop(950,1097,50); hop(1111,1230,42); hop(1255,1340);
    spring(1406); hop(1432,1573,64); hop(1573,1743,54);
    hop(1760,1890,47); hop(1924,2042,30);
    hop(2043,2114); spring(2285); hop(2300,2424,50);
    hop(2442,2577,44); hop(2595,2700,35);
    spring(2775); hop(2796,2955,56); hop(2969,3097,47); tick({pulse:true});
    hop(3120,3210); hop(3210,3370,53);
  }

  walk(stage.data.npc);
  assert.equal(stage.total, 6);
  assert.equal(stage.stars.filter(star => star.taken).length, 3);
  assert.equal(events.filter(e => e.name === 'checkpoint').length, stage.data.flags.length);
  // In the finale, chase the closest storm cloud and pulse when it's in range.
  while (stage.storm) {
    const distance = orb => Math.hypot(p.x-orb.x, p.y-16-orb.y);
    const [target] = [...stage.storm.orbs].sort((a,b) => distance(a)-distance(b));
    tick(target ? {...steer(target.x), pulse:p.cool === 0 && distance(target) < 80} : {});
  }
  walk(stage.data.gate);
  assert.ok(stage.done && stage.friendly);
  assert.ok(!events.some(e => ['hurt','lost','respawn'].includes(e.name)));
  assert.deepEqual(events.filter(e => ['meeting','redeem','gate'].includes(e.name)).map(e => e.name),
    index === 3 ? ['meeting','redeem','gate'] : ['redeem','meeting','gate']);
  if (index === 3) {
    assert.deepEqual(events.filter(e => e.name === 'calm' && e.value).map(e => e.value), [1,2,3,4,5,6]);
    assert.deepEqual(events.filter(e => e.name === 'chorus').map(e => e.value), [1,2,3]);
    assert.ok(events.some(e => e.name === 'finish'));
  }
  return {events, frames};
}
module.exports = {play};
if (require.main === module) {
  const trace = process.argv[2] !== undefined;
  for (const i of trace ? [Number(process.argv[2])] : Chapters.keys()) {
    const {frames} = play(i, trace);
    console.log(`${Chapters[i].name} • 6 stones, 3 stars, no damage • ${frames.length} ticks`);
  }
}
