/* Original procedural sound design. No remote audio or licensed samples. */
(() => {
 'use strict';
 let ctx,master,noiseBuffer,enabled=false,volume=.35,lastStep=0,lastMix=0,lastBubble=0;
 try{enabled=localStorage.getItem('biocolor-sound')==='on';const v=localStorage.getItem('biocolor-volume');if(v!==null&&Number.isFinite(+v))volume=Math.max(0,Math.min(1,+v));}catch{}
 function init(){if(ctx)return;const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ctx=new Audio();master=ctx.createGain();master.gain.value=enabled?volume:0;master.connect(ctx.destination);noiseBuffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;}
 function unlock(){if(!enabled)return;init();if(ctx?.state==='suspended')ctx.resume().catch(()=>{});}
 function ready(){return enabled&&ctx?.state==='running'&&!document.hidden;}
 function tone(freq,duration=.12,amp=.12,delay=0,end=freq){if(!ready())return;const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(master);o.start(t);o.stop(t+duration+.02);o.onended=()=>{o.disconnect();g.disconnect();};}
 function noise(freq,duration,amp){if(!ready())return;const t=ctx.currentTime,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuffer;f.type='bandpass';f.frequency.value=freq;f.Q.value=.7;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random()*.5);s.stop(t+duration+.02);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();};}
 function play(name){if(name==='click')tone(650,.07,.06,0,850);if(name==='collect'){noise(2200,.17,.12);tone(520,.18,.1);}if(name==='start'){tone(440,.16,.1);tone(660,.22,.09,.12);}if(name==='done'){[523,659,784,1047].forEach((f,i)=>tone(f,.32,.12,i*.12));}}
 window.BioAudio={play,update(dt,state){if(!ready())return;const now=ctx.currentTime;if(state.walking&&now-lastStep>.34){lastStep=now;noise(500+Math.random()*180,.11,.17);tone(110,.09,.08,0,65);}if(state.mixing&&now-lastMix>.24){lastMix=now;noise(1200+Math.random()*700,.2,.16);tone(320,.06,.035);}if(state.running&&now-lastBubble>.55){lastBubble=now;tone(300+Math.random()*180,.12,.045,0,850);}}};
 addEventListener('pointerdown',unlock,{capture:true});addEventListener('keydown',unlock,{capture:true});
 addEventListener('visibilitychange',()=>{if(document.hidden&&ctx?.state==='running')ctx.suspend().catch(()=>{});});
 addEventListener('biocolor-complete',()=>play('done'));
 addEventListener('biocolor-state',e=>{if(e.detail===1)play('collect');});
 addEventListener('DOMContentLoaded',()=>{const toggle=document.querySelector('#sound'),slider=document.querySelector('#soundVolume');slider.value=Math.round(volume*100);function sync(){toggle.textContent=enabled?'Sonido: activado':'Activar sonido';toggle.setAttribute('aria-pressed',String(enabled));if(master)master.gain.setTargetAtTime(enabled?volume:0,ctx.currentTime,.025);}
 toggle.onclick=()=>{enabled=!enabled;unlock();sync();try{localStorage.setItem('biocolor-sound',enabled?'on':'off');}catch{}if(enabled)play('start');};slider.oninput=()=>{volume=Number(slider.value)/100;sync();try{localStorage.setItem('biocolor-volume',String(volume));}catch{}};document.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('#sound'))play('click');});sync();});
})();
