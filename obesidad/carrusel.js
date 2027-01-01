/* Carrusel de portada: avanza solo, se detiene al interactuar y respeta el movimiento reducido. */
(() => {
  const car = document.querySelector('.car'), quiz = document.querySelector('[data-hero-form]');
  const slides = [...car.querySelectorAll('.sl')], dots = [...car.querySelectorAll('.car__d')], play = car.querySelector('.car__p');
  const STAY = 7000;
  let at = 0, left = STAY, last = 0, hold = false, seen = true, off = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Cada vídeo se descarga cuando le toca salir; con movimiento reducido queda la imagen fija */
  let quiet = off;
  const film = () => slides.forEach((s, i) => {
    const v = s.querySelector('video');
    if (i !== at || quiet || !seen) return v.pause();
    if (!v.src) v.src = v.dataset.src;
    v.play().catch(() => {});
  });
  const label = () => { car.classList.toggle('is-paused', off); play.setAttribute('aria-label', off ? 'Reanudar el carrusel' : 'Pausar el carrusel'); };
  const go = n => {
    n = (n + slides.length) % slides.length; if (n === at) return;
    slides.forEach((s, i) => { s.classList.toggle('is-out', i === at); s.classList.toggle('is-on', i === n); s.inert = i !== n; });
    dots.forEach((d, i) => { i === n ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'); });
    at = n; left = STAY; film();
  };
  /* Quien elige una diapositiva o usa la calculadora ya está leyendo: no se le mueve la pantalla */
  const stop = () => { off = true; label(); };
  dots.forEach((d, i) => d.addEventListener('click', () => { go(i); stop(); window.ICH.track('hero_slide', { slide: i + 1 }); }));
  play.addEventListener('click', () => { off = !off; quiet = off; left = STAY; label(); film(); });
  quiz.addEventListener('pointerdown', stop); quiz.addEventListener('focusin', stop);
  car.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold = true; });
  car.addEventListener('pointerleave', () => { hold = false; });
  car.querySelector('[data-quiz]').addEventListener('click', () => {
    stop();
    quiz.scrollIntoView({ behavior: 'smooth', block: 'center' });
    quiz.classList.remove('is-hey'); void quiz.offsetWidth; quiz.classList.add('is-hey');
    quiz.querySelector('fieldset:not([hidden]) input:not([type=hidden])').focus({ preventScroll: true });
  });
  let x0 = null, y0 = 0;
  car.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  car.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { go(at + (dx < 0 ? 1 : -1)); stop(); }
  }, { passive: true });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; film(); }, { threshold: .3 }).observe(car);
  const tick = now => {
    const dt = Math.min(now - last, 100); last = now;
    if (!off && !hold && seen && !document.hidden && !document.querySelector('dialog[open]')) {
      left -= dt; if (left <= 0) go(at + 1);
    }
    dots.forEach((d, i) => d.style.setProperty('--t', i === at ? (off ? 1 : 1 - left / STAY) : 0));
    requestAnimationFrame(tick);
  };
  label(); requestAnimationFrame(tick);
})();
