'use client';
import {useEffect,useRef,useState} from 'react';
import type {Kind} from '@/lib/gifts';
import * as THREE from 'three';
import {movePlayer,waypoint,type Obstacle} from '@/lib/navigation';
export default function World({kind='paris',interactive=false,skin='#efc9ae',hair='#40302c',paused=false,targetIndex=0,total=3,targetLabel='',lang='en',onInteract}:{kind?:Kind;interactive?:boolean;skin?:string;hair?:string;paused?:boolean;targetIndex?:number;total?:number;targetLabel?:string;lang?:'en'|'fa';onInteract?:()=>void}){
 const mount=useRef<HTMLDivElement>(null); const controls=useRef({left:false,right:false,forward:false,back:false});
 const runtime=useRef({paused,targetIndex,total,onInteract});runtime.current={paused,targetIndex,total,onInteract};
 const look=useRef({yaw:0,pitch:.25,dragging:false,x:0,y:0});const stick=useRef({x:0,y:0});const mode=useRef(false);
 const [firstPerson,setFirstPerson]=useState(false),[near,setNear]=useState(false),[distance,setDistance]=useState(0),[position,setPosition]=useState({x:0,z:8}),[failed,setFailed]=useState(false);
 const interact=useRef<()=>void>(()=>{}),resetPosition=useRef<()=>void>(()=>{});const fa=lang==='fa';
 useEffect(()=>{
 if(!mount.current)return; const host=mount.current; let renderer:THREE.WebGLRenderer;
 try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{setFailed(true);return;}
 const scene=new THREE.Scene(); const night=['train','proposal','letters','bunny','kitty'].includes(kind);
 scene.background=new THREE.Color(night?'#252c4e':'#eac3b6');scene.fog=new THREE.Fog(night?'#252c4e':'#eac3b6',30,85);
 const camera=new THREE.PerspectiveCamera(interactive?62:37,1,.1,150); camera.position.set(15,12,22);camera.lookAt(0,2,0);
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.7));renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(night?'#b9bbef':'#fff1dc',night?'#494562':'#a18e83',2.4));
 const light=new THREE.DirectionalLight('#ffe2b1',3);light.position.set(-10,22,12);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.camera.left=-25;light.shadow.camera.right=25;light.shadow.camera.top=25;light.shadow.camera.bottom=-25;scene.add(light);
 const root=new THREE.Group();scene.add(root);
 const mat=(color:string,roughness=.8)=>new THREE.MeshStandardMaterial({color,roughness});
 function box(w:number,h:number,d:number,color:string,x=0,y=0,z=0,parent:THREE.Object3D=root){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function ball(r:number,color:string,x:number,y:number,z:number,parent:THREE.Object3D=root){const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),mat(color));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
 function rod(a:THREE.Vector3,b:THREE.Vector3,r:number,color:string,parent:THREE.Object3D=root){const v=b.clone().sub(a);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),8),mat(color));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());m.castShadow=true;parent.add(m);return m;}
 function tree(x:number,z:number,size=1){box(.25,2*size,.25,'#7d5d50',x,size,z);const foliage=ball(1.2*size,'#81917a',x,2.4*size,z);foliage.scale.y=1.3;ball(.9*size,'#a4af89',x+.5,3.1*size,z);}
 function lamp(x:number,z:number){box(.12,3,.12,'#4f5353',x,1.5,z);box(.45,.65,.45,'#fff0b4',x,3.1,z);const bulb=new THREE.PointLight('#ffd69e',6,6);bulb.position.set(x,3,z);root.add(bulb);}
 function person(x:number,z:number,color:string){const p=new THREE.Group();root.add(p);p.position.set(x,0,z);box(.55,.9,.36,color,0,1.1,0,p);ball(.32,skin,0,1.86,0,p);ball(.33,hair,0,2,-.06,p).scale.y=.65;box(.2,.65,.22,'#4f4653',-.16,.35,0,p);box(.2,.65,.22,'#4f4653',.16,.35,0,p);return p;}
 const ground=box(25,.6,22,night?'#69627b':'#b4b99d',0,-.5,0);ground.receiveShadow=true;
 const moving:THREE.Object3D[]=[];let vehicle:THREE.Group|undefined;
 if(kind==='paris'){
 box(25,.1,5,'#929f9f',0,-.12,5);box(25,.12,1,'#d6c6b0',0,0,1.8);
 const tower=new THREE.Group();tower.position.set(2,0,-3);root.add(tower);
 const v=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
 for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]){rod(v(x*2.1,0,z*2.1),v(x*.7,5,z*.7),.15,'#846c5b',tower);rod(v(x*.7,5,z*.7),v(x*.1,10,z*.1),.11,'#846c5b',tower);for(let n=0;n<4;n++){const y=n*1.2;const a=2.1-y*.28,b=2.1-(y+1.2)*.28;rod(v(x*a,y,z*a),v(-x*b,y+1.2,z*b),.045,'#99775f',tower);}}
 box(3.2,.3,3.2,'#99775f',0,3.5,0,tower);box(1.8,.24,1.8,'#99775f',0,5.5,0,tower);rod(v(0,9,0),v(0,11.2,0),.06,'#8e6f55',tower);
 for(let j=0;j<4;j++){const x=-9+j*3.1;box(2.8,4+j%2,2.7,['#d8a994','#e5c6aa','#bca7ab','#debba5'][j],x,2,-8);const roof=box(3,1,3,'#676878',x,4.4+j%2,-8);roof.rotation.z=.04;for(let n=0;n<3;n++)for(let k=0;k<2;k++)box(.45,.65,.05,'#756f79',x-.8+k*1.6,1+n,-6.61);}
 box(3,.22,1.7,'#a75160',-6,2,-4);for(let j=0;j<6;j++)box(.22,.24,1.75,'#fff0df',-7.3+j*.5,2,-4);
 tree(8,-5,1.3);tree(-9,1);lamp(6,1);lamp(-3,1);if(!interactive){person(-.9,1,'#a44d64');person(0,1,'#f1dfc3');}
 }else if(kind==='drive'){
 box(5,.08,22,'#79787b',0,-.1,0);for(let i=0;i<10;i++)box(.13,.02,1,'#e9dcc0',0,-.04,-10+i*2.4);
 for(let i=0;i<8;i++){tree(i%2?7:-7,-9+i*2.8,.7+(i%3)*.2);}
 for(let i=0;i<3;i++){const hill=ball(4+i,'#a3a78c',-10+i*10,-1,-11);hill.scale.y=.7;}
 vehicle=new THREE.Group();root.add(vehicle);vehicle.position.z=4;box(2,.55,3.5,'#c46772',0,.7,0,vehicle);box(1.65,.6,1.8,'#eabcb0',0,1.15,.2,vehicle);box(1.4,.5,.1,'#aec6c5',0,1.2,-.7,vehicle);
 for(const x of [-1,1])for(const z of [-1,1]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.25,16),mat('#3e3d48'));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.45,z);vehicle.add(wheel);}
 box(4,2,.25,'#f1d7be',6,3,-3);box(.2,2,.2,'#7c6357',6,1,-3);ball(1.4,'#fff0bc',-9,9,-15);
 }else if(kind==='train'){
 box(25,.12,4,'#6e6271',0,0,2);for(let i=0;i<2;i++)box(25,.12,.15,'#c4a18e',0,.15,.8+i*2.4);for(let i=0;i<25;i++)box(.17,.12,3,'#807076',-12+i,.05,2);
 vehicle=new THREE.Group();root.add(vehicle);
 for(let j=0;j<3;j++){const x=-7+j*5.1;box(4.7,2.5,2.3,'#596d77',x,1.75,2,vehicle);box(4.9,.3,2.5,'#414453',x,3.1,2,vehicle);for(let i=0;i<3;i++)box(.9,1,.06,'#f2cf8b',x-1.4+i*1.4,2.1,3.18,vehicle);for(const offset of [-1.5,1.5]){ball(.4,'#303343',x+offset,.5,3,vehicle);}}
 for(let i=0;i<6;i++)tree(-10+i*4,-5,.8);lamp(8,6);
 }else if(kind==='proposal'){
 box(13,.15,10,'#bfa9a6',0,0,0);box(3,.05,9,'#b77a85',0,.1,0);
 const arch=new THREE.Mesh(new THREE.TorusGeometry(3,.13,12,50,Math.PI),mat('#dfb879'));arch.position.set(0,3,-3);root.add(arch);box(.23,3,.23,'#dfb879',-3,1.5,-3);box(.23,3,.23,'#dfb879',3,1.5,-3);
 for(let i=0;i<17;i++){const a=i/16*Math.PI;ball(.28,i%2?'#f2d1d0':'#b5657c',3*Math.cos(a),3+3*Math.sin(a),-3);}
 for(let i=0;i<6;i++){const z=-3+i*1.3;for(const x of [-2.7,2.7]){box(.25,.5,.25,'#f3e1c0',x,.35,z);ball(.08,'#ffcf83',x,.65,z);}}
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.85,.1,16,40),new THREE.MeshStandardMaterial({color:'#eec977',metalness:.8,roughness:.2}));ring.position.set(0,2,0);root.add(ring);moving.push(ring);const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.35),mat('#e6f7ff',.1));gem.position.set(0,3,0);root.add(gem);moving.push(gem);tree(-8,-4,1.4);tree(8,-4,1.4);
 }else{
 box(12,.2,10,'#bfa3a2',0,0,0);box(12,8,.4,'#ac8994',0,4,-4);box(5,5,.6,'#e3c7b2',0,4,-3.7);box(4.3,4.3,.65,'#404968',0,4,-3.6);box(.13,4.3,.7,'#e3c7b2',0,4,-3.2);box(4.3,.13,.7,'#e3c7b2',0,4,-3.2);box(6,.2,1.7,'#dfc7b1',0,1.7,-2.8);
 box(5,.25,3,'#8e6970',0,1,1);for(const x of [-2,2])box(.2,1,.2,'#8e6970',x,.5,1);
 for(let i=0;i<3;i++){const letter=box(1.4,.03,1,'#f5dfc7',-1.3+i*1.3,1.16,1);letter.rotation.y=(i-1)*.2;ball(.13,'#a84c64',-1.3+i*1.3,1.2,1);}
 const bunny=kind==='bunny',kitty=kind==='kitty';if(bunny||kitty){ball(.6,'#f1d9c8',2,2,-2);ball(.45,'#f1d9c8',2,2.8,-2);for(const x of [1.75,2.25]){const ear=ball(.18,'#efd0c5',x,3.3,-2);ear.scale.y=bunny?2.8:1.4;}ball(.05,'#463b49',1.85,2.85,-1.6);ball(.05,'#463b49',2.15,2.85,-1.6);}else{const bird=ball(.3,'#b7c1cd',2,2,-2);bird.scale.z=1.6;box(1.1,.05,.4,'#9caabf',2,2.1,-2);}
 lamp(-4,-1);tree(4,2,.6);
 }
 if(night){for(let i=0;i<65;i++){const x=Math.sin(i*83.1)*35,y=8+(Math.cos(i*39.7)+1)*10,z=-15-Math.abs(Math.sin(i))*15;ball(.035+(i%3)*.015,'#f9e7c3',x,y,z);}ball(1.1,'#f6dfb0',-9,12,-16);}
 const player=interactive?person(0,8,'#a44d64'):null;
 if(vehicle&&kind==='drive'&&interactive){player!.visible=false;vehicle.position.set(0,0,8);}
 const marker=new THREE.Group();root.add(marker);marker.visible=interactive;
 const halo=new THREE.Mesh(new THREE.TorusGeometry(.65,.045,8,40),new THREE.MeshBasicMaterial({color:'#ffe2a0'}));halo.rotation.x=-Math.PI/2;halo.position.y=.15;marker.add(halo);
 const beacon=new THREE.Mesh(new THREE.OctahedronGeometry(.23),new THREE.MeshStandardMaterial({color:'#ffdda2',emissive:'#d39548',emissiveIntensity:.8}));beacon.position.y=2.5;marker.add(beacon);
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.08,.45,2.4,12,1,true),new THREE.MeshBasicMaterial({color:'#ffdc9d',transparent:true,opacity:.12,depthWrite:false}));beam.position.y=1.3;marker.add(beam);
 const obstacles:Obstacle[]=kind==='paris'?[{x:-4.35,z:-8,halfX:6.2,halfZ:1.5},{x:8,z:-5,halfX:.4,halfZ:.4},{x:-9,z:1,halfX:.3,halfZ:.3}]:kind==='train'?[{x:-1.9,z:2,halfX:7.6,halfZ:1.35}]:['letters','bunny','kitty'].includes(kind)?[{x:0,z:1,halfX:2.6,halfZ:1.6},{x:0,z:-4,halfX:6.2,halfZ:.3}]:[];
 let playerPos={x:0,z:8};let walking=0;
 resetPosition.current=()=>{playerPos={x:0,z:8};look.current.yaw=0;look.current.pitch=.25;};
 const resetInput=()=>{controls.current={left:false,right:false,forward:false,back:false};stick.current={x:0,y:0};look.current.dragging=false;};
 interact.current=()=>{const state=runtime.current;const target=waypoint(state.targetIndex,state.total,kind);if(!state.paused&&Math.hypot(target.x-playerPos.x,target.z-playerPos.z)<2) {resetInput();state.onInteract?.();}};
 const resize=()=>{const {width,height}=host.getBoundingClientRect();renderer.setSize(width,height);camera.aspect=width/Math.max(1,height);camera.updateProjectionMatrix();};const observer=new ResizeObserver(resize);observer.observe(host);resize();
 let frame=0,last=performance.now(),lastHud=0;let hidden=false;const visibility=()=>{hidden=document.hidden;resetInput();};document.addEventListener('visibilitychange',visibility);const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const animate=(time:number)=>{frame=requestAnimationFrame(animate);if(hidden)return;const dt=Math.min((time-last)/1000,.05);last=time;
 if(!reduced&&!interactive){root.rotation.y=Math.sin(time*.00012)*.055;moving.forEach((obj,i)=>{obj.rotation.y=time*.0005;obj.position.y=(i?3:2)+Math.sin(time*.001)*.15;});}
 if(interactive&&player){
 const state=runtime.current;const target=waypoint(state.targetIndex,state.total,kind);marker.position.set(target.x,0,target.z);
 if(!reduced){beacon.position.y=2.5+Math.sin(time*.002)*.12;beacon.rotation.y=time*.001;}
 if(state.paused)resetInput();
 const horizontal=(Number(controls.current.right)-Number(controls.current.left))+stick.current.x;
 const vertical=(Number(controls.current.forward)-Number(controls.current.back))-stick.current.y;
 const length=Math.max(1,Math.hypot(horizontal,vertical));const speed=kind==='drive'?4.5:3;
 const dx=(horizontal*Math.cos(look.current.yaw)-vertical*Math.sin(look.current.yaw))/length*speed*dt;
 const dz=(-horizontal*Math.sin(look.current.yaw)-vertical*Math.cos(look.current.yaw))/length*speed*dt;
 if(!state.paused){playerPos=movePlayer(playerPos,dx,dz,obstacles,kind==='drive'?9.5:10);if(Math.hypot(dx,dz)>.001){walking+=dt*9;player.rotation.y=Math.atan2(-dx,-dz);}}
 player.position.set(playerPos.x,!reduced&&Math.hypot(dx,dz)>.001?Math.sin(walking)*.04:0,playerPos.z);
 player.visible=!mode.current&&kind!=='drive';
 if(vehicle&&kind==='drive'){vehicle.position.set(playerPos.x,0,playerPos.z);if(Math.hypot(dx,dz)>.001)vehicle.rotation.y=Math.atan2(-dx,-dz);vehicle.visible=!mode.current;}
 const yaw=look.current.yaw,pitch=look.current.pitch;
 const desired=mode.current?new THREE.Vector3(playerPos.x,1.75,playerPos.z):new THREE.Vector3(playerPos.x+Math.sin(yaw)*5.5,2.2+Math.sin(pitch)*5,playerPos.z+Math.cos(yaw)*5.5);
 camera.position.lerp(desired,1-Math.exp(-12*dt));
 camera.lookAt(mode.current?new THREE.Vector3(playerPos.x-Math.sin(yaw)*8,1.75-Math.sin(pitch)*8,playerPos.z-Math.cos(yaw)*8):new THREE.Vector3(playerPos.x,1.3,playerPos.z));
 if(time-lastHud>100){const d=Math.hypot(target.x-playerPos.x,target.z-playerPos.z);setNear(d<2);setDistance(Math.round(d));setPosition({...playerPos});lastHud=time;}
 }
 renderer.render(scene,camera);};frame=requestAnimationFrame(animate);
 const key=(e:KeyboardEvent,down:boolean)=>{if(!interactive||/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName))return;const k=e.code;
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyE'].includes(k))e.preventDefault();
 if(k==='KeyE'&&down&&!e.repeat)interact.current();
 if(runtime.current.paused)return;
 if(['ArrowLeft','KeyA'].includes(k))controls.current.left=down;if(['ArrowRight','KeyD'].includes(k))controls.current.right=down;if(['ArrowUp','KeyW'].includes(k))controls.current.forward=down;if(['ArrowDown','KeyS'].includes(k))controls.current.back=down;
 };const kd=(e:KeyboardEvent)=>key(e,true),ku=(e:KeyboardEvent)=>key(e,false);window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);window.addEventListener('blur',resetInput);
 const down=(e:PointerEvent)=>{if(!interactive||runtime.current.paused)return;host.setPointerCapture(e.pointerId);look.current.dragging=true;look.current.x=e.clientX;look.current.y=e.clientY;};
 const drag=(e:PointerEvent)=>{if(!look.current.dragging)return;look.current.yaw-=(e.clientX-look.current.x)*.006;look.current.pitch=THREE.MathUtils.clamp(look.current.pitch+(e.clientY-look.current.y)*.004,-.55,.9);look.current.x=e.clientX;look.current.y=e.clientY;};const up=()=>{look.current.dragging=false;};host.addEventListener('pointerdown',down);host.addEventListener('pointermove',drag);host.addEventListener('pointerup',up);host.addEventListener('pointercancel',up);
 return()=>{cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);window.removeEventListener('blur',resetInput);host.removeEventListener('pointerdown',down);host.removeEventListener('pointermove',drag);host.removeEventListener('pointerup',up);host.removeEventListener('pointercancel',up);scene.traverse(obj=>{if(obj instanceof THREE.Mesh){obj.geometry.dispose();const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(m=>m.dispose());}});renderer.dispose();renderer.domElement.remove();};
 },[kind,interactive,skin,hair]);
 const target=waypoint(targetIndex,total,kind);
 return <div className={interactive?'world playable-world':'world'}><div className="world-canvas" ref={mount} role="img" aria-label={`${kind} ${interactive?'explorable':'miniature'} 3D world`}/>{failed&&<div className="world-fallback">♡<p>{fa?'نمایش سه‌بعدی روی این دستگاه در دسترس نیست.':'3D is unavailable on this device.'}</p><button className="btn primary" onClick={()=>onInteract?.()}>{fa?'خواندن پیام':'Read the message'}</button></div>}{interactive&&!paused&&<>
 <div className="game-mission" dir={fa?'rtl':'ltr'}><small>{fa?'به سمت نور طلایی برو':'FOLLOW THE GOLDEN LIGHT'}</small><strong>{targetLabel}</strong><span>{distance} {fa?'متر تا مقصد':'m to your next memory'} · {Math.min(targetIndex,total)}/{total}</span></div>
 <div className="game-map" aria-label={fa?'نقشهٔ موقعیت':'Position map'}><span className="map-label">{fa?'شما دو نفر':'JUST US'}</span><i className="map-target" style={{left:`${50+target.x*4}%`,top:`${50+target.z*4}%`}}/><i className="map-player" style={{left:`${50+position.x*4}%`,top:`${50+position.z*4}%`}}/><span className="map-coordinates">{position.x.toFixed(1)}, {position.z.toFixed(1)}</span></div>
 <div className="camera-actions"><button onClick={()=>{mode.current=!mode.current;setFirstPerson(mode.current)}}>{firstPerson?(fa?'نمای سوم‌شخص':'Third person'):(fa?'از چشم خودت':'First person')}</button><button onClick={()=>resetPosition.current()}>{fa?'بازگشت به شروع':'Reset position'}</button></div>
 <div className="game-interact"><button className="btn primary" disabled={!near&&!failed} onClick={()=>interact.current()}>{near?(fa?'E · بازکردن این لحظه':'E · Open this moment'):(fa?'به نشانهٔ طلایی نزدیک شو':'Walk closer to the golden light')}</button></div>
 <div className="game-controls"><div className="movement-pad" dir="ltr">{(['forward','left','back','right'] as const).map(key=><button key={key} className={key} aria-label={key==='forward'?'Move forward':key==='back'?'Move backward':key==='left'?'Move left':'Move right'} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);controls.current[key]=true}} onPointerUp={()=>controls.current[key]=false} onPointerCancel={()=>controls.current[key]=false} onLostPointerCapture={()=>controls.current[key]=false}>{({forward:'↑',left:'←',back:'↓',right:'→'})[key]}</button>)}</div><span>{fa?'حرکت: WASD یا کلیدهای جهت':'WASD / arrow keys to move'}<br/>{fa?'برای چرخاندن دوربین، صفحه را بکش':'Drag the world to look around'}</span></div>
 </>}</div>;
}
