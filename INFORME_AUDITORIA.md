# Auditoría de cromatografía de BioColor

Versión: 2026.11.23-textura3. Proyecto de referencia: https://github.com/KevinResendez/QuimiFriv

## Resultado

24 perfiles, 120 ejercicios, 480 estados de animación y 405 comprobaciones de centros de banda: PASS. La desviación máxima del centro medido en la textura respecto a Rf × frente fue 0.0192 cm. Las 24 muestras también completaron el flujo interno de selección, extracción, separación, respuesta, museo, reporte y reinicio. Las texturas de la práctica y el museo coinciden byte por byte.

Las comprobaciones del flujo usaron un DOM simulado, objetos reales de Three.js y duraciones acortadas solo en la prueba. No se ejecutó la presentación final en un navegador/WebGL: el acceso de navegador a archivos locales fue bloqueado. Esta auditoría valida el modelo, los píxeles de la textura y la lógica interna; no sustituye una revisión visual completa del laboratorio.

## Hallazgos y correcciones

- Las capturas recibidas corresponden al sistema anterior: cuatro bandas de opacidad prácticamente uniforme y Rf genéricos .25/.40/.60/.80 con desplazamientos por intento. No muestran la copia corregida.
- El extracto antiguo tomaba siempre el segundo color de la paleta. Ahora combina la absorción RGB aproximada de todos los pigmentos del perfil.
- Las intensidades ahora dependen de la carga visual por pigmento. Se corrigieron perfiles verdes con xantofilas sobrerrepresentadas sin respaldo cuantitativo.
- El cilantro conserva carotenoides secundarios, pero las clorofilas representan el 88.0 % de su carga visual de referencia. No se borró el naranja por el simple hecho de ser una hoja verde.
- El mismo motor puro genera los píxeles auditados y la textura que recibe el papel 3D. No se usa un dibujo distinto para el informe.
- La mancha depositada usa una carga óptica visual 2.6 veces la referencia del extracto, para representar una aplicación más densa sobre el papel. Es un ajuste de presentación, no una medición ni ley física.
- La regla, el frente y la textura comparten origen y escala: 0.16 unidades 3D por cm. La escala anterior ya era coherente; no era la causa del arcoíris exagerado.
- La difusión ensancha cada banda según la distancia y reduce su intensidad al extenderse. Las bandas próximas pueden solaparse; el conteo no garantiza resolución experimental.
- La cámara de separación usa vidrio neutro para reducir el tinte verde azulado sobre el papel.
- El museo ahora copia la textura completa, en lugar de crear barras de colores con igual opacidad.
- El título y la insignia identifican la versión: MODELO TEXTURA NATURAL · v3 · SIMULADO.

## Fundamento y límites

El estudio de Priyadarshi y colaboradores sobre hojas de cilantro comunica, para Vulgare alef, clorofila a 8.23, clorofila b 2.74 y carotenoides totales 1.49 en las mismas unidades. Se usaron sus cocientes como orientación para la distribución entre grupos, no como análisis de la muestra del usuario. La partición 70:30 entre xantofilas y carotenos es un supuesto visual; ese artículo no establece esa partición. Las proporciones de los demás perfiles son aproximaciones educativas, no composiciones medidas.

Los colores base son representaciones RGB de familias de pigmentos. La suma de absorciones es una analogía visual inspirada en absorción sustractiva; no reproduce espectros, coeficientes de extinción ni colorimetría calibrada. Los porcentajes del reporte expresan carga visual y no concentración química.

Los valores de Rf son supuestos didácticos estables por fracción y escenario. La expresión Rf = 1/(1+k) reexpresa la retención elegida; no calcula Rf experimental desde la estructura del pigmento. Para valores reales se necesitan papel, solvente y proporciones, pH, tejido, variedad, estado de madurez y mediciones comparables. Hojas verdes, antocianinas y betalaínas utilizan escenarios distintos. El pH ilustrativo está fijo por escenario; no se modela una titulación.

El catálogo mantiene sus supuestos: cáscaras verdes, aguacate junto a la cáscara, tuna roja, uva morada y papaya naranja sin predominio rojo. La misma especie en otro tejido o variedad requiere otro perfil; no está cubierta automáticamente. Los datos publicados de la ficha se mantienen separados del modelo de color.

## Inspección de las 24 variantes

| Muestra | Tejido supuesto | Escenario | Clorofilas en carga visual | Color del extracto | Prueba |
|---|---|---|---:|---|---|
| Espinaca | Hoja verde fresca | lipid | 84.8 % | #1d5617 | PASS |
| Cilantro | Hoja verde fresca | lipid | 88.0 % | #225f20 | PASS |
| Acelga | Limbo verde, sin penca roja | lipid | 86.1 % | #1c5617 | PASS |
| Lechuga | Hoja verde, no variedad roja | lipid | 85.9 % | #46813e | PASS |
| Perejil | Hoja verde fresca | lipid | 83.9 % | #1e5617 | PASS |
| Nopal | Tejido verde del tallo | lipid | 84.8 % | #397431 | PASS |
| Brócoli | Inflorescencia verde | lipid | 82.6 % | #2f6925 | PASS |
| Chile poblano | Pared de fruto verde inmaduro | lipid | 84.7 % | #2c6725 | PASS |
| Calabacita | Cáscara verde | lipid | 84.6 % | #427d3a | PASS |
| Pepino | Cáscara verde, sin pulpa pálida | lipid | 86.9 % | #407c3a | PASS |
| Zanahoria | Raíz naranja | lipid | 0 % | #d86207 | PASS |
| Betabel | Raíz roja | betalain | 0 % | #931222 | PASS |
| Col morada | Hoja morada; extracto acidificado | anthocyanin | 0 % | #7e0e34 | PASS |
| Jitomate | Pared de fruto rojo maduro | lipid | 0 % | #c12908 | PASS |
| Aguacate | Pulpa verde próxima a la cáscara | lipid | 70.2 % | #64954a | PASS |
| Manzana verde | Cáscara verde | lipid | 78.0 % | #6c9d58 | PASS |
| Pera | Cáscara verde | lipid | 70.9 % | #7ba45c | PASS |
| Limón | Cáscara verde, no amarilla | lipid | 84.1 % | #447f3b | PASS |
| Mango | Pulpa amarilla naranja madura | lipid | 0 % | #d96f0d | PASS |
| Papaya | Pulpa naranja madura, variedad sin predominio rojo | lipid | 0 % | #db7812 | PASS |
| Guayaba | Cáscara verde, no pulpa rosada | lipid | 71.4 % | #69974d | PASS |
| Tuna | Pulpa de variedad roja | betalain | 0 % | #a3232c | PASS |
| Fresa | Tejido de fruto rojo maduro | anthocyanin | 0 % | #c8251f | PASS |
| Uva | Cáscara de uva morada; extracto acidificado | anthocyanin | 0 % | #7b123b | PASS |

