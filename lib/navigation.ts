export type Point = {x:number;z:number};
export type Obstacle = Point & {halfX:number;halfZ:number};
export function movePlayer(position:Point,dx:number,dz:number,obstacles:Obstacle[],bounds=11,radius=.32):Point {
 const blocked=(x:number,z:number)=>Math.abs(x)>bounds||Math.abs(z)>bounds||obstacles.some(o=>Math.abs(x-o.x)<o.halfX+radius&&Math.abs(z-o.z)<o.halfZ+radius);
 const result={...position};
 // Substeps prevent tunneling and axis separation lets the player slide along walls.
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15));
 for(let i=0;i<steps;i++){if(!blocked(result.x+dx/steps,result.z))result.x+=dx/steps;if(!blocked(result.x,result.z+dz/steps))result.z+=dz/steps;}
 return result;
}
export function waypoint(index:number,total:number,kind:string):Point {
 if(index>=total)return kind==='proposal'?{x:0,z:-1}:kind==='paris'?{x:2,z:-2}:{x:0,z:-7};
 if(kind==='drive')return {x:index%2?-3.8:3.8,z:6-index*(13/Math.max(total-1,1))};
 if(['letters','bunny','kitty'].includes(kind))return {x:-4+(index%5)*2,z:index<5?2.5:-1.5};
 if(kind==='train')return {x:-8+index*(16/Math.max(total-1,1)),z:5.5};
 const points=[{x:-5,z:3},{x:-6,z:-3},{x:5,z:-3},{x:7,z:1},{x:4,z:8},{x:-5,z:8},{x:-8,z:5},{x:8,z:6},{x:5,z:-6},{x:-5,z:-5}];
 return points[index%points.length];
}
