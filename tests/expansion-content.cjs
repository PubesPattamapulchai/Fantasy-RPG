'use strict';

const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');

const context = {window:{}};
runInNewContext(readFileSync('campaign-expansion.js','utf8'),context);
runInNewContext(readFileSync('locale-expansion.js','utf8'),context);
const {locations, links, encounters, enemies, trials} = context.window.EmberfallExpansion;
const thai = context.window.EmberfallExpansionTH;
const blocked = new Set(['W','T','B','R','M','L']);
const approaches = [[0,1],[0,-1],[1,0],[-1,0]];

function traversable(loc,x,y) {
  return x>=0 && y>=0 && x<16 && y<12 && !blocked.has(loc.map[y][x])
    && !loc.npcs.some(npc => npc.x===x && npc.y===y);
}

function reachable(loc) {
  const tiles = new Set();
  const pending = [loc.start];
  for (let i=0; i<pending.length; i+=1) {
    const {x,y} = pending[i];
    const key = y*16+x;
    if (!traversable(loc,x,y) || tiles.has(key)) continue;
    tiles.add(key);
    for (const [dx,dy] of approaches) pending.push({x:x+dx,y:y+dy});
  }
  return (x,y) => tiles.has(y*16+x) && traversable(loc,x,y);
}

function validGate(from,exit) {
  if (exit.requires) assert.ok(encounters[exit.requires],exit.requires);
  if (exit.requiresEnemy) assert.ok(from.enemies.some(enemy => enemy.id===exit.requiresEnemy),exit.requiresEnemy);
  if (exit.requires || exit.requiresEnemy) {
    const target = locations[exit.target];
    assert.ok(target.exits.some(returnExit => locations[returnExit.target]===from && !returnExit.requires && !returnExit.requiresEnemy),
      'A gated branch needs an unconditional return');
  }
}

assert.ok(Object.keys(locations).length>=6);
assert.ok(Object.keys(encounters).length>=12);
assert.equal(new Set(trials.map(trial=>trial.format)).size,3);
for (const [id,loc] of Object.entries(locations)) {
  assert.equal(loc.map.length,12,id);
  assert.ok(loc.map.every(row => row.length===16),id);
  assert.ok(thai[loc.name],loc.name);
  const canWalk = reachable(loc);
  assert.ok(canWalk(loc.start.x,loc.start.y),id+' start');
  if(loc.shrine) assert.ok(canWalk(loc.shrine.x,loc.shrine.y),id+' shrine');
  for (const target of [...loc.nodes,...loc.chests]) {
    assert.ok(canWalk(target.x,target.y) || approaches.some(([dx,dy]) => canWalk(target.x+dx,target.y+dy)),target.id);
    if(target.type==='encounter') assert.ok(encounters[target.id],target.id);
  }
  for (const enemy of loc.enemies) assert.ok(canWalk(enemy.x,enemy.y),enemy.id);
  for (const exit of loc.exits) {
    assert.ok(canWalk(exit.x,exit.y),id+' exit to '+exit.target);
    if (locations[exit.target]) assert.ok(traversable(locations[exit.target],exit.targetPos.x,exit.targetPos.y),exit.target);
    validGate(loc,exit);
  }
}

for (const {from,exit} of links) {
  const target = locations[exit.target];
  assert.ok(target && traversable(target,exit.targetPos.x,exit.targetPos.y),exit.target);
  assert.ok(target.exits.some(entry => entry.target===from && !entry.requires && !entry.requiresEnemy),exit.target+' return');
}

for (const [id,encounter] of Object.entries(encounters)) {
  assert.equal(encounter.id,id);
  assert.ok(thai[encounter.title],encounter.title);
  assert.ok(thai[encounter.text],encounter.text);
  assert.ok(encounter.approaches.length>=2,id);
  for (const choice of encounter.approaches) {
    assert.ok(choice.guaranteed || (['str','dex','con','int','wis','cha'].includes(choice.ability) && choice.dc>=1),choice.label);
    for (const field of ['label','detail','success','fail']) {
      if(choice[field]) assert.ok(thai[choice[field]],choice[field]);
    }
  }
}

for (const trial of trials) {
  assert.ok(thai[trial.name] && thai[trial.description],trial.id);
  if (trial.format==='riddle') {
    assert.ok(trial.checks?.length>=2);
    assert.ok(trial.checks.every(id => encounters[id]),trial.id);
  } else {
    assert.ok(trial.rounds.length>0 && trial.rounds.every(id => enemies[id]),trial.id);
    for (const variant of trial.variantRounds || []) assert.ok(variant.length>0 && variant.every(id => enemies[id]),trial.id);
  }
}
console.log('Expansion routes, gates, locations, trials and Thai dialogue validated');