## Archivos y continuidad del trabajo

- biocolor.html: entrada y orden de carga.
- biocolor-model.js: perfiles, colores, distribución visual y función renderBioChromatogram.
- biocolor.js: recorrido 3D, textura del papel, regla, extracto, museo y reporte.
- biocolor-specimens.js: muestras 3D y ejercicios.
- audit/index.html: comparación completa.
- audit/comparacion_24_muestras.png: atlas exportado del motor de dibujo.
- audit/results.json y audit/workflow-results.json: resultados y alcance de pruebas.
- tests/audit-chromatography.cjs: pruebas de perfiles, distancias y píxeles, con Node sin dependencias externas.
- tests/audit-workflow.cjs: prueba interna de 24 recorridos, con Node sin dependencias externas.

La carpeta original que indicó el usuario se leyó, pero no se modificó por restricciones de escritura. Esta versión está en la copia QuimiFriv dentro del proyecto Universidad. Para aplicarla a la carpeta original hay que copiar el proyecto completo o sustituir juntos biocolor.html, biocolor.js y biocolor-specimens.js, y agregar biocolor-model.js. No basta con abrir la página original ni actualizar su pestaña.

El orden del recorrido se conserva: seleccionar → triturar → separar → interpretar → colgar → reporte. No se publicaron cambios ni se hicieron commits o push al repositorio.

## Repetir las pruebas

Desde la carpeta del proyecto:

    node tests/audit-chromatography.cjs
    node tests/audit-workflow.cjs

La generación opcional del atlas usa sharp: node tests/build-audit-atlas.cjs. El generador contiene una ruta alternativa al runtime de este equipo si sharp no está instalado en el proyecto.

## Fuentes consultadas

1. Priyadarshi et al. Flavour characterisation and free radical scavenging activity of coriander foliage. https://pmc.ncbi.nlm.nih.gov/articles/PMC4984701/
2. Daly et al. Carotenoid content of commonly consumed herbs. https://pubmed.ncbi.nlm.nih.gov/20443063/
3. Purdue University. Analysis of plant pigments using paper chromatography. https://www.chem.purdue.edu/teacher/table_of_contents/UVVUS/UVVIS.Plant%20Pigments_CH.pdf
4. Schweiggert et al. Chromoplast morphology and carotenoids of carrot, mango, papaya and tomato. https://pubmed.ncbi.nlm.nih.gov/22980866/
5. Fossen et al. Dimeric anthocyanins from strawberry. https://pubmed.ncbi.nlm.nih.gov/15231416/
6. Study on efficiency of betacyanin extraction from red beetroots. https://academic.oup.com/ijfst/article/44/12/2464/7865374

## Revisión visual v3

A petición del usuario, se tomó como referencia su fotografía de cromatografía real: zonas más anchas, arrastre y bordes capilares irregulares. Se conservan perfiles, pigmentos, pesos relativos y Rf. La forma combina zonas de perfil aplanado con difusión, una cola descendente suave, ondulación lateral determinista y grano neutro de papel. El vidrio sigue siendo neutro. La textura fija no parpadea entre fotogramas. El papel usa 256 × 900 píxeles; las actualizaciones se limitan a una cada 100 ms, con actualización final obligatoria.

Los parámetros de forma, carga y rugosidad se eligieron por semejanza visual con la fotografía; no se ajustaron a mediciones experimentales. No se copiaron los colores azules o violetas de una tira ajena a las muestras verdes. El error máximo de centro en la auditoría es 0.0192 cm. La comparación antes/después está en audit/antes_despues_cilantro_v3.png. La validación visual completa del entorno WebGL sigue pendiente.

## Correcciones de la revisión final

Se aplicaron directamente en la carpeta de Universidad. Se eliminaron los avisos 1-9 restantes de las llamas; se reforzó la selección 1-8. El tejido y la variedad se muestran junto a la muestra durante todo el recorrido. El reporte usa Principal/Secundario, sin porcentajes que puedan confundirse con concentraciones. Todos los perfiles explicitan su alcance didáctico. Las referencias numéricas de interpretación se limitan a las entradas catalogadas con tejido coincidente; las parciales siguen consultables en Datos publicados. El catálogo se presenta como recopilación, sin afirmar que cada transcripción haya sido verificada de forma independiente.

La validación interna recorre 24 muestras, incluida la calculadora (valores válidos e inválidos), y los ocho compuestos en las dos estaciones de llama, limpieza y selección fuera de rango. Los tests usan DOM y envío GPU simulados; no constituyen una validación visual real en navegador. Los registros de audit/ contienen resultados actuales. La presentación WebGL real sigue pendiente.
