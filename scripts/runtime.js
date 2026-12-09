/* Pulse Impact v76 — generated from scripts/runtime-sources.json */

/* scripts/serafim/first-form.js */
'use strict';
const FEATHERS = {accuracy:.70, tightDegrees:6, wideMin:8, wideMax:18,
  preparation:.28, stagger:.085, acceleration:.20, speed:275, sway:3, count:5};
const featherLaunches = new Map(), droneEmissions = new Map(), droneSoundsPlayed = new Set();
let attacksLastTime = -1, droneVoice = 0;
const droneVoices = Array.from({length:6},()=>new Audio('audio/sfx/enemies/crescent/crescent-shot.mp3'));
function resetSerafimAttacks(){featherLaunches.clear();droneEmissions.clear();droneSoundsPlayed.clear();attacksLastTime=-1;droneVoices.forEach(v=>v.pause());}
function wingPoint(time,index){const p=serafimPosition(time),points=[[75,170],[350,175],[118,268],[323,272],[230,90]],q=points[index%points.length];return{x:p.x+q[0]*p.scale,y:p.y+q[1]*p.scale};}
function featherPath(record,time){
 const age=Math.max(0,time-record.launch),a=FEATHERS.acceleration;
 const distance=FEATHERS.speed*(age<a?age*age/(2*a):age-a/2);
 const bend=12*(1-Math.exp(-age*9));
 const lateral=bend*record.side+FEATHERS.sway*Math.sin(age*7+record.phase)*(1-Math.exp(-age*8));
 return{x:record.origin.x+Math.cos(record.angle)*distance-Math.sin(record.angle)*lateral,
 y:record.origin.y+Math.sin(record.angle)*distance+Math.cos(record.angle)*lateral};
}
function directionalFeathers(state,time,beatIndex){
 for(let beat=beatIndex-16;beat<=beatIndex+1;beat++){
  const start=SERAFIM.beatOrigin+beat*SERAFIM.beatPeriod;
  if(![3,4,6].includes(beat%8)||start<(time >= SERAFIM.transformEnd ? SERAFIM.transformEnd : SERAFIM.combatStart)||time<start-FEATHERS.preparation||time-start>5)continue;
  let volley=featherLaunches.get(beat);
  if(!volley){if(time>start+.15)continue;volley={target:{x:ship.x,y:ship.y},pens:[]};
   for(let i=0;i<FEATHERS.count;i++){
    const side=i%2?-1:1,spread=Math.random()<FEATHERS.accuracy?(Math.random()*2-1)*FEATHERS.tightDegrees:side*(FEATHERS.wideMin+Math.random()*(FEATHERS.wideMax-FEATHERS.wideMin));
    volley.pens.push({launch:start+i*FEATHERS.stagger,index:(i+beat)%5,spread:spread*Math.PI/180,side,phase:Math.random()*Math.PI*2});
   }featherLaunches.set(beat,volley);
  }
  for(const pen of volley.pens){
   if(time<pen.launch){if(time>=pen.launch-FEATHERS.preparation)state.featherCharges.push(wingPoint(time,pen.index));continue;}
   if(!pen.origin){pen.origin=wingPoint(pen.launch,pen.index);pen.angle=Math.atan2(volley.target.y-pen.origin.y,volley.target.x-pen.origin.x)+pen.spread;}
   const pos=featherPath(pen,time),next=featherPath(pen,time+.005),prev=pen.previous||pen.origin;
   state.waves.push({...pos,prevX:prev.x,prevY:prev.y,angle:Math.atan2(next.y-pos.y,next.x-pos.x),radius:4});pen.previous=pos;
  }
 }
 for(const key of featherLaunches.keys())if(key<beatIndex-20)featherLaunches.delete(key);
}
function featherTouchesShip(wave){
 const px=wave.prevX??wave.x,py=wave.prevY??wave.y;
 const dx=wave.x-px,dy=wave.y-py,steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));
 for(let i=0;i<=steps;i++)if(shipTouches(px+dx*i/steps,py+dy*i/steps,wave.radius))return true;
 return false;
}
function playDroneShot(){if(!playing||death||audio.paused||audio.muted||!audio.volume)return;
 const voice=droneVoices[droneVoice++%droneVoices.length];voice.volume=audio.volume*.14;voice.muted=audio.muted;voice.currentTime=0;voice.play().catch(()=>{});
}
function drawDirectionalFeather(wave){g.save();g.translate(wave.x,wave.y);g.rotate(wave.angle+Math.PI);g.imageSmoothingEnabled=false;
 if(loadedArt(serafimFeatherArt))g.drawImage(serafimFeatherArt,-12,-6,24,12);g.restore();}

;

/* scripts/serafim/revealed.js */
'use strict';
const revealedArt = {};
const REVEALED = {shoulder:{x:185,y:177},armSize:100,armPivot:{x:.85,y:.09},hand:{x:.27,y:.79},staffSize:174,grip:{x:.5,y:.67},jewel:{x:.5,y:.205}};
function initRevealedArt(){for(const name of ['opening','combat','arm-staff'])revealedArt[name]=loadArt('art/serafim/revealed/'+name+'.png');}
function revealedCell(ctx,art,frame,x,y,w,h=w,alpha=1){if(!loadedArt(art))return;const cw=art.naturalWidth/4,ch=art.naturalHeight/2;ctx.save();ctx.globalAlpha*=alpha;ctx.drawImage(art,(frame%4)*cw,Math.floor(frame/4)*ch,cw,ch,x,y,w,h);ctx.restore();}
function revealedBaseAngle(time){return 2.0 + Math.sin(time*1.8)*.035;}
function revealedRig(time,angle=undefined){
 const p=serafimPosition(time),scale=p.scale;
 let armRotation=.025*Math.sin(time*2.4);
 if(time<240){const u=smooth(211,217,time),v=1-smooth(235,240,time);armRotation+=.30*u*v;}
 const shoulder={x:p.x+REVEALED.shoulder.x*scale,y:p.y+REVEALED.shoulder.y*scale};
 const hx=(REVEALED.hand.x-REVEALED.armPivot.x)*REVEALED.armSize*scale,hy=(REVEALED.hand.y-REVEALED.armPivot.y)*REVEALED.armSize*scale;
 const hand={x:shoulder.x+hx*Math.cos(armRotation)-hy*Math.sin(armRotation),y:shoulder.y+hx*Math.sin(armRotation)+hy*Math.cos(armRotation)};
 let rotation=angle===undefined?revealedBaseAngle(time):angle;
 if(time<240){const progress=smooth(212,237,time);rotation=revealedBaseAngle(240)+Math.PI*6*(progress-1);}
 // Staff artwork points upward. This same rotation defines drawing AND beam emission.
 const weaponAxisScale=time<240?.62+.38*smooth(236,240,time):1;
 const weaponRotation=rotation+Math.PI/2,offset=(REVEALED.jewel.y-REVEALED.grip.y)*REVEALED.staffSize*scale*weaponAxisScale;
 const jewel={x:hand.x-Math.sin(weaponRotation)*offset,y:hand.y+Math.cos(weaponRotation)*offset};
 return {pose:p,shoulder,hand,jewel,armRotation,weaponRotation,weaponAxisScale,angle:rotation};
}
function drawRevealed(time,state={}){
 const ctx=serafimLayer,p=serafimPosition(time),size=p.scale*444,transform=time<240;
 ctx.save();ctx.imageSmoothingEnabled=false;
 if(transform){
  const stage=smooth(210,236,time)*5,index=Math.min(5,Math.floor(stage)),mix=stage-index;
  // Reuse the original body at the start, then articulate the existing head wings through drawn poses.
  if(time<211){ctx.drawImage(serafimBodyArt,p.x,p.y,size,size);revealedCell(ctx,revealedArt.opening,0,p.x,p.y,size,size,smooth(210,211,time));}
  else {revealedCell(ctx,revealedArt.opening,index,p.x,p.y,size);if(index<5)revealedCell(ctx,revealedArt.opening,index+1,p.x,p.y,size,size,mix);}
 }else{
  const frame=state.bodyFrame??0;
  revealedCell(ctx,revealedArt.combat,frame,p.x,p.y,size);
 }
 const rig=state.rig||revealedRig(time,state.beam?Math.atan2(state.beam.dy,state.beam.dx):undefined),as=REVEALED.armSize*p.scale,ws=REVEALED.staffSize*p.scale;
 // Isolated arm rotates around its shoulder; isolated staff rotates around the fist.
 ctx.save();ctx.translate(rig.shoulder.x,rig.shoulder.y);ctx.rotate(rig.armRotation);
 revealedCell(ctx,revealedArt['arm-staff'],state.beam?2:0,-REVEALED.armPivot.x*as,-REVEALED.armPivot.y*as,as);ctx.restore();
 ctx.save();ctx.translate(rig.hand.x,rig.hand.y);ctx.rotate(rig.weaponRotation);ctx.scale(1,rig.weaponAxisScale);
 const drawWeapon=(frame,alpha=1)=>revealedCell(ctx,revealedArt['arm-staff'],frame,-REVEALED.grip.x*ws,-REVEALED.grip.y*ws,ws,ws,alpha);
 if(transform){const step=smooth(216,236,time)*2,frame=4+Math.min(2,Math.floor(step));drawWeapon(frame);if(frame<6)drawWeapon(frame+1,step-Math.floor(step));}
 else drawWeapon(state.beam?7:6);
 ctx.restore();
 // Restore fingers over the grip, so the staff never appears detached from the hand.
 ctx.save();ctx.translate(rig.shoulder.x,rig.shoulder.y);ctx.rotate(rig.armRotation);ctx.beginPath();ctx.arc((REVEALED.hand.x-REVEALED.armPivot.x)*as,(REVEALED.hand.y-REVEALED.armPivot.y)*as,as*.09,0,Math.PI*2);ctx.clip();revealedCell(ctx,revealedArt['arm-staff'],state.beam?2:0,-REVEALED.armPivot.x*as,-REVEALED.armPivot.y*as,as);ctx.restore();
 if(transform&&time>214&&time<238){ctx.globalAlpha=.4+.2*Math.sin(time*5);ctx.fillStyle='#ffd783';ctx.beginPath();ctx.arc(rig.jewel.x,rig.jewel.y,3+smooth(214,236,time)*4,0,Math.PI*2);ctx.fill();}
 ctx.restore();
}

;

/* scripts/serafim/ascended.js */
 'use strict';
