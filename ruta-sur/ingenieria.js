(() => {
  const lab = document.getElementById('ingenieria');
  const find = selector => lab.querySelector(selector);
  const all = selector => [...lab.querySelectorAll(selector)];
  const coach = find('.coach');
  const format = n => String(n).padStart(2, '0');

  // Corte lateral. Los asientos son una muestra, no un plano comercial de plazas.
  const decks = {
    lower: { label: 'Piso 1', group: 'casco-bajo', start: 1, count: 12, x: 338, y: 188, step: 49 },
    upper: { label: 'Piso 2', group: 'casco-alto', start: 13, count: 16, x: 187, y: 74, step: 54 }
  };
  const details = `
    <defs>
      <linearGradient id="cabin" x2="0" y2="1">
        <stop stop-color="#072a3d"/><stop offset=".66" stop-color="#041a2e"/><stop offset="1" stop-color="#17627a"/>
      </linearGradient>
      <linearGradient id="package" x2=".25" y2="1">
        <stop stop-color="#ffd996"/><stop offset="1" stop-color="#ad693c"/>
      </linearGradient>
      <linearGradient id="reflect" x2="0" y2="1">
        <stop stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#00627a" stop-opacity=".05"/>
      </linearGradient>
      <radialGradient id="under">
        <stop stop-color="#010913"/><stop offset="1" stop-color="#041125" stop-opacity="0"/>
      </radialGradient>
      <g id="chair">
        <rect x="7" y="2" width="32" height="38" rx="8" fill="currentColor" fill-opacity=".28" stroke="currentColor"/>
        <rect x="9" y="3" width="28" height="9" rx="4" fill="currentColor"/>
        <path d="M10 13V29M36 13V29M12 32H34" fill="none" stroke="currentColor" stroke-opacity=".55"/>
        <rect x="2" y="23" width="6" height="17" rx="3" fill="currentColor"/>
        <rect x="38" y="23" width="6" height="17" rx="3" fill="currentColor"/>
        <rect x="8" y="34" width="30" height="8" rx="4" fill="currentColor"/>
        <rect x="8" y="34" width="30" height="8" rx="4" fill="url(#reflect)"/>
      </g>
      <g id="box-sample">
        <rect width="52" height="34" rx="2" fill="url(#package)"/>
        <path d="M0 0H52L46 -6H5Z" fill="#f4d4a2"/>
        <path d="M22 -6V14H31V-6Z" fill="#ebbc7c"/>
        <rect x="5" y="16" width="19" height="12" rx="1" fill="#fff2da"/>
        <path stroke="#674223" d="M8 19H20M8 22H15"/>
      </g>
    </defs>
    <g class="floor-light">
      <ellipse fill="url(#under)" cx="560" cy="346" rx="537" ry="39"/>
      <path stroke="#86f9ef" stroke-opacity=".3" d="M10 346H1110"/>
    </g>
    <path class="guides" d="M90 -20V331M265 -20V390M565 -20V390M880 -20V390M1062 -20V345"/>
  `;

  function salon(deck) {
    const { start, count, x, y, step } = deck;
    const seats = Array.from({ length: count }, (_, index) => `
      <g class="sample-seat" data-seat="${start + index}" transform="translate(${x + index * step} ${y})">
        <rect width="${step}" height="47" fill="transparent"/>
        <use href="#chair"/>
        <text x="23" y="27" text-anchor="middle">${format(start + index)}</text>
      </g>`).join('');
    const glass = deck === decks.upper
      ? 'M183 57H1047Q1063 57 1063 73V121Q1063 126 1051 126H183Z'
      : 'M319 185H948L935 238H337Z';
    return `<g class="cutaway">
      <path fill="url(#cabin)" stroke="#64e2e9" stroke-width="1.6" d="${glass}"/>
      ${seats}
    </g>`;
  }
  coach.innerHTML = details + busExterior;
  for (const deck of Object.values(decks)) {
    find('#' + deck.group).insertAdjacentHTML('beforeend', salon(deck));
  }
  find('#casco-alto').insertAdjacentHTML('beforeend', `
    <g class="antenna" transform="translate(153 36)">
      <path d="M-16 0V-5Q-16 -9 -11 -9H10Q16 -9 16 -5V0Z" fill="#90e2e5"/>
      <g class="waves" fill="none" stroke-width="3" stroke="currentColor" stroke-linecap="round">
        <path d="M-16 -21Q0 -35 16 -21M-28 -33Q0 -56 28 -33M-40 -46Q0 -81 40 -46"/>
      </g>
    </g>`);
  find('#casco-base').insertAdjacentHTML('beforeend', `
    <g class="cutaway cargo-bay">
      <rect x="373" y="254" width="400" height="56" rx="4" fill="url(#cabin)" stroke="#84e9e6"/>
      <g opacity=".86">
        <use href="#box-sample" transform="translate(383 271) scale(.91 1)"/>
        <use href="#box-sample" transform="translate(434 280) scale(.91 .72)"/>
        <use href="#box-sample" transform="translate(493 271) scale(.8 .98)"/>
        <use href="#box-sample" transform="translate(637 271) scale(1.22 1)"/>
        <use href="#box-sample" transform="translate(707 279) scale(1 .75)"/>
      </g>
      <path d="M485 254v56m54 0v-56m88 0v56m77 0v-56" stroke="#5e94a0" stroke-width="3"/>
      <rect x="543" y="258" width="80" height="48" rx="4" stroke="#50e9d9" fill="#063845" stroke-dasharray="5 4"/>
      <g class="shipment">
        <rect x="550" y="264" width="66" height="39" rx="3" fill="#50e9d9"/>
        <path d="M579 264h9v11h-9Z" fill="#009b90"/>
        <text x="583" y="295" text-anchor="middle" font-size="20" font-weight="700" fill="#023448">024</text>
      </g>
    </g>`);

  // Dos bits por asiento. Cada bit identifica un tramo, no una ciudad de paso.
  const initial = [2, 3, 0, 1, 0, 3, 0, 2, 1, 0, 3, 2, 0, 3, 1, 2, 2, 0, 3, 0, 1, 3, 2, 1, 0, 1, 0, 2];
  const sales = [];
  const leg = find('#leg');
  const seatAction = find('#lab-seats .lab-action');
  const segments = all('.segments i');
  const seatNodes = all('.sample-seat');
  const choices = all('[data-area]');
  const views = all('[data-view]');
  let area, selected, mode;

  function occupied(number) {
    let mask = initial[number - 1];
    for (const sale of sales) if (sale.seat === number) mask |= sale.leg;
    return mask;
  }
  function updateSeats() {
    const seat = selected[area];
    const trip = Number(leg.value);
    const mask = occupied(seat);
    const unavailable = Boolean(mask & trip);
    const ownSale = sales.find(order => order.seat === seat && order.leg === trip);
    const label = find('.seat-state');
    const hint = find('#seat-hint');
    find('#cab-label').textContent = decks[area].label + ' · Disponibilidad por tramo';
    find('#seat-title').textContent = 'Asiento ' + format(seat);
    label.textContent = ownSale ? 'Venta simulada' : unavailable ? 'Ocupado' : 'Disponible';
    label.classList.toggle('taken', unavailable);
    if (ownSale?.mobile) {
      hint.textContent = 'Pasaje de convenio emitido desde el celular. El asiento queda ocupado desde Puerto Montt hasta Santiago.';
    } else if (mask === 1) hint.textContent = 'El pasajero que subió en Puerto Montt baja en Temuco. Desde ahí puedes vender el asiento otra vez.';
    else if (mask === 2) hint.textContent = 'Libre hasta Temuco. Desde allí viaja otro pasajero hasta Santiago.';
    else if (mask === 3) hint.textContent = 'Ambos tramos están ocupados. El sistema evita vender el mismo asiento dos veces en un tramo.';
    else hint.textContent = 'Hay cupo en ambos tramos. Selecciona un recorrido y observa qué parte se ocupa.';

    const canFindSeat = seatNodes.some(node => !(occupied(Number(node.dataset.seat)) & trip));
    seatAction.disabled = unavailable && !ownSale && mask === 3 && !canFindSeat;
    seatAction.querySelector('span').textContent = ownSale ? 'Deshacer venta' : !unavailable ? 'Simular venta'
      : mask !== 3 ? 'Ver tramo libre' : canFindSeat ? 'Buscar asiento libre' : 'Sin cupos en este tramo';
    segments.forEach((item, i) => {
      item.classList.toggle('booked', Boolean(mask & (i + 1)));
      item.classList.toggle('dim', !(trip & (i + 1)));
    });
    for (const node of seatNodes) {
      const value = Number(node.dataset.seat);
      node.classList.toggle('taken', Boolean(occupied(value) & trip));
      node.classList.toggle('chosen', value === seat);
    }
  }

  function setMode(view) {
    mode = view;
    lab.dataset.view = view;
    for (const button of views) button.setAttribute('aria-pressed', button.dataset.view === view);
  }
  function inspect(zone) {
    area = zone;
    lab.dataset.focus = area;
    for (const button of choices) button.setAttribute('aria-pressed', button.dataset.area === zone);
    find('#lab-seats').hidden = !decks[area];
    find('#lab-cargo').hidden = area !== 'cargo';
    find('#lab-location').hidden = area !== 'gps';
    if (decks[area]) updateSeats();
    if (mode === 'exterior' && area !== 'gps') setMode('interior');
  }
  function chooseSeat(number) {
    const zone = number >= decks.upper.start ? 'upper' : 'lower';
    selected[zone] = number;
    inspect(zone);
  }

  // En un teléfono, mantener el dibujo y los primeros controles juntos al elegir una zona.
  const compact = matchMedia('(max-width: 60rem)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  find('.model').addEventListener('click', event => {
    if (!compact.matches || event.target.closest('.view-pick')) return;
    if (!event.target.closest('button, #casco-alto, #casco-bajo, #casco-base')) return;
    const bench = find('.workbench');
    const barHeight = document.querySelector('.masthead').offsetHeight;
    if (bench.getBoundingClientRect().top > barHeight + 20) {
      bench.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
    }
  });
  choices.forEach(button => button.addEventListener('click', () => inspect(button.dataset.area)));
  views.forEach(button => button.addEventListener('click', () => setMode(button.dataset.view)));
  coach.addEventListener('click', event => {
    const seat = event.target.closest('[data-seat]');
    if (seat) chooseSeat(Number(seat.dataset.seat));
    else if (event.target.closest('.antenna')) inspect('gps');
    else if (event.target.closest('#casco-alto')) inspect('upper');
    else if (event.target.closest('#casco-bajo')) inspect('lower');
    else if (event.target.closest('#casco-base')) inspect('cargo');
  });
  all('#lab-seats .circle').forEach((button, index) => button.addEventListener('click', () => {
    const { start, count } = decks[area];
    chooseSeat(start + (selected[area] - start + (index ? 1 : -1) + count) % count);
  }));
  const mobile = connectMobile({
    deck: decks.lower, format, occupied, sales,
    showSale(sale) {
      if (!sale) return;
      leg.value = String(sale.leg);
      chooseSeat(sale.seat);
      setMode('layers');
    },
    showCargo() {
      inspect('cargo');
      setMode('layers');
    }
  });
  document.getElementById('celular').addEventListener('availabilitychange', () => {
    if (decks[area]) updateSeats();
  });
  leg.addEventListener('change', updateSeats);
  seatAction.addEventListener('click', () => {
    const seat = selected[area];
    const trip = Number(leg.value);
    const mask = occupied(seat);
    const own = sales.findIndex(order => order.seat === seat && order.leg === trip);
    if (own >= 0) sales.splice(own, 1);
    else if (!(mask & trip)) sales.push({ seat, leg: trip });
    else if (mask !== 3) leg.value = String(3 - mask);
    else {
      const available = initial.findIndex((_, index) => !(occupied(index + 1) & trip));
      if (available >= 0) chooseSeat(available + 1);
      return;
    }
    if (mode === 'exterior') setMode('interior');
    updateSeats();
    mobile.refreshSeats();
  });

  // Los puntos del gráfico y el mapa representan el mismo recorrido ilustrativo.
  const locations = [
    ['Puerto Montt', 0, 'El bus está en el terminal de origen. Tráfico identifica el vehículo asignado.'],
    ['En ruta', 86, 'El último reporte ubica el bus entre Puerto Montt y Temuco.'],
    ['Temuco', 0, 'El bus se detiene en la escala. Aquí termina el primer tramo del servicio.'],
    ['En ruta', 78, 'El bus salió de Temuco y avanza por la Ruta 5 Sur hacia Santiago.'],
    ['Santiago', 0, 'El vehículo llegó al terminal de destino. El equipo puede cerrar el servicio.']
  ];
  const position = find('#position');
  const gpsArrows = all('#lab-location .circle');
  const graph = find('.speed');
  graph.setAttribute('d', locations.map(([, speed], i) =>
    (i ? 'L' : 'M') + (8 + 81 * i) + ' ' + (68 - speed * .66)).join(''));
  function locate(index) {
    const [place, speed, note] = locations[index];
    position.value = index;
    position.setAttribute('aria-valuetext', place + ', ' + speed + ' km/h');
    gpsArrows[0].disabled = index === 0;
    gpsArrows[1].disabled = index === locations.length - 1;
    find('#speed').textContent = speed + ' km/h';
    find('#gps-title').textContent = place;
    find('#gps-hint').textContent = note;
    const marker = find('.telemetry circle');
    marker.setAttribute('cx', 8 + index * 81);
    marker.setAttribute('cy', 68 - speed * .66);
    position.dispatchEvent(new Event('gpschange'));
  }
  position.addEventListener('input', () => locate(Number(position.value)));
  gpsArrows.forEach((button, i) => button.addEventListener('click', () => locate(Number(position.value) + (i ? 1 : -1))));

  const events = [
    ['El bulto espera en la agencia de origen. El número de envío identifica su historial.', 'Cargar en el bus'],
    ['La carga figura en el manifiesto de despacho y viaja en la bodega.', 'Recibir en destino'],
    ['La agencia de destino confirma la recepción y custodia el bulto hasta el retiro.', 'Registrar retiro'],
    ['La agencia registró la entrega al destinatario. Se conserva el historial del envío.', 'Repetir recorrido']
  ];
  const cargoButton = find('#lab-cargo .lab-action');
  let step;
  function track(index) {
    step = index;
    lab.dataset.loaded = step === 1;
    find('#cargo-hint').textContent = events[step][0];
    cargoButton.querySelector('span').textContent = events[step][1];
    all('.custody li').forEach((item, i) => {
      item.classList.toggle('passed', i < step);
      if (i === step) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
  }
  cargoButton.addEventListener('click', () => {
    if (mode === 'exterior') setMode('interior');
    track((step + 1) % events.length);
  });

  function reset() {
    selected = { lower: 9, upper: 13 };
    sales.length = 0;
    mobile.reset();
    leg.value = '2';
    locate(1);
    track(0);
    inspect('lower');
    setMode('exterior');
  }
  lab.addEventListener('assemble', () => {
    setMode('layers');
    lab.classList.add('assembling');
  });
  coach.addEventListener('animationend', event => {
    if (event.animationName === 'blueprint') lab.classList.remove('assembling');
  });
  find('.restore').addEventListener('click', reset);
  reset();
})();

// Secuencia puramente gráfica, sin datos de pago ni comunicación con dispositivos.
(() => {
  const button = document.querySelector('.play-payment');
  const graphic = document.querySelector('.payment-path');
  const status = graphic.querySelector('figcaption');
  const steps = [
    'BUSKIT envía el monto de la venta al terminal.',
    'El pasajero paga con su tarjeta.',
    'El terminal devuelve el resultado a BUSKIT.',
    'Pago aprobado en este ejemplo. La venta queda registrada.'
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const initial = status.textContent;
  let timer;
  let visible = false;
  let manual = false;

  function show(index) {
    graphic.dataset.phase = index + 1;
    status.textContent = steps[index];
    button.querySelector('span').textContent = 'Repetir ejemplo';
    if (index < steps.length - 1) timer = setTimeout(() => show(index + 1), 1900);
    else if (!manual) timer = setTimeout(() => show(0), 3900);
  }

  function sync() {
    const active = visible && !document.hidden && !reduced.matches;
    graphic.classList.toggle('running', active);
    if (manual) return;
    clearTimeout(timer);
    if (active) {
      timer = setTimeout(() => show(0), 520);
    } else {
      graphic.dataset.phase = 0;
      status.textContent = initial;
      button.querySelector('span').textContent = 'Ver flujo de pago';
    }
  }
  new IntersectionObserver(entries => {
    visible = entries.at(-1).intersectionRatio >= .38;
    sync();
  }, { threshold: .38 }).observe(graphic);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  button.addEventListener('click', () => {
    clearTimeout(timer);
    manual = true;
    status.setAttribute('aria-live', 'polite');
    show(0);
  });
})();
