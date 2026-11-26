// Optional atlas export; requires sharp (available in the Codex primary runtime).
'use strict';
const fs=require('fs'),path=require('path');
let sharp;try{sharp=require('sharp');}catch{sharp=require('C:/Users/Kevin/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');}
const folder=path.join(__dirname,'../audit'),audit=JSON.parse(fs.readFileSync(path.join(folder,'results.json'),'utf8'));
const width=1800,height=1940,cw=300,ch=450,header=120;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
(async()=>{
const composites=[];let labels=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><style>text{font-family:Segoe UI,Arial,sans-serif;fill:#173d34}.title{font-size:31px;font-weight:700}.name{font-size:19px;font-weight:700}.small{font-size:12px}.sub{font-size:16px}</style><rect width="100%" height="100%" fill="#eaf0ed"/><text x="24" y="42" class="title">BioColor · auditoría de las 24 muestras</text><text x="24" y="72" class="sub">Texturas del motor de dibujo · frente común: 8 cm · perfil de tejido indicado · modelo textura natural v3</text><text x="24" y="97" class="small">Aproximaciones didácticas. Los porcentajes expresan carga visual; no concentraciones medidas. Estas imágenes no son capturas del navegador.</text>`;
for(const [i,row] of audit.results.entries()){
 const x=(i%6)*cw,y=header+Math.floor(i/6)*ch;
 labels+=`<rect x="${x+6}" y="${y+6}" width="288" height="438" rx="12" fill="white"/><text x="${x+18}" y="${y+34}" class="name">${esc(row.sample)}</text><text x="${x+18}" y="${y+55}" class="small">${esc(row.part.length>39?row.part.slice(0,36)+'…':row.part)}</text>`;
 const png=await sharp(path.join(folder,row.texture)).resize(78,304).png().toBuffer();composites.push({input:png,left:x+22,top:y+77});
 labels+=`<text x="${x+145}" y="${y+96}" class="small">Extracto molido</text><rect x="${x+145}" y="${y+108}" width="90" height="52" rx="5" fill="${row.extract}"/><text x="${x+145}" y="${y+183}" class="small">${esc(row.extract)}</text>`;
 const info=row.chlorophyllShare>0?`Clorofilas: ${(100*row.chlorophyllShare).toFixed(1)} %`:row.method==='betalain'?'Betalaínas':row.method==='anthocyanin'?'Antocianinas':'Carotenoides';
 labels+=`<text x="${x+145}" y="${y+222}" class="small">${esc(info)}</text><text x="${x+145}" y="${y+243}" class="small">${row.bands.length} fracciones del modelo</text><text x="${x+18}" y="${y+413}" class="small">Intensidad y separación calculadas por pigmento.</text>`;
 const frontY=y+77+304*(1-(8+.75)/12.1875),originY=y+77+304*(1-.75/12.1875);
 composites.push({input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><g stroke="#324f47" stroke-width="1"><path d="M20 ${frontY-y}H106M20 ${originY-y}H106"/></g><g font-family="Arial" font-size="10" fill="#324f47"><text x="108" y="${frontY-y+3}">8 cm</text><text x="108" y="${originY-y+3}">0</text></g></svg>`),left:x,top:y});
}
labels+='</svg>';
sharp(Buffer.from(labels)).composite(composites).png().toFile(path.join(folder,'comparacion_24_muestras.png')).then(()=>console.log('Atlas PNG: audit/comparacion_24_muestras.png')).catch(error=>{console.error(error);process.exitCode=1;});

})().catch(error=>{console.error(error);process.exitCode=1;});
