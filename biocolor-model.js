/* Pigment-aware visual model, NOT measured composition or calibrated Rf values.
 * Weights and retention parameters are teaching assumptions, not food measurements.
 * Different mobile-phase scenarios are needed for lipid- and water-soluble pigments.
 */
(() => {
'use strict';
const pigments={
 chlorophyllB:{name:'Clorofila b · verde amarillento',color:'#819c35',rf:.32},
 chlorophyllA:{name:'Clorofila a · verde azulado',color:'#187b53',rf:.54},
 xanthophyll:{name:'Xantofilas · amarillo',color:'#e2bd29',rf:.72},
 carotene:{name:'Carotenos · naranja',color:'#ed8920',rf:.92},
 alphaCarotene:{name:'Fracción de carotenos · amarillo naranja',color:'#eaa12c',rf:.86},
 lycopene:{name:'Fracción de licopeno · rojo anaranjado',color:'#d84b2e',rf:.82},
 cryptoxanthin:{name:'Fracción de xantofilas · naranja dorado',color:'#e9a530',rf:.65},
 anthocyaninRed:{name:'Antocianinas · rojo rosado',color:'#cd3156',rf:.34},
 anthocyaninPurple:{name:'Antocianinas · rojo violáceo',color:'#8f326e',rf:.56},
 pelargonidin:{name:'Antocianinas tipo pelargonidina · rojo',color:'#df493c',rf:.50},
 betacyanin:{name:'Betacianinas · rojo violeta',color:'#b12b61',rf:.38},
 betaxanthin:{name:'Betaxantinas · amarillo',color:'#e4b72b',rf:.70}
};
const methods={
 lipid:{title:'Pigmentos liposolubles',description:'Papel de celulosa; escenario de fase móvil predominantemente apolar. Clorofilas y carotenoides.',ph:null},
 anthocyanin:{title:'Antocianinas en medio ácido',description:'Papel de celulosa; escenario de fase móvil polar acidificada (pH ilustrativo 3). Los tonos cambian con el pH.',ph:3},
 betalain:{title:'Betalaínas en medio acuoso',description:'Papel de celulosa; escenario de fase móvil polar acuosa, suavemente ácida (pH ilustrativo 5).',ph:5}
};
const profiles={};
function define(name,method,part,entries,load=1){profiles[name]={method,part,entries,load};}
// Each visual loading is an assumption, not a concentration ratio.
function green(name,part,weights,load=1){define(name,'lipid',part,
 ['chlorophyllB','chlorophyllA','xanthophyll','carotene'].map((id,i)=>[id,weights[i]]),load);}
green('Espinaca','Hoja verde fresca',[.34,1,.15,.09]);
// Reference group ratios: Priyadarshi et al. (2016), Vulgare alef foliage:
// Chl a 8.23, Chl b 2.74, total carotenoids 1.49, all reported in the same units.
// The 70:30 split of carotenoids is a visual assumption, NOT a result from that study.
const cilantroCarotenoids=1.49/8.23;
green('Cilantro','Hoja verde fresca',[2.74/8.23,1,cilantroCarotenoids*.7,cilantroCarotenoids*.3],.9);
green('Acelga','Limbo verde, sin penca roja',[.36,1,.14,.08]);
green('Lechuga','Hoja verde, no variedad roja',[.34,1,.15,.07],.62);
green('Perejil','Hoja verde fresca',[.35,1,.16,.10]);
green('Nopal','Tejido verde del tallo',[.34,1,.16,.08],.72);
green('Brócoli','Inflorescencia verde',[.33,1,.18,.10],.82);
green('Chile poblano','Pared de fruto verde inmaduro',[.33,1,.16,.08],.83);
green('Calabacita','Cáscara verde',[.32,1,.17,.07],.65);
green('Pepino','Cáscara verde, sin pulpa pálida',[.33,1,.14,.06],.65);
green('Aguacate','Pulpa verde próxima a la cáscara',[.23,.90,.40,.08],.52);
green('Manzana verde','Cáscara verde',[.28,.82,.25,.06],.45);
green('Pera','Cáscara verde',[.25,.70,.34,.05],.42);
green('Limón','Cáscara verde, no amarilla',[.32,1,.18,.07],.64);
green('Guayaba','Cáscara verde, no pulpa rosada',[.25,.80,.34,.08],.50);
define('Zanahoria','lipid','Raíz naranja', [['xanthophyll',.10],['alphaCarotene',.43],['carotene',1]]);
define('Mango','lipid','Pulpa amarilla naranja madura', [['cryptoxanthin',.45],['xanthophyll',.22],['carotene',1]],.90);
define('Papaya','lipid','Pulpa naranja madura, variedad sin predominio rojo', [['cryptoxanthin',1],['carotene',.65]],.85);
define('Jitomate','lipid','Pared de fruto rojo maduro', [['xanthophyll',.10],['lycopene',1],['carotene',.22]]);
define('Betabel','betalain','Raíz roja', [['betacyanin',1],['betaxanthin',.24]]);
define('Tuna','betalain','Pulpa de variedad roja', [['betacyanin',1],['betaxanthin',.36]],.85);
define('Col morada','anthocyanin','Hoja morada; extracto acidificado', [['anthocyaninRed',.66],['anthocyaninPurple',1]],.95);
define('Fresa','anthocyanin','Tejido de fruto rojo maduro', [['anthocyaninRed',.20],['pelargonidin',1]],.85);
define('Uva','anthocyanin','Cáscara de uva morada; extracto acidificado', [['anthocyaninRed',.42],['anthocyaninPurple',1]],.90);

const toLinear=x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4);
const toSRGB=x=>x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055;
function channels(hex){return [1,3,5].map(i=>toLinear(parseInt(hex.slice(i,i+2),16)/255));}
function extractColor(bands,load){
 // RGB absorption analogue: sum optical depths instead of averaging light colors.
 // Spectra, molar absorptivity and measured concentrations are unavailable here.
 const sum=bands.reduce((s,b)=>s+b.weight,0),paper=channels('#f5f1e5');
 const rgb=paper.map((base,c)=>base*Math.exp(-bands.reduce((s,b)=>s+b.weight/sum*-Math.log(Math.max(channels(b.color)[c],.025)),0)*1.6*load));
 return '#'+rgb.map(v=>Math.round(Math.max(0,Math.min(1,toSRGB(v)))*255).toString(16).padStart(2,'0')).join('');
}
window.BIO_MODEL_VERSION='2026.11.23-textura3';
window.BIO_CHROMATOGRAPHY={originY:1.18,unitsPerCm:.16,paperBottomY:1.06,paperHeight:1.95,maxBands:4,textureWidth:256,textureHeight:900};
const smoothstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const paperRGB=channels('#f5f1e5');
const sRGB8=new Uint8ClampedArray(65536);
for(let i=0;i<sRGB8.length;i++)sRGB8[i]=Math.round(toSRGB(i/65535)*255);
// Deterministic fibre-scale irregularity: fixed to the paper, never flickering.
function noise1(x,seed){
 const hash=n=>{const v=Math.sin(n*127.1+seed*311.7)*43758.5453;return v-Math.floor(v);};
 const i=Math.floor(x),t=x-i,a=hash(i),b=hash(i+1);return a+(b-a)*t*t*(3-2*t);
}
const columnCache=new Map();
function paperColumns(width,count){
 const key=width+':'+count;if(columnCache.has(key))return columnCache.get(key);
 const columns=[];
 for(let x=0;x<count;x++){
  const u=(x+.5)/count;
  const edge=smoothstep(.005,.035,u)*(1-smoothstep(.965,.995,u));
  columns.push({u,edge,wetWave:(noise1(u*30,21)-.5)*.07,
   bands:Array.from({length:4},(_,i)=>({
    wave:(noise1(u*12,7+i*9)-.5)*.10+(noise1(u*49,19+i*3)-.5)*.075+Math.sin(u*7+i)*.025,
    width:.90+.20*noise1(u*16,5+i),loading:.88+.24*noise1(u*27,13+i*7)
   }))});
 }
 // Keep lateral distortions centred around the stated Rf, rather than moving a band.
 for(let i=0;i<4;i++){const mean=columns.reduce((sum,c)=>sum+c.bands[i].wave,0)/count;for(const c of columns)c.bands[i].wave-=mean;}
 columnCache.set(key,columns);return columns;
}
// Shared production/audit raster. Broader zones, uneven capillary edges, grain and
// downward staining imitate the supplied photograph without copying its pigment colours.
window.renderBioChromatogram=function(profile,frontCm,progress,width=256,height=900){
 if(!Number.isFinite(frontCm)||frontCm<=0||frontCm>10||!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('Frente o progreso fuera del modelo');
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<2||height<2||width>4096||height>4096)throw new RangeError('Tamaño de textura inválido');
 const geom=window.BIO_CHROMATOGRAPHY,front=frontCm*progress;
 const originOffset=(geom.originY-geom.paperBottomY)/geom.unitsPerCm,heightCm=geom.paperHeight/geom.unitsPerCm;
 const total=profile.bands.reduce((sum,b)=>sum+b.weight,0);
 if(!Number.isFinite(profile.load)||profile.load<=0||!Number.isFinite(total)||total<=0||profile.bands.length>geom.maxBands)throw new RangeError('Perfil de pigmentos inválido');
 const prepared=profile.bands.map(b=>({center:front*b.rf,
  sigma:Math.sqrt(.11*.11+b.dispersion*3.2*front*b.rf),
  absorption:channels(b.color).map(c=>-Math.log(Math.max(c,.025))),weight:b.weight
 }));
 const pixels=new Uint8ClampedArray(width*height*4),count=Math.min(width,96),columns=paperColumns(width,count);
 const rowColors=new Uint8ClampedArray(count*3),growth=Math.sqrt(progress);
 const paperLoad=profile.paperLoad??2.6;
 for(let py=0;py<height;py++){
  const y=(1-py/(height-1))*heightCm-originOffset;
  for(let x=0;x<count;x++){
   const column=columns[x],optical=[0,0,0];
   const wet=progress===0?1:1-smoothstep(Math.max(front,.30)+Math.min(0,column.wetWave*growth),Math.max(front,.30)+.025,y);
   for(let i=0;i<prepared.length;i++){
    const b=prepared[i],shape=column.bands[i];
    const sigma=b.sigma*(1+(shape.width-1)*growth);
    const d=y-b.center-shape.wave*growth-.075*sigma*progress;
    const gaussian=Math.exp(-.5*(d/sigma)**2),zone=Math.exp(-.5*(d/sigma)**4);
    const core=gaussian*(1-progress)+zone*progress;
    const tail=Math.exp(-Math.abs(d)/(sigma*.95))*(1-smoothstep(-sigma*.35,sigma*.35,d));
    const tailFraction=.16*progress;
    const density=((1-tailFraction)*core+tailFraction*tail)/(1-tailFraction/2)*.11/sigma;
    const amount=1.6*paperLoad*profile.load*b.weight/total*density*column.edge*wet*(1+(shape.loading-1)*growth);
    for(let c=0;c<3;c++)optical[c]+=b.absorption[c]*amount;
   }
   for(let c=0;c<3;c++)rowColors[x*3+c]=sRGB8[Math.round(paperRGB[c]*Math.exp(-optical[c])*65535)];
  }
  for(let px=0;px<width;px++){
   const column=Math.min(count-1,Math.floor(px/width*count));
   let seed=Math.imul(px+1,374761393)^Math.imul(py+1,668265263);
   seed=Math.imul(seed^(seed>>>13),1274126177);seed^=seed>>>16;
   const grain=(seed>>>0)/4294967295;
   const fibres=.98+.02*grain;
   const offset=4*(py*width+px);
   for(let c=0;c<3;c++)pixels[offset+c]=Math.round(rowColors[column*3+c]*fibres);
   pixels[offset+3]=255;
  }
 }
 return pixels;
};
window.bioDepositedColor=profile=>extractColor(profile.bands,profile.load*(profile.paperLoad??2.6));
window.BIO_PIGMENTS=pigments;
window.BIO_SAMPLE_PROFILES=profiles;
window.bioPaletteFor=function(name){
 const p=profiles[name];if(!p)throw new Error('Falta perfil de pigmentos: '+name);
 const method=methods[p.method];
 const bands=p.entries.map(([id,weight])=>{
  const pigment=pigments[id];
  // Rf = 1 / (1 + k); k is a chosen effective retention, not a measured constant.
  const retention=(1-pigment.rf)/pigment.rf;
  return {id,name:pigment.name,color:pigment.color,weight,rf:+(1/(1+retention)).toFixed(3),retention,dispersion:.008};
 }).sort((a,b)=>a.rf-b.rf);
 return {title:method.title,note:p.part+'. '+method.description+' Rf e intensidades son parámetros del modelo; no mediciones ni predicciones experimentales.',
  evidenceBasis:name==='Cilantro'?'La proporción entre grupos se orienta por un estudio de cilantro; el reparto entre carotenoides es supuesto. Los Rf no son valores experimentales.':'Las familias de pigmentos son orientativas. Su reparto, intensidad, forma y Rf son supuestos didácticos; no se han validado cuantitativamente para esta muestra.',method:p.method,part:p.part,ph:method.ph,load:p.load,paperLoad:2.6,bands,colors:bands.map(b=>b.color),names:bands.map(b=>b.name),extractColor:extractColor(bands,p.load)};
};
window.BIO_PIGMENT_SOURCES=[
 ['Cilantro: clorofilas y carotenoides · estudio de dos variedades','https://pmc.ncbi.nlm.nih.gov/articles/PMC4984701/'],
 ['Carotenoides de hierbas, incluido cilantro · estudio','https://pubmed.ncbi.nlm.nih.gov/20443063/'],
 ['Purdue University · separación de pigmentos en papel','https://www.chem.purdue.edu/teacher/table_of_contents/UVVUS/UVVIS.Plant%20Pigments_CH.pdf'],
 ['Carotenoides de zanahoria, mango, papaya y jitomate · estudio','https://pubmed.ncbi.nlm.nih.gov/22980866/'],
 ['Antocianinas de fresa · estudio','https://pubmed.ncbi.nlm.nih.gov/15231416/'],
 ['Extracción de betacianinas de betabel · estudio','https://academic.oup.com/ijfst/article/44/12/2464/7865374']
];
})();