const ASCENDED={origin:240.39,slot:6.4,names:['COROA DE PENAS','JULGAMENTO DUPLO','RELICÁRIOS EM ÓRBITA','PULSO DA ASCENSÃO']};
const ascendedLocks=new Map(),ascendedDeaths=new Map(),ascendedArt={};
function resetAscendedAttacks(){ascendedLocks.clear();ascendedDeaths.clear();}
function ascendedPoint(time,u,v){const p=serafimPosition(time),size=p.scale*444;return {x:p.x+u*size,y:p.y+v*size};}
function ascendedSlot(time){const index=Math.max(0,Math.floor((time-ASCENDED.origin+1e-7)/ASCENDED.slot));return {index,type:index%4,start:ASCENDED.origin+index*ASCENDED.slot,age:time-(ASCENDED.origin+index*ASCENDED.slot)};}
function ascendedDrone(time,id,index){const c=ascendedPoint(time,.5,.5),a=(time-ASCENDED.origin)*.75+index*Math.PI/2;return {id,x:c.x+Math.cos(a)*113,y:c.y+Math.sin(a)*99,radius:12};}
function firstFormEventCount(){
 let feathers=0,beams=0,drones=0;const start=175,end=210;
 for(let beat=0;beat<600;beat++){
  const t=128.39+beat*.4;
  if(t>=start&&t<end&&[3,4,6].includes(beat%8))feathers++;
  if(beat%8===0&&t>=start&&t+.9<end)beams++;
  for(let id=0;start+id*2<end;id++)if(beat%4===id%4&&t>=start+id*2+.7&&t<Math.min(start+id*2+8,end))drones++;
 }
 return {feathers,beams,drones,total:feathers+beams+drones,duration:end-start};
}
function buildAscendedSchedule(){
 const primary=[],support=[];
 const add=(array,type,time,slot,extra={})=>{time=Math.round(time*100000)/100000;if(time<304)array.push({type,time,slot,...extra});};
 for(let slot=0;slot<10;slot++){
  const start=ASCENDED.origin+slot*6.4,type=slot%4;
  if(type===0)for(let n=0;n<52;n++)add(primary,'feather',start+1.2+n*.1,slot,{n});
  if(type===1)for(let n=0;n<4;n++)add(primary,'beam',start+[1.6,2.8,4.4,5.6][n],slot,{n});
  if(type===2)for(let n=0;n<(slot<4?52:104);n++)add(primary,'drone',start+1.2+n*(slot<4?.1:.05),slot,{drone:n%4,n});
  if(type===3)for(let n=0;n<13;n++)add(primary,'pulse',start+1.2+n*.4,slot,{n});
  if(slot>=4){
   if(type!==2)for(let n=0;n<104;n++)add(support,'drone',start+1.2+n*.05,slot,{drone:n%4,n});
   if(type!==0)for(let n=0;n<26;n++)add(support,'feather',start+1.2+n*.2,slot,{n});
  }
 }
 const base=firstFormEventCount(),target=Math.round(base.total/base.duration*64*3),needed=target-primary.length;
 support.sort((a,b)=>a.time-b.time);
 for(let i=0;i<needed;i++)primary.push(support[Math.floor(i*support.length/needed)]);
 if(needed<0||needed>support.length)throw new Error('Offensive event budget out of range');
 return primary.sort((a,b)=>a.time-b.time).map((event,id)=>({...event,id}));
}
const ascendedSchedule=buildAscendedSchedule();
function ascendedState(time){
 const state={pose:serafimPosition(time),beam:null,attackFrame:null,waves:[],featherCharges:[],drones:[],shots:[],pulse:null,pulses:[],droneDebris:[],bodyFrame:0};
 if(time<240||time>=304)return state;
 state.ascended=ascendedSlot(time);
 const activeDroneSlots=new Set();
 for(const event of ascendedSchedule){
  const age=time-event.time;
  if(event.time>time+1.2)break;
  if(age>5.6)continue;
  if(event.type==='feather'){
   if(age<0){if(age>=-.6){state.bodyFrame=1;for(const uv of [[.09,.38],[.14,.67]])state.featherCharges.push(ascendedPoint(time,...uv));}continue;}
   if(age<.12)state.bodyFrame=2;
   const drift=.10*Math.sin(event.slot*1.7+event.n*.09),speed=300;
   for(let i=0;i<2;i++){
    const uv=i?[.14,.67]:[.09,.38],origin=ascendedPoint(event.time,...uv),angle=Math.PI+(i?-.34:.34)+drift;
    const prev=Math.max(0,age-1/30);
    const x=origin.x+Math.cos(angle)*speed*age,y=origin.y+Math.sin(angle)*speed*age;
    if(x<-40||y<-30||y>510)continue;
    state.waves.push({x,y,prevX:origin.x+Math.cos(angle)*speed*prev,prevY:origin.y+Math.sin(angle)*speed*prev,angle,radius:5,ascended:true});
   }
  }else if(event.type==='beam'){
   if(age< -1||age>=.2)continue;
   state.bodyFrame=6;
   const key='beam:'+event.id;let record=ascendedLocks.get(key),rig=revealedRig(time,Math.PI);
   if(age<-.75||!record){record={angle:Math.atan2(ship.y-rig.hand.y,ship.x-rig.hand.x)};ascendedLocks.set(key,record);}
   rig=revealedRig(time,record.angle);state.rig=rig;
   state.beam={...rig.jewel,dx:Math.cos(record.angle),dy:Math.sin(record.angle),live:age>=0,halfWidth:9,tracking:age<-.75,eventId:event.id};
  }else if(event.type==='drone'){
   const id=10000+event.slot*4+event.drone,dead=ascendedDeaths.get(id);
   if(age>=-.8&&age<.25)activeDroneSlots.add(event.slot);
   if(age<0||age>4.5||(dead&&event.time>=dead.time))continue;
   const key='drone:'+event.id;let record=ascendedLocks.get(key);
   if(!record){const origin=ascendedDrone(event.time,id,event.drone);origin.x-=14;
    // Capture each four-shot sequence once, leaving room to move before the next sequence.
    const sequenceKey='aim:'+event.slot+':'+Math.floor(event.n/4);let target=ascendedLocks.get(sequenceKey);
    if(!target){target={x:ship.x,y:ship.y};ascendedLocks.set(sequenceKey,target);}
    record={origin,angle:Math.atan2(target.y-origin.y,target.x-origin.x)};ascendedLocks.set(key,record);
   }
   if(!droneSoundsPlayed.has(key)){droneSoundsPlayed.add(key);if(age<.07&&event.n%4===0)playDroneShot();}
   const {origin,angle}=record,prev=Math.max(0,age-1/30),speed=225,x=origin.x+Math.cos(angle)*speed*age,y=origin.y+Math.sin(angle)*speed*age;
   if(x<-40||y<-30||y>510)continue;
   state.shots.push({x,y,prevX:origin.x+Math.cos(angle)*speed*prev,prevY:origin.y+Math.sin(angle)*speed*prev,angle,age,origin,radius:5,ascended:true});
  }else{
   if(age<0){if(age>=-1.2){state.bodyFrame=4;state.coreCharge=Math.max(state.coreCharge||0,1+age/1.2);}continue;}
   if(age<.15)state.bodyFrame=5;
   if(age<5.6){const origin=ascendedPoint(event.time,.51,.46);state.pulses.push({...origin,radius:age*190,width:10,gap:Math.PI,gapHalf:.52});}
  }
 }
 // Spawn only the squads that have scheduled events, using stable IDs across evaluations.
 for(const slot of activeDroneSlots)for(let i=0;i<4;i++){
  const id=10000+slot*4+i,dead=ascendedDeaths.get(id),d=ascendedDrone(time,id,i);
  if(dead){const age=time-dead.time;if(age>=0&&age<.6)state.droneDebris.push({...dead,frame:age<.3?6:7});continue;}
  if((droneDamage.get(id)||0)>=3)continue;
  const events=ascendedSchedule.filter(e=>e.slot===slot&&e.type==='drone'&&e.drone===i),next=events.find(e=>e.time>time),last=events.findLast(e=>e.time<=time);
  const spriteFrame=last&&time-last.time<.12?4:next&&next.time-time<.4?3:next&&next.time-time<.8?2:Math.floor(time*5)%2;
  state.drones.push({...d,spriteFrame});
 }
 state.pulse=state.pulses[0]||null;
 return state;
}
function ascendedPulseTouches(pulse,x,y,margin=0){if(!pulse)return false;const dx=x-pulse.x,dy=y-pulse.y,dist=Math.hypot(dx,dy),angle=Math.atan2(dy,dx),delta=Math.abs(Math.atan2(Math.sin(angle-pulse.gap),Math.cos(angle-pulse.gap)));
 return Math.abs(dist-pulse.radius)<=pulse.width/2+margin&&delta>=pulse.gapHalf;
}
function ascendedPulseHitsShip(pulse){
 if(!pulse)return false;
 // Match the same three hull rectangles used by beam and projectile collisions.
 for(const [l,t,r,b] of [[-25,-7,20,7],[-19,-13,-7,13],[20,-3,34,3]])
  for(let x=l;x<=r;x+=3)for(let y=t;y<=b;y+=3)
   if(ascendedPulseTouches(pulse,ship.x+x,ship.y+y,2))return true;
 return false;
}
function ascendedSprite(ctx,art,frame,x,y,size){if(!loadedArt(art))return;const cw=art.naturalWidth/4,ch=art.naturalHeight/2;ctx.drawImage(art,(frame%4)*cw,Math.floor(frame/4)*ch,cw,ch,x,y,size,size);}
function initAscendedArt(){ascendedArt.relicarios=loadArt('art/serafim/ascended/relicarios.png');}
function drawAscendedCombat(time,state){
 const ctx=serafimLayer,p=state.pose,size=p.scale*444,slot=state.ascended;
 ctx.save();ctx.imageSmoothingEnabled=false;
 drawRevealed(time,state);
 if(state.coreCharge!==undefined){const c=ascendedPoint(time,.51,.46);ctx.globalAlpha=.3+.5*state.coreCharge;ctx.fillStyle='#edd6ff';ctx.beginPath();ctx.arc(c.x,c.y,3+state.coreCharge*9,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
 for(const c of state.featherCharges){ctx.fillStyle='#f0caff';ctx.fillRect(c.x-3,c.y-3,6,6);}
 for(const w of state.waves){ctx.save();ctx.translate(w.x,w.y);ctx.rotate(w.angle);ctx.fillStyle='#492657';ctx.fillRect(-22,-5,34,10);ctx.fillStyle='#eed4a8';ctx.fillRect(-17,-3,27,6);ctx.fillStyle='#fff4ff';ctx.fillRect(4,-2,9,4);if(loadedArt(serafimFeatherArt)){ctx.rotate(Math.PI);ctx.drawImage(serafimFeatherArt,-12,-5,26,10);}ctx.restore();}
 if(state.beam){const b=state.beam;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.dy,b.dx));
  if(b.live){ctx.fillStyle='#27112f';ctx.fillRect(0,-9,beamLength,18);ctx.fillStyle='#efb54e';ctx.fillRect(0,-6,beamLength,12);ctx.fillStyle='#fff9df';ctx.fillRect(0,-2,beamLength,4);}
  else{ctx.globalAlpha=b.tracking?.35:.8;ctx.strokeStyle='#e9c4ff';ctx.lineWidth=2;ctx.setLineDash([8,7]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(beamLength,0);ctx.stroke();ctx.setLineDash([]);}
  ctx.globalAlpha=1;ctx.fillStyle='#fff2ff';ctx.fillRect(-3,-3,6,6);ctx.restore();}
 for(const ring of state.pulses||[]){ctx.save();ctx.lineCap='butt';for(const [width,color] of [[14,'#281334'],[10,'#f1be65'],[3,'#fff2ff']]){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.beginPath();ctx.arc(ring.x,ring.y,ring.radius,ring.gap+ring.gapHalf,ring.gap+Math.PI*2-ring.gapHalf);ctx.stroke();}ctx.restore();}
 ctx.restore();
 // Overlay keeps orbiting drones visible in front of wings. Invert once here; this canvas has no CSS inversion.
 ctx.save();ctx.filter='invert(1)';
 for(const d of state.drones)ascendedSprite(ctx,ascendedArt.relicarios,d.spriteFrame,d.x-20,d.y-20,40);
 for(const d of state.droneDebris)ascendedSprite(ctx,ascendedArt.relicarios,d.frame,d.x-24,d.y-24,48);
 for(const shot of state.shots){ctx.save();ctx.translate(shot.x,shot.y);ctx.rotate(shot.angle);ctx.globalAlpha=.5;ctx.fillStyle='#70d42a';ctx.fillRect(-32,-3,24,6);ctx.globalAlpha=1;ctx.fillStyle='#f6f0e8';ctx.fillRect(-13,-6,26,12);ctx.fillStyle='#7dce20';ctx.fillRect(-11,-4,22,8);ctx.fillStyle='#080812';ctx.fillRect(-8,-2,16,4);ctx.restore();}
 ctx.restore();
 ctx.save();ctx.fillStyle='#1c1129';ctx.fillRect(318,48,324,27);ctx.fillStyle='#f5e4c5';ctx.textAlign='center';ctx.font='bold 13px serif';ctx.fillText(slot&&slot.age>=0?ASCENDED.names[slot.type]:'SERAFIM ASCENDIDO',480,66);ctx.restore();
}

;

/* scripts/player/death.js */
/* Fatal impacts only. Animation clock advances independently from the music. */
'use strict';
let death = null;
const DEATH_FPS = 24, DEATH_FRAMES = 48, DEATH_DURATION = 2;
const deathNames = ['tiro', 'asteroide', 'raio_serafim', 'penas_serafim', 'colisao'];
const deathArt = Object.fromEntries(deathNames.map(name => {
  const image = new Image();
  image.src = 'art/player/deaths/' + name + '.png';
  return [name, image];
}));
// Replaced by the validated atlas measurements during packaging.
const deathLayout = {"tiro": {"shipWidth": 154, "anchor": {"x": 97.0, "y": 127.85}}, "asteroide": {"shipWidth": 163, "anchor": {"x": 102.5, "y": 128.15}}, "raio_serafim": {"shipWidth": 148, "anchor": {"x": 110.0, "y": 128.05}}, "penas_serafim": {"shipWidth": 147, "anchor": {"x": 103.5, "y": 128.05}}, "colisao": {"shipWidth": 161, "anchor": {"x": 99.5, "y": 128.05}}};

function beginDeath(cause, object = ship) {
  if (death || hp > 0) return;
  const kind = deathNames.includes(cause) ? cause : 'tiro';
  const dx = object.x - ship.x, dy = object.y - ship.y;
  const distance = Math.hypot(dx, dy) || 1;
  death = {kind, age: 0, frame: 0, x: ship.x, y: ship.y,
    tilt: ship.tilt, contact: {x: ship.x + dx / distance * 22,
      y: ship.y + dy / distance * 10}};
  keys = {}; pointer = null; fireTap = false; ship.flash = 0;
  trail.length = 0; warpPoses.length = 0;
  stopShotSound(); stopRadio();
}

function updateDeath(dt) {
  if (!death) return;
  death.age = Math.min(DEATH_DURATION, death.age + dt);
  death.frame = Math.min(DEATH_FRAMES - 1, Math.floor(death.age * DEATH_FPS));
  if (death.age >= DEATH_DURATION) end(false);
}

function updateDeathWorld(dt) {
  const time = audio.currentTime;
  travel += dt * (65 + drive * 180);
  beat = Math.max(0, beat - dt * 3);
  for (const star of stars) {
    star.x -= dt * (40 + star.s * 45) * drive;
    if (star.x < 0) star.x += 960;
  }
  for (const enemy of enemies) {
    enemy.t += dt;
    enemy.x -= (100 + Math.min(level, 15) * 6 + energy * 50) * (enemy.kind ? .65 : 1) * dt;
    enemy.y = enemy.base + Math.sin(enemy.t * (enemy.kind ? 1.6 : 3)) * Math.min(65,45+level*2) * (enemy.kind ? .45 : 1);
  }
  for (const bullet of hostile) { bullet.x += bullet.vx * dt; bullet.y += bullet.vy * dt; }
  for (const bullet of bullets) bullet.x += 650 * dt;
  for (const particle of particles) {
    particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.t -= dt;
  }
  particles = particles.filter(particle => particle.t > 0);
  enemies = enemies.filter(enemy => enemy.x > -100);
  bullets = bullets.filter(bullet => !bullet.dead && bullet.x < 1000);
  hostile = hostile.filter(bullet => bullet.x > -50 && bullet.x < 1010);
  // Asteroids and Centopeia already derive their movement from the music clock.
  updateSerafim(time);
  $('clock').textContent = fmt(time) + ' / ' + fmt(audio.duration || 933);
}

function drawDeath() {
  if (!death) return;
  const image = deathArt[death.kind], layout = deathLayout[death.kind];
  g.save();
  g.translate(Math.round(death.x), Math.round(death.y));
  g.rotate(death.tilt);
  g.imageSmoothingEnabled = false;
  if (death.frame === 0 || !image.complete || !image.naturalWidth || !layout) {
    // Exact original sprite on contact, also used while an atlas is loading.
    if (death.frame < 24 && loadedArt(shipArt)) {
      const h = 70 * shipArt.naturalHeight / shipArt.naturalWidth;
      g.drawImage(shipArt, -35, Math.round(-h * .545), 70, h);
    }
  } else {
    const cw = image.naturalWidth / 8, ch = image.naturalHeight / 6;
    const scale = 70 / layout.shipWidth;
    g.drawImage(image, death.frame % 8 * cw, Math.floor(death.frame / 8) * ch,
      cw, ch, -layout.anchor.x * scale, -layout.anchor.y * scale, cw * scale, ch * scale);
  }
  g.restore();
}

;

/* scripts/dialogue/radio-data.js */
'use strict';
const RADIO_START = 71, RADIO_END = 110;
const radioLines = [
  [71, false, 'Aqui é o piloto da nave. Estou captando um sinal. Quem está falando?'],
  [82, true, 'Você está entrando em um território onde humanos não podem entrar.'],
  [94, false, 'Quem é você?'],
  [100, true, 'Retorne enquanto ainda pode.']
];

;

/* scripts/game.js */

'use strict';
const $=id=>document.getElementById(id),canvas=$('c'),g=canvas.getContext('2d'),audio=$('music');const GAME_WIDTH = 960;
const renderScale = canvas.width / GAME_WIDTH;
g.setTransform(renderScale, 0, 0, renderScale, 0, 0);
g.imageSmoothingEnabled=false;
let bassAnalyser,bassBins,bassFilter,bassFloor=0.01,bassPeak=0.03,bassEnv=0,bassRaw=0,drive=1,travel=0,rings=[],trail=[],shock=0;
const smooth=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
const warpStars = Array.from({length: 190}, (_, i) => ({
  y: 40 + ((i * 137) % 437), seed: (i * .61803398875) % 1,
  depth: .35 + ((i * 29) % 61) / 60
}));
let pulseVisual = null, dropPulse = null;
const warpPoses = [];
const HYPERSPACE_START=160, HYPERSPACE_END=171;
const BOSS_START=167,BOSS_END=304;let entryPulseDone=false;let bossMode=false,bossWasActive=false;
let ctx,analyser,bins,source,playing=false,started=false,last=0,shot=0,spawn=0,beat=0,avg=.15,lastBeat=-1,energy=0,score=0,kills=0,level=1,hp=5,inv=0,cooldown=0,phase=0,frame=0;
let ship={x:110,y:240,tilt:0,flash:0},enemies=[],bullets=[],hostile=[],particles=[],keys={},pointer=null;const dark='#e4d4aa',bg='#17111a';
const stars=Array.from({length:90},()=>({x:Math.random()*960,y:Math.random()*480,s:Math.random()*2+1}));
const names=['PORTADORA','OSCILAÇÃO','INTERFERÊNCIA','RESSONÂNCIA','HIPERESPAÇO'];
const FIRE_MODE_KEY = 'pulse-impact-fire-mode';
let automaticFire = true;
try { automaticFire = localStorage.getItem(FIRE_MODE_KEY) !== 'manual'; } catch {}
let fireTap = false;
const pulseSound = new Audio('audio/sfx/player/pulse.mp3');
pulseSound.preload = 'auto';
function playPulseSound() {
  if (audio.muted || audio.volume === 0) return;
  pulseSound.volume = audio.volume;
  pulseSound.currentTime = 0;
  pulseSound.play().catch(() => {});
}
const shotSound = new Audio('audio/sfx/player/player-shot.mp3');
shotSound.preload = 'auto';
const crescentSounds = Array.from({length: 5}, () => {
  const sound = new Audio('audio/sfx/enemies/crescent/crescent-shot.mp3');
  sound.preload = 'auto';
  return sound;
});
const fortressSounds = [1, 2, 3].map(index => {
  const sound = new Audio('audio/sfx/enemies/fortress/fortress-shot-' + index + '.mp3');
  sound.preload = 'auto';
  return sound;
});

function stopShotSound() {
  droneVoices.forEach(v=>v.pause());
  shotSound.pause();
  crescentSounds.forEach(sound => sound.pause());
  fortressSounds.forEach(sound => sound.pause());
}

function initShotSound() {
  const syncVolume = () => {
    shotSound.volume = audio.volume * .48;
    shotSound.muted = audio.muted;
    for (const sound of crescentSounds) {
      sound.volume = audio.volume * .18;
      sound.muted = audio.muted;
    }
    for (const sound of fortressSounds) {
      sound.volume = audio.volume * .22;
      sound.muted = audio.muted;
    }
  };
  syncVolume();
  audio.addEventListener('volumechange', syncVolume);
}

function playShotSound() {
  if (audio.muted || audio.volume === 0 || shotSound.readyState < 2) return;
  shotSound.currentTime = 0;
  shotSound.play().catch(() => {});
}

function initAudio(){if(ctx)return;ctx=new AudioContext();initShotSound();source=ctx.createMediaElementSource(audio);analyser=ctx.createAnalyser();analyser.fftSize=2048;source.connect(analyser);analyser.connect(ctx.destination);bins=new Uint8Array(analyser.frequencyBinCount);
bassFilter=ctx.createBiquadFilter();bassFilter.type='lowpass';bassFilter.frequency.value=160;bassFilter.Q.value=.707;
bassAnalyser=ctx.createAnalyser();bassAnalyser.fftSize=2048;bassBins=new Float32Array(bassAnalyser.fftSize);
source.connect(bassFilter);bassFilter.connect(bassAnalyser)}
function reset(){resetAscendedAttacks();resetSerafimAttacks();lastSerafimImpactTime=0;death=null;clearWarpEffects();asteroidBags.clear();droneDamage.clear();droneAim.clear();serafimFrame=null;serafimAim=null;stopRadio();impactVX=impactVY=0;audio.currentTime=0;ship={x:110,y:240,tilt:0,flash:0};enemies=[];bullets=[];hostile=[];particles=[];score=0;kills=0;hp=5;level=1;cooldown=0;inv=0;shot=0;spawn=0;avg=.15;lastBeat=-1;phase=0;bassFloor=.01;bassPeak=.03;bassEnv=0;bassRaw=0;drive=1;travel=0;rings=[];trail=[];shock=0;entryPulseDone=false;bossMode=false;bossWasActive=false}
let seekingPhase = false;
let menuPage = 'home', menuSelection = 0, openingGame = false, uiSession = 0;
const menuButtons = () => [...$('menuOptions').querySelectorAll('button')];
function chooseMenu(index, focus = true) {
  const buttons = menuButtons();
  if (!buttons.length) return;
  menuSelection = (index + buttons.length) % buttons.length;
  buttons.forEach((button, i) => button.setAttribute('aria-current', String(i === menuSelection)));
  if (focus) buttons[menuSelection].focus({preventScroll:true});
}
function showMenu(page, message = '') {
  menuPage = page;
  const overlay = $('overlay');
  overlay.style.display = '';
  overlay.classList.remove('launching');
  overlay.classList.toggle('home', page === 'home');
  overlay.classList.toggle('paused', page === 'pause' || page === 'result');
  $('title').textContent = page === 'pause' ? 'Em suspensão' : page === 'controls' ? 'Controles' :
    page === 'audio' ? 'Áudio' : page === 'result' ? message : 'PULSE IMPACT';
  $('desc').textContent = '';
  $('menuControls').hidden = page !== 'controls';
  $('menuAudio').hidden = page !== 'audio';
  $('menuBack').hidden = !['controls','audio'].includes(page);
  $('menuOptions').replaceChildren();
  const options = page === 'home' ? [['Iniciar', () => start(true, true)],
    ['Controles', () => showMenu('controls')], ['Áudio', () => showMenu('audio')]] :
    page === 'pause' ? [['Continuar', () => start()], ['Reiniciar', () => start(true)],
    ['Voltar ao menu', goHome]] : page === 'result' ? [['Voltar ao menu', goHome]] : [];
  options.forEach(([label, action], i) => {
    const button = document.createElement('button');
    button.type = 'button'; button.textContent = label;
    button.onpointerenter = () => chooseMenu(i, false);
    button.onfocus = () => chooseMenu(i, false);
    button.onclick = action;
    $('menuOptions').appendChild(button);
  });
  chooseMenu(0);
  if (page === 'audio') $('menuVolume').focus();
  if (page === 'controls') $('menuBack').focus();
  $('gameTools').hidden = page === 'home' || page === 'controls' || page === 'audio';
}
function goHome() {
  uiSession++;
  if (cancelLaunch) cancelLaunch();
  openingGame = false;
  audio.pause(); playing = false; started = false;
  keys = {}; pointer = null;
  reset();
  $('clock').textContent = '00:00 / ' + fmt(audio.duration || 933);
  $('progress').style.width = '0%';
  $('status').textContent = 'AGUARDANDO PILOTO';
  showMenu('home');
}
function showPlaying() {
  menuPage = 'game';
  $('overlay').classList.remove('launching');
  $('overlay').style.display = 'none';
  $('gameTools').hidden = false;
  $('pause').textContent = 'Ⅱ PAUSAR';
  document.activeElement?.blur();
}
async function start(fresh = false, animate = false) {
  if (openingGame || seekingPhase) return;
  openingGame = true;
  const session = ++uiSession;
  const overlay = $('overlay');
  const film = $('launchScene');
  try {
    playing = false;
    audio.pause();
    stopShotSound();
    keys = {}; pointer = null;
    initAudio();
    const audioReady = ctx.resume();
    if (fresh || !started || hp <= 0 || audio.ended) reset();
    if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await Promise.all([audioReady, playLaunchFilm()]);
    } else await audioReady;
    if (session !== uiSession) return;
    // Render the starting position before revealing the arena or advancing the simulation.
    if (fresh) draw();
    await Promise.all(Object.values(deathArt).map(image => image.decode().catch(() => {})));
    await audio.play();
    if (session !== uiSession) return;
    started = true;
    keys = {};
    pointer = null;
    showPlaying();
    playing = true;
    last = performance.now();
    canvas.animate([{opacity:0},{opacity:1}], {duration:300, easing:'ease-out'});
  } catch {
    if (session === uiSession) {
      audio.pause();
      if (menuPage === 'launch') showMenu('home');
      $('desc').textContent = 'Não foi possível iniciar o áudio. Tente novamente.';
    }
  } finally {
    if (session === uiSession) {
      film.hidden = true;
      overlay.inert = false;
      openingGame = false;
    }
  }
}
function pause() {
  if (!playing || menuPage !== 'game' || death) return;
  audio.pause(); playing = false; keys = {}; pointer = null;
  stopRadio();
  showMenu('pause');
}
function end(win = false) {
  playing = false; started = false; audio.pause(); stopRadio();
  showMenu('result', win ? 'Sinal completo' : 'Sinal perdido');
  $('desc').textContent = score.toLocaleString('pt-BR') + ' pontos';
}
function burst(x,y,n=12){for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-.5)*230,vy:(Math.random()-.5)*230,t:.3+Math.random()*.5})}
function pulse(){if(death||!playing||cooldown>0||singularityEntrance(audio.currentTime))return;pulseVisual={x:ship.x,y:ship.y,start:audio.currentTime};cooldown=8;playPulseSound();hostile=[];for(const e of enemies){e.hp-=3;burst(e.x,e.y,5)}beat=1;phase=.5}
let impactVX = 0, impactVY = 0;
function collideWithObject(object, cause = 'tiro') {
  if (death) return;
  const dx = ship.x - object.x;
  const dy = ship.y - object.y;
  const distance = Math.hypot(dx, dy);
  const nx = distance ? dx / distance : -1;
  const ny = distance ? dy / distance : 0;
  impactVX = nx * 420;
  impactVY = ny * 420;
  hp = 5; // Modo de teste: casco infinito.
  inv = .9;
  if (hp > 0) burst(ship.x, ship.y, 18);
  if (hp === 0) beginDeath(cause, object);
}
$('pause').onclick = () => playing ? pause() : start();
$('menuBack').onclick = () => showMenu('home');
function setVolume(value) {
  droneVoices.forEach(v=>v.volume=Number(value)*.14);
  audio.volume = Number(value);
  $('menuVolume').value = $('volume').value = value;
}
setVolume('.7');
$('volume').oninput = $('menuVolume').oninput = event => setVolume(event.target.value);
audio.addEventListener('volumechange',()=>droneVoices.forEach(v=>{v.volume=audio.volume*.14;v.muted=audio.muted;}));
audio.onended = () => { if (!death) end(true); };
window.addEventListener('keydown', event => {
  const code = event.code;
  if (menuPage !== 'game') {
    if (menuPage === 'launch') return;
    if (code === 'Escape') {
      event.preventDefault();
      if (menuPage === 'pause') start();
      else if (menuPage === 'audio' || menuPage === 'controls') showMenu('home');
      return;
    }
    if (menuButtons().length && ['ArrowUp','ArrowDown','KeyW','KeyS','Enter'].includes(code)) {
      event.preventDefault();
      if (code === 'Enter') { if (!event.repeat) menuButtons()[menuSelection]?.click(); }
      else chooseMenu(menuSelection + (code === 'ArrowUp' || code === 'KeyW' ? -1 : 1));
    }
    return;
  }
  if (death) return;
  if (event.target?.matches?.('input, summary, button')) return;
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Escape'].includes(code)) event.preventDefault();
  if ((code === 'KeyP' || code === 'Escape') && !event.repeat) { pause(); return; }
  if (code === 'KeyT' && !event.repeat) {
    automaticFire = !automaticFire;
    fireTap = false;
    try { localStorage.setItem(FIRE_MODE_KEY, automaticFire ? 'automatic' : 'manual'); } catch {}
  }
  if (code === 'KeyF' && !event.repeat && !automaticFire && playing) fireTap = true;
  keys[code] = true;
  if (code === 'Space' && !event.repeat) pulse();
});
window.addEventListener('keyup', event => { keys[event.code] = false; });
window.addEventListener('blur', () => { if (playing) pause(); });
let tap=0;canvas.onpointerdown=e=>{if(menuPage!=='game'||death)return;canvas.setPointerCapture(e.pointerId);movePointer(e);if(performance.now()-tap<300)pulse();tap=performance.now()};canvas.onpointermove=e=>{if(menuPage==='game'&&!death&&e.buttons)movePointer(e)};canvas.onpointerup=()=>pointer=null;canvas.onpointercancel=()=>pointer=null;function movePointer(e){const r=canvas.getBoundingClientRect();pointer={x:(e.clientX-r.left)/r.width*960,y:(e.clientY-r.top)/r.height*480}}
function wave(){const y=90+Math.random()*300;const tough=level%4===0;for(let i=0;i<(tough?1:5);i++)enemies.push({x:1000+i*65,y,base:y,t:-i*.28,hp:tough?20:2+Math.floor(level/5),r:tough?35:12,fire:1.2+i*.35,kind:tough?1:0})}
function update(dt){const t=audio.currentTime;
updateSerafimImpact(t);
updateCentipedeAudio(t);
if (serafimActive(t)) {
  enemies = []; hostile = [];
}

if (t >= RADIO_START && t < RADIO_END) enemies = enemies.filter(enemy => enemy.x <= 960);
const prev=level;level=t>=BOSS_START&&t<BOSS_END?6:1+Math.floor(t/32);if(prev!==level){phase=2;hp=Math.min(5,hp+1)}analyser.getByteFrequencyData(bins);
bassAnalyser.getFloatTimeDomainData(bassBins);let sum=0;for(let i=0;i<bassBins.length;i++)sum+=bassBins[i]*bassBins[i];
const rms=Math.sqrt(sum/bassBins.length);
bassFloor+=(rms-bassFloor)*Math.min(1,dt*(rms<bassFloor?3:.08));
bassPeak=Math.max(rms,bassPeak*Math.exp(-dt*.13),bassFloor+.018);
const target=rms>.003?Math.max(0,Math.min(1,(rms-bassFloor*.65)/Math.max(.025,bassPeak-bassFloor*.65))):0;
bassRaw+=(target-bassRaw)*(1-Math.exp(-dt*24));bassEnv+=(bassRaw-bassEnv)*(1-Math.exp(-dt*(bassRaw>bassEnv?15:3)));
energy=bassEnv;
if(bassRaw>avg+.075&&bassRaw>.24&&t-lastBeat>.22){beat=1;lastBeat=t;score+=1;rings.push({x:930,r:10,t:1});shock=.5}
avg+=(bassRaw-avg)*(1-Math.exp(-dt*3));
const targetDrive=1+energy*2.7+Math.min(1,t/240)*.5;
drive+=(targetDrive-drive)*(1-Math.exp(-dt*2));travel+=dt*(65+drive*180);shock=Math.max(0,shock-dt*3);
for(const r of rings){r.r+=dt*(220+drive*75);r.x-=dt*(180+drive*110);r.t-=dt*.65}rings=rings.filter(r=>r.t>0&&r.x>-500);
trail.unshift({x:ship.x,y:ship.y});if(trail.length>18)trail.pop();
beat=Math.max(0,beat-dt*3);phase=Math.max(0,phase-dt);inv=Math.max(0,inv-dt);cooldown=Math.max(0,cooldown-dt);
if(t<HYPERSPACE_START)entryPulseDone=false;
if(t>=HYPERSPACE_START&&t<BOSS_END&&!entryPulseDone){entryPulseDone=true;for(const e of enemies){burst(e.x,e.y,18);score+=e.kind?500:100;kills++}for(const b of hostile)burst(b.x,b.y,3);enemies=[];hostile=[];bullets=[];phase=0;}
bossMode=t>=BOSS_START&&t<BOSS_END;
if(bossMode&&!bossWasActive){enemies=[];hostile=[];bullets=[];phase=0}
if(!bossMode&&bossWasActive){hostile=[];bullets=[];burst(775,242,90);score+=5000;phase=2}
bossWasActive=bossMode;

const enteringSingularity = singularityEntrance(t);
if (enteringSingularity) {
  const blend = 1 - Math.exp(-dt * 4);
  const targetX = 110 + 240 * (smooth(HYPERSPACE_START, BOSS_START, t) - smooth(BOSS_START, HYPERSPACE_END, t));
  ship.x += (targetX - ship.x) * blend;
  ship.y += (240 - ship.y) * blend;
  ship.tilt *= 1 - blend;
  impactVX = impactVY = 0;
  fireTap = false;
  bullets.length = 0;
} else {
const previousShipY = ship.y;
let dx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),dy=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);const norm=Math.hypot(dx,dy)||1;if(pointer){ship.x+=(pointer.x-ship.x)*Math.min(1,dt*12);ship.y+=(pointer.y-ship.y)*Math.min(1,dt*12)}else{ship.x+=dx/norm*290*dt;ship.y+=dy/norm*290*dt}ship.x=Math.max(25,Math.min(650,ship.x));ship.y=Math.max(55,Math.min(445,ship.y));
ship.tilt = interceptorTilt(ship.tilt, ship.y - previousShipY, dt);
// Integrate recoil alongside the normal controls and damp it over time.
ship.x = Math.max(25, Math.min(650, ship.x + impactVX * dt));
ship.y = Math.max(55, Math.min(445, ship.y + impactVY * dt));
const recoilDamping = Math.exp(-7 * dt);
impactVX *= recoilDamping;
impactVY *= recoilDamping;
}
if (enteringSingularity) {
  warpPoses.push({x: ship.x, y: ship.y, tilt: ship.tilt, time: t});
  while (warpPoses.length > 1 && t - warpPoses[1].time > .8) warpPoses.shift();
  if (!dropPulse && t >= BOSS_START) dropPulse = {x: ship.x, y: ship.y, start: BOSS_START};
} else {
  warpPoses.length = 0;
  dropPulse = null;
}
ship.flash = Math.max(0, ship.flash - dt);
shot -= dt;
if (shot <= 0 && !enteringSingularity && (automaticFire || fireTap || keys.KeyF)) {
  fireTap = false;
  const {x, y} = interceptorMuzzle();
  bullets.push({x, y});
  ship.flash = .055;
  playShotSound();
  shot = .16 - energy * .055;
}
spawn-=dt;if(spawn<=0&&!serafimActive(t)&&!bossMode&&!(t>=RADIO_START&&t<CENTIPEDE_START)&&!(t>=HYPERSPACE_START&&t<BOSS_END)){wave();spawn=Math.max(.9,3.1-level*.08-energy*.7)+(t>=RADIO_START-10&&t<RADIO_START? (t-(RADIO_START-10))*.7:0)}for(const e of enemies){e.t+=dt;const speed = 100 + Math.min(level, 15) * 6 + energy * 50;
const sway = Math.min(65, 45 + level * 2);
const heavy = e.kind === 1;
e.x -= speed * (heavy ? .65 : 1) * dt;
e.y = e.base + Math.sin(e.t * (heavy ? 1.6 : 3)) * sway * (heavy ? .45 : 1);
e.fire -= dt;
if (heavy) {
  updateFortressAttack(e, dt);
} else if (e.fire <= 0) {
  fireEnemyShot(e);
  e.fire = Math.max(.6, 2.2 - level * .06);
}
}
for (const enemy of enemies) {
  if (!enemy.dead && enemy.hp <= 0) defeatEnemy(enemy);
}
for(const b of hostile){b.x+=b.vx*dt;b.y+=b.vy*dt}updateSerafim(t);
updatePlayerShots(dt, t);
if (inv <= 0 && !enteringSingularity) {
  const rock = ringRocks(t).find(asteroidTouchesShip);
  const enemy = enemies.find(object => !object.dead && shipTouches(object.x, object.y, object.r));
  const projectile = hostile.find(object => shipTouches(object.x, object.y, 4));
  const centipede = centipedeSegments(t).find(segment =>
    shipTouches(segment.x, segment.y, segment.radius)
  );
  const hazards = serafimFrame;
  const beam = hazards?.beam;
  const serafimHit = beam?.live && serafimBeamHitsShip(beam)
    ? {x: beam.x, y: beam.y}
    : (hazards?.pulses||[]).some(ascendedPulseHitsShip) ? {x:ship.x,y:ship.y}
    : hazards && [...hazards.waves, ...hazards.drones, ...hazards.shots].find(object =>
      (hazards.waves.includes(object)||object.ascended?featherTouchesShip(object):shipTouches(object.x, object.y, object.radius))
    );
  const object = rock || centipede || enemy || projectile || serafimHit;
  if (object) {
    const cause = rock ? 'asteroide' : centipede || enemy ? 'colisao' : projectile ? 'tiro'
      : beam?.live && serafimBeamHitsShip(beam) ? 'raio_serafim'
      : hazards?.waves.includes(object) ? 'penas_serafim'
      : hazards?.drones.includes(object) ? 'colisao' : 'tiro';
    collideWithObject(object, cause);
    if (object === projectile) hostile.splice(hostile.indexOf(projectile), 1);
    if (death) return;
  }
}enemies=enemies.filter(e=>!e.dead&&e.x>-50);bullets=bullets.filter(b=>!b.dead&&b.x<990);hostile=hostile.filter(b=>b.x>-20&&b.x<1000&&b.y>-20&&b.y<500);for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt}particles=particles.filter(p=>p.t>0);for(const s of stars){s.x-=dt*(40+s.s*45)*drive;if(s.x<0)s.x=960}score+=Math.floor(dt*60);$('progress').style.width=(t/(audio.duration||933)*100)+'%';$('clock').textContent=fmt(t)+' / '+fmt(audio.duration||933);$('status').textContent=bossMode?'SINGULARIDADE / SOBREVIVA '+fmt(BOSS_END-t):'SETOR '+String(level).padStart(2,'0')+' / '+names[(level-1)%5]+' / '+drive.toFixed(1)+'×'}
function fmt(t){return Math.floor(t/60).toString().padStart(2,'0')+':'+Math.floor(t%60).toString().padStart(2,'0')}
function rect(x,y,w,h){g.fillRect(Math.round(x),Math.round(y),w,h)}
function singularityEntrance(time) {
  return time >= HYPERSPACE_START && time < HYPERSPACE_END;
}

