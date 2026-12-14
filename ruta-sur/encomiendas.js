(() => {
  const stage = document.querySelector('.parcel-show');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const title = stage.querySelector('figcaption b');
  const box = stage.querySelector('.parcel');
  const steps = [
    [0, 'Ingreso en Puerto Montt'],
    [.21, 'Etiqueta emitida'],
    [.35, 'Escaneo en bodega'],
    [.54, 'En ruta a Santiago'],
    [.79, 'Recibido en Santiago'],
    [.88, 'Entregado']
  ];
  let visible = false;
  let timer;
  function sync() {
    clearInterval(timer);
    const active = visible && !document.hidden && !reduced.matches;
    stage.classList.toggle('running', active);
    if (reduced.matches) title.textContent = 'Puerto Montt → Santiago';
    if (!active) return;
    const flight = box.getAnimations().find(animation => animation.animationName === 'parcel-flight');
    if (!flight) return;
    // El texto usa la fase del propio giro y se conserva al cambiar de pestaña.
    const update = () => {
      const progress = flight.effect.getComputedTiming().progress || 0;
      const [, label] = steps.findLast(([start]) => progress >= start);
      if (title.textContent !== label) title.textContent = label;
    };
    update();
    timer = setInterval(update, 120);
  }
  new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting;
    sync();
  }).observe(stage);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
