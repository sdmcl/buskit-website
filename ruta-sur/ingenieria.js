(() => {
  const lab = document.getElementById('ingenieria');
  const find = selector => lab.querySelector(selector);
  const all = selector => [...lab.querySelectorAll(selector)];
  const coach = find('.coach');
  const format = n => String(n).padStart(2, '0');

  // Cada columna corresponde a una fila del bus vista desde arriba.
  // La plaza individual queda al otro lado del pasillo. Dos filas tienen escalera.
  const decks = {
    upper: {
      label: 'Piso 2', group: 'casco-alto', start: 1, count: 31, x: 188, y: 46, step: 79,
      columns: [[1,2,3], [4,5], [6,7], [8,9,10], [11,12,13], [14,15,16],
        [17,18,19], [20,21,22], [23,24,25], [26,27,28], [29,30,31]]
    },
    lower: {
      label: 'Piso 1', group: 'casco-bajo', start: 32, count: 12, x: 529, y: 179, step: 75,
      columns: [[32,33,34], [35,36,37], [38,39,40], [41,42,43]]
    }
  };
  const details = `
    <defs>
      <clipPath id="lab-reveal"><rect y="-100" height="610"/></clipPath>
      <linearGradient id="curtain">
        <stop stop-color="#20e8eb" stop-opacity="0"/><stop offset=".88" stop-color="#4dffed" stop-opacity=".44"/>
        <stop offset="1" stop-color="#e3ffff"/>
      </linearGradient>
      <linearGradient id="pulse" x2="0" y2="1">
        <stop stop-color="#7affed" stop-opacity="0"/><stop offset=".2" stop-color="#cffff5"/>
        <stop offset=".8" stop-color="#cffff5"/><stop offset="1" stop-color="#7affed" stop-opacity="0"/>
      </linearGradient>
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
        <rect x="2" y="1" width="60" height="29" rx="7" fill="currentColor" fill-opacity=".18" stroke="currentColor"/>
        <path d="M8 2H52Q60 2 60 8V23Q60 29 52 29H8" fill="none" stroke="currentColor" stroke-width="3"/>
        <rect x="54" y="3" width="8" height="25" rx="4" fill="currentColor"/>
        <rect x="54" y="3" width="8" height="25" rx="4" fill="url(#reflect)"/>
      </g>
      <g id="lab-stair" fill="none" stroke="#85afbd" stroke-width="3" stroke-linecap="round">
        <path d="M-10 -8L0 0L10 -8M-10 1L0 9L10 1"/>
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
      <ellipse fill="url(#under)" cx="560" cy="355" rx="537" ry="39"/>
      <path stroke="#86f9ef" stroke-opacity=".3" d="M10 355H1110"/>
    </g>
    <path class="guides" d="M90 -20V331M265 -20V390M565 -20V390M880 -20V390M1062 -20V345"/>
  `;

  function salon(deck) {
    const upper = deck === decks.upper;
    const left = upper ? 170 : 222;
    const right = upper ? 1060 : 929;
    const seats = deck.columns.map((column, i) => {
      const x = deck.x + i * deck.step;
      const places = column.map((number, row) => `
        <g class="sample-seat" data-seat="${number}" transform="translate(${x} ${[83, 49, 6][row]})">
          <rect x="1" width="62" height="31" rx="7" fill="currentColor" stroke="white" stroke-width="2"/>
          <use href="#chair"/>
          <text x="29" y="23" text-anchor="middle">${number}</text>
        </g>`).join('');
      return column.length === 3 ? places : places + `<use href="#lab-stair" x="${x + 32}" y="21"/>`;
    }).join('');
    const services = upper ? '' : `
      <g stroke="#80a7b8" stroke-width="2" fill="none">
        <path d="M420 24h52m-52 71h52M832 23h24m30 0h24M832 66h24m30 0h24M832 98h24m30 0h24"/>
        <use href="#lab-stair" transform="translate(268 22) rotate(180)"/>
        <use href="#lab-stair" transform="translate(341 22) rotate(180)"/>
      </g>
      <text fill="#98b8c4" font-size="20" font-weight="600" x="446" y="72" text-anchor="middle">WC</text>`;
    return `<g clip-path="url(#lab-reveal)" class="cutaway">
      <g class="seat-plan">
        <path d="M${left} 81h-87q-10 0-10 10v15q0 10 10 10h87" fill="#082c3b" stroke="#468d9b"/>
        <text x="${left-49}" y="106" font-size="21" font-weight="650" text-anchor="middle" fill="#90fff0">${deck.label}</text>
        <rect x="${left}" width="${right-left}" height="120" rx="12" fill="url(#cabin)" stroke="#64e2e9" stroke-width="1.6"/>
        <path d="M${left + 12} 43H${right - 12}" stroke="#79dcd5" stroke-opacity=".45" stroke-dasharray="9 8"/>
        ${services}${seats}
      </g>
    </g>`;
  }
  coach.innerHTML = details + busExterior;
  for (const deck of Object.values(decks)) {
    find('#' + deck.group).insertAdjacentHTML('beforeend', salon(deck));
  }
  find('#casco-alto').insertAdjacentHTML('beforeend', `
    <g class="antenna" transform="translate(168 27)">
      <path d="M-16 0V-5Q-16 -9 -11 -9H10Q16 -9 16 -5V0Z" fill="#90e2e5"/>
      <g class="waves" fill="none" stroke-width="3" stroke="currentColor" stroke-linecap="round">
        <path d="M-16 -21Q0 -35 16 -21M-28 -33Q0 -56 28 -33M-40 -46Q0 -81 40 -46"/>
      </g>
    </g>`);
  find('#casco-base').insertAdjacentHTML('beforeend', `
    <g clip-path="url(#lab-reveal)" class="cutaway cargo-bay" transform="translate(88 12) scale(.9 1)">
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

  coach.insertAdjacentHTML('beforeend', `
    <g class="scan">
      <rect x="-68" y="-25" width="68" height="429" fill="url(#curtain)"/>
      <path d="M0 -88V449" stroke="url(#pulse)" stroke-width="3"/>
    </g>`);

  // Un mismo plano de asientos alimenta la demostración y el ejemplo del celular.
  // El bit 1 representa Puerto Montt–Temuco y el 2, Temuco–Santiago.
  const initial = [
    2, 3, 0, 1, 0, 3, 0, 2, 1, 0, 3, 2, 0, 3, 1, 2, 2, 0, 3, 0, 1, 3, 2, 1, 0, 1, 0, 2, 0, 3, 0,
    1, 1, 0, 3, 0, 2, 3, 0, 0, 1, 2, 3
  ];
  const sales = [];
  const occupied = seat => initial[seat - 1] | (sales[0]?.seat === seat ? sales[0].leg : 0);
  const phone = connectMobile({
    deck: decks.upper, format, occupied, sales,
    showSale: () => start(0),
    showCargo: () => start(1)
  });
  const scenes = [
    ['ticket', 'Venta por tramo', 'Asiento', '09',
      'Un pasajero viaja de Puerto Montt a Temuco. La agencia reserva el asiento solo para ese tramo.'],
    ['box', 'Encomiendas', 'Envío', '024',
      'La agencia registra el bulto al cargarlo en la bodega. Su número queda en el manifiesto del viaje.'],
    ['gps', 'Seguimiento GPS', '', '',
      'El bus avanza por la Ruta 5 Sur. La agencia de Temuco recibe la ubicación y la velocidad del vehículo.'],
    ['ticket', 'Escala en Temuco', 'Asiento', '09',
      'El pasajero baja en Temuco. La agencia vende el mismo asiento a otra persona que viaja a Santiago.'],
    ['layers', 'Ocupación por piso', 'Piso', '2',
      'En Temuco, la tripulación revisa qué asientos del segundo piso quedan libres para el viaje a Santiago.'],
    ['gps', 'De Temuco a Santiago', '', '',
      'El envío 024 sigue a bordo. La agencia de Santiago ve la ubicación del bus por GPS y prepara la recepción.'],
    ['box', 'Llegada a Santiago', 'Envío', '024',
      'Con el bus detenido, la tripulación descarga los bultos. La agencia recibe el envío 024 y registra la entrega.']
  ];
  const seats = new Map(all('.sample-seat').map(node => [Number(node.dataset.seat), node]));
  const upperSeats = all('#casco-alto .sample-seat');
  const plans = Object.values(decks).map(deck => ({ y: deck.y, node: find('#' + deck.group + ' .seat-plan') }));
  const narrative = find('.narrative');
  const info = find('.detail strong');
  const chart = find('.telemetry');
  const photo = find('.attached-photo');
  const line = find('.speed');
  const route = find('.lab-route');
  const milestones = all('.track i');
  const wheels = all('.rim');
  const shipment = find('.shipment');
  const parcels = all('.cargo-bay use');
  const scan = find('.scan');
  const reveal = find('#lab-reveal rect');
  const bars = scenes.map(() => find('.sequence').appendChild(document.createElement('i')));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const modal = document.querySelector('.tour');
  const seconds = 6;
  let scene, elapsed, frame, previous, visible = false;
  let seat, currentStatus;
  const clamp = n => Math.min(1, Math.max(0, n));
  const ease = t => .5 - .5 * Math.cos(Math.PI * clamp(t));
  const inTransit = () => scene === 2 || scene === 5;

  function describe() {
    const purchase = sales[0];
    seat = scene === 0 && purchase ? purchase.seat : 9;
    const [icon, label, title, number, text] = scenes[scene];
    const fromPhone = scene === 0 && purchase;
    lab.dataset.chapter = scene;
    find('.reading-title use').setAttribute('href', '#i-' + icon);
    find('.reading-title span').textContent = fromPhone ? 'Convenio móvil' : label;
    find('h3').replaceChildren(title ? title + ' ' : '', document.createElement('em'));
    find('h3 em').textContent = fromPhone ? format(seat) : number;
    find('.explain').textContent = fromPhone
      ? 'La compra desde el celular se refleja en la agencia. El asiento queda reservado de Puerto Montt a Santiago.'
      : text;
    photo.hidden = scene !== 1 || !phone.hasPhoto();
    chart.toggleAttribute('hidden', !inTransit());
    lab.classList.toggle('in-transit', inTransit());
    bars.forEach((bar, i) => bar.style.setProperty('--fill', i < scene ? 1 : 0));
    for (const [n, node] of seats) {
      const active = (scene === 0 || scene === 3) && n === seat;
      node.classList.toggle('chosen', active);
      node.classList.toggle('taken', Boolean(occupied(n) & (scene < 3 ? 1 : 2)) || (scene > 3 && n === 9));
    }
    if (visible && !reduced.matches) narrative.animate([
      { opacity: .1, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }
    ], { duration: 460, easing: 'ease-out' });
    currentStatus = '';
  }

  function status(text, booked = false) {
    if (currentStatus === text) return;
    currentStatus = info.textContent = text;
    lab.classList.toggle('booked', booked);
    if (scene === 0 || scene === 3) seats.get(seat).classList.toggle('taken', booked);
  }

  // El primer y el último segundo de cada tramo son de aceleración y frenado.
  // Integramos la misma rampa para mover el marcador, las ruedas y el terreno.
  function progress(t) {
    const remaining = seconds - t;
    if (t < 1) return t * t / (2 * (seconds - 1));
    if (remaining < 1) return 1 - remaining * remaining / (2 * (seconds - 1));
    return (t - .5) / (seconds - 1);
  }
  const speedAt = t => clamp(Math.min(t, seconds - t)) *
    (84 + 4 * Math.sin(1.56 * t) + 1.8 * Math.sin(3.62 * t));
  const speedText = document.createElement('small');
  speedText.textContent = ' km/h';
  function trackSpeed(t) {
    const speed = Math.round(speedAt(t));
    const value = find('h3 em');
    if (value.textContent !== String(speed)) {
      value.textContent = speed;
      value.after(speedText);
    }
    const points = [];
    for (let i = 0; i <= 68; i++) {
      const v = speedAt(t - (68 - i) / 10);
      points.push((i ? 'L' : 'M') + 5 * i + ' ' + (59 - v * .59).toFixed(1));
    }
    line.setAttribute('d', points.join(''));
  }

  // La carga usa el reloj del recorrido. El 024 sale primero y los demás
  // bultos lo siguen, una vez que los dos pisos ya están separados.
  function cargo(t) {
    const loading = scene === 1;
    const unloading = scene === 6;
    if (!loading && !unloading && t !== 0 && !reduced.matches) return;
    const loaded = loading ? ease((t - 1.35) / .85) : Number(scene > 1);
    const drop = unloading ? ease((t - 2.45) / .95) : 0;
    shipment.setAttribute('transform', 'translate(0 ' + (1 - loaded + drop) * 74 + ')');
    shipment.setAttribute('opacity', loaded * clamp((1 - drop) * 2.5));
    lab.classList.toggle('loaded', loaded > 0 && drop < 1);
    parcels.forEach((box, i) => {
      const out = unloading ? ease((t - 2.8 - i * .21) / .8) : 0;
      box.setAttribute('y', 74 * out);
      box.setAttribute('opacity', clamp((1 - out) * 2));
    });
  }

  function draw() {
    const t = elapsed;
    const u = t / seconds;
    const moving = inTransit();
    const travel = moving ? progress(t) : 0;
    const distance = (scene === 6 ? 1 : scene >= 3 ? .5 : 0) + travel / 2;
    route.style.setProperty('--distance', distance * 100 + '%');
    milestones.forEach((stop, i) => stop.classList.toggle('reached', distance >= i / 2));
    bars[scene].style.setProperty('--fill', u);
    // Al pasar el haz se ve el interior correspondiente, sin sustituir el vehículo.
    const opening = scene === 0 || scene === 3 || scene === 6;
    const closing = scene === 1 || scene === 4 || scene === 6;
    const revealTime = opening ? t : seconds;
    const closeTime = closing ? seconds - t : seconds;
    const xray = moving ? 0 : ease((revealTime - .15) / 1.7) * ease((closeTime - .18) / 1.35);
    const apart = moving ? 0 : ease((revealTime - .7) / 1.25) * ease((closeTime - .38) / 1.15);
    reveal.setAttribute('width', 1120 * xray);
    scan.setAttribute('transform', 'translate(' + 1120 * xray + ' 0)');
    scan.style.opacity = Math.min(1, xray * 16, (1 - xray) * 16);
    for (const { y, node } of plans) {
      node.setAttribute('transform', 'translate(0 ' + y + ') scale(1 ' + (.56 + .44 * apart) + ')');
    }
    find('#casco-alto').setAttribute('transform', 'translate(0 ' + (-75 * apart) + ')');
    const shift = 'translate(0 ' + 75 * apart + ')';
    find('#casco-base').setAttribute('transform', shift);
    find('.floor-light').setAttribute('transform', shift);
    find('.guides').style.opacity = apart;
    for (const wheel of wheels) {
      const turn = -1080 * travel;
      wheel.setAttribute('transform', 'rotate(' + turn + ' ' + wheel.dataset.axis + ' 315)');
    }
    cargo(t);
    switch (scene) {
      case 0:
        if (sales[0]) status('Piso 2 · Viaje completo', true);
        else if (t < 2.25) status('Piso 2 · Disponible');
        else status('Piso 2 · Pasaje emitido', true);
        break;
      case 1:
        status(t < 1.35 ? 'Bulto identificado' : phone.hasPhoto() ? 'En bodega · Foto recibida' : 'En bodega · Puerto Montt');
        break;
      case 2:
      case 5:
        trackSpeed(t);
        status(scene === 2 ? 'En ruta a Temuco' : 'En ruta a Santiago');
        break;
      case 3:
        if (t < 3.25) status('Piso 2 · Disponible');
        else status('Piso 2 · Nuevo pasaje emitido', true);
        break;
      case 4: {
        const used = upperSeats.filter(node => node.classList.contains('taken')).length;
        status(used + ' ocupados · ' + (decks.upper.count - used) + ' disponibles');
        break;
      }
      case 6:
        status(t < 2.45 ? 'Bus detenido en Santiago' : t < 3.4 ? 'Descargando el envío 024'
          : t < 4.7 ? 'Recibido en agencia' : 'Entregado al destinatario');
    }
    landscape(scene * seconds + t, distance, apart, xray);
  }

  function start(index) {
    scene = index;
    elapsed = reduced.matches ? 3.6 : 0;
    describe();
    draw();
  }
  function tick(now) {
    elapsed += Math.min(.08, (now - previous) / 1000);
    previous = now;
    if (elapsed >= seconds) start((scene + 1) % scenes.length);
    else draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const active = visible && !document.hidden && !modal.open && !reduced.matches;
    lab.classList.toggle('playing', active);
    if (!active) return;
    previous = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const landscape = createBlueprint(find('.terrain'));
  lab.addEventListener('assemble', () => start(0));
  document.getElementById('celular').addEventListener('availabilitychange', () => start(0));
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(modal, { attributes: true, attributeFilter: ['open'] });
  reduced.addEventListener('change', () => { start(scene); sync(); });
  new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting;
    sync();
  }, { threshold: .12 }).observe(find('.workbench'));
  start(0);
})();

// Relieve de la ruta y partículas del escáner. El desplazamiento del terreno
// y el giro de las ruedas comparten la distancia de la misma simulación.
function createBlueprint(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const { sin, cos } = Math;
  const height = (x, z) => 142 - 39 * cos(x / 99) + 19 * sin(x / 34) + 6 * cos(x / 15)
    - 52 * Math.abs(sin(x / 141 + .4)) + z * (7 + 2.8 * sin(x / 78 + z / 8));
  const relief = document.createElement('canvas');
  relief.width = 1800;
  relief.height = 300;
  const pen = relief.getContext('2d');
  for (let z = 0; z < 16; z++) {
    pen.beginPath();
    for (let x = 0; x <= relief.width; x += 5) pen.lineTo(x, height(x, z));
    pen.strokeStyle = 'rgba(81,215,221,' + (.34 - z * .018) + ')';
    pen.stroke();
    pen.fillStyle = '#85fff3';
    for (let x = 6; x < relief.width; x += 18) pen.fillRect(x, height(x, z), 1.5, 1.5);
  }
  for (let x = 6; x < relief.width; x += 18) {
    pen.beginPath();
    for (let z = 0; z < 16; z++) pen.lineTo(x, height(x, z));
    pen.strokeStyle = '#61dada28';
    pen.stroke();
  }
  let last = -1;
  return (time, distance, apart, scan) => {
    if (time >= last && time - last < .03) return;
    last = time;
    ctx.clearRect(0, 0, 1120, 570);
    ctx.globalAlpha = .85 - .48 * apart;
    ctx.drawImage(relief, -665 + distance * 665, 0);
    const floor = 459 + 75 * apart;
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#4bbdd038';
    ctx.beginPath();
    for (let x = -65 + distance * 4400 % 54; x < 1180; x += 54) {
      ctx.moveTo(x, floor - 34);
      ctx.lineTo(560 + 1.52 * (x - 560), 570);
    }
    for (let n = 0; n < 12; n++) {
      const y = floor - 34 + n ** 1.85 * 1.55;
      ctx.moveTo(0, y);
      ctx.lineTo(1120, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#6affec';
    const beam = 1120 * scan;
    for (let i = 0; i < 490; i++) {
      const bright = (.5 + .5 * sin(9 * i + time * 2)) ** 2;
      const burst = Math.min(1, 15 * scan, 15 * (1 - scan));
      const x = (i * 277 + distance * (1000 + i % 8 * 190) + time * 7) % 1120;
      const y = (i * 73 % 563) + 8 * cos(i + time);
      ctx.globalAlpha = .15 + .58 * bright;
      ctx.fillRect(x, y, 1.8, 1.8);
      if (burst) {
        ctx.globalAlpha = burst * bright;
        ctx.fillRect(beam + 112 * sin(i) * bright, y, 3, 2);
      }
    }
  };
}

// Secuencia puramente gráfica, sin datos de pago ni comunicación con dispositivos.
(() => {
  const button = document.querySelector('.play-payment');
  const graphic = document.querySelector('.payment-path');
  const status = graphic.querySelector('figcaption');
  const steps = [
    'BUSKIT envía el monto de la venta al PAX A920.',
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