const SERAFIM_OPEN = 173;
const SERAFIM_REVEAL_END = SERAFIM_OPEN + 1.25;
let lastSerafimImpactTime = 0;

function updateSerafimImpact(time) {
  const crossed = lastSerafimImpactTime < SERAFIM_OPEN && time >= SERAFIM_OPEN;
  lastSerafimImpactTime = time;
  if (!crossed || time >= SERAFIM_OPEN + .25 || !ctx || ctx.state !== 'running' || audio.muted || !audio.volume) return;
  const now = ctx.currentTime;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.frequency.setValueAtTime(101, now);
  oscillator.frequency.exponentialRampToValueAtTime(34, now + .7);
  gain.gain.setValueAtTime(.001, now);
  gain.gain.exponentialRampToValueAtTime(.52 * audio.volume, now + .035);
  gain.gain.exponentialRampToValueAtTime(.001, now + .82);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + .83);
}

function drawSerafimImpact(time) {
 const age=time-SERAFIM_OPEN;if(age<0||age>1.1)return;
 const c=serafimLayer,progress=age/1.1,x=824,y=206;
 const reach=Math.max(...[[0,0],[960,0],[0,480],[960,480]].map(([cx,cy])=>Math.hypot(cx-x,cy-y)))+40;
 const radius=8+(reach-8)*(1-Math.pow(1-progress,2));
 c.save();c.globalAlpha=.25*(1-smooth(0,.14,age));c.fillStyle='#fff0bf';c.fillRect(0,0,960,480);
 for(let i=0;i<2;i++){c.globalAlpha=(i?.26:.8)*(1-smooth(.65,1,progress));c.strokeStyle=i?'#c68e65':'#ffe9b6';c.lineWidth=i?3:5*(1-progress)+1;c.beginPath();c.arc(x,y,Math.max(0,radius-i*15),0,Math.PI*2);c.stroke();}
 c.restore();
}

