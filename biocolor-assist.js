/* Contextual help for the synthetic BioColor exercise. */
(() => {
  const toggle = document.querySelector('#assistToggle');
  const panel = document.querySelector('#assistPanel');
  const title = document.querySelector('#assistTitle');
  const hint = document.querySelector('#assistText');
  const detail = document.querySelector('#assistDetail');
  const more = document.querySelector('#assistMore');
  if (!toggle || !panel) return;

  const stages = [
    {
      title: 'Elige el tejido',
      hint: 'Observa qué parte del alimento estudiarás: hoja, raíz, cáscara o pulpa. Anótala antes de comparar muestras.',
      detail: 'El tejido, la variedad y la madurez pueden cambiar la composición. La paleta del juego es cualitativa y no predice una muestra real.'
    },
    {
      title: 'Libera los pigmentos',
      hint: 'Al triturar, rompes parte del tejido y facilitas que sus componentes pasen al extracto.',
      detail: 'Esta mezcla es una representación simplificada. En un experimento real habría que registrar cantidad, solvente y condiciones de extracción.'
    },
    {
      title: 'Sigue el frente',
      hint: 'Mira cómo el solvente sube por el papel. Las bandas se separan porque los componentes viajan a velocidades diferentes.',
      detail: 'Influyen la afinidad por el papel y la solubilidad en el solvente. Cambiar el método puede cambiar las distancias y los Rf.'
    },
    {
      title: 'Usa las distancias',
      hint: 'Mide desde el origen: Rf = distancia al centro de la banda ÷ distancia al frente. Usa las mismas unidades.',
      detail: 'El resultado no tiene unidades y queda entre 0 y 1. Puedes comparar bandas de una misma corrida; una coincidencia de Rf o color no confirma la identidad ni indica concentración.'
    },
    {
      title: 'Conserva la evidencia',
      hint: 'Cuelga la tira simulada y observa qué bandas viajaron más. Tu flor resume visualmente los colores de este caso.',
      detail: 'Para comparar con otro caso, registra muestra, tejido, solvente y condiciones. Las tiras del museo y las flores son ilustraciones, no cromatogramas medidos.'
    },
    {
      title: 'Compara y pregunta',
      hint: 'Visita las tiras del museo: ¿qué muestra tiene más bandas en el juego y cuáles viajaron más lejos?',
      detail: 'Los Rf simulados sirven para practicar cálculos y preguntas. Para identificar o cuantificar pigmentos reales harían falta mediciones y referencias obtenidas con métodos comparables.'
    }
  ];
  let step = 0;
  function draw() {
    const stage = stages[Math.min(step, stages.length - 1)];
    title.textContent = stage.title;
    hint.textContent = stage.hint;
    detail.textContent = stage.detail;
    detail.hidden = true;
    more.textContent = 'Entender por qué';
  }
  toggle.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) draw();
  });
  more.addEventListener('click', () => {
    detail.hidden = !detail.hidden;
    more.textContent = detail.hidden ? 'Entender por qué' : 'Ocultar explicación';
  });
  addEventListener('biocolor-state', event => {
    step = event.detail;
    if (!panel.hidden) draw();
  });
  draw();
})();
