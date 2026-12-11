import test from'node:test';import a from'node:assert/strict';import fs from'node:fs';
import{load,analyse,choose,distToSegment,validAI,NEED}from'../src/core.js';
const H=NEED.join(',')+'\n';
test('real dataset',()=>{const d=load(fs.readFileSync(new URL('../data/blackspots.csv',import.meta.url),'utf8'));a.equal(d.spots.length,79);a.equal(d.errors.length,0);a.ok(d.spots.every(s=>s.severity>=0&&s.severity<=1))});
test('bad input',()=>{a.throws(()=>load('x,y\n1,2'));const d=load(H+'A,x,73,1,0,0,Low\nB,19,73,,0,0,Low\nC,19,73,1,0,0,Low');a.equal(d.errors.length,2);a.equal(d.spots[0].crashes,null)});
test('distance and detection',()=>{a.ok(Math.abs(distToSegment([.001,.5],[0,0],[0,1])-111)<2);const s=[{lat:.001,lon:.5,severity:.5}];a.equal(analyse([[0,0],[0,.5],[0,1]],s,250).near.length,1);a.equal(analyse([[1,0],[1,1]],s,1000).near.length,0)});
test('priorities',()=>{const c=choose([{id:1,duration:100,exposure:9},{id:2,duration:200,exposure:1},{id:3,duration:120,exposure:2}]);a.deepEqual([c.fastest.id,c.safest.id,c.balanced.id],[1,2,3])});
test('AI check',()=>{a.ok(validAI('This route is 5 km with few blackspots.','5 km'));a.ok(!validAI('This route had 99 crashes recorded.','5 km'));a.ok(!validAI('This route is guaranteed to be safe.',''))});