function drawSingularity(){
const t=audio.currentTime;if(t<163||t>307)return;
if(t>=304){g.fillStyle=dark;g.fillRect(250,185,490,90);g.fillStyle=bg;g.textAlign='center';g.font='bold 24px "Pulse Serif", serif';g.fillText('SINGULARIDADE SUPERADA',495,223);g.font='14px "Pulse Serif", serif';g.fillText('05:04 / +5000 PONTOS',495,253);g.textAlign='left';}
}
function clearWarpEffects() {
  warpPoses.length = 0;
  pulseVisual = dropPulse = null;
}

function drawWarp() {
  const time = audio.currentTime;
  if (!singularityEntrance(time)) return;
  const elapsed = time - HYPERSPACE_START;
  const ramp = Math.min(elapsed / (BOSS_START - HYPERSPACE_START), 1);
  const distance = 680 * elapsed + 7100 * ramp ** 3 + 3723 * Math.max(0, time - BOSS_START);
  const opacity = smooth(HYPERSPACE_START, HYPERSPACE_START + .35, time)
    * (1 - smooth(BOSS_START, HYPERSPACE_END, time));
  g.save();
  g.globalAlpha = opacity * .88;
  g.fillStyle = bg;
  g.fillRect(0, 38, 960, 442);
  for (const star of warpStars) {
    const x = 1170 - (star.seed * 1400 + distance * star.depth) % 1400;
    const length = (32 + 245 * ramp ** 2) * star.depth;
    const pulseAge = dropPulse ? (time - dropPulse.start) / .54 : 1;
    const dx = dropPulse ? x - dropPulse.x : 0;
    const dy = dropPulse ? star.y - dropPulse.y : 0;
    const wave = pulseAge < 1 ? Math.max(0, 1 - Math.abs(Math.hypot(dx, dy) - pulseAge * 250) / 48) : 0;
    g.globalAlpha = opacity * Math.min(.95, .25 + star.depth * .52);
    g.strokeStyle = star.depth > .9 ? '#e6f5ff' : '#72d9ea';
    g.lineWidth = .65 + star.depth;
    g.beginPath();
    g.moveTo(x, star.y + Math.sign(dy) * wave * 13);
    g.lineTo(x + length, star.y);
    g.stroke();
  }
  g.restore();
}

