'use strict';
// Run from any folder: node tests/audit-chromatography.cjs
// No browser is used: the production pixel renderer supplies the exact paper textures.
const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib');
const assert=require('assert/strict');
const root=path.join(__dirname,'..'),out=path.join(root,'audit');
fs.mkdirSync(out,{recursive:true});
const context={window:{},addEventListener(){}};vm.createContext(context);
for(const name of ['biocolor-guide.js','biocolor-model.js','biocolor-specimens.js'])vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),context,{filename:name});
// Use the same production module in the host realm for the expensive pixel loops.
// This changes no formula; it avoids VM global-lookup overhead in the raster audit.
global.window={};require(path.join(root,'biocolor-model.js'));Object.assign(context.window,global.window);
const w=context.window,g=w.BIO_CHROMATOGRAPHY;
const samples=w.BIO_SAMPLES;
assert.equal(samples.length,24);
assert.equal(Object.keys(w.BIO_SAMPLE_PROFILES).length,24);
const crcTable=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function crc32(data){let crc=0xffffffff;for(const b of data)crc=crcTable[(crc^b)&255]^(crc>>>8);return (crc^0xffffffff)>>>0;}
function chunk(type,data){const tag=Buffer.from(type),size=Buffer.alloc(4),crc=Buffer.alloc(4);size.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([tag,data])));return Buffer.concat([size,tag,data,crc]);}
function png(width,height,pixels){
 const header=Buffer.alloc(13);header.writeUInt32BE(width,0);header.writeUInt32BE(height,4);header[8]=8;header[9]=6;
 const raw=Buffer.alloc(height*(1+4*width));
 for(let y=0;y<height;y++)Buffer.from(pixels.buffer,pixels.byteOffset+y*width*4,width*4).copy(raw,y*(1+4*width)+1);
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
function cmAtRow(py,height){return (1-py/(height-1))*g.paperHeight/g.unitsPerCm-(g.originY-g.paperBottomY)/g.unitsPerCm;}
function darkness(pixels,width,py){const i=4*(py*width+Math.floor(width/2));return (1-pixels[i]/245)+(1-pixels[i+1]/241)+(1-pixels[i+2]/229);}
function bandCenterCm(pixels,width,height,blank){
 // Weak bands have multiple equally dark 8-bit pixels. Measure the center of
 // optical density across the band, subtracting the exact uncoloured paper.
 let amount=0,moment=0;
 for(let y=0;y<height;y++)for(let x=Math.floor(width*.25);x<width*.75;x++){
  const offset=4*(y*width+x);let density=0;
  for(let c=0;c<3;c++)density+=Math.max(0,Math.log(blank[offset+c]/Math.max(1,pixels[offset+c])));
  moment+=density*cmAtRow(y,height);amount+=density;
 }
 assert(amount>0,'Banda sin señal visible');return moment/amount;
}
function greenSignal(pixels){let green=0,warm=0;for(let i=0;i<pixels.length;i+=4){const d=pixels[i+1]/241-pixels[i]/245;green+=Math.max(0,d);warm+=Math.max(0,-d);}return green/(green+warm);}
const expected={
 Espinaca:'green',Cilantro:'green',Acelga:'green',Lechuga:'green',Perejil:'green',Nopal:'green','Brócoli':'green','Chile poblano':'green',Calabacita:'green',Pepino:'green',Aguacate:'green','Manzana verde':'green',Pera:'green','Limón':'green',Guayaba:'green',
 Zanahoria:'orange',Mango:'orange',Papaya:'orange',Jitomate:'red',Betabel:'betalain',Tuna:'betalain','Col morada':'anthocyanin',Fresa:'anthocyanin',Uva:'anthocyanin'
};
const results=[];let runs=0,frames=0,bandPeaks=0,maxCenterError=0;
const blank=w.renderBioChromatogram({...w.bioPaletteFor('Cilantro'),load:1e-12},8,1,48,700);
const blankFrame=w.renderBioChromatogram({...w.bioPaletteFor('Cilantro'),load:1e-12},8,1,48,256);
const before=Date.now();
for(const [index,sample] of samples.entries()){
 const p=w.bioPaletteFor(sample.name),family=expected[sample.name];
 assert(p.bands.length>0&&p.bands.length<=4);assert.match(p.extractColor,/^#[0-9a-f]{6}$/);assert(p.part&&p.evidenceBasis); 
 for(const b of p.bands){assert(b.weight>0&&b.rf>0&&b.rf<1&&b.dispersion>0);assert(Math.abs(b.rf-1/(1+b.retention))<1e-12);}
 const chlorophyll=p.bands.filter(b=>b.id.startsWith('chlorophyll')).reduce((sum,b)=>sum+b.weight,0);
 const total=p.bands.reduce((sum,b)=>sum+b.weight,0);
 if(family==='green'){
  assert(chlorophyll/total>.65,sample.name+': no predominan las clorofilas del perfil');
  const r=parseInt(p.extractColor.slice(1,3),16),green=parseInt(p.extractColor.slice(3,5),16),b=parseInt(p.extractColor.slice(5),16);
  assert(green>r&&green>b,sample.name+': el extracto perdió su predominio verde');
 }else assert.equal(chlorophyll,0,sample.name+': aparecieron clorofilas no previstas');
 if(family==='betalain')assert(p.bands.every(b=>/^beta(cyanin|xanthin)$/.test(b.id)));
 if(family==='anthocyanin')assert(p.bands.every(b=>/anthocyanin|pelargonidin/.test(b.id)));
 for(let attempt=0;attempt<5;attempt++){
  const e=w.makeBioExercise(index,attempt,p);runs++;
  assert(e.front>=6&&e.front<=10);assert.equal(e.rfs.length,p.bands.length);
  for(const progress of [0,.25,.5,1]){
   const pixels=w.renderBioChromatogram(p,e.front,progress,48,256);frames++;
   assert.equal(pixels.length,48*256*4);
   // Above the front, after the application spot has been wetted, there is only paper.
   if(progress>0){for(let y=0;y<256;y++)if(cmAtRow(y,256)>e.front*progress+.05){const offset=4*(y*48+24);for(let c=0;c<3;c++)assert.equal(pixels[offset+c],blankFrame[offset+c],sample.name+': pigmento sobre el frente');}}
  }
  const bandDistance=e.front*p.bands[e.selected].rf;
  assert(Math.abs(Number((Number(bandDistance.toFixed(3))/e.front).toFixed(3))-e.rfs[e.selected])<=.00051);
  // Isolate each component at its actual contribution; test the location in output pixels.
  for(const band of p.bands){
   const isolated={...p,bands:[band],load:p.load*band.weight/total};
   const pixels=w.renderBioChromatogram(isolated,e.front,1,48,700);
   const error=Math.abs(bandCenterCm(pixels,48,700,blank)-e.front*band.rf);maxCenterError=Math.max(maxCenterError,error);bandPeaks++;
   assert(error<.08,sample.name+': el centro dibujado no coincide con Rf × frente ('+error+')');
  }
 }
 const pixels=w.renderBioChromatogram(p,8,1,g.textureWidth,g.textureHeight);
 const signal=greenSignal(pixels);
 if(family==='green')assert(signal>.70,sample.name+': dominan tonos cálidos en los píxeles '+signal);
 else assert(signal<.15,sample.name+': aparece predominio verde inesperado '+signal);
 const filename=String(index+1).padStart(2,'0')+'.png';fs.writeFileSync(path.join(out,filename),png(g.textureWidth,g.textureHeight,pixels));
 // A -> B -> A must be deterministic: no leftover pigment from a previous specimen.
 w.renderBioChromatogram(w.bioPaletteFor('Fresa'),6,.5,16,64);
 assert.deepEqual(w.renderBioChromatogram(p,8,1,g.textureWidth,g.textureHeight),pixels);
 results.push({sample:sample.name,part:p.part,method:p.method,extract:p.extractColor,dominant:p.bands.reduce((a,b)=>a.weight>b.weight?a:b).name,chlorophyllShare:+(chlorophyll/total).toFixed(4),greenPixelSignal:+signal.toFixed(4),bands:p.bands.map(b=>({id:b.id,color:b.color,rf:b.rf,visualShare:+(b.weight/total).toFixed(4)})),texture:filename});
}
const cilantro=w.bioPaletteFor('Cilantro');
const ca=cilantro.bands.find(b=>b.id==='chlorophyllA').weight,cb=cilantro.bands.find(b=>b.id==='chlorophyllB').weight;
assert(Math.abs(cb/ca-2.74/8.23)<1e-12);
assert(Math.abs(cilantro.bands.filter(b=>!b.id.startsWith('chlorophyll')).reduce((s,b)=>s+b.weight,0)/ca-1.49/8.23)<1e-12);
const initial=w.renderBioChromatogram(cilantro,8,0,101,1001);
const initialRow=Math.round((1-(g.originY-g.paperBottomY)/g.paperHeight)*1000);
const initialOffset=4*(initialRow*101+50);
for(let c=0;c<3;c++)assert(Math.abs(initial[initialOffset+c]-parseInt(w.bioDepositedColor(cilantro).slice(1+2*c,3+2*c),16))<6,'La mancha aplicada no coincide con su carga óptica');
assert.throws(()=>w.renderBioChromatogram(cilantro,0,1));
assert.throws(()=>w.renderBioChromatogram(cilantro,8,NaN));
assert.throws(()=>w.renderBioChromatogram(cilantro,8,1,0,560));
assert.throws(()=>w.bioPaletteFor('Muestra desconocida'));
const html=fs.readFileSync(path.join(root,'biocolor.html'),'utf8');
for(const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)){
 const url=match[1].split('?')[0];if(/^https?:/.test(url))continue;
 assert(fs.existsSync(path.join(root,url)),'Dependencia ausente: '+url);
}
assert(!html.includes('src="biocolor-pigments.js"'),'La página todavía carga el motor viejo');
assert(html.includes('revision4'),'Falta el identificador de versión');
const app=fs.readFileSync(path.join(root,'biocolor.js'),'utf8');
assert(app.includes('window.renderBioChromatogram(chromatographyProfile,exercise.front,progress'),'El laboratorio no usa el motor auditado');
assert(app.includes("drawImage(stainCanvas,0,0)"),'El museo no conserva la misma tira');
assert(!app.includes('material.uniforms.progress'),'Sigue activo el motor anterior');
const summary={version:w.BIO_MODEL_VERSION,samples:results.length,exercises:runs,animationFrames:frames,bandCenterChecks:bandPeaks,maxBandCenterErrorCm:+maxCenterError.toFixed(4),elapsedSeconds:+((Date.now()-before)/1000).toFixed(2),browserValidation:false,status:'PASS',results};
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(summary,null,2));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cards=results.map(r=>`<article><h2>${esc(r.sample)}</h2><p>${esc(r.part)}</p><div class="colors"><span style="background:${r.extract}"></span><b>Extracto</b> ${r.extract}</div><img src="${r.texture}" alt="Textura calculada del papel de ${esc(r.sample)}"><p>${r.bands.map(b=>`${esc(w.BIO_PIGMENTS[b.id].name)}: ${(b.visualShare*100).toFixed(1)} % de carga visual`).join('<br>')}</p></article>`).join('');
fs.writeFileSync(path.join(out,'index.html'),`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Auditoría BioColor v3 · 24 muestras</title><style>body{font:16px system-ui;margin:30px;background:#edf3ee;color:#153429}h1{font-size:30px}header{max-width:1000px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px}article{background:white;padding:20px;border-radius:14px}h2{font-size:20px}article>p{font-size:13px;line-height:1.5}img{display:block;width:120px;height:auto;margin:18px auto}.colors{display:flex;gap:8px;align-items:center;font-size:13px}.colors span{height:28px;width:42px;border-radius:5px}</style><header><h1>BioColor · auditoría de las 24 muestras</h1><p>Versión ${summary.version}. Frente común: 8 cm. Se muestran los píxeles del mismo motor que dibuja el papel 3D; no son capturas del navegador ni mediciones de alimentos reales.</p><p><strong>PASS:</strong> ${runs} ejercicios, ${frames} estados de animación, ${bandPeaks} comprobaciones del centro de banda. Desviación máxima por discretización: ${summary.maxBandCenterErrorCm} cm.</p><p>Los porcentajes son cargas visuales del modelo. El perfil del cilantro usa la proporción clorofilas/carotenoides de una variedad publicada; la distribución entre carotenoides y los demás perfiles son aproximaciones didácticas. El color aislado de una banda puede diferir del extracto mezclado. La visualización completa en WebGL queda pendiente.</p></header><main>${cards}</main></html>`);
console.log(JSON.stringify({...summary,results:undefined},null,2));
