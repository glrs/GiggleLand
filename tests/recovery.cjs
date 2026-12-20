'use strict';
// node tests/recovery.cjs — exercise the paths a perfect run skips.
const assert = require('node:assert/strict');
const {play} = require('./playthrough.cjs');
const dt = 1 / 120;
function run(stage, ticks, input = {}) {
  for (let n = 0; n < ticks; n++) stage.step(dt, input);
}
function checkSpawn(stage) {
  const p = stage.player;
  const start = stage.data.flags[stage.flag] ?? [50, stage.platforms[0].y];
  assert.deepEqual([p.x, p.y], start);
  assert.ok(p.ground && p.ground.y === p.y);
  assert.deepEqual([p.hp, p.out, p.vx, p.vy], [6, 0, 0, 0]);
  assert.ok(p.x >= stage.cam && p.x <= stage.cam + 480);
}
function roundTrip(save) {
  const events = [];
  const stage = new Stage(save.index, JSON.parse(JSON.stringify(save)), name => events.push(name));
  assert.deepEqual(stage.snapshot(), save);
  checkSpawn(stage);
  // Give nearby springs, clouds and moving platforms time to disturb a bad spawn.
  run(stage, 600);
  checkSpawn(stage);
  assert.deepEqual(events, []);
  return stage;
}

// Partially invalid stored progress should still allow new checkpoints.
for (const [flag, elapsed] of [['oops','12'],[0.5,-1],[null,null],[NaN,Infinity],[99,NaN]]) {
  const stage = new Stage(0, {flag, elapsed, stones:5}, () => {});
  assert.equal(stage.flag, -1);
  assert.equal(stage.elapsed, 0);
  assert.equal(stage.total, 2);
  checkSpawn(stage);
}

for (const index of Chapters.keys()) {
  const {frames} = play(index);
  const stage = new Stage(index, null, () => {});
  const saves = [];
  stage.player.hp = 1;
  for (const input of frames) {
    const before = stage.flag;
    // Reach the door during the last chorus. The ending dialogue must get
    // a separate tick before a gate event can switch to the end screen.
    const wait = stage.storm?.wave === 3 && !stage.storm.orbs.length;
    const friendly = stage.friendly;
    stage.step(dt, wait ? {right:stage.player.x < stage.data.gate-5} : input);
    if (stage.done) assert.ok(friendly, 'Gate skipped the final dialogue');
    if (wait && stage.friendly) assert.ok(Math.abs(stage.player.x-stage.data.gate) < 21);
    if (stage.flag !== before) {
      assert.equal(stage.player.hp, 6);
      assert.equal(stage.flag, saves.length);
      saves.push(stage.snapshot());
      stage.player.hp = 1;
    }
  }
  assert.ok(stage.done);
  assert.equal(saves.length, stage.data.flags.length);
  for (const save of saves) {
    const restored = roundTrip(save);
    const events = [];
    restored.send = name => events.push(name);
    // Fall after collecting items. Death should reset motion, not the inventory.
    restored.player.y = 301;
    run(restored, 1);
    assert.ok(restored.player.out > 0);
    for (let n = 0; n < 100 && restored.player.out; n++) {
      restored.step(dt, {jump:true, pulse:true});
    }
    assert.deepEqual(events, ['lost', 'respawn']);
    checkSpawn(restored);
    assert.ok(restored.player.inv > 0);
    assert.equal(restored.snapshot().stones, save.stones);
    assert.equal(restored.snapshot().stars, save.stars);
    assert.equal(restored.flag, save.flag);
  }
  const complete = stage.snapshot();
  if (index === 1) {
    // Hermit Sid's patrol comes within pulse range of the left doorpost.
    const sid = new Stage(index, {...complete, friendly:false}, () => {});
    Object.assign(sid.player, {x:sid.data.gate-20, y:sid.data.floor});
    run(sid, 100);
    run(sid, 1, {pulse:true});
    assert.ok(sid.friendly && !sid.done, 'Gate skipped the beach dialogue');
    run(sid, 1);
    assert.ok(sid.done);
  }
  // A stale friendship bit cannot bypass missing stones, and a full set
  // without meeting the local friend must not unlock the door either.
  for (const save of [{...complete, stones:complete.stones ^ 1}, {...complete, friendly:false}]) {
    const events = [];
    const locked = new Stage(index, save, name => events.push(name));
    for (const x of [locked.data.npc, locked.data.gate]) {
      if (locked.full && x === locked.data.npc) continue;
      Object.assign(locked.player, {x, y:locked.data.floor});
      locked.step(dt, {pulse:true});
    }
    assert.ok(!locked.done && !locked.friendly && !locked.storm);
    assert.deepEqual(events.filter(name => ['gate','redeem','meeting'].includes(name)), []);
  }
  const opened = roundTrip(complete);
  Object.assign(opened.player, {x:opened.data.gate, y:opened.data.floor});
  run(opened, 1);
  assert.ok(opened.done);
  console.log(stage.data.name, '•', saves.length, 'checkpoints, save recovery and gate checks passed');
}

// Keep steering back onto the first city spike. Hits must be separated by
// invulnerability, then the sixth hit triggers exactly one death and respawn.
const hits = [];
const city = new Stage(2, null, name => {
  if (['hurt','lost','respawn'].includes(name)) hits.push([name, city.player.hp, city.t]);
});
const [x,,w] = city.data.spikes[0];
for (let n = 0; n < 1800 && hits.at(-1)?.[0] !== 'respawn'; n++) {
  const dx = x + w / 2 - city.player.x;
  city.step(dt, {left:dx < -1, right:dx > 1});
}
assert.deepEqual(hits.map(([name, hp]) => [name, hp]), [
  ['hurt',5], ['hurt',4], ['hurt',3], ['hurt',2], ['hurt',1], ['lost',0], ['respawn',6]
]);
for (let i = 1; i < 6; i++) assert.ok(hits[i][2] - hits[i-1][2] >= 1.4);
checkSpawn(city);
assert.ok(city.player.inv > 0);
console.log('Spike damage, invulnerability and recovery before the first flag passed');
