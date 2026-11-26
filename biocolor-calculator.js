(() => {
const $=s=>document.querySelector(s);let result=null;
function reset(){result=null;$('#calcUse').disabled=true;$('#calcResult').textContent='';}
window.openBioCalculator=()=>{reset();$('#calcBand').value='';$('#calcFront').value='';const b=$('#bandDistance'),f=$('#frontDistance');$('#calcHint').textContent=b&&f?`Este caso: ${b.textContent} ÷ ${f.textContent}. Ambas distancias se miden desde el origen.`:'Rf = distancia de banda ÷ distancia del frente. Usa las mismas unidades.';$('#calcLoad').disabled=!(b&&f);$('#calculator').showModal();};
addEventListener('DOMContentLoaded',()=>{
$('#calculatorButton').onclick=window.openBioCalculator;$('#calcClose').onclick=()=>$('#calculator').close();
$('#calcLoad').onclick=()=>{reset();$('#calcBand').value=parseFloat($('#bandDistance').textContent);$('#calcFront').value=parseFloat($('#frontDistance').textContent);};
['#calcBand','#calcFront'].forEach(id=>$(id).oninput=reset);
$('#calcForm').onsubmit=e=>{e.preventDefault();reset();const a=$('#calcBand').value.trim(),b=$('#calcFront').value.trim(),band=Number(a.replace(',','.')),front=Number(b.replace(',','.'));if(!a||!b||!Number.isFinite(band)||!Number.isFinite(front)||front<=0||band<0||band>front){$('#calcResult').textContent='Frente mayor que cero; banda entre cero y el frente. Escribe distancias válidas.';return;}result=band/front;$('#calcResult').textContent=`${band} ÷ ${front} = ${result.toFixed(3)} · Rf sin unidades`;$('#calcUse').disabled=!$('#rf');};
$('#calcUse').onclick=()=>{if(result===null||!$('#rf'))return;$('#rf').value=result.toFixed(3);$('#calculator').close();$('#rf').focus();};
});
})();
