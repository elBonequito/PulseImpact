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
