(() => {
  const get = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const header = get('.masthead');
  const toggle = get('.toggle');
  const solutions = get('.solutions');
  const menu = get('#menu');
  const smallScreen = matchMedia('(max-width: 61.99rem)');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    if (!open) solutions.open = false;
  }

  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  smallScreen.addEventListener('change', () => setMenu(false));
  document.addEventListener('click', event => {
    if (event.target.closest('a') || !header.contains(event.target)) setMenu(false);
    else if (!solutions.contains(event.target)) solutions.open = false;
  });
  header.addEventListener('focusout', event => {
    if (!event.relatedTarget) return;
    if (!header.contains(event.relatedTarget)) setMenu(false);
    else if (!solutions.contains(event.relatedTarget)) solutions.open = false;
  });
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (solutions.open) {
      solutions.open = false;
      solutions.querySelector('summary').focus();
    } else if (smallScreen.matches) {
      setMenu(false);
      toggle.focus();
    }
  });

  const sections = all('#menu > a').map(link => [link, get(link.hash)]);
  function updateBar() {
    header.classList.toggle('solid', scrollY > 35);
    const line = Math.max(header.offsetHeight + 1, innerHeight * .33);
    for (const [link, section] of sections) {
      const { top, bottom } = section.getBoundingClientRect();
      if (top <= line && bottom > line) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', updateBar, { passive: true });
  window.addEventListener('resize', updateBar);
  updateBar();

  const hero = get('.hero');
  const scenes = all('.scene');
  const cities = get('.destinations');
  const cityPicker = get('.place select');
  const counter = get('.counter');
  const number = n => String(n).padStart(2, '0');
  let photo = 0;

  const destinations = scenes.map((scene, index) => {
    const name = scene.dataset.city;
    const button = document.createElement('button');
    button.type = 'button';
    button.append(get('.place .icon').cloneNode(true), name);
    if (scene.dataset.detail) button.title = scene.dataset.detail;
    button.addEventListener('click', () => showPhoto(index));
    cities.appendChild(button);
    cityPicker.add(new Option(name, String(index)));
    return button;
  });
  counter.style.setProperty('--total', scenes.length);
  counter.querySelector('span').textContent = number(scenes.length);

  function showPhoto(index) {
    scenes[photo].classList.remove('current');
    photo = (index + scenes.length) % scenes.length;
    const current = scenes[photo];
    current.classList.add('current');
    hero.dataset.lens = current.dataset.lens;
    hero.dataset.photo = photo;
    hero.style.setProperty('--panorama', 'url("' + current.querySelector('.landscape').src + '")');
    hero.classList.toggle('starry', current.hasAttribute('data-stars'));
    counter.style.setProperty('--index', photo);
    counter.querySelector('b').textContent = number(photo + 1);
    destinations.forEach((button, i) => button.setAttribute('aria-pressed', i === photo));
    get('.place span').textContent = current.dataset.city;
    cityPicker.value = String(photo);
    cityPicker.title = current.dataset.detail || current.dataset.city;
  }
  showPhoto(0);
  cityPicker.addEventListener('change', () => showPhoto(cityPicker.selectedIndex));
  const nextScene = () => showPhoto(photo + 1);
  hero.addEventListener('nextlandscape', nextScene);
  const [back, forward] = all('.scene-controls > .circle');
  back.addEventListener('click', () => showPhoto(photo - 1));
  forward.addEventListener('click', nextScene);
  let touch;
  hero.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  hero.addEventListener('touchend', event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(60, Math.abs(dy) * 1.6)) showPhoto(photo + (dx > 0 ? -1 : 1));
    touch = null;
  }, { passive: true });

  const more = get('.more');
  const otherClients = get('#other-logos');
  more.addEventListener('click', () => {
    otherClients.hidden = !otherClients.hidden;
    more.setAttribute('aria-expanded', String(!otherClients.hidden));
    more.querySelector('span').textContent = otherClients.hidden ? 'Ver más' : 'Ver menos';
  });

  const steps = all('.steps button');
  const map = get('.map');
  const states = ['En origen', 'En ruta', 'En destino'];
  let point = 1;
  function showStage(index) {
    steps.forEach((step, i) => {
      const selected = index === i;
      step.setAttribute('aria-expanded', String(selected));
      document.getElementById(step.getAttribute('aria-controls')).hidden = !selected;
    });
    map.dataset.stage = index;
    const location = ['En origen', 'En ruta', 'Temuco', 'En ruta', 'En destino'];
    if (index === 1) map.dataset.point = point;
    else delete map.dataset.point;
    get('.map-status').textContent = index === 1 ? location[point] : states[index] || 'Trayecto';
    get('.vehicle').hidden = index === -1;
  }
  steps.forEach((step, i) => step.addEventListener('click', () => {
    showStage(step.getAttribute('aria-expanded') === 'true' ? -1 : i);
  }));
  showStage(1);
  get('#ingenieria').addEventListener('gpschange', event => {
    point = event.detail;
    if (map.dataset.stage === '1') showStage(1);
  });

  // Las anclas de la portada original abren el panel correspondiente, incluso con file://.
  const tabs = all('[role=tab]');
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  function selectTab(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  }
  function activateTab(index) {
    selectTab(index);
    tabs[index].focus({ preventScroll: true });
    history.replaceState(null, '', '#' + panels[index].id);
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(index));
    tab.addEventListener('keydown', event => {
      const keys = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1
      };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      activateTab(keys[event.key]);
    });
  });

  // Enlaces directos a cada paisaje (por ejemplo, index.html#chiloe).
  const landscapes = scenes.map(scene => '#' + scene.dataset.city.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll(' ', '-'));
  function openSection(hash) {
    const landscape = landscapes.indexOf(hash);
    if (landscape !== -1) {
      showPhoto(landscape);
      hash = '#operacion';
    }
    const product = panels.findIndex(panel => '#' + panel.id === hash);
    if (product !== -1) selectTab(product);
    const stage = ['#programacion', '#seguimiento', '#planillas'].indexOf(hash);
    if (stage !== -1) showStage(stage);
    const target = product !== -1 || hash === '#features' ? get('#services')
      : stage !== -1 ? get('#seguimiento')
      : document.getElementById(hash.slice(1));
    if (!target) return;
    target.scrollIntoView({ block: 'start' });
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey) return;
    event.preventDefault();
    function follow() {
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      openSection(link.hash);
    }
    if (link.closest('.locator-layer')) {
      const request = new CustomEvent('explorecoach', { cancelable: true, detail: follow });
      if (!hero.dispatchEvent(request)) return;
    }
    follow();
  });
  window.addEventListener('hashchange', () => openSection(location.hash || '#home'));
  if (location.hash) window.addEventListener('load', () => openSection(location.hash), { once: true });

  // Un recorrido por las áreas del sistema. El avance automático solo empieza al abrirlo.
  const story = [
    ['../assets/marcopolo-g8-tec-buskit.webp', 'Antes de salir', 'Tráfico programa el viaje de Puerto Montt a Santiago con escala en Temuco y asigna el bus y la tripulación.', 'programacion'],
    ['../assets/agencia-bus.webp', 'En la boletería', 'La agencia consulta los asientos disponibles para el tramo y registra el pasaje en la caja del turno.', 'pasajes'],
    ['assets/encomiendas-buskit.webp', 'En la bodega', 'El equipo de carga identifica cada bulto y prepara el manifiesto de despacho hacia la agencia de destino.', 'encomiendas'],
    ['../assets/venta-a-bordo.webp', 'A bordo', 'La tripulación verifica los pasajes y puede vender, cobrar e imprimir nuevos boletos con KLAP.', 'venta-a-bordo'],
    ['../assets/buskit-en-ruta.webp', 'En carretera', 'Tráfico consulta la ubicación del bus por GPS e informa a la próxima agencia para que pueda recibirlo.', 'seguimiento']
  ];
  const tour = get('.tour');
  const pause = get('.pause');
  const storyLink = get('.story-actions a');
  const bars = story.map(() => get('.progress').appendChild(document.createElement('span')));
  const duration = 8000;
  let playing, current, start, elapsed, frame;
  function advance(now) {
    const fraction = Math.min(1, (now - start) / duration);
    bars[current].style.setProperty('--read', (fraction * 100) + '%');
    if (fraction < 1) frame = requestAnimationFrame(advance);
    else if (current < story.length - 1) showScene(current + 1);
    else play(false);
  }
  function play(enabled) {
    cancelAnimationFrame(frame);
    if (playing) elapsed = performance.now() - start;
    playing = enabled;
    pause.classList.toggle('paused', !enabled);
    pause.setAttribute('aria-label', enabled ? 'Pausar recorrido' : 'Reproducir recorrido');
    if (enabled) {
      if (elapsed >= duration) return showScene(0);
      start = performance.now() - elapsed;
      frame = requestAnimationFrame(advance);
    }
  }
  function showScene(index) {
    current = (index + story.length) % story.length;
    const [image, title, detail, target] = story[current];
    get('.frame').src = image;
    get('.story-copy h2').textContent = title;
    get('.story-copy p').textContent = detail;
    storyLink.href = '#' + target;
    bars.forEach((bar, i) => bar.style.setProperty('--read', i < current ? '100%' : '0%'));
    elapsed = 0;
    start = performance.now();
    cancelAnimationFrame(frame);
    if (playing) frame = requestAnimationFrame(advance);
  }
  get('.watch').addEventListener('click', () => {
    tour.showModal();
    showScene(0);
    play(!reducedMotion.matches);
  });
  get('.dismiss').addEventListener('click', () => tour.close());
  tour.addEventListener('click', event => { if (event.target === tour) tour.close(); });
  tour.addEventListener('close', () => play(false));
  storyLink.addEventListener('click', () => tour.close());
  pause.addEventListener('click', () => play(!playing));
  const [previous, next] = all('.story-actions button');
  previous.addEventListener('click', () => showScene(current - 1));
  next.addEventListener('click', () => showScene(current + 1));
  tour.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') showScene(current + 1);
    if (event.key === 'ArrowLeft') showScene(current - 1);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && tour.open) play(false);
  });
  if (location.protocol === 'file:') get('.local').hidden = false;
})();
