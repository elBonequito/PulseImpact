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
