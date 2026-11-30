import assert from 'node:assert/strict';
import {movePlayer,waypoint} from '../lib/navigation.ts';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
const free=movePlayer({x:0,z:0},1,-1,[]);close(free.x,1);close(free.z,-1);
const wall=[{x:2,z:0,halfX:.5,halfZ:2}];
assert.ok(movePlayer({x:0,z:0},10,0,wall).x<1.2);
const slide=movePlayer({x:1,z:0},1,1,wall);assert.ok(slide.x<1.2);assert.ok(slide.z>.9);
assert.ok(movePlayer({x:0,z:0},100,0,[]).x<=11);
let count=0;
for(const kind of ['paris','drive','train','letters','bunny','kitty','proposal'])for(let n=1;n<=10;n++)for(let i=0;i<=n;i++){const p=waypoint(i,n,kind);assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z));assert.ok(Math.abs(p.x)<=10&&Math.abs(p.z)<=10);count++;}
console.log(`PASS: movement, collision, wall sliding, bounds and ${count} waypoint layouts`);
