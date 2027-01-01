/* Valoración en tres pasos: IMC, cirugía previa y contacto. */
(() => {
  const f = document.querySelector('[data-hero-form]'), $ = s => f.querySelector(s);
  const steps = [...f.querySelectorAll('[data-step]')], h = $('#q-h'), w = $('#q-w');
  let at = 0;
  const calc = () => {
    const v = w.value / (h.value / 100) ** 2;
    $('#o-h').textContent = h.value + ' cm'; $('#o-w').textContent = w.value + ' kg';
    $('#imc').textContent = v.toFixed(1).replace('.', ',');
    $('#imc-t').textContent = v < 30 ? 'Por debajo de 30 no suele indicarse cirugía. Podemos hablar de opciones sin operación.'
      : v < 35 ? 'Entre 30 y 35 depende de si hay diabetes u otra enfermedad asociada.'
      : 'A partir de 35 se puede estudiar la cirugía. Lo confirma el cirujano con sus pruebas.';
    // Escala de 18 a 48; las franjas de color cambian en 25, 30, 35 y 40
    $('#imc-m').style.left = Math.max(1.5, Math.min(98.5, (v - 18) / 30 * 100)) + '%';
    [h, w].forEach(r => r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%'));
  };
  const go = (n, focus = true) => {
    at = n;
    steps.forEach((s, i) => { s.hidden = i !== n; });
    $('.quiz__bar i').style.width = (n + 1) / steps.length * 100 + '%';
    if (focus) steps[n].querySelector('input:not([type=hidden])').focus({ preventScroll: true });
  };
  f.addEventListener('input', e => { if (e.target.type !== 'range') return; calc();
    // El botón flotante recuerda el resultado que la persona ha calculado
    document.querySelector('#flota-t').textContent = 'Su IMC: ' + $('#imc').textContent;
    document.querySelector('#flota-s').textContent = 'Pedir valoración gratuita';
  });
  f.addEventListener('click', e => {
    if (e.target.closest('[data-next]')) { f.elements.boy.value = h.value; f.elements.kilo.value = w.value; window.ICH.track('imc_calculated'); go(1); }
    if (e.target.closest('[data-prev]')) go(at - 1);
    /* Solo con ratón o toque: con las flechas del teclado se puede recorrer la lista sin avanzar */
    if (e.target.name === 'previa' && e.detail > 0) { f.elements.nota.value = 'Cirugía previa: ' + e.target.value; setTimeout(() => go(2), 180); }
  });
  f.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || at === 2) return;
    if (e.target.matches('button')) return;
    e.preventDefault();
    if (at === 0) $('[data-next]').click();
    else if ($('[name=previa]:checked')) { f.elements.nota.value = 'Cirugía previa: ' + $('[name=previa]:checked').value; go(2); }
  });
  f.addEventListener('reset', () => setTimeout(calc));
  calc(); go(0, false);
})();
