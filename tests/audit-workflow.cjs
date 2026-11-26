'use strict';
// Internal state/geometry/texture test. DOM and GPU submission are simulated;
// real Three.js objects and the production pixel renderer are used.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.join(__dirname,'..'),THREE=require(path.join(root,'vendor/three.min.js'));
const ids=new Map(),events=new Map(),canvases=[],observers=[];
let sampleButtons=[],filterButtons=[],time=0,nextFrame;
class Element{
 set value(value){this._value=String(value);}get value(){return this._value??'';}
 constructor(tag='DIV'){this.tagName=tag.toUpperCase();this.dataset={};this.style={};this.children=[];this.value='';this.hidden=false;this.open=false;this._html='';this.classList={add(){},remove(){},toggle(){}};}
 set innerHTML(value){
  this._html=value;
  for(const match of value.matchAll(/<([a-z0-9]+)\b([^>]*)>/gi)){
   const attrs=match[2],id=/\bid="([^"]+)"/.exec(attrs),sample=/\bdata-sample="([^"]+)"/.exec(attrs),filter=/\bdata-filter="([^"]+)"/.exec(attrs);
   if(id||sample||filter){const e=new Element(match[1]);if(id){e.id=id[1];ids.set(e.id,e);}if(sample)e.dataset.sample=sample[1];if(filter)e.dataset.filter=filter[1];}
  }
  if(value.includes('data-sample='))sampleButtons=Array.from(value.matchAll(/data-sample="([^"]+)"/g),m=>{const e=new Element('button');e.dataset.sample=m[1];return e;});
  if(value.includes('data-filter='))filterButtons=Array.from(value.matchAll(/data-filter="([^"]+)"/g),m=>{const e=new Element('button');e.dataset.filter=m[1];return e;});
 }
 get innerHTML(){return this._html;}
 querySelector(selector){return selector==='span'?(this.span??=new Element('span')):document.querySelector(selector);}
 querySelectorAll(selector){return document.querySelectorAll(selector);}
 append(...children){this.children.push(...children);}
 replaceChildren(...children){this.children=children;}
 addEventListener(name,callback){this['on'+name]=callback;}
 setAttribute(name,value){this[name]=value;}
 showModal(){this.open=true;for(const callback of observers)callback();}
 close(){this.open=false;for(const callback of observers)callback();}
 focus(){document.activeElement=this;}
}
class Canvas extends Element{
 constructor(){super('canvas');canvases.push(this);this.width=1;this.height=1;}
 getContext(){
  const canvas=this;
  return new Proxy({putImageData(image){canvas.lastPixels=new Uint8ClampedArray(image.data);},drawImage(source){canvas.lastPixels=new Uint8ClampedArray(source.lastPixels);},createLinearGradient(){return {addColorStop(){}};}},{get(target,key){return key in target?target[key]:()=>{};}});
 }
}
const panel=new Element(),badge=new Element(),steps=Array.from({length:5},()=>new Element('li'));
const document={body:new Element('body'),activeElement:new Element('body'),hidden:false,
 createElement:tag=>tag==='canvas'?new Canvas():new Element(tag),
 querySelector(selector){
  if(selector==='.panel')return panel;if(selector==='.badge')return badge;
  if(selector==='dialog[open]')return Array.from(ids.values()).find(e=>e.tagName==='DIALOG'&&e.open)||null;
  return selector.startsWith('#')?ids.get(selector.slice(1))||null:null;
 },
 querySelectorAll(selector){if(selector==='#steps li')return steps;if(selector==='[data-sample]')return sampleButtons;if(selector==='[data-filter]')return filterButtons;return [];}
};
new Element().innerHTML=fs.readFileSync(path.join(root,'biocolor.html'),'utf8');
class Renderer{
 constructor(){this.domElement=new Canvas();this.shadowMap={};}
 setPixelRatio(){}setSize(){}render(scene,camera){this.scene=scene;this.camera=camera;}
}
THREE.WebGLRenderer=Renderer;
const ctx={document,THREE,console,innerWidth:1440,innerHeight:900,devicePixelRatio:1,Math,Uint8ClampedArray,
 performance:{now:()=>time},requestAnimationFrame:callback=>{nextFrame=callback;},setTimeout:()=>1,clearTimeout(){},
 ImageData:class{constructor(data,width,height){this.data=data;this.width=width;this.height=height;}},
 MutationObserver:class{constructor(callback){this.callback=callback;}observe(){observers.push(this.callback);}},
 CustomEvent:class{constructor(type,options={}){this.type=type;this.detail=options.detail;}},
 Event:class{constructor(type){this.type=type;}},
 addEventListener(type,callback){if(!events.has(type))events.set(type,[]);events.get(type).push(callback);},
 dispatchEvent(event){for(const callback of events.get(event.type)||[])callback(event);},
 localStorage:{getItem(){return null;},setItem(){}}
};
ctx.window=ctx;vm.createContext(ctx);
for(const name of ['biocolor-guide.js','biocolor-model.js','biocolor-specimens.js','biocolor-evidence-data.js'])vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),ctx,{filename:name});
global.window={};require(path.join(root,'biocolor-model.js'));Object.assign(ctx,global.window);
let app=fs.readFileSync(path.join(root,'biocolor.js'),'utf8');
// Shorten only the two animation durations to exercise all 24 workflows quickly.
app=app.replace('mixing=4.5;mixElapsed=0','mixing=.1;mixElapsed=0').replace('mixElapsed/4.5','mixElapsed/.1').replace('progress+dt/9','progress+dt/.1');
let state=-1;ctx.addEventListener('biocolor-state',event=>{state=event.detail;});
const end=app.lastIndexOf('})();');
app=app.slice(0,end)+`window.__flameAudit={move(x,z){player.position.set(x,-.84,z);},choose:chooseFlameSample,act:flameAction,light:lightFlame,rainbow:rainbowAction,stir:stirRainbow,wash:washFlameRod,samples:flameSamples,state(){return {loaded:flameLoaded,selected:flameSample,lit:flameLit,rainbowLit,testing:!!flameTest,rodHeld,rodInBowl,dirty:flameDirty,flameColor:flameVisual.userData.material.uniforms.color.value.getHexString(),rainbowColor:rainbowFlame.userData.material.uniforms.color.value.getHexString(),rainbowLevel:rainbowColorLevel};}};`+app.slice(end);
vm.runInContext(app,ctx,{filename:'biocolor.js'});
vm.runInContext(fs.readFileSync(path.join(root,'biocolor-calculator.js'),'utf8'),ctx,{filename:'biocolor-calculator.js'});events.get('DOMContentLoaded').at(-1)();
function click(id){const element=ids.get(id);assert(element&&typeof element.onclick==='function','Control sin acción: '+id);element.onclick();}
function advanceUntil(expected){for(let n=0;n<10&&state!==expected;n++){time+=50;const callback=nextFrame;assert(callback);callback(time);}assert.equal(state,expected);}
function samePixels(actual,expected,label){
 assert(actual&&expected,label+': falta la imagen');assert.equal(actual.length,expected.length,label+': tamaño diferente');
 const first=actual.findIndex((value,i)=>value!==expected[i]);
 assert.equal(first,-1,label+': primer píxel diferente en '+first+' ('+actual[first]+' / '+expected[first]+')');
}
for(const sample of ctx.BIO_SAMPLES){
 const button=sampleButtons.find(b=>b.dataset.sample===sample.name);assert(button);button.onclick();
 assert.equal(ctx.BIO_CURRENT_CASE.sample,sample.name);
 const profile=ctx.bioPaletteFor(sample.name);
 const canvas=canvases.find(c=>c.width===ctx.BIO_CHROMATOGRAPHY.textureWidth&&c.height===ctx.BIO_CHROMATOGRAPHY.textureHeight);assert(canvas);
 click('next');assert.equal(state,1);click('grind');advanceUntil(2);click('run');advanceUntil(3);
 const completed=ctx.BIO_CURRENT_CASE;
 samePixels(canvas.lastPixels,new Uint8ClampedArray(ctx.renderBioChromatogram(profile,completed.front,1,canvas.width,canvas.height)),sample.name+': la tira de la práctica difiere del motor auditado');
 const snapshot=new Uint8ClampedArray(canvas.lastPixels);
 ids.get('bandDistance').textContent=(completed.front*completed.bands[completed.selected].rf).toFixed(3)+' cm';ids.get('frontDistance').textContent=completed.front+' cm';
 click('calculatorButton');click('calcLoad');ids.get('calcBand').value='-1';ids.get('calcFront').value='8';ids.get('calcForm').onsubmit({preventDefault(){}});assert(ids.get('calcUse').disabled);
 click('calcLoad');ids.get('calcForm').onsubmit({preventDefault(){}});assert(!ids.get('calcUse').disabled);click('calcUse');assert.equal(ids.get('rf').value,completed.bands[completed.selected].rf.toFixed(3));
 ids.get('claim').value='evidence';ids.get('publishedClaim').value=ctx.BIO_CASE_FACT?'reference':'missing';
 click('check');assert.equal(state,4);click('hang');assert.equal(state,5);assert(ids.get('report').open);
 const archive=canvases.filter(c=>c!==canvas&&c.lastPixels).at(-1);samePixels(archive.lastPixels,snapshot,sample.name+': el museo cambió el cromatograma');
 assert(ids.get('reportBody').innerHTML.includes(sample.name));
 click('closeReport');click('restart');assert.equal(state,0);
 samePixels(archive.lastPixels,snapshot,sample.name+': reiniciar alteró la tira archivada');
}
// All eight compounds through both actual station state machines.
const f=ctx.__flameAudit;assert.equal(f.samples.length,8);
function frames(n){for(let j=0;j<n;j++){time+=50;const callback=nextFrame;callback(time);}}
for(let i=0;i<8;i++){
 f.move(12,2.7);if(!f.state().rodHeld)f.act();f.choose(i);f.act();assert.equal(f.state().loaded,i);
 if(!f.state().lit)f.light();f.act();assert(f.state().testing);frames(85);assert(!f.state().testing);
 assert.equal(f.state().flameColor,f.samples[i][2].slice(1));
 f.move(6.15,4.45);f.rainbow();assert(f.state().rodInBowl);if(!f.state().rainbowLit)f.light();
 for(let j=0;j<6;j++)f.stir();frames(15);assert(f.state().rainbowLevel>.8);
 if(i===7)assert.equal(f.state().rainbowColor,'65bfff');
 f.rainbow();assert(f.state().rodHeld);f.move(10.95,2.7);f.wash();
 assert.equal(f.state().loaded,null);assert.equal(f.state().selected,null);assert(!f.state().dirty);assert.equal(f.state().flameColor,'65bfff');
}
f.move(12,2.7);f.choose(8);assert.equal(f.state().selected,null);
assert(!app.includes('1-9'));
console.log('PASS: ocho compuestos en ensayo de llama, arcoíris, lavado y selección inválida.');
assert(badge.textContent.includes('TEXTURA NATURAL'));
const result={status:'PASS',samples:ctx.BIO_SAMPLES.length,paths:['selección','extracción','separación','respuesta Rf','museo','reporte','reinicio'],textureMatches:24,archiveMatches:24,flameCompounds:8,flameStations:2,calculatorCases:24,dom:'simulado',gpu:'sin ejecutar',animationDurations:'acortadas solo durante esta prueba'};
fs.mkdirSync(path.join(root,'audit'),{recursive:true});fs.writeFileSync(path.join(root,'audit/workflow-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
