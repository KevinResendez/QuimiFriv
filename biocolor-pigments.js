// Qualitative teaching palettes. Positions, band count and intensities are illustrative,
// not measured chromatograms. Hydrophilic pigments require different methods from chlorophylls.
window.BIO_PALETTES={
 green:{title:'Tejido verde',note:'Selección verde/fresca; clorofilas y carotenoides. Perfil cualitativo de referencia vegetal, no análisis individual.',colors:['#8fbc32','#00866b','#efd832','#ee9b25'],names:['Verde amarillento · clorofila b','Verde azulado · clorofila a','Amarillo · xantofilas','Naranja · carotenos']},
 orange:{title:'Pulpa o raíz naranja madura',note:'Carotenoides. La variedad y madurez modifican la composición.',colors:['#f2cc36','#f18b23'],names:['Amarillo · carotenoides','Naranja · carotenoides']},
 red:{title:'Fruto rojo maduro',note:'Paleta de carotenoides, incluido licopeno. No identifica moléculas por color.',colors:['#efa32c','#dc4330'],names:['Naranja · carotenoides','Rojo · licopeno (referencia)']},
 purple:{title:'Tejido rojo o morado',note:'Antocianinas: color dependiente del pH. Requieren extracción y separación apropiadas; no se usa aquí un método experimental universal.',colors:['#ba3269','#7744a3'],names:['Rojo rosado · antocianinas','Violeta · antocianinas']},
 betalain:{title:'Variedad roja',note:'Betalaínas: betaxantinas amarillas y betacianinas rojo-violeta. Método distinto de pigmentos liposolubles.',colors:['#efc637','#c32c70'],names:['Amarillo · betaxantinas','Rojo violeta · betacianinas']}
};
window.bioPaletteFor=name=>window.BIO_PALETTES[({Zanahoria:'orange',Mango:'orange',Papaya:'orange',Jitomate:'red',Betabel:'betalain',Tuna:'betalain','Col morada':'purple',Fresa:'purple',Uva:'purple'})[name]||'green'];
window.BIO_PIGMENT_SOURCES=[
 ['Australian National University · cromatografía de pigmentos','https://science.anu.edu.au/sites/prod.science.sca-lws06.anu.edu.au/files/Paper%20Chromatography%20Experiment.pdf'],
 ['IARC · frutas, verduras y pigmentos','https://publications.iarc.who.int/_publications/media/download/3929/a6fa3f8ee9deaad6a619ef150eb3be2d383d5ce9.pdf']
];