const asteroidCells = [[0, 0], [128, 0], [256, 0], [0, 128], [128, 128]];
const asteroidMasks = [[[-10,-50],[-6,-50],[-22,-46],[-18,-46],[-14,-46],[-10,-46],[-6,-46],[-2,-46],[2,-46],[-30,-42],[-26,-42],[-22,-42],[-18,-42],[-14,-42],[-10,-42],[-6,-42],[-2,-42],[2,-42],[6,-42],[10,-42],[-34,-38],[-30,-38],[-26,-38],[-22,-38],[-18,-38],[-14,-38],[-10,-38],[-6,-38],[-2,-38],[2,-38],[6,-38],[10,-38],[-38,-34],[-34,-34],[-30,-34],[-26,-34],[-22,-34],[-18,-34],[-14,-34],[-10,-34],[-6,-34],[-2,-34],[2,-34],[6,-34],[10,-34],[14,-34],[18,-34],[-42,-30],[-38,-30],[-34,-30],[-30,-30],[-26,-30],[-22,-30],[-18,-30],[-14,-30],[-10,-30],[-6,-30],[-2,-30],[2,-30],[6,-30],[10,-30],[14,-30],[18,-30],[22,-30],[-46,-26],[-42,-26],[-38,-26],[-34,-26],[-30,-26],[-26,-26],[-22,-26],[-18,-26],[-14,-26],[-10,-26],[-6,-26],[-2,-26],[2,-26],[6,-26],[10,-26],[14,-26],[18,-26],[22,-26],[34,-26],[46,-26],[-46,-22],[-42,-22],[-38,-22],[-34,-22],[-30,-22],[-26,-22],[-22,-22],[-18,-22],[-14,-22],[-10,-22],[-6,-22],[-2,-22],[2,-22],[6,-22],[10,-22],[14,-22],[18,-22],[22,-22],[26,-22],[30,-22],[34,-22],[38,-22],[42,-22],[46,-22],[-50,-18],[-46,-18],[-42,-18],[-38,-18],[-34,-18],[-30,-18],[-26,-18],[-22,-18],[-18,-18],[-14,-18],[-10,-18],[-6,-18],[-2,-18],[2,-18],[6,-18],[10,-18],[14,-18],[18,-18],[22,-18],[26,-18],[30,-18],[34,-18],[38,-18],[42,-18],[46,-18],[-50,-14],[-46,-14],[-42,-14],[-38,-14],[-34,-14],[-30,-14],[-26,-14],[-22,-14],[-18,-14],[-14,-14],[-10,-14],[-6,-14],[-2,-14],[2,-14],[6,-14],[10,-14],[14,-14],[18,-14],[22,-14],[26,-14],[30,-14],[34,-14],[38,-14],[42,-14],[-50,-10],[-46,-10],[-42,-10],[-38,-10],[-34,-10],[-30,-10],[-26,-10],[-22,-10],[-18,-10],[-14,-10],[-10,-10],[-6,-10],[-2,-10],[2,-10],[6,-10],[10,-10],[14,-10],[18,-10],[22,-10],[26,-10],[30,-10],[34,-10],[38,-10],[42,-10],[-50,-6],[-46,-6],[-42,-6],[-38,-6],[-34,-6],[-30,-6],[-26,-6],[-22,-6],[-18,-6],[-14,-6],[-10,-6],[-6,-6],[-2,-6],[2,-6],[6,-6],[10,-6],[14,-6],[18,-6],[22,-6],[26,-6],[30,-6],[34,-6],[38,-6],[50,-6],[54,-6],[-54,-2],[-50,-2],[-46,-2],[-42,-2],[-38,-2],[-34,-2],[-30,-2],[-26,-2],[-22,-2],[-18,-2],[-14,-2],[-10,-2],[-6,-2],[-2,-2],[2,-2],[6,-2],[10,-2],[14,-2],[18,-2],[22,-2],[26,-2],[30,-2],[34,-2],[38,-2],[42,-2],[46,-2],[50,-2],[-54,2],[-50,2],[-46,2],[-42,2],[-38,2],[-34,2],[-30,2],[-26,2],[-22,2],[-18,2],[-14,2],[-10,2],[-6,2],[-2,2],[2,2],[6,2],[10,2],[14,2],[18,2],[22,2],[26,2],[30,2],[34,2],[38,2],[42,2],[46,2],[50,2],[-54,6],[-50,6],[-46,6],[-42,6],[-38,6],[-34,6],[-30,6],[-26,6],[-22,6],[-18,6],[-14,6],[-10,6],[-6,6],[-2,6],[2,6],[6,6],[10,6],[14,6],[18,6],[22,6],[26,6],[30,6],[34,6],[38,6],[42,6],[46,6],[-50,10],[-46,10],[-42,10],[-38,10],[-34,10],[-30,10],[-26,10],[-22,10],[-18,10],[-14,10],[-10,10],[-6,10],[-2,10],[2,10],[6,10],[10,10],[14,10],[18,10],[22,10],[26,10],[30,10],[34,10],[38,10],[42,10],[46,10],[-46,14],[-42,14],[-38,14],[-34,14],[-30,14],[-26,14],[-22,14],[-18,14],[-14,14],[-10,14],[-6,14],[-2,14],[2,14],[6,14],[10,14],[14,14],[18,14],[22,14],[26,14],[30,14],[34,14],[38,14],[-46,18],[-42,18],[-38,18],[-34,18],[-30,18],[-26,18],[-22,18],[-18,18],[-14,18],[-10,18],[-6,18],[-2,18],[2,18],[6,18],[10,18],[14,18],[18,18],[22,18],[26,18],[30,18],[34,18],[38,18],[-42,22],[-38,22],[-34,22],[-30,22],[-26,22],[-22,22],[-18,22],[-14,22],[-10,22],[-6,22],[-2,22],[2,22],[6,22],[10,22],[14,22],[18,22],[22,22],[26,22],[30,22],[34,22],[-42,26],[-38,26],[-34,26],[-30,26],[-26,26],[-22,26],[-18,26],[-14,26],[-10,26],[-6,26],[-2,26],[2,26],[6,26],[10,26],[14,26],[18,26],[22,26],[26,26],[-38,30],[-34,30],[-30,30],[-26,30],[-22,30],[-18,30],[-14,30],[-10,30],[-6,30],[-2,30],[2,30],[6,30],[10,30],[14,30],[18,30],[22,30],[26,30],[-30,34],[-26,34],[-22,34],[-18,34],[-14,34],[-10,34],[-6,34],[-2,34],[2,34],[6,34],[10,34],[14,34],[22,34],[-26,38],[-22,38],[-18,38],[-14,38],[-10,38],[-6,38],[-2,38],[2,38],[6,38],[10,38],[-22,42],[-18,42],[-14,42],[-10,42],[-6,42],[-2,42],[-18,46],[-14,46],[-10,46],[-6,46]],[[14,-50],[10,-46],[14,-46],[6,-42],[10,-42],[14,-42],[2,-38],[6,-38],[10,-38],[14,-38],[2,-34],[6,-34],[10,-34],[14,-34],[2,-30],[6,-30],[10,-30],[14,-30],[18,-30],[-6,-26],[-2,-26],[2,-26],[6,-26],[10,-26],[14,-26],[18,-26],[22,-26],[-10,-22],[-6,-22],[-2,-22],[2,-22],[6,-22],[10,-22],[14,-22],[18,-22],[22,-22],[-10,-18],[-6,-18],[-2,-18],[2,-18],[6,-18],[10,-18],[14,-18],[18,-18],[-14,-14],[-10,-14],[-6,-14],[-2,-14],[2,-14],[6,-14],[10,-14],[14,-14],[18,-14],[-10,-10],[-6,-10],[-2,-10],[2,-10],[6,-10],[10,-10],[14,-10],[18,-10],[-14,-6],[-10,-6],[-6,-6],[-2,-6],[2,-6],[6,-6],[10,-6],[14,-6],[18,-6],[-18,-2],[-14,-2],[-10,-2],[-6,-2],[-2,-2],[2,-2],[6,-2],[10,-2],[14,-2],[18,-2],[22,-2],[-22,2],[-18,2],[-14,2],[-10,2],[-6,2],[-2,2],[2,2],[6,2],[10,2],[14,2],[18,2],[22,2],[-22,6],[-18,6],[-14,6],[-10,6],[-6,6],[-2,6],[2,6],[6,6],[10,6],[14,6],[18,6],[22,6],[-22,10],[-18,10],[-14,10],[-10,10],[-6,10],[-2,10],[2,10],[6,10],[10,10],[14,10],[18,10],[-22,14],[-18,14],[-14,14],[-10,14],[-6,14],[-2,14],[2,14],[6,14],[10,14],[14,14],[18,14],[-22,18],[-18,18],[-14,18],[-10,18],[-6,18],[-2,18],[2,18],[6,18],[10,18],[14,18],[-18,22],[-14,22],[-10,22],[-6,22],[-2,22],[2,22],[6,22],[10,22],[14,22],[-18,26],[-14,26],[-10,26],[-6,26],[-2,26],[2,26],[6,26],[10,26],[-18,30],[-14,30],[-10,30],[-6,30],[-2,30],[2,30],[6,30],[10,30],[-14,34],[-10,34],[-6,34],[-2,34],[6,34],[-14,38],[-10,38],[-6,38],[-2,38],[-14,42],[-10,42],[-6,42],[-10,46]],[[2,-26],[-10,-22],[-6,-22],[-2,-22],[2,-22],[6,-22],[10,-22],[14,-22],[-14,-18],[-10,-18],[-6,-18],[-2,-18],[2,-18],[6,-18],[-18,-14],[-14,-14],[-10,-14],[-6,-14],[-2,-14],[2,-14],[-22,-10],[-18,-10],[-14,-10],[-10,-10],[-6,-10],[-2,-10],[-22,-6],[-18,-6],[-14,-6],[-10,-6],[-6,-6],[-2,-6],[-22,-2],[-18,-2],[-14,-2],[-10,-2],[-6,-2],[-2,-2],[-26,2],[-22,2],[-18,2],[-14,2],[-10,2],[-6,2],[-2,2],[2,2],[6,2],[-22,6],[-18,6],[-14,6],[-10,6],[-6,6],[-2,6],[2,6],[6,6],[10,6],[18,6],[22,6],[-22,10],[-18,10],[-14,10],[-10,10],[-6,10],[-2,10],[2,10],[6,10],[10,10],[14,10],[18,10],[-18,14],[-14,14],[-10,14],[-6,14],[-2,14],[2,14],[6,14],[10,14],[14,14],[18,14],[-18,18],[-14,18],[-10,18],[-6,18],[-2,18],[2,18],[6,18],[10,18],[14,18],[-6,22],[-2,22],[2,22],[6,22]],[[38,-34],[-10,-30],[-6,-30],[-2,-30],[2,-30],[6,-30],[10,-30],[30,-30],[34,-30],[38,-30],[42,-30],[46,-30],[50,-30],[54,-30],[-30,-26],[-26,-26],[-22,-26],[-18,-26],[-14,-26],[-10,-26],[-6,-26],[-2,-26],[2,-26],[6,-26],[10,-26],[14,-26],[18,-26],[22,-26],[26,-26],[30,-26],[34,-26],[38,-26],[42,-26],[46,-26],[-38,-22],[-34,-22],[-30,-22],[-26,-22],[-22,-22],[-18,-22],[-14,-22],[-10,-22],[-6,-22],[-2,-22],[2,-22],[6,-22],[10,-22],[14,-22],[18,-22],[22,-22],[26,-22],[30,-22],[34,-22],[38,-22],[42,-22],[-42,-18],[-38,-18],[-34,-18],[-30,-18],[-26,-18],[-22,-18],[-18,-18],[-14,-18],[-10,-18],[-6,-18],[-2,-18],[2,-18],[6,-18],[10,-18],[14,-18],[18,-18],[22,-18],[26,-18],[30,-18],[34,-18],[38,-18],[-46,-14],[-42,-14],[-38,-14],[-34,-14],[-30,-14],[-26,-14],[-22,-14],[-18,-14],[-14,-14],[-10,-14],[-6,-14],[-2,-14],[2,-14],[6,-14],[10,-14],[14,-14],[18,-14],[22,-14],[26,-14],[30,-14],[-54,-10],[-50,-10],[-46,-10],[-42,-10],[-38,-10],[-34,-10],[-30,-10],[-26,-10],[-22,-10],[-18,-10],[-14,-10],[-10,-10],[-6,-10],[-2,-10],[2,-10],[6,-10],[10,-10],[14,-10],[18,-10],[22,-10],[26,-10],[30,-10],[46,-10],[50,-10],[54,-10],[58,-10],[-58,-6],[-54,-6],[-50,-6],[-46,-6],[-42,-6],[-38,-6],[-34,-6],[-30,-6],[-26,-6],[-22,-6],[-18,-6],[-14,-6],[-10,-6],[-6,-6],[-2,-6],[2,-6],[6,-6],[10,-6],[14,-6],[18,-6],[22,-6],[26,-6],[30,-6],[38,-6],[42,-6],[46,-6],[50,-6],[54,-6],[-58,-2],[-54,-2],[-50,-2],[-46,-2],[-42,-2],[-38,-2],[-34,-2],[-30,-2],[-26,-2],[-22,-2],[-18,-2],[-14,-2],[-10,-2],[-6,-2],[-2,-2],[2,-2],[6,-2],[10,-2],[14,-2],[18,-2],[22,-2],[26,-2],[30,-2],[34,-2],[38,-2],[42,-2],[46,-2],[50,-2],[-54,2],[-50,2],[-46,2],[-42,2],[-38,2],[-34,2],[-30,2],[-26,2],[-22,2],[-18,2],[-14,2],[-10,2],[-6,2],[-2,2],[2,2],[6,2],[10,2],[14,2],[18,2],[22,2],[26,2],[30,2],[34,2],[38,2],[42,2],[46,2],[50,2],[-54,6],[-50,6],[-46,6],[-42,6],[-38,6],[-34,6],[-30,6],[-26,6],[-22,6],[-18,6],[-14,6],[-10,6],[-6,6],[-2,6],[2,6],[6,6],[10,6],[14,6],[18,6],[22,6],[26,6],[30,6],[34,6],[38,6],[42,6],[46,6],[-54,10],[-50,10],[-46,10],[-42,10],[-38,10],[-34,10],[-30,10],[-26,10],[-22,10],[-18,10],[-14,10],[-10,10],[-6,10],[-2,10],[2,10],[6,10],[10,10],[14,10],[18,10],[22,10],[26,10],[30,10],[34,10],[38,10],[42,10],[-50,14],[-46,14],[-42,14],[-38,14],[-34,14],[-30,14],[-26,14],[-22,14],[-18,14],[-14,14],[-10,14],[-6,14],[-2,14],[2,14],[6,14],[10,14],[14,14],[18,14],[22,14],[26,14],[30,14],[34,14],[38,14],[-46,18],[-42,18],[-38,18],[-34,18],[-30,18],[-26,18],[-22,18],[-18,18],[-14,18],[-10,18],[-6,18],[-2,18],[2,18],[6,18],[10,18],[14,18],[18,18],[22,18],[26,18],[-34,22],[-30,22],[-26,22],[-22,22],[-18,22],[-14,22],[-10,22],[-6,22],[-2,22],[2,22],[6,22],[10,22],[14,22],[18,22],[22,22],[-30,26],[-26,26],[-22,26],[-18,26],[-14,26],[-10,26],[-6,26],[-2,26],[-30,30],[-26,30],[-22,30],[-14,30]],[[-2,-34],[2,-34],[-6,-30],[-2,-30],[2,-30],[6,-30],[-14,-26],[-10,-26],[-6,-26],[-2,-26],[2,-26],[6,-26],[10,-26],[-18,-22],[-14,-22],[-10,-22],[-6,-22],[-2,-22],[2,-22],[6,-22],[10,-22],[14,-22],[18,-22],[-22,-18],[-18,-18],[-14,-18],[-10,-18],[-6,-18],[-2,-18],[2,-18],[6,-18],[10,-18],[14,-18],[18,-18],[-22,-14],[-18,-14],[-14,-14],[-10,-14],[-6,-14],[-2,-14],[2,-14],[6,-14],[10,-14],[14,-14],[18,-14],[22,-14],[-26,-10],[-22,-10],[-18,-10],[-14,-10],[-10,-10],[-6,-10],[-2,-10],[2,-10],[6,-10],[10,-10],[14,-10],[18,-10],[22,-10],[26,-10],[-26,-6],[-22,-6],[-18,-6],[-14,-6],[-10,-6],[-6,-6],[-2,-6],[2,-6],[6,-6],[10,-6],[14,-6],[18,-6],[22,-6],[26,-6],[-30,-2],[-26,-2],[-22,-2],[-18,-2],[-14,-2],[-10,-2],[-6,-2],[-2,-2],[2,-2],[6,-2],[10,-2],[14,-2],[18,-2],[22,-2],[-26,2],[-22,2],[-18,2],[-14,2],[-10,2],[-6,2],[-2,2],[2,2],[6,2],[10,2],[14,2],[18,2],[22,2],[-26,6],[-22,6],[-18,6],[-14,6],[-10,6],[-6,6],[-2,6],[2,6],[6,6],[10,6],[14,6],[18,6],[22,6],[-22,10],[-18,10],[-14,10],[-10,10],[-6,10],[-2,10],[2,10],[6,10],[10,10],[14,10],[18,10],[-18,14],[-14,14],[-10,14],[-6,14],[-2,14],[2,14],[6,14],[10,14],[14,14],[-14,18],[-10,18],[-6,18],[-2,18],[2,18],[6,18],[-10,22],[-6,22],[-2,22],[2,22],[6,22],[-10,26],[-6,26],[-2,26],[2,26],[-6,30],[-2,30]]];
const asteroidAtlas = new Image();
asteroidAtlas.src = 'art/environment/asteroids.png';
const asteroidBags = new Map();
function asteroidVariant(sector, index) {
  const key = sector * 10 + Math.floor(index / 5);
  if (!asteroidBags.has(key)) {
    const bag = [0, 1, 2, 3, 4];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    asteroidBags.set(key, bag);
  }
  return asteroidBags.get(key)[index % 5];
}
function asteroidTouchesShip(rock) {
  const scale = rock.radius / 64;
  if (!shipTouches(rock.x, rock.y, rock.radius * Math.SQRT2)) return false;
  const cos = Math.cos(rock.angle), sin = Math.sin(rock.angle);
  return asteroidMasks[rock.variant].some(([x, y]) => shipTouches(
    rock.x + (x * cos - y * sin) * scale,
    rock.y + (x * sin + y * cos) * scale, 2.8 * scale
  ));
}
function ringRocks(t) {
  if (t >= BOSS_START && t < BOSS_END) return [];
  const currentSector = 1 + Math.floor(t / 32);
  const rocks = [];
  // Include the previous emitter until its final asteroid leaves the viewport.
  for (const sector of [currentSector - 1, currentSector]) {
    if (sector < 1 || (sector - 1) % 5 !== 1) continue;
    const sectorStart = (sector - 1) * 32;
    if (sectorStart >= HYPERSPACE_START && sectorStart < BOSS_END) continue;
    const elapsed = t - sectorStart;
    for (let index = 0; index < 31; index++) {
      const age = elapsed - index * .96;
      const x = 995 - age * (175 + (index % 4) * 18);
      if (age < 0 || x + 32 < 0) continue;
      const y = 85 + ((index * 113) % 320) + Math.sin(age + index) * 18;
      rocks.push({x, y, radius: 32, variant: asteroidVariant(sector, index),
        angle: age * .6 + index});
    }
  }
  return rocks;
}
function drawPlanetRing(rocks) {
  if ((level - 1) % 5 === 1 && !bossMode) {
  g.save();
  g.translate(710, 350);
  g.rotate(-.25);
  g.strokeStyle = dark;
  for (let band = 0; band < 7; band++) {
    g.globalAlpha = .07 + band * .012;
    g.lineWidth = 2 + band;
    g.beginPath();
    g.ellipse(0, 0, 540 + band * 34, 135 + band * 15, 0, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
  }
  if (!asteroidAtlas.complete || !asteroidAtlas.naturalWidth) return;
  for (const rock of rocks) {
    const [sx, sy] = asteroidCells[rock.variant];
    const radius = rock.radius;
    g.save();
    g.translate(rock.x, rock.y);
    g.rotate(rock.angle);
    g.imageSmoothingEnabled = false;
    g.drawImage(asteroidAtlas, sx, sy, 128, 128, -radius, -radius, radius * 2, radius * 2);
    g.restore();
  }
}
const CENTIPEDE_START = 112;
const CENTIPEDE_COUNT = 7;
const CENTIPEDE_INTERVAL = 1.9;
const centipedeArt = ['head', 'body', 'tail'].map(part => loadArt('art/enemies/centipede/centipede-' + part + '.png'));

const CENTIPEDE_AUDIO_DURATION = 7.344;
const centipedeVoices = Array.from({length: CENTIPEDE_COUNT}, () => {
  const sound = new Audio('audio/sfx/enemies/centipede/centipede-pass.mp3');
  sound.preload = 'auto';
  return {sound, active: false};
});

function updateCentipedeAudio(time) {
  centipedeVoices.forEach((voice, index) => {
    const age = time - CENTIPEDE_START - index * CENTIPEDE_INTERVAL;
    const {sound} = voice;
    if (age < 0 || age >= CENTIPEDE_AUDIO_DURATION) {
      if (voice.active) sound.pause();
      voice.active = false;
      return;
    }
    sound.volume = audio.volume * .23;
    sound.muted = audio.muted;
    if (voice.active || sound.readyState < 2) return;
    sound.currentTime = age;
    voice.active = true;
    sound.play().catch(() => {});
  });
}

function centipedeY(age, enemy, lane) {
  const cycle = ((age / 1.9 + enemy * .25) % 1 + 1) % 1;
  return lane + 110 * (1 - Math.abs(2 * cycle - 1));
}
function centipedeSegments(time) {
  const segments = [];
  for (let enemy = 0; enemy < CENTIPEDE_COUNT; enemy++) {
    const elapsed = time - CENTIPEDE_START - enemy * CENTIPEDE_INTERVAL;
    if (elapsed < 0 || elapsed >= 6.8) continue;
    const lane = [104, 235, 158][enemy % 3];
    for (let index = 0; index < 9; index++) {
      const age = elapsed - index * .18;
      if (age < 0) continue;
      const x = 969 - age * 185;
      if (x < -14) continue;
      const y = centipedeY(age, enemy, lane);
      const slope = centipedeY(age - .09, enemy, lane) - centipedeY(age + .09, enemy, lane);
      const part = index === 0 ? 0 : index === 8 ? 2 : 1;
      segments.push({x, y, radius: index === 0 ? 12 : 8, head: index === 0,
        part, angle: Math.atan2(slope, 185 * .18)});
    }
  }
  return segments;
}
function drawCentipede(time) {
  const segments = centipedeSegments(time);
  for (let index = segments.length - 1; index >= 0; index--) {
    const {x, y, head, part, angle} = segments[index];
    const art = centipedeArt[part];
    if (loadedArt(art)) {
      const width = [56, 44, 49][part];
      const height = width * art.naturalHeight / art.naturalWidth;
      const anchorX = [ .61, .5, .28 ][part];
      const anchorY = [ .55, .49, .51 ][part];
      g.save();
      g.imageSmoothingEnabled = false;
      g.translate(Math.round(x), Math.round(y));
      g.rotate(angle);
      g.drawImage(art, -width * anchorX, -height * anchorY, width, height);
      g.restore();
      continue;
    }
    g.fillStyle = '#26371d';
    rect(x - 8, y - 5, head ? 20 : 16, 10);
    rect(x - 4, y - 8, 9, 16);
    g.fillStyle = '#d4e39c';
    rect(x - 4, y - 3, head ? 10 : 6, 6);
    if (head) {
      g.fillStyle = '#26371d';
      rect(x - 8, y - 6, 4, 3);
      rect(x - 8, y + 3, 4, 3);
    }
  }
}
const SERAFIM = {start: BOSS_START, end: BOSS_END, combatStart: BOSS_START + 8, transformStart: 210, transformEnd: 240, beatOrigin: 128.39, beatPeriod: .4};
const serafimAimDuration = .30;
const serafimWarningDuration = .60;
const serafimFireDuration = SERAFIM.beatPeriod * .72;
const droneStations = [[620, 111], [710, 278], [575, 218], [705, 154]];
const droneDamage = new Map();
const droneAim = new Map();
const serafimActive = time => time >= SERAFIM.start && time < SERAFIM.end;
function serafimState(time) {
  if(time >= 240) return ascendedState(time);
  const state = {pose: serafimPosition(time), beam: null, attackFrame: null, waves: [], featherCharges: [], drones: [], shots: []};
  if (!serafimActive(time) || time < SERAFIM.combatStart || (time >= SERAFIM.transformStart && time < SERAFIM.transformEnd)) return state;
  const combatEpoch = time >= SERAFIM.transformEnd ? SERAFIM.transformEnd : SERAFIM.combatStart;
  const elapsed = time - combatEpoch;
  const beatTime = (time - SERAFIM.beatOrigin) / SERAFIM.beatPeriod;
  const beatIndex = Math.floor(beatTime);
  const cycle = beatIndex % 8;
  const attackStart = SERAFIM.beatOrigin + (beatIndex - cycle) * SERAFIM.beatPeriod;
  const attackAge = time - attackStart;
  const fireAge = attackAge - serafimAimDuration - serafimWarningDuration;
  const recoveryAge = fireAge - serafimFireDuration;
  if (attackStart >= combatEpoch) {
    if (attackAge < serafimAimDuration) {
      state.attackFrame = Math.min(2, Math.floor(attackAge / serafimAimDuration * 3));
    } else if (fireAge < 0) {
      state.attackFrame = 3;
    } else if (recoveryAge < 0) {
      state.attackFrame = fireAge < serafimFireDuration / 2 ? 4 : 5;
    } else if (recoveryAge < SERAFIM.beatPeriod * .56) {
      state.attackFrame = recoveryAge < SERAFIM.beatPeriod * .28 ? 6 : 7;
    }
    state.attackStart = attackStart;
  }
  directionalFeathers(state,time,beatIndex);
  for (let id = Math.max(0, Math.floor(elapsed / 2) - 3); id <= Math.floor(elapsed / 2); id++) {
    const age = elapsed - id * 2;
    if (age >= 8 || (droneDamage.get(id) || 0) >= 3) continue;
    const [targetX, targetY] = droneStations[id % droneStations.length];
    const approach = smooth(0, .7, age);
    const drone = {id, x: 824 + (targetX - 824) * approach, y: 202 + (targetY - 202) * approach, radius: 12};
    state.drones.push(drone);
    for (let beat = beatIndex - 8; beat <= beatIndex; beat++) {
      if (beat % 4 !== id % 4) continue;
      const launch = SERAFIM.beatOrigin + beat * SERAFIM.beatPeriod;
      const shotAge = time - launch;
      if (launch < combatEpoch + id * 2 + .7 || shotAge < 0 || shotAge > 3.2) continue;
      const key = id + ':' + beat;
      if(!droneEmissions.has(key)){
        const launchAge=launch-combatEpoch-id*2;
        const approach=smooth(0,.7,launchAge);
        droneEmissions.set(key,{x:824+(targetX-824)*approach,y:202+(targetY-202)*approach});
      }
      const origin=droneEmissions.get(key);
      if(!droneSoundsPlayed.has(key)){droneSoundsPlayed.add(key);if(shotAge<.1)playDroneShot();}

      if (!droneAim.has(key)) {
        const aim = Math.atan2(ship.y - origin.y, ship.x - origin.x);
        droneAim.set(key, aim);
      }
      const angle = droneAim.get(key);
      const x = origin.x + Math.cos(angle) * 205 * shotAge;
      const y = origin.y + Math.sin(angle) * 205 * shotAge;
      if (x >= -8 && y >= 45 && y <= 377) state.shots.push({x, y, angle, age:shotAge, origin, radius: 6});
    }
  }
  return state;
}
let serafimFrame = null;
let serafimAim = null;
function updateSerafim(time) {
  if(time<attacksLastTime||Math.abs(time-attacksLastTime)>1){resetSerafimAttacks();resetAscendedAttacks();}
  attacksLastTime=time;
  serafimFrame = null;
  if (!serafimActive(time)) { serafimAim = null; return; }
  const state = serafimState(time);
  if(time < 240) aimSerafim(state, time);
  serafimFrame = state;
}
const PLAYER_SHOT_WIDTH = 16;
const PLAYER_SHOT_HALF_HEIGHT = 2.5;

function interceptorMuzzle() {
  return {
    x: Math.round(ship.x) + SHIP_NOSE * Math.cos(ship.tilt),
    y: Math.round(ship.y) + SHIP_NOSE * Math.sin(ship.tilt)
  };
}

function updatePlayerShots(dt, time) {
  if (!bullets.length) return;
  const targets = [];
  for (const rock of ringRocks(time)) {
    const scale = rock.radius / 64;
    const cos = Math.cos(rock.angle), sin = Math.sin(rock.angle);
    for (const [x, y] of asteroidMasks[rock.variant]) {
      targets.push({x: rock.x + (x * cos - y * sin) * scale,
        y: rock.y + (x * sin + y * cos) * scale, radius: 2.8 * scale});
    }
  }
  targets.push(...centipedeSegments(time));
  for (const enemy of enemies) {
    if (!enemy.dead) targets.push({x: enemy.x, y: enemy.y, radius: enemy.r + 4, enemy});
  }
  if (serafimFrame) {
    for (const drone of serafimFrame.drones) {
      targets.push({...drone, radius: 13, drone});
    }
    // Cover the torso of the timed boss across the attack and idle poses.
    if (time >= SERAFIM.combatStart) {
      const {x, y, scale} = serafimFrame.pose;
      for (const [cx, cy, radius] of [[216,105,35],[220,175,48],[219,250,42],[220,317,30]]) {
        targets.push({x: x + cx * scale, y: y + cy * scale, radius: radius * scale});
      }
    }
  }

  for (const bullet of bullets) {
    const end = bullet.x + 650 * dt;
    const hit = firstPlayerShotHit(bullet, end, targets);
    if (hit) {
      bullet.dead = true;
      playerShotImpact(hit.contactX, bullet.y, hit.target);
    } else {
      bullet.x = end;
    }
  }
  if (serafimFrame) {
    serafimFrame.drones = serafimFrame.drones.filter(drone => (droneDamage.get(drone.id) || 0) < 3);
  }
}

function firstPlayerShotHit(bullet, end, targets) {
  let first = null;
  for (const target of targets) {
    if (target.enemy?.dead || (target.drone && droneDamage.get(target.drone.id) >= 3)) continue;
    const dy = Math.max(0, Math.abs(bullet.y - target.y) - PLAYER_SHOT_HALF_HEIGHT);
    if (dy > target.radius) continue;
    const reach = Math.sqrt(target.radius ** 2 - dy ** 2);
    if (target.x + reach < bullet.x || target.x - reach > end + PLAYER_SHOT_WIDTH) continue;
    const x = Math.max(bullet.x, target.x - reach - PLAYER_SHOT_WIDTH);
    if (!first || x < first.x) first = {x, contactX: Math.max(bullet.x, target.x - reach), target};
  }
  return first;
}

function playerShotImpact(x, y, {enemy, drone}) {
  for (let i = 0; i < 4; i++) {
    particles.push({x, y, vx: (Math.random() - .5) * 125,
      vy: (Math.random() - .5) * 125, t: .14 + Math.random() * .08, color: '#9ceaff'});
  }
  if (enemy && --enemy.hp <= 0) defeatEnemy(enemy);
  if (drone) {
    const hits = (droneDamage.get(drone.id) || 0) + 1;
    droneDamage.set(drone.id, hits);
    if (hits === 3) { if(drone.id>=10000)ascendedDeaths.set(drone.id,{x:drone.x,y:drone.y,time:audio.currentTime}); score += 300; burst(drone.x, drone.y, 18); }
  }
}

function defeatEnemy(enemy) {
  enemy.dead = true;
  score += enemy.kind ? 500 : 100;
  kills++;
  burst(enemy.x, enemy.y, 24);
}

function drawPlayerShot(bullet) {
  if (loadedArt(playerShotArt)) {
    g.drawImage(playerShotArt, Math.round(bullet.x), Math.round(bullet.y * 2) / 2 - 2.5, 16, 5);
  } else {
    g.save();
    g.fillStyle = '#c9f7ff';
    rect(bullet.x, bullet.y - 2, 16, 4);
    g.restore();
  }
}

const artFiles = Object.freeze({
  ship: 'art/player/ship.webp', space: 'art/backgrounds/space.webp', serafim: 'art/serafim/base/serafim.webp',
  drone: 'art/serafim/drones/drone.webp', droneLit: 'art/serafim/drones/drone-lit.webp',
  clouds: ['art/backgrounds/cloud-0.webp', 'art/backgrounds/cloud-1.webp', 'art/backgrounds/cloud-2.webp',
           'art/backgrounds/cloud-3.webp', 'art/backgrounds/cloud-4.webp', 'art/backgrounds/cloud-5.webp']
});
function loadArt(src) {
  const image = new Image();
  image.src = src;
  return image;
}
const crescentArt = loadArt('art/enemies/crescent/enemy-crescent.png');
const crescentShotArt = loadArt('art/enemies/crescent/Pulse_Impact_Tiro_Meia_Lua_32.png');
const fortressShotArt = loadArt('art/enemies/fortress/fortress-shot.png');
const fortressArt = loadArt('art/enemies/fortress/enemy-fortress.png');
const CRESCENT_MUZZLE_X = -3;
// The visible crescent spans 24 pixels of its 32-pixel source canvas.
const CRESCENT_SHOT_SIZE = 32 * 16 / 24;
function fireEnemyShot(enemy) {
  const crescent = enemy.kind === 0;
  const x = enemy.x + (crescent ? CRESCENT_MUZZLE_X : 0);
  const y = enemy.y;
  const angle = Math.atan2(ship.y - y, ship.x - x);
  hostile.push({x, y, vx: Math.cos(angle) * 200, vy: Math.sin(angle) * 200, crescent});
  if (crescent && !audio.muted && audio.volume > 0) {
    const sound = crescentSounds.find(clip => (clip.paused || clip.ended) && clip.readyState >= 2);
    if (sound) {
      sound.currentTime = 0;
      sound.play().catch(() => {});
    }
  }
}

const FORTRESS_CHARGE = .6;
const FORTRESS_INTERVAL = 3;
const FORTRESS_SPREAD = Math.PI / 10;
const FORTRESS_SHOT_SPEED = 160;

function fortressMuzzles(enemy) {
  const width = enemy.r * 2.4;
  const height = width * 153 / 256;
  const x = Math.round(enemy.x - width / 2) + 2;
  const top = Math.round(enemy.y - height / 2);
  return {x, upper: top + height * .36, lower: top + height * .75};
}

function updateFortressAttack(enemy, dt) {
  const {x, upper, lower} = fortressMuzzles(enemy);
  const center = (upper + lower) / 2;
  if (enemy.charge === undefined) {
    if (enemy.fire > FORTRESS_CHARGE || x >= GAME_WIDTH - 6) return;
    enemy.aim = Math.atan2(ship.y - center, ship.x - x);
    enemy.charge = FORTRESS_CHARGE;
    return;
  }
  enemy.charge -= dt;
  if (enemy.charge > 1e-9) return;

  // Keep the direction captured at the start of the charge.
  const spread = enemy.aim > -Math.PI / 2 && enemy.aim < Math.PI / 2
    ? FORTRESS_SPREAD : -FORTRESS_SPREAD;
  for (const [y, offset] of [[upper, -spread], [center, 0], [lower, spread]]) {
    const angle = enemy.aim + offset;
    hostile.push({x, y, vx: Math.cos(angle) * FORTRESS_SHOT_SPEED,
      vy: Math.sin(angle) * FORTRESS_SHOT_SPEED, fortress: true});
  }
  enemy.charge = undefined;
  enemy.fire = FORTRESS_INTERVAL;
  if (!audio.muted && audio.volume > 0) {
    for (const sound of fortressSounds) {
      sound.currentTime = 0;
      sound.play().catch(() => {});
    }
  }
}

function drawFortressCharge(enemy) {
  if (enemy.charge === undefined) return;
  const {x, upper, lower} = fortressMuzzles(enemy);
  const progress = 1 - enemy.charge / FORTRESS_CHARGE;
  const size = Math.round(4 + 8 * progress);
  g.save();
  for (const y of [upper, lower]) {
    g.fillStyle = '#a73416';
    rect(x - size / 2, y - size / 2, size, size);
    g.fillStyle = '#ffd076';
    rect(x - size / 4, y - size / 4, size / 2, size / 2);
  }
  g.restore();
}

function drawEnemyShot(shot) {
  const art = shot.fortress ? fortressShotArt : shot.crescent ? crescentShotArt : null;
  if (art && loadedArt(art)) {
    g.save();
    g.imageSmoothingEnabled = false;
    g.translate(shot.x, shot.y);
    g.rotate(Math.atan2(-shot.vy, -shot.vx));
    const width = shot.fortress ? 20 : CRESCENT_SHOT_SIZE;
    const height = width * art.naturalHeight / art.naturalWidth;
    g.drawImage(art, -width / 2, -height / 2, width, height);
    g.restore();
    return;
  }
  rect(shot.x - 3, shot.y - 3, 6, 6);
  g.strokeStyle = dark;
  g.strokeRect(shot.x - 6, shot.y - 6, 12, 12);
}

const shipArt = loadArt(artFiles.ship);
const playerShotArt = loadArt('art/player/player-shot.png');
const spaceArt = loadArt(artFiles.space);
const serafimArt = loadArt(artFiles.serafim);
const droneArt = loadArt(artFiles.drone);
const droneLitArt = loadArt(artFiles.droneLit);
const cloudArt = artFiles.clouds.map(loadArt);
const loadedArt = image => image.complete && image.naturalWidth > 0;
const SHIP_NOSE = 35;
const SHIP_ENGINE = -26;
function shipTouches(x, y, radius) {
  // The core, wing roots and narrow nose exclude the exhaust flame.
  return [[-25,-7,20,7],[-19,-13,-7,13],[20,-3,34,3]].some(([left,top,right,bottom]) => {
    const dx = x - ship.x, dy = y - ship.y;
    return Math.hypot(dx - Math.max(left,Math.min(right,dx)),
      dy - Math.max(top,Math.min(bottom,dy))) <= radius;
  });
}
function drawSpace() {
  if (loadedArt(spaceArt)) {
    g.drawImage(spaceArt, -22 - audio.currentTime % 960 * .025, -28, 1020, 574);
  }
  for (let i = 0; i < cloudArt.length; i++) {
    const image = cloudArt[i];
    if (!loadedArt(image)) continue;
    const layer = Math.floor(i / 2);
    const width = [210, 300, 370][layer];
    const height = width * image.naturalHeight / image.naturalWidth;
    const span = 960 + width * 2 + 75;
    const x = 960 + 40 - ((travel * [.08,.22,.46][layer] + i * 281) % span);
    const y = [125, 281, 83, 338, 38, 414][i];
    g.globalAlpha = [.22,.28,.37][layer];
    g.drawImage(image, x, y, width, height);
  }
  g.globalAlpha = 1;
}
function interceptorTilt(current, verticalTravel, dt) {
  const maxTilt = 8 * Math.PI / 180;
  const speedRatio = dt > 0 ? verticalTravel / (dt * 290) : 0;
  const target = Math.max(-1, Math.min(1, speedRatio)) * maxTilt;
  return current + (target - current) * (1 - Math.exp(-14 * dt));
}

const shipEchoArt = loadArt('art/player/ship-echo.png');
function drawShipPulse(effect, time) {
  if (!effect) return;
  const progress = (time - effect.start) / .54;
  if (progress < 0 || progress >= 1) return;
  const reach = Math.hypot(Math.max(effect.x, 960 - effect.x),
    Math.max(effect.y, 480 - effect.y));
  const radius = 6 + progress * (reach + 14);
  const opacity = 1 - smooth(.7, 1, progress);
  const inverted = time >= 169.5 && time < 306.5;
  g.save();
  g.beginPath();
  g.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
  g.globalAlpha = .24 * opacity;
  g.strokeStyle = inverted ? '#e59400' : '#1a6bff';
  g.lineWidth = 13;
  g.stroke();
  g.globalAlpha = opacity;
  g.strokeStyle = inverted ? '#b62b00' : '#49d4ff';
  g.lineWidth = 4;
  g.stroke();
  g.strokeStyle = inverted ? '#420c00' : '#bdf3ff';
  g.lineWidth = 1.25;
  g.stroke();
  g.restore();
}

function drawWarpEchoes(time, strength) {
  if (!loadedArt(shipEchoArt)) return;
  for (let i = 3; i >= 1; i--) {
    const age = i * .21;
    const targetTime = time - age;
    const next = warpPoses.findIndex(pose => pose.time >= targetTime);
    if (next < 1) continue;
    const before = warpPoses[next - 1], after = warpPoses[next];
    const weight = (targetTime - before.time) / (after.time - before.time);
    const x = before.x + (after.x - before.x) * weight;
    const y = before.y + (after.y - before.y) * weight;
    const tilt = before.tilt + (after.tilt - before.tilt) * weight;
    g.save();
    g.translate(x - age * (110 + strength * 220), y);
    g.rotate(tilt);
    g.scale(1 + age * .55, 1);
    g.globalAlpha = strength * (.64 - age * .72);
    g.drawImage(shipEchoArt, -36, -19, 72, 36);
    g.restore();
  }
}

function drawInterceptor() {
  if (death) { drawDeath(); return; }
  if (inv > 0 && Math.floor(inv * 18) % 2 !== 0) return;
  const time = audio.currentTime;
  const strength = smooth(HYPERSPACE_START, BOSS_START, time)
    * (1 - smooth(BOSS_START, HYPERSPACE_END, time));
  if (strength > 0) drawWarpEchoes(time, strength);
  g.save();
  g.translate(Math.round(ship.x), Math.round(ship.y));
  g.rotate(ship.tilt);
  g.imageSmoothingEnabled = false;
  if (loadedArt(shipArt)) {
    if (inv > 0) g.filter = 'brightness(2.3)';
    const height = 70 * shipArt.naturalHeight / shipArt.naturalWidth;
    g.drawImage(shipArt, -35, Math.round(-height * .545), 70, height);
    if (strength > 0 && loadedArt(shipEchoArt)) {
      g.globalAlpha = strength * .93;
      g.drawImage(shipEchoArt, -36, -19, 72, 36);
    }
  } else {
    g.fillStyle = dark;
    rect(-25, -6, 59, 12);
  }
  g.restore();
}
const serafimLayer = $('serafimLayer').getContext('2d');
serafimLayer.imageSmoothingEnabled = false;
const serafimPose = {x: 696, y: 85, scale: 256 / 444};
const serafimFeatherArt = loadArt('art/serafim/base/serafim-pena.png');
const serafimRelicShotArt = loadArt('art/serafim/drones/drone-needle.png');
const serafimBeamArt = loadArt('art/serafim/base/serafim-raio.png');

function serafimPosition(time) {
  const age = Math.max(0, time - SERAFIM_REVEAL_END);
  if (time >= 210) {
    const entryY=serafimPose.y+smooth(0,1,210-SERAFIM_REVEAL_END)*38*Math.sin((210-SERAFIM_REVEAL_END)*Math.PI/3);
    const blend=smooth(210,214,time),y=entryY*(1-blend)+(serafimPose.y+Math.sin(time*2.4)*3)*blend;
    return {...serafimPose,y};
  }
  return {...serafimPose, y: serafimPose.y + smooth(0, 1, age) * 38 * Math.sin(age * Math.PI / 3)};
}

const serafimBodyArt = loadArt('art/serafim/base/serafim-corpo-mira.png');
const serafimArmArt = loadArt('art/serafim/base/serafim-cetro.png');
const serafimShoulder = {x: 185, y: 177};
const serafimTip = {x: 87, y: 311};
const scepterAngle = Math.atan2(311 - 238, 87 - 121);
const tipOffsetX = serafimTip.x - serafimShoulder.x;
const tipOffsetY = serafimTip.y - serafimShoulder.y;
const tipAcross = tipOffsetY * Math.cos(scepterAngle) - tipOffsetX * Math.sin(scepterAngle);
const beamLength = Math.hypot(960, 480);

function aimSerafim(state, time) {
  const frame = state.attackFrame;
  if (frame === null) { serafimAim = null; return; }
  const {x, y, scale} = state.pose;
  const shoulderX = x + serafimShoulder.x * scale;
  const shoulderY = y + serafimShoulder.y * scale;
  const extension = [.94, .96, .98, 1, 1, .975, .96, 1][frame];
  const targetX = ship.x - shoulderX, targetY = ship.y - shoulderY;
  const distance = Math.hypot(targetX, targetY);
  // The shaft axis passes beside the shoulder, so account for its offset when aiming.
  const correction = Math.asin(Math.max(-1, Math.min(1, tipAcross * scale * extension / distance)));
  const target = Math.atan2(targetY, targetX) - correction;
  if (!serafimAim || (state.attackStart !== undefined && serafimAim.start !== state.attackStart)) {
    serafimAim = {start: state.attackStart, angle: scepterAngle, time, locked: false};
  }
  if (frame < 3) {
    const delta = target - serafimAim.angle;
    const smoothing = 1 - Math.exp(-18 * Math.max(0, time - serafimAim.time));
    serafimAim.angle += Math.atan2(Math.sin(delta), Math.cos(delta)) * smoothing;
  } else if (frame === 3 && !serafimAim.locked) {
    serafimAim.angle = target;
    serafimAim.locked = true;
  }
  serafimAim.time = time;

  const recovery = frame < 6 ? 0 : (frame - 5) / 2;
  const delta = scepterAngle - serafimAim.angle;
  const lift = frame < 3 ? [.23, .13, .045][frame] : 0;
  const angle = serafimAim.angle + Math.atan2(Math.sin(delta), Math.cos(delta)) * recovery + lift;
  const rotation = angle - scepterAngle;
  state.arm = {rotation, extension};
  if (frame >= 3 && frame < 6 && serafimAim.locked) {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const cos = Math.cos(rotation), sin = Math.sin(rotation);
    state.beam = {
      x: shoulderX + (tipOffsetX * cos - tipOffsetY * sin) * scale * extension,
      y: shoulderY + (tipOffsetX * sin + tipOffsetY * cos) * scale * extension,
      dx, dy, live: frame >= 4
    };
    if (time >= 240) {
      state.beam.x = x + 75 * scale; state.beam.y = y + 310 * scale;
      state.beam.dx = Math.cos(serafimAim.angle); state.beam.dy = Math.sin(serafimAim.angle);
    }
  }
}

function serafimBeamHitsShip(beam) {
  // Intersect the visible beam strip with each of the existing ship hull rectangles.
  return [[-25,-7,20,7],[-19,-13,-7,13],[20,-3,34,3]].some(([l,t,r,b]) => {
    const x = ship.x + (l + r) / 2 - beam.x, y = ship.y + (t + b) / 2 - beam.y;
    const w = (r - l) / 2, h = (b - t) / 2;
    const {dx, dy} = beam;
    const halfWidth = beam.halfWidth || 7;
    const forward = x * dx + y * dy, along = w * Math.abs(dx) + h * Math.abs(dy);
    const across = w * Math.abs(dy) + h * Math.abs(dx);
    return forward + along >= 0 && forward - along <= beamLength &&
      Math.abs(y * dx - x * dy) <= across + halfWidth &&
      Math.abs(x - dx * beamLength / 2) <= w + Math.abs(dx) * beamLength / 2 + Math.abs(dy) * halfWidth &&
      Math.abs(y - dy * beamLength / 2) <= h + Math.abs(dy) * beamLength / 2 + Math.abs(dx) * halfWidth;
  });
}
const serafimIdleArt = loadArt('art/serafim/base/serafim-idle.webp');
function serafimIdleFrame(time) {
  return Math.floor(Math.max(0, time - SERAFIM_REVEAL_END) * 8) % 8;
}
const serafimEntranceArt = loadArt('art/serafim/base/serafim-abertura.png');
initRevealedArt();
initAscendedArt();
function drawAscendedSerafim(time,state){drawRevealed(time,state);}


function drawSerafim(time) {
  serafimLayer.clearRect(0, 0, 960, 480);
  drawSerafimImpact(time);
  if (time >= BOSS_START && time < SERAFIM_REVEAL_END && loadedArt(serafimEntranceArt)) {
    const cell = 444;
    const {x, y, scale} = serafimPose;
    const size = cell * scale;
    const approach = 1 - smooth(BOSS_START, SERAFIM_OPEN - 1, time);
    const pose = time < SERAFIM_OPEN ? 0 : 1 + Math.min(4, Math.floor((time - SERAFIM_OPEN) * 4));
    serafimLayer.drawImage(serafimEntranceArt, pose * cell, 0,
      cell, cell, x + (960 - x) * approach, y + Math.sin(time * 3) * 2, size, size);
    return;
  }
  if (!serafimActive(time)) return;
  const state = serafimFrame || serafimState(time);
  if(time >= 240){drawAscendedCombat(time,state);return;}
  const frame = serafimIdleFrame(time);
  serafimLayer.save();
  if (time >= SERAFIM.transformStart && loadedArt(revealedArt.opening)) {
    drawAscendedSerafim(time, state);
  } else if (state.arm && loadedArt(serafimBodyArt) && loadedArt(serafimArmArt)) {
    const {x, y, scale} = state.pose;
    serafimLayer.translate(x, y);
    serafimLayer.scale(scale, scale);
    serafimLayer.drawImage(serafimBodyArt, 0, 0);
    serafimLayer.translate(serafimShoulder.x, serafimShoulder.y);
    serafimLayer.rotate(state.arm.rotation);
    serafimLayer.scale(state.arm.extension, state.arm.extension);
    serafimLayer.drawImage(serafimArmArt, 70 - serafimShoulder.x, 169 - serafimShoulder.y);
  } else if (loadedArt(serafimIdleArt)) {
    const cell = 444;
    const size = cell * serafimPose.scale;
    serafimLayer.drawImage(serafimIdleArt, (frame % 4) * cell, Math.floor(frame / 4) * cell,
      cell, cell, state.pose.x, state.pose.y, size, size);
  } else if (loadedArt(serafimArt)) {
    const width = 246;
    const height = width * serafimArt.naturalHeight / serafimArt.naturalWidth;
    serafimLayer.drawImage(serafimArt, 824 - width / 2, 204 + state.pose.y - serafimPose.y - height / 2, width, height);
  }
  serafimLayer.restore();
  if (state.beam) {
    const {x, y, dx, dy, live} = state.beam;
    serafimLayer.save();
    serafimLayer.translate(x, y);
    serafimLayer.rotate(Math.atan2(dy, dx));
    serafimLayer.fillStyle = live ? '#fff3cc' : '#eeae69';
    if (live) {
      if (loadedArt(serafimBeamArt)) {
        for (let x = 0; x < beamLength; x += 32) {
          const width = Math.min(32, beamLength - x);
          serafimLayer.drawImage(serafimBeamArt, 0, 0, width, 14, x, -7, width, 14);
        }
      } else serafimLayer.fillRect(0, -7, beamLength, 14);
    } else {
      serafimLayer.fillRect(0, -1, beamLength, 2);
      serafimLayer.globalAlpha = .22;
      serafimLayer.fillRect(0, -7, beamLength, 14);
      serafimLayer.globalAlpha = 1;
    }
    serafimLayer.fillStyle = '#ffd573';
    serafimLayer.fillRect(-2, -2, 4, 4);
    serafimLayer.restore();
  }
  for(const charge of state.featherCharges||[]){g.fillStyle='#f1d8bd';g.fillRect(charge.x-2,charge.y-2,4,4);}
  for(const wave of state.waves)drawDirectionalFeather(wave);
  for (const drone of state.drones) {
    const beat = (time - SERAFIM.beatOrigin) / SERAFIM.beatPeriod;
    const nextBeat = Math.ceil(beat);
    const ready = time >= (time >= 240 ? 240 : SERAFIM.combatStart) + drone.id * 2 + .7;
    const charging = ready && nextBeat % 4 === drone.id % 4 && nextBeat - beat < .65;
    const art = charging ? droneLitArt : droneArt;
    if (loadedArt(art)) {
      const height = 30 * art.naturalHeight / art.naturalWidth;
      g.drawImage(art, drone.x - 15, drone.y - height / 2, 30, height);
    } else { g.fillStyle = dark; rect(drone.x - 11, drone.y - 5, 22, 10); }
  }
  for (const shot of state.shots) {
    // Pre-inverted colors: CSS inversion yields violet, white core and dark rim.
    if(shot.age<.10){g.fillStyle="#00192f";g.fillRect(shot.origin.x-5,shot.origin.y-5,10,10);}
    g.save(); g.translate(shot.x, shot.y); g.rotate(shot.angle);
    g.globalAlpha=.45; g.fillStyle='#6fe52a'; g.fillRect(-30,-3,26,6);
    g.globalAlpha=1; g.fillStyle='#f5f0e8'; g.fillRect(-13,-6,26,12);
    g.fillStyle='#7dce20'; g.fillRect(-11,-4,22,8);
    if (loadedArt(serafimRelicShotArt)) g.drawImage(serafimRelicShotArt,-12,-5,24,10);
    g.fillStyle='#080812'; g.fillRect(-8,-2,16,4);
    g.restore();
  }
  g.fillStyle = dark; rect(390, 51, 180, 24);
  g.fillStyle = bg; g.textAlign = 'center'; g.font = 'bold 14px "Pulse Serif", serif';
  g.fillText((time >= 210 && time < 240 ? 'ASCENSÃO / '+fmt(240-time) : time >= 240 ? 'SERAFIM ASCENDIDO / '+fmt(BOSS_END-time) : 'SERAFIM / '+fmt(BOSS_END-time)), 480, 68); g.textAlign = 'left';
}

function draw(){frame++;g.fillStyle=bg;g.fillRect(0,0,960,480);drawSpace();g.strokeStyle='#26371d16';g.lineWidth=1;let offset=travel%40;for(let x=-offset;x<960;x+=40){g.beginPath();g.moveTo(x,40);g.lineTo(x,480);g.stroke()}for(let y=40;y<480;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(960,y);g.stroke()}g.fillStyle='#9f8a88';for(const s of stars){rect(s.x,s.y,Math.max(2,Math.round((drive-1)*s.s*8)),2)}
// Bass-shaped corridors: calm on breakdowns, broad and fast on low-end peaks.
for(let j=0;j<2;j++){
g.strokeStyle=energy>.6?'#26371d99':'#26371d55';g.lineWidth=2+beat*2;g.beginPath();
for(let x=0;x<=960;x+=6){const edge=j===0?77:426, sign=j===0?1:-1;const y=edge+sign*Math.sin(x*.012-travel*.009+j)* (8+energy*32);x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();}
for(let j=0;j<3;j++){g.strokeStyle=j===1?'#26371d50':'#26371d24';g.lineWidth=1+energy*2;g.beginPath();for(let x=0;x<=960;x+=5){const y=245+Math.sin(x*.012-travel*.012+j*1.7)*(12+energy*85);x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
g.strokeStyle='#26371d55';g.lineWidth=2;for(const r of rings){g.globalAlpha=Math.max(0,r.t)*.65;g.beginPath();g.ellipse(r.x,240,r.r*.45,r.r,0,0,Math.PI*2);g.stroke()}g.globalAlpha=1;
for(let i=trail.length-1;i>0;i--){g.globalAlpha=(1-i/trail.length)*energy*.35;g.fillStyle='#df894f';rect(trail[i].x+SHIP_ENGINE-i*drive*4,trail[i].y-2,Math.min(14,i*drive*4),3)}g.globalAlpha=1;
drawPlanetRing(ringRocks(audio.currentTime));drawCentipede(audio.currentTime);drawWarp();drawSingularity();drawSerafim(audio.currentTime);g.fillStyle=dark;for(const b of bullets)drawPlayerShot(b);for(const b of hostile)drawEnemyShot(b);for(const e of enemies){
  if (e.kind === 1 && loadedArt(fortressArt)) {
    const width = e.r * 2.4;
    const height = width * fortressArt.naturalHeight / fortressArt.naturalWidth;
    g.save();
    g.imageSmoothingEnabled = false;
    g.drawImage(fortressArt, Math.round(e.x - width / 2), Math.round(e.y - height / 2), width, height);
    g.restore();
    drawFortressCharge(e);
    continue;
  }
  if (e.kind === 0 && loadedArt(crescentArt)) {
    const width = 34;
    const height = width * crescentArt.naturalHeight / crescentArt.naturalWidth;
    g.save();
    g.imageSmoothingEnabled = false;
    g.drawImage(crescentArt, Math.round(e.x) - 19, Math.round(e.y - height * .53), width, height);
    g.restore();
    continue;
  }
  g.save();g.translate(Math.round(e.x),Math.round(e.y));const z=e.kind?2:1;g.scale(z,z);rect(-12,-8,20,16);rect(-18,-14,8,7);rect(-18,7,8,7);rect(5,-12,8,24);g.fillStyle=bg;rect(-5,-3,5,6);g.restore()}g.fillStyle=dark;drawInterceptor();
if (ship.flash > 0) {
  const {x, y} = interceptorMuzzle();
  g.fillStyle = '#9ceaff';
  rect(x - 1, y - 3, 3, 7);
  g.fillStyle = '#f4ffff';
  rect(x - 3, y - 1, 7, 3);
}
for (const p of particles) {
  g.fillStyle = p.color || dark;
  rect(p.x, p.y, p.color ? 2 : 3, p.color ? 2 : 3);
}
drawShipPulse(dropPulse, audio.currentTime);
drawShipPulse(pulseVisual, audio.currentTime);
drawHud();drawHud(serafimLayer);
if(phase>.6&&!(audio.currentTime>=162&&audio.currentTime<176)&&!bossMode&&!(audio.currentTime>=304&&audio.currentTime<307)){g.fillStyle=dark;g.fillRect(300,185,420,70);g.fillStyle=bg;g.textAlign='center';g.font='bold 23px "Pulse Serif", serif';g.fillText('SETOR '+level+' / '+names[(level-1)%5]+' / '+drive.toFixed(1)+'×',510,228);g.textAlign='left'}g.fillStyle=dark;g.font='12px "Pulse Serif", serif';g.fillText('BASS / 20–160 Hz',18,466);g.strokeStyle=dark;g.strokeRect(158,456,125,8);g.fillRect(160,458,121*energy,4);g.fillText('WARP '+drive.toFixed(1)+'×',800,466);
const palette=smooth(166,173,audio.currentTime)*(1-smooth(304,309,audio.currentTime));canvas.style.filter='invert('+palette+')';g.fillStyle='#26371d0a';for(let y=0;y<480;y+=4)g.fillRect(0,y,960,1);if(!death)drawRadio();}
let radioLine = -1, radioOpen = false;
function stopRadio() {
  pulseSound.pause();
  for (const voice of centipedeVoices) {
    voice.sound.pause();
    voice.active = false;
  }
  fireTap = false;
  stopShotSound();
  radioLine = -1; radioOpen = false;
}
function radioNoise() {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .16), ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) * audio.volume * .12;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = 1600;
  noise.connect(filter).connect(ctx.destination);
  noise.start();
}
function updateRadio() {
  const t = audio.currentTime;
  const active = playing && !audio.paused && !audio.seeking && t >= RADIO_START && t < RADIO_END;
  const line = active ? radioLines.findLastIndex(cue => t >= cue[0]) : -1;
  if (active !== radioOpen && playing && !audio.seeking &&
      (active || Math.abs(t - RADIO_END) < .3)) radioNoise();
  radioOpen = active;
  radioLine = line;
}
function drawRadio(){drawCodec(audio.currentTime);}

function loop(now) {
  const elapsed = Math.max(0, (now - last) / 1000 || .016);
  const dt = Math.min(.04, elapsed);
  last = now;
  if (playing) {
    if (death) { updateDeathWorld(dt); updateDeath(elapsed); }
    else { update(dt); updateRadio(); }
    draw();

  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

;

/* scripts/ui/codec.js */
'use strict';
// The unknown panel is generated from abstract signal noise only. No character asset is loaded.
const CODEC = Object.freeze({frequency:'147.33',x:36,y:242,width:888,height:220});
const codecPilotArt=loadArt('art/menu/menu-pilot.png');
function codecState(time){
 if(time<RADIO_START||time>=RADIO_END)return null;
 const line=radioLines.findLastIndex(cue=>time>=cue[0]);
 if(line<0)return null;
 const [,unknown,words]=radioLines[line],age=time-RADIO_START,remaining=RADIO_END-time;
 return {line,unknown,words,alpha:Math.min(1,age/.55,remaining/.7),connecting:age<.85,closing:remaining<1.1};
}
function codecNoise(x,y,t){let n=Math.imul(x+11,374761393)^Math.imul(y+17,668265263)^Math.imul(t+1,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function codecPanel(x,y,w,h,active){
 g.fillStyle='#081313';g.fillRect(x,y,w,h);g.strokeStyle=active?'#c6ac6c':'#68583d';g.lineWidth=active?2:1;g.strokeRect(x+.5,y+.5,w-1,h-1);
 g.strokeStyle=active?'#80d5aa':'#304c43';g.lineWidth=1;g.strokeRect(x+4.5,y+4.5,w-9,h-9);
 for(const px of [x+2,x+w-5])for(const py of [y+2,y+h-5]){g.fillStyle='#b6a075';g.fillRect(px,py,2,2);}
}
function codecWrap(words,width){const lines=[];let row='';for(const word of words.split(' ')){const next=row?row+' '+word:word;if(row&&g.measureText(next).width>width){lines.push(row);row=word;}else row=next;}if(row)lines.push(row);return lines;}
function drawCodec(time){
 const state=codecState(time);if(!state)return;
 const {x,y,width,height}=CODEC,left=x+16,right=x+width-180,top=y+28,portraitW=164,portraitH=128;
 g.save();g.globalAlpha=Math.max(0,state.alpha);g.imageSmoothingEnabled=false;
 // Opaque terminal body keeps the subtitles readable over every scenery palette.
 g.fillStyle='#060c0ff2';g.fillRect(x,y,width,height);
 g.strokeStyle='#8d7450';g.lineWidth=2;g.strokeRect(x+.5,y+.5,width-1,height-1);
 g.strokeStyle='#344e43';g.lineWidth=1;g.strokeRect(x+5.5,y+5.5,width-11,height-11);
 g.fillStyle='#a4b6a3';g.font='10px "Pulse Serif", serif';g.textAlign='left';g.fillText('PULSE / COMUNICAÇÃO DE LONGO ALCANCE',x+17,y+17);
 g.textAlign='right';g.fillStyle='#79d4a8';g.fillText(state.connecting?'ESTABELECENDO CANAL':state.closing?'ENCERRANDO CANAL':'CANAL DE ÁUDIO ATIVO',x+width-17,y+17);
 codecPanel(left,top,portraitW,portraitH,!state.unknown);
 g.save();g.beginPath();g.rect(left+6,top+6,portraitW-12,portraitH-12);g.clip();
 g.globalAlpha*=state.unknown?.48:1;
 if(loadedArt(codecPilotArt)){
  const breathing=Math.sin(time*1.55)*1.1;
  // Crop the existing artwork only: original helmet, opaque visor, respirator and suit.
  g.drawImage(codecPilotArt,368,0,352,350,left+5,top+5+breathing,154,149);
 }
 // Transmission highlights never expose anything behind the opaque visor/mask.
 g.fillStyle='#b1e8ce0c';g.fillRect(left+7,top+18+((time*7)%56),portraitW-14,2);
 g.fillStyle='#07131055';for(let py=top+7;py<top+portraitH-6;py+=3)g.fillRect(left+6,py,portraitW-12,1);
 g.restore();
 codecPanel(right,top,portraitW,portraitH,state.unknown);
 g.save();g.beginPath();g.rect(right+6,top+6,portraitW-12,portraitH-12);g.clip();
 const tick=Math.floor(time*13),strength=state.unknown?.7:.25;
 for(let cy=0;cy<29;cy++)for(let cx=0;cx<38;cx++){
  const v=codecNoise(cx,cy,tick);g.fillStyle=v>.88?'#a2ddba':v>.55?'#3e8769':'#102d27';g.globalAlpha=state.alpha*strength*(.25+v*.65);g.fillRect(right+6+cx*4,top+6+cy*4,3,2);
 }
 g.globalAlpha=state.alpha;
 const sweep=Math.floor((time*29)%114);g.fillStyle='#9bcda04d';g.fillRect(right+7,top+7+sweep,portraitW-14,2);
 g.fillStyle='#06100ff2';g.fillRect(right+10,top+42,portraitW-20,43);
 g.textAlign='center';g.font='10px "Pulse Serif", serif';g.fillStyle='#b5d7c2';g.fillText('IMAGEM INDISPONÍVEL',right+portraitW/2,top+59);g.font='9px "Pulse Serif", serif';g.fillStyle='#76aa91';g.fillText('ÁUDIO RECEBIDO',right+portraitW/2,top+75);
 g.restore();
 g.textAlign='center';g.font='bold 11px "Pulse Serif", serif';g.fillStyle=state.unknown?'#526f60':'#e1d5b0';g.fillText('PILOTO',left+portraitW/2,top+portraitH+15);
 g.fillStyle=state.unknown?'#e1d5b0':'#526f60';g.fillText('SINAL DESCONHECIDO',right+portraitW/2,top+portraitH+15);
 const center=x+width/2;
 g.fillStyle='#7cab94';g.font='10px "Pulse Serif", serif';g.fillText('FREQUÊNCIA / MHz',center,top+15);
 g.fillStyle='#bde9c8';g.font='bold 34px monospace';g.fillText(CODEC.frequency,center,top+51);
 g.fillStyle='#53745e';g.fillRect(center-159,top+63,318,1);
 // Activity tracks the speaker and music timeline, without inventing audible voices.
 for(let i=0;i<39;i++){
  const wave=Math.abs(Math.sin(time*6.1+i*.42)*Math.cos(time*2.3-i*.16));const h=4+wave*22;
  g.fillStyle=state.connecting||state.closing?'#496f59':state.unknown?'#cfb983':'#8bd6ac';g.fillRect(center-116+i*6,top+94-h/2,3,h);
 }
 g.font='10px "Pulse Serif", serif';g.fillStyle='#82ad96';g.fillText(state.unknown?'RX / RECEBENDO':'TX / TRANSMITINDO',center,top+124);
 // Fixed two-line subtitle area; original text and cue times are kept verbatim.
 g.fillStyle='#192a25';g.fillRect(x+16,y+174,width-32,1);g.textAlign='left';g.font='bold 12px "Pulse Serif", serif';g.fillStyle='#d8be83';
 const speaker=state.unknown?'SINAL DESCONHECIDO':'PILOTO';g.fillText(speaker+'  /',x+20,y+191);
 const labelWidth=g.measureText(speaker+'  /  ').width;g.font='13px "Pulse Serif", serif';g.fillStyle='#e8efdc';
 const rows=codecWrap(state.words,width-50-labelWidth);rows.forEach((row,i)=>g.fillText(row,x+20+labelWidth,y+191+i*17));
 g.restore();
}

;

/* scripts/ui/hud.js */
'use strict';
const hudState = {score:0, hp:5, scoreFlash:0, damageFlash:0, time:0};

function hudPlate(x, y, width, height) {
  g.beginPath();
  g.moveTo(x + 10, y); g.lineTo(x + width - 10, y);
  g.lineTo(x + width, y + 9); g.lineTo(x + width - 6, y + height - 6);
  g.lineTo(x + width - 16, y + height); g.lineTo(x + 5, y + height);
  g.lineTo(x, y + height - 9); g.closePath();
  g.fillStyle = '#130f17ed'; g.fill();
  g.strokeStyle = '#8e704b'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#d9b981';
  g.fillRect(x + 13, y + 3, width - 29, 1);
  for (const rivetX of [x + 8, x + width - 12]) {
    g.fillStyle = '#6b5038'; g.fillRect(rivetX, y + 10, 3, 3);
    g.fillStyle = '#c6a878'; g.fillRect(rivetX, y + 10, 1, 1);
  }
}

function drawHud(context=g) {
  const g=context;
  const time = audio.currentTime;
  const dt = Math.max(0, Math.min(.1, time - hudState.time));
  if (score < hudState.score || time < hudState.time) {
    hudState.scoreFlash = hudState.damageFlash = 0;
  }
  if (score > hudState.score + 10) hudState.scoreFlash = .18;
  if (hp < hudState.hp) hudState.damageFlash = .65;
  hudState.score = score; hudState.hp = hp; hudState.time = time;
  hudState.scoreFlash = Math.max(0, hudState.scoreFlash - dt);
  hudState.damageFlash = Math.max(0, hudState.damageFlash - dt);
  g.save();
  g.globalAlpha = 1; g.textBaseline = 'middle'; g.textAlign = 'left';
  hudPlate(12, 8, 276, 62);
  hudPlate(358, 8, 244, 46);
  hudPlate(696, 8, 252, 62);
  g.font = 'bold 12px "Pulse Serif", serif'; g.fillStyle = '#dfc59a';
  g.fillText('CASCO', 30, 28);
  g.fillText('PULSO', 30, 51);
  for (let i = 0; i < 5; i++) {
    const x = 91 + i * 35;
    g.beginPath(); g.moveTo(x + 5, 20); g.lineTo(x + 33, 20);
    g.lineTo(x + 28, 35); g.lineTo(x, 35); g.closePath();
    const lostSegment = i === hp && hudState.damageFlash > 0 && Math.floor(time * 16) % 2 === 0;
    g.fillStyle = i < hp ? '#cb493a' : lostSegment ? '#ffb99a' : '#32272b'; g.fill();
    g.strokeStyle = '#735246'; g.lineWidth = 1; g.stroke();
    if (i < hp) { g.fillStyle = '#f78760'; g.fillRect(x + 6, 22, 23, 2); }
  }
  const pulse = Math.max(0, Math.min(1, 1 - cooldown / 8));
  g.fillStyle = '#34292a'; g.fillRect(91, 44, 173, 12);
  g.fillStyle = cooldown > 0 ? '#ae7b38' : '#e5b65f';
  g.fillRect(92, 45, Math.round(171 * pulse), 10);
  g.fillStyle = '#f9dfa4'; g.fillRect(92, 45, Math.round(171 * pulse), 2);
  g.font = 'bold 10px Georgia, serif'; g.textAlign = 'center';
  g.fillStyle = cooldown > 0 ? '#f6e0b3' : '#302019';
  g.fillText(cooldown > 0 ? Math.ceil(cooldown) + ' s' : 'PRONTO', 178, 51);
  g.font = 'bold 12px "Pulse Serif", serif'; g.fillStyle = '#d6b478';
  g.fillText('PONTOS', 409, 31);
  g.font = 'bold 23px Georgia, serif'; g.textAlign = 'right';
  g.fillStyle = hudState.scoreFlash > 0 ? '#fff5d3' : '#f0dfbc';
  g.fillText(Math.floor(score).toLocaleString('pt-BR'), 583, 31);
  g.font = 'bold 12px "Pulse Serif", serif'; g.textAlign = 'left';
  g.fillStyle = '#d6b478'; g.fillText('TEMPO', 714, 27);
  g.textAlign = 'right'; g.fillStyle = '#f0dfbc'; g.font = 'bold 20px Georgia, serif';
  g.fillText(fmt(time), 929, 27);
  g.font = '12px "Pulse Serif", serif'; g.fillStyle = '#c4ae8a';
  const phaseName = bossMode ? 'SINGULARIDADE' : names[(level - 1) % names.length];
  g.fillText(phaseName, 929, 51);
  g.textAlign = 'left'; g.font = '10px "Pulse Serif", serif';
  g.fillStyle = '#a89173';
  g.fillText(automaticFire ? 'TIRO AUTO · T' : 'TIRO MANUAL · F / T', 30, 83);
  g.restore();
}

;

/* scripts/cinematics/launch.js */
'use strict';
const launchFrames = Array.from({length:24}, (_, index) =>
  loadArt('art/cinematics/launch/' + String(index + 1).padStart(3, '0') + '.png'));
const launchReady = Promise.all(launchFrames.map(image => image.decode()));
launchReady.catch(() => {});
const launchFrameDurations = [.32,.32,.36,.3,.3,.4,
  .28,.28,.28,.28,.28,.28,.28,.28,.28,.28,
  .35,.4,.4,.4,.4,.45,.45,.65];
const launchFrameEnds = [];
let launchSceneDuration = 0;
for (const duration of launchFrameDurations) {
  launchSceneDuration += duration;
  launchFrameEnds.push(launchSceneDuration);
}
const launchDuration = launchSceneDuration + .6;
const launchCanvas = $('launchScene');
const launchContext = launchCanvas.getContext('2d');
let cancelLaunch = null;
function renderLaunch(time) {
  const frame = launchFrameEnds.findIndex(end => time < end);
  const index = frame < 0 ? launchFrames.length - 1 : frame;
  launchContext.imageSmoothingEnabled = false;
  launchContext.drawImage(launchFrames[index], 0, 0, 960, 480);
  const fadeIn = Math.max(0, 1 - time / .2);
  const fadeOut = Math.max(0, Math.min(1, (time - launchSceneDuration) / .6));
  launchContext.fillStyle = 'rgba(0,0,0,' + Math.max(fadeIn, fadeOut) + ')';
  launchContext.fillRect(0, 0, 960, 480);
}

function launchSound(frequency, duration, type, volume) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(25, frequency * .48), ctx.currentTime + duration);
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(volume * audio.volume, ctx.currentTime + .025);
  gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + duration);
  oscillator.connect(gain); gain.connect(ctx.destination);
  oscillator.start(); oscillator.stop(ctx.currentTime + duration + .03);
  return oscillator;
}

async function playLaunchFilm() {
  await launchReady;
  launchCanvas.hidden = false;
  $('overlay').inert = true;
  menuPage = 'launch';
  return new Promise(resolve => {
    let request, previous = performance.now(), elapsed = 0, nextSound = 0;
    const sounds = [[launchFrameEnds[2],780,.12,'square',.035],
      [launchFrameEnds[3],180,.55,'triangle',.09],
      [launchFrameEnds[15],160,.6,'triangle',.09],
      [launchFrameEnds[17],220,.6,'triangle',.07],
      [launchFrameEnds[19]-.05,920,.08,'square',.03],
      [launchFrameEnds[19],65,.7,'sawtooth',.045],
      [launchFrameEnds[21],95,1.05,'sawtooth',.055]];
    const voices = [];
    function finish() {
      cancelAnimationFrame(request);
      voices.forEach(voice => { try { voice.stop(); } catch {} });
      document.removeEventListener('visibilitychange', visibility);
      cancelLaunch = null;
      resolve();
    }
    function visibility() { previous = performance.now(); }
    document.addEventListener('visibilitychange', visibility);
    cancelLaunch = finish;
    function frame(now) {
      if (!document.hidden) {
        elapsed += Math.min(.05, (now - previous) / 1000);
        while (nextSound < sounds.length && elapsed >= sounds[nextSound][0]) {
          const [, frequency, duration, type, volume] = sounds[nextSound++];
          voices.push(launchSound(frequency, duration, type, volume));
        }
        renderLaunch(Math.min(elapsed, launchDuration));
      }
      previous = now;
      if (elapsed >= launchDuration) finish();
      else request = requestAnimationFrame(frame);
    }
    request = requestAnimationFrame(frame);
  });
}

;

/* scripts/ui/phase-tools.js */
'use strict';
const phasePoints = [
  [0, 'FASE 1 · PORTADORA'], [32, 'FASE 2 · ASTEROIDES'],
  [64, 'FASE 3 · INTERFERÊNCIA'], [71, 'COMUNICAÇÃO · CONEXÃO'], [72, 'CODEC · PILOTO'], [82, 'CODEC · SINAL DESCONHECIDO'], [94, 'CODEC · PILOTO'], [96, 'FASE 4 · RESSONÂNCIA'], [100, 'CODEC · AVISO'], [109.4, 'COMUNICAÇÃO · ENCERRAMENTO'],
  [112, 'CENTOPEIAS'], [128, 'FASE 5 · HIPERESPAÇO'],
  [160, 'ENTRADA DA SINGULARIDADE'], [167, 'DROP · SERAFIM'],
  [175, 'COMBATE · SERAFIM'], [210, 'TRANSFORMAÇÃO · SERAFIM'], [225, 'ASCENSÃO EM CURSO'], [240, 'SERAFIM ASCENDIDO'], [240.39, 'TESTE · COROA DE PENAS'], [246.79, 'TESTE · JULGAMENTO DUPLO'], [253.19, 'TESTE · RELICÁRIOS EM ÓRBITA'], [259.59, 'TESTE · PULSO DA ASCENSÃO'], [265.99, 'COMBINAÇÕES · PRESSÃO 3×'], [304, 'FIM DA SINGULARIDADE']
];
for (let time = 320; time < 933; time += 32) {
  phasePoints.push([time, 'SETOR ' + (1 + Math.floor(time / 32))]);
}
for (const [time, name] of phasePoints) {
  const option = document.createElement('option');
  option.value = time; option.textContent = fmt(time) + ' · ' + name;
  $('phaseSelect').appendChild(option);
}
async function jumpToPhase(target) {
  if (openingGame || seekingPhase) return;
  seekingPhase = true;
  const resume = playing;
  playing = false; audio.pause(); stopShotSound(); stopRadio();
  keys = {}; pointer = null;
  $('phaseGo').disabled = $('nextPhase').disabled = true;
  try {
    initAudio();
    await ctx.resume();
    if (!Number.isFinite(audio.duration)) {
      await new Promise((resolve, reject) => {
        function cleanup() {
          audio.removeEventListener('loadedmetadata', ready);
          audio.removeEventListener('error', fail);
        }
        function ready() { cleanup(); resolve(); }
        function fail() { cleanup(); reject(new Error('Música indisponível')); }
        audio.addEventListener('loadedmetadata', ready, {once:true});
        audio.addEventListener('error', fail, {once:true});
        audio.load();
      });
    }
    const destination = Math.max(0, Math.min(Number(target), audio.duration - .1));
    reset();
    audio.currentTime = destination;
    if (audio.seeking) {
      await new Promise((resolve, reject) => {
        function cleanup() {
          audio.removeEventListener('seeked', ready);
          audio.removeEventListener('error', fail);
        }
        function ready() { cleanup(); resolve(); }
        function fail() { cleanup(); reject(new Error('Falha ao avançar música')); }
        audio.addEventListener('seeked', ready, {once:true});
        audio.addEventListener('error', fail, {once:true});
      });
    }
    level = destination >= BOSS_START && destination < BOSS_END ? 6 : 1 + Math.floor(destination / 32);
    entryPulseDone = destination >= HYPERSPACE_START;
    bossMode = bossWasActive = destination >= BOSS_START && destination < BOSS_END;
    started = true;
    $('clock').textContent = fmt(destination) + ' / ' + fmt(audio.duration);
    $('progress').style.width = destination / audio.duration * 100 + '%';
    updateRadio();
    draw();
    if (resume) {
      await audio.play();
      showPlaying(); last = performance.now(); playing = true;
    } else showMenu('pause');
  } catch {
    showMenu('pause');
    $('desc').textContent = 'Não foi possível acessar esse ponto da música. Tente novamente.';
  } finally {
    seekingPhase = false;
    $('phaseGo').disabled = $('nextPhase').disabled = false;
  }
}
$('phaseGo').onclick = () => jumpToPhase($('phaseSelect').value);
$('nextPhase').onclick = () => jumpToPhase(
  phasePoints.find(([time]) => time > audio.currentTime + .2)?.[0] || 0);
$('timeline').onclick = event => {
  if (event.target.closest('button')) return;
  const rect = $('timeline').getBoundingClientRect();
  jumpToPhase((event.clientX - rect.left) / rect.width * (audio.duration || 933));
};
for (const [time, name] of phasePoints) {
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'sector-tick';
  button.style.left = time / 933 * 100 + '%';
  button.title = fmt(time) + ' · ' + name;
  button.setAttribute('aria-label', button.title);
  button.onclick = () => jumpToPhase(time);
  $('timeline').appendChild(button);
}

;

/* scripts/bootstrap.js */
window.PulseMenu.ready();

;