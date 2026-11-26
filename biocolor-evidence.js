(() => {
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
addEventListener('DOMContentLoaded',()=>{
const dialog=$('#evidenceDialog'),body=$('#evidenceBody');
$('#evidenceButton').onclick=()=>{const food=window.BIO_SELECTED||'Espinaca',rows=window.BIO_EVIDENCE.rows.filter(r=>r.food===food),summary=window.BIO_EVIDENCE.summaries.find(s=>s.food===food);body.replaceChildren();
const heading=document.createElement('h2');heading.textContent='Evidencia publicada · '+food;body.append(heading);
const intro=document.createElement('p');intro.textContent='Referencias recopiladas de estudios y bases citados. Sus valores no calculan las bandas del juego. Revisa tejido, unidades, procedencia y método: las referencias parciales no equivalen a la muestra seleccionada. La transcripción de cada valor no cuenta con una verificación independiente completa.';body.append(intro);
if(!rows.length){const p=document.createElement('p');p.textContent='Sin valor de pigmentos verificable para la parte indicada en esta búsqueda. No significa ausencia de pigmentos.';body.append(p);}
for(const r of rows){const item=document.createElement('article');item.className='evidence-card';const url=r.source.match(/https?:\/\/[^\s;]+/)?.[0];item.innerHTML='<strong>'+esc(r.pigment)+'</strong><p>'+esc(r.value)+' '+esc(r.unit)+(r.spread&&!r.spread.startsWith('sin dato')?' · dispersión: '+esc(r.spread):'')+'</p><small>'+esc(r.kind)+' · '+esc(r.match)+'</small><p>Procedencia: '+esc(r.origin)+'</p><p>Fuente: '+esc(r.source)+'</p>'+(url?'<a href="'+esc(url)+'" target="_blank" rel="noopener">Abrir publicación ↗</a>':'');body.append(item);}
if(summary){const p=document.createElement('p');p.className='evidence-note';p.textContent='Dato pendiente: '+summary.missing;body.append(p);}dialog.showModal();};$('#closeEvidence').onclick=()=>dialog.close();
});
})();
