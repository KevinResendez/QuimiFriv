/* Catalogue is a selection of teaching specimens, not a composition database. */
window.BIO_SAMPLES=[
 ['Espinaca','Verduras','Hoja'],['Cilantro','Verduras','Hoja'],['Acelga','Verduras','Hoja'],['Lechuga','Verduras','Hoja'],['Perejil','Verduras','Hoja'],['Nopal','Verduras','Tallo'],['Brócoli','Verduras','Inflorescencia'],['Chile poblano','Verduras','Pared del fruto'],['Calabacita','Verduras','Cáscara'],['Pepino','Verduras','Cáscara'],['Zanahoria','Verduras','Raíz'],['Betabel','Verduras','Raíz'],['Col morada','Verduras','Hoja'],['Jitomate','Verduras','Pared del fruto'],['Aguacate','Frutas','Pulpa'],['Manzana verde','Frutas','Cáscara'],['Pera','Frutas','Cáscara'],['Limón','Frutas','Cáscara'],['Mango','Frutas','Pulpa'],['Papaya','Frutas','Pulpa'],['Guayaba','Frutas','Cáscara'],['Tuna','Frutas','Pulpa'],['Fresa','Frutas','Tejido del fruto'],['Uva','Frutas','Cáscara']
].map(([name,group,part])=>({name,group,part}));
addEventListener('DOMContentLoaded',()=>{
 const $=s=>document.querySelector(s), box=$('#guide'), title=$('#guideTitle'), text=$('#guideText');
 let active=false,index=0,moved=false,currentStep=0;
 const stages=[
 ['Bienvenido al laboratorio','Resolverás un caso de separación de pigmentos. Primero vamos a practicar los controles. Puedes omitir esta guía o repetirla desde Ayuda.'],
 ['1 · Mueve a tu científico','Haz clic en el laboratorio y camina con W A S D o las flechas. Arrastra el fondo para girar la cámara y usa la rueda para acercarte. Pulsa R para alternar primera y tercera persona.'],
 ['2 · Elige y recoge una muestra','Explora el catálogo del panel. Después acércate al círculo luminoso de las muestras y presiona E, o utiliza “Llevar al mortero”.'],
 ['3 · Prepara el extracto','Camina hacia el mortero y presiona E. El personaje mezclará durante unos segundos. También puedes usar el botón Triturar.'],
 ['4 · Separa los pigmentos','Acércate a la cámara de cromatografía y pulsa E. Espera a que el solvente termine de avanzar.'],
 ['5 · Interpreta la evidencia','Divide la distancia de la banda indicada entre la del frente, escribe el Rf y elige la conclusión respaldada por la separación. Después retira la tira.'],
 ['6 · Cuelga la tira','Camina al tendedero del museo y pulsa E, o utiliza el botón del panel. La tira y la flor representan un caso simulado.'],
 ['¡Primera investigación completada!','Puedes iniciar otro caso, explorar el catálogo o revisar tu bitácora. Recuerda: este ejercicio usa bandas sintéticas, no mediciones de los alimentos elegidos.']
 ];
 function draw(){box.hidden=!active;if(!active)return;title.textContent=stages[index][0];text.textContent=stages[index][1];$('#guideCount').textContent=`GUÍA DE CAMPO · ${index+1} / ${stages.length}`;$('#guideNext').hidden=![0,7].includes(index);$('#guideNext').textContent=index===0?'Comenzar práctica':'Terminar tutorial';$('#guideSkip').textContent=index===7?'Cerrar':'Omitir tutorial';}
 function finish(){active=false;try{localStorage.setItem('biocolor-tutorial-v1','done');}catch{}draw();}
 function begin(){active=true;moved=false;index=currentStep>0?currentStep+2:0;draw();}
 $('#help').onclick=begin;$('#guideSkip').onclick=finish;$('#guideNext').onclick=()=>{if(index===7)finish();else{index=1;draw();}};
 addEventListener('biocolor-state',e=>{currentStep=e.detail;if(!active)return;if(index>=2&&currentStep===1)index=3;if(currentStep===2)index=4;if(currentStep===3)index=5;if(currentStep===4)index=6;draw();});
 addEventListener('biocolor-walk',()=>{moved=true;if(active&&index===1){index=2;draw();}});
 addEventListener('biocolor-complete',e=>{if(active){index=7;draw();}let rows=[];try{rows=JSON.parse(localStorage.getItem('biocolor-log-v1')||'[]');if(!Array.isArray(rows))rows=[];}catch{}rows.unshift({sample:e.detail.sample,date:new Date().toLocaleString('es-MX'),rf:e.detail.rf});try{localStorage.setItem('biocolor-log-v1',JSON.stringify(rows.slice(0,20)));}catch{} });
 $('#journal').onclick=()=>{const body=$('#journalBody');body.replaceChildren();let rows=[];try{rows=JSON.parse(localStorage.getItem('biocolor-log-v1')||'[]');if(!Array.isArray(rows))rows=[];}catch{}const intro=document.createElement('p');intro.textContent=rows.length?'Últimos expedientes completados en este navegador. Paletas cualitativas con distancias simuladas.':'Todavía no hay expedientes. Completa el caso para registrar tu primera investigación.';body.append(intro);rows.forEach(r=>{const p=document.createElement('p');p.textContent=`${r.sample} · Rf ${r.rf} · ${r.date} · Simulado`;body.append(p);});$('#journalDialog').showModal();};$('#closeJournal').onclick=()=>$('#journalDialog').close();
 let seen=false;try{seen=localStorage.getItem('biocolor-tutorial-v1')==='done';}catch{}if(!seen)begin();
});
