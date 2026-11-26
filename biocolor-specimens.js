// Original procedural, stylized specimens. Geometry is illustrative, not botanical identification.
window.createBioSpecimen=function(name){
 const T=THREE,g=new T.Group();g.name=name;
 const material=c=>new T.MeshStandardMaterial({color:c,roughness:.65});
 const add=(geo,c,x,y,z,s=[1,1,1])=>{const m=new T.Mesh(geo,material(c));m.position.set(x,y,z);m.scale.set(...s);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
 const oval=(c,x,y,z,s)=>add(new T.SphereGeometry(.3,24,16),c,x,y,z,s);
 const stem=(x,y,z)=>add(new T.CylinderGeometry(.018,.027,.22,10),'#467236',x,y,z);
 const leaf=(x,y,z,size=1,c='#449347')=>{const m=oval(c,x,y,z,[.55*size,.11*size,size]);m.rotation.y=x*4;return m;};
 const foliage=['Espinaca','Cilantro','Acelga','Lechuga','Perejil'];
 if(foliage.includes(name)){const count=name==='Cilantro'||name==='Perejil'?14:7;for(let i=0;i<count;i++){const a=i*2.4,r=.12+(i%3)*.09;leaf(Math.cos(a)*r,.08+i*.009,Math.sin(a)*r,name==='Lechuga'?1.3:name==='Acelga'?1.1:.75);stem(Math.cos(a)*r*.6,.02,Math.sin(a)*r*.6);}}
 else if(name==='Brócoli'){add(new T.CylinderGeometry(.1,.07,.38,12),'#83ad58',0,.18,0);for(let i=0;i<12;i++){const a=i*2.4;oval(i%2?'#32743c':'#458743',Math.cos(a)*.22,.4+(i%3)*.04,Math.sin(a)*.22,[.55,.5,.55]);}}
 else if(name==='Uva'){for(let i=0;i<16;i++){const a=i*2.4,r=.2*(1-i/22);oval(i%2?'#592f7b':'#743d8c',Math.cos(a)*r,.12+i*.022,Math.sin(a)*r,[.36,.4,.36]);}stem(0,.6,0);}
 else if(name==='Nopal'){oval('#4b954c',0,.12,0,[1.15,.25,1.65]);for(let i=0;i<24;i++){const a=i*2.4,r=.1+(i%4)*.05;oval('#d6cb93',Math.cos(a)*r,.194,Math.sin(a)*r*1.5,[.025,.04,.025]);}}
 else if(name==='Zanahoria'||name==='Chile poblano'){const c=name==='Zanahoria'?'#ec7e24':'#28652e';const m=add(new T.ConeGeometry(name==='Zanahoria'?.16:.23,.8,24),c,0,.2,0);m.rotation.z=Math.PI/2;for(let i=0;i<4;i++)leaf(.35,.22,i*.07-.1,.5);}
 else if(['Pepino','Calabacita','Papaya'].includes(name)){oval(name==='Papaya'?'#e7ad34':name==='Pepino'?'#366c36':'#6a9a44',0,.22,0,[1.7,.7,.75]);stem(-.48,.25,0);}
 else if(name==='Aguacate'){oval('#345334',0,.23,0,[.85,.75,1.35]);oval('#c6d379',0,.37,0,[.72,.18,1.2]);oval('#91603c',0,.43,.08,[.38,.22,.38]);}
 else if(name==='Pera'){oval('#a4bb49',0,.23,0,[.85,.85,.85]);oval('#a4bb49',0,.49,0,[.44,.65,.44]);stem(0,.73,0);}
 else if(name==='Fresa'){const m=add(new T.ConeGeometry(.27,.48,24),'#d94240',0,.26,0);m.rotation.z=Math.PI;for(let i=0;i<26;i++){const a=i*2.4,y=.1+(i%6)*.055,r=.07+y*.4;oval('#e9d39a',Math.cos(a)*r,y,Math.sin(a)*r,[.025,.05,.025]);}for(let i=0;i<5;i++)leaf(Math.cos(i)*.09,.5,Math.sin(i)*.09,.4);}
 else{const colors={'Betabel':'#8f2957','Col morada':'#773a8c','Jitomate':'#d94a36','Manzana verde':'#8ebf3d','Limón':'#7aaf38','Mango':'#e4a032','Guayaba':'#a4bb50','Tuna':'#bb3e68'};oval(colors[name]||'#81a64a',0,.29,0,name==='Mango'?[1.2,.9,.75]:name==='Tuna'?[.75,1.1,.75]:[1,.9,1]);stem(0,.6,0);if(name==='Col morada'){for(let i=0;i<7;i++){const ring=add(new T.TorusGeometry(.275,.008,6,48),'#ba89bb',0,.29,0);ring.rotation.set(i*.43,i*.8,0);}}if(name==='Betabel'){add(new T.ConeGeometry(.05,.26,12),'#8f2957',0,.01,0).rotation.z=Math.PI;leaf(.1,.62,0,.6);}if(name==='Jitomate')for(let i=0;i<5;i++)leaf(Math.cos(i)*.09,.57,Math.sin(i)*.09,.4);}
 return g;
};
window.makeBioExercise=function(index,attempt,profile){
 const front=[6,7,8,9,10][(index+attempt)%5];
 const rfs=profile.bands.map(b=>b.rf);
 return {front,rfs,selected:(index+attempt)%rfs.length};
};
