// Un solo reloj para las seis etapas y los modelos de cada capítulo.
(() => {
  const select = q => document.querySelector(q);
  const tour = select('.tour');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const get = q => tour.querySelector(q);
  const set = get('.story-set');
  const pause = get('.pause');
  const link = get('.story-actions a');
  const chapters = [
    {
      name: 'Salida', title: 'Antes de salir', tag: 'Programación',
      text: 'Tráfico asigna el bus y la tripulación para salir de Puerto Montt rumbo a Santiago, con escala en Temuco.',
      image: 'assets/los-lagos.webp', target: 'programacion', seconds: 8
    },
    {
      name: 'Boletería', title: 'En la boletería', tag: 'Venta de pasajes',
      text: 'La agencia confirma el asiento 09. El pasaje queda asociado al tramo y a la caja del turno.',
      image: '../assets/agencia-bus.webp', target: 'pasajes', seconds: 9, model: '#pasajes .ticket'
    },
    {
      name: 'Bodega', title: 'En la bodega', tag: 'Encomiendas',
      text: 'El equipo registra el bulto 024, lo etiqueta y lo incorpora al manifiesto de carga. En destino pueden comprobar quién lo recibió.',
      image: 'assets/encomiendas-buskit.webp', target: 'encomiendas', seconds: 10, model: '#encomiendas .parcel-show'
    },
    {
      name: 'Paradero', title: 'En el paradero', tag: 'Seguimiento para pasajeros',
      text: 'Con el QR de su boleto, el pasajero ve dónde viene el bus y cuánto falta para que llegue a su parada.',
      image: 'assets/paradero-etm.webp', target: 'donde-viene-mi-bus', seconds: 10, model: '.passenger .boarding'
    },
    {
      name: 'A bordo', title: 'A bordo', tag: 'Venta con KLAP',
      text: 'La tripulación consulta los asientos libres, cobra el pasaje y entrega el boleto desde el terminal KLAP N96.',
      image: 'assets/ruta-temuco.webp', target: 'venta-a-bordo', seconds: 9, model: '#venta-a-bordo .klap-show'
    },
    {
      name: 'En ruta', title: 'En carretera', tag: 'Control de flota',
      text: 'El equipo de tráfico sigue el bus por GPS desde Puerto Montt, verifica la parada en Temuco y confirma la llegada a Santiago.',
      image: '../assets/buskit-en-ruta.webp', target: 'seguimiento', seconds: 11, model: '.fleet .map'
    }
  ];
  const number = n => String(n).padStart(2,'0');
  const thumbs = chapters.map((chapter, index) => {
    const button = document.createElement('button');
    button.setAttribute('aria-label', 'Ver etapa ' + (index+1) + ' de ' + chapters.length + ', ' + chapter.title);
    button.innerHTML = '<img alt=""><span></span>';
    button.querySelector('span').textContent = chapter.name;
    button.addEventListener('click', () => show(index));
    get('.filmstrip').append(button);
    return button;
  });

  // Mantiene los identificadores de los SVG separados de los de la página.
  function model(selector) {
    const node = select(selector).cloneNode(true);
    const refs = node.querySelectorAll('[fill],[stroke],[clip-path],[href]');
    node.querySelectorAll('[id]').forEach(el => {
      const id = el.id;
      el.id = 'tour-' + id;
      refs.forEach(item => {
        for (const attr of ['fill','stroke','clip-path','href']) {
          const value = item.getAttribute(attr);
          if (value === 'url(#' + id + ')') item.setAttribute(attr,'url(#tour-' + id + ')');
          if (value === '#' + id) item.setAttribute(attr,'#tour-' + id);
        }
      });
    });
    node.classList.remove('reversed','ready');
    node.classList.add('running','playing');
    return node;
  }

  function ticketView(ticket) {
    const cities = ['Puerto Montt','Temuco','Santiago'];
    ticket.querySelectorAll('.stops dd').forEach((el,i) => { el.textContent = cities[i]; });
    ticket.querySelector('.pass-via').hidden = false;
    const line = ticket.querySelector('.pass-stops');
    line.replaceChildren(...cities.map((city,i) => {
      const point = document.createElement('span');
      point.style.left = i*50 + '%';
      point.textContent = city;
      return point;
    }));
    const views = ticket.querySelectorAll('.pass-scenery img');
    const paper = ticket.querySelector('.paper');
    let lastCity;
    return t => {
      const turn = Math.min(1,Math.max(0,Math.min(t-.36,.91-t)*9));
      paper.style.transform = 'rotateX(' + (90 - 90*Math.cos(turn*Math.PI)) + 'deg)';
      const city = t < .57 ? 0 : t < .715 ? 1 : 2;
      if (city === lastCity) return;
      views.forEach((img,i) => img.classList.toggle('current',i === city));
      ticket.querySelector('.pass-back p span').textContent = ['Origen','Escala','Destino'][city];
      ticket.querySelector('.pass-back strong').textContent = cities[city];
      line.style.setProperty('--progress',city*50 + '%');
      lastCity = city;
    };
  }

  function stage(chapter) {
    const layer = document.createElement('div');
    layer.className = 'story-layer';
    layer.dataset.stage = chapter.target;
    const background = new Image();
    background.alt = '';
    background.className = 'story-view';
    background.src = chapter.model ? chapter.image : 'assets/ruta-puerto-montt.webp';
    layer.append(background);
    const exhibit = document.createElement('div');
    exhibit.className = 'exhibit';
    layer.append(exhibit);
    const item = chapter.model ? model(chapter.model) : document.createElement('canvas');
    exhibit.append(item);
    set.replaceChildren(layer);
    if (!chapter.model) {
      item.width = 1811;
      item.height = 868;
      return window.crearSalidaRecorrido(item);
    }
    if (item.matches('.map')) return window.crearMapaRecorrido(item);
    if (item.matches('.boarding')) return window.crearParaderoRecorrido(item);
    if (item.matches('.ticket')) return ticketView(item);
    return null;
  }

  let index = 0, playing = false, elapsed = 0, frame, previous, render;
  function paint() {
    const t = Math.min(1, elapsed / (chapters[index].seconds*1000));
    thumbs[index].style.setProperty('--read',t);
    if (render) render(t);
    return t;
  }
  function advance(now) {
    if (!tour.open || !playing) return;
    if (now - previous >= 1000/45) {
      elapsed += Math.min(130,now-previous);
      previous = now;
      if (paint() >= 1) {
        if (index === chapters.length-1) play(false);
        else show(index+1);
        return;
      }
    }
    frame = requestAnimationFrame(advance);
  }
  function play(active) {
    cancelAnimationFrame(frame);
    playing = active;
    tour.classList.toggle('hold',!active);
    pause.classList.toggle('paused',!active);
    pause.setAttribute('aria-label',active ? 'Pausar recorrido' : 'Reproducir recorrido');
    get('.story-copy').setAttribute('aria-live',active ? 'off' : 'polite');
    if (!active) return;
    if (elapsed >= chapters[index].seconds*1000) return show(0);
    previous = performance.now();
    frame = requestAnimationFrame(advance);
  }
  function show(next) {
    index = (next + chapters.length) % chapters.length;
    const chapter = chapters[index];
    const copy = get('.story-copy');
    get('.story-number b').textContent = number(index+1) + ' / ' + number(chapters.length);
    get('.story-number span').textContent = chapter.tag;
    get('.story-copy h2').textContent = chapter.title;
    get('.story-copy p').textContent = chapter.text;
    link.href = '#' + chapter.target;
    thumbs.forEach((button,i) => {
      button.setAttribute('aria-current',i === index ? 'step' : 'false');
      button.style.setProperty('--read',i < index ? 1 : 0);
    });
    render = stage(chapter);
    elapsed = 0;
    paint();
    if (!reduced.matches) {
      copy.animate([{opacity:0, transform:'translateY(14px)'},{opacity:1, transform:'none'}],
        {duration:480,easing:'ease-out'});
    }
    play(playing);
  }
  select('.watch').addEventListener('click', () => {
    tour.showModal();
    thumbs.forEach((button,i) => {
      const img = button.querySelector('img');
      if (!img.src) img.src = chapters[i].image;
    });
    playing = !reduced.matches;
    show(0);
  });
  const [prev,next] = tour.querySelectorAll('.story-actions button');
  prev.addEventListener('click', () => show(index-1));
  next.addEventListener('click', () => show(index+1));
  pause.addEventListener('click', () => play(!playing));
  get('.dismiss').addEventListener('click', () => tour.close());
  link.addEventListener('click', () => tour.close());
  tour.addEventListener('click', event => { if (event.target === tour) tour.close(); });
  tour.addEventListener('close', () => {
    play(false);
    render = null;
    set.replaceChildren();
  });
  tour.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(index+1);
    if (event.key === 'ArrowLeft') show(index-1);
  });
  let swipe;
  get('.theater').addEventListener('touchstart', event => {
    swipe = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  get('.theater').addEventListener('touchend', event => {
    if (!swipe) return;
    const dx = event.changedTouches[0].clientX - swipe.clientX;
    const dy = event.changedTouches[0].clientY - swipe.clientY;
    if (Math.abs(dx) > Math.max(50,Math.abs(dy)*1.5)) show(index+(dx<0 ? 1 : -1));
    swipe = null;
  }, {passive:true});
  document.addEventListener('visibilitychange', () => {
    if (tour.open && document.hidden) play(false);
  });
  reduced.addEventListener('change', () => { if (tour.open && reduced.matches) play(false); });
})();
