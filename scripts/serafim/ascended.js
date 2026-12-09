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
