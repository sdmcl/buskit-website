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
    return `<g clip-path="url(#lab-reveal)" class="cutaway">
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
    <g clip-path="url(#lab-reveal)" class="cutaway cargo-bay">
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
  const initial = [2, 3, 0, 1, 0, 3, 0, 2, 1, 0, 3, 2, 0, 3, 1, 2, 2, 0, 3, 0, 1, 3, 2, 1, 0, 1, 0, 2];
  const sales = [];
  const occupied = seat => initial[seat - 1] | (sales[0]?.seat === seat ? sales[0].leg : 0);
  const phone = connectMobile({
    deck: decks.lower, format, occupied, sales,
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
      'La tripulación comprueba qué asientos están ocupados y cuáles puede vender hasta Santiago.'],
    ['box', 'Llegada a Santiago', 'Envío', '024',
      'La agencia recibe la encomienda y registra el retiro. Todo el recorrido queda asociado al mismo número.']
  ];
  const seats = all('.sample-seat');
  const narrative = find('.narrative');
  const info = find('.detail strong');
  const chart = find('.telemetry');
  const photo = find('.attached-photo');
  const line = find('.speed');
  const route = find('.lab-route');
  const milestones = all('.track i');
  const wheels = all('use[href="#car-rueda"]');
  const scan = find('.scan');
  const reveal = find('#lab-reveal rect');
  const bars = scenes.map(() => find('.sequence').appendChild(document.createElement('i')));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const modal = document.querySelector('.tour');
  const seconds = 6;
  let scene, elapsed, frame, previous, visible = false;
  let seat, point, currentStatus;
  const clamp = n => Math.min(1, Math.max(0, n));
  const ease = t => .5 - .5 * Math.cos(Math.PI * clamp(t));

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
    chart.toggleAttribute('hidden', scene !== 2);
    bars.forEach((bar, i) => bar.style.setProperty('--fill', i < scene ? 1 : 0));
    for (const node of seats) {
      const n = Number(node.dataset.seat);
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
    if (scene === 0 || scene === 3) seats[seat - 1].classList.toggle('taken', booked);
  }

  const speedAt = t => 84 + 4 * Math.sin(1.56 * t) + 1.8 * Math.sin(3.62 * t);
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
      points.push((i ? 'L' : 'M') + 5 * i + ' ' + (32 - (v - 84) * 4).toFixed(1));
    }
    line.setAttribute('d', points.join(''));
  }

  function draw() {
    const t = elapsed;
    const u = t / seconds;
    const moving = scene === 2 || scene === 4;
    const distance = [0, 0, ease(u) / 2, .5, .5 + ease(u) / 2, 1][scene];
    const nextPoint = Math.round(distance * 4);
    if (nextPoint !== point) {
      point = nextPoint;
      lab.dispatchEvent(new CustomEvent('gpschange', { detail: point }));
    }
    route.style.setProperty('--distance', distance * 100 + '%');
    milestones.forEach((stop, i) => stop.classList.toggle('reached', distance >= i / 2));
    bars[scene].style.setProperty('--fill', u);
    // Al pasar el haz se ve el interior correspondiente, sin sustituir el vehículo.
    const opening = scene === 0 || scene === 3;
    const closing = scene === 1 || scene === 5;
    const xray = opening ? ease((t - .15) / 1.7) : closing ? ease((seconds - t) / 1.4) : scene === 2 ? 0 : 1;
    const apart = opening ? ease((t - .7) / 1.25) : closing ? ease((seconds - t - .3) / 1.3) : xray;
    reveal.setAttribute('width', 1120 * xray);
    scan.setAttribute('transform', 'translate(' + 1120 * xray + ' 0)');
    scan.style.opacity = Math.min(1, xray * 16, (1 - xray) * 16);
    find('#casco-alto').setAttribute('transform', 'translate(0 ' + (-62 * apart) + ')');
    const shift = 'translate(0 ' + 62 * apart + ')';
    find('#casco-base').setAttribute('transform', shift);
    find('.floor-light').setAttribute('transform', shift);
    find('.guides').style.opacity = apart;
    for (const wheel of wheels) {
      const turn = moving ? -Math.round(1080 * ease(u)) : 0;
      wheel.setAttribute('transform', 'rotate(' + turn + ' ' + wheel.x.baseVal.value + ' 301)');
    }
    lab.classList.toggle('loaded', (scene === 1 && t > 1.35) || scene > 1 && (scene < 5 || t < 2));
    switch (scene) {
      case 0:
        if (sales[0]) status('Piso 1 · Viaje completo', true);
        else if (t < 2.25) status('Piso 1 · Disponible');
        else status('Piso 1 · Pasaje emitido', true);
        break;
      case 1:
        status(t < 1.35 ? 'Bulto identificado' : phone.hasPhoto() ? 'En bodega · Foto recibida' : 'En bodega · Puerto Montt');
        break;
      case 2:
        trackSpeed(t);
        status('En ruta a Temuco');
        break;
      case 3:
        if (t < 3.25) status('Piso 1 · Disponible');
        else status('Piso 1 · Nuevo pasaje emitido', true);
        break;
      case 4: {
        const used = seats.slice(decks.upper.start - 1).filter(node => node.classList.contains('taken')).length;
        status(used + ' ocupados · ' + (decks.upper.count - used) + ' disponibles');
        break;
      }
      case 5:
        status(t < 2 ? 'Descarga en bodega' : t < 3.8 ? 'Recibido en agencia' : 'Entregado al destinatario');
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
    const floor = 450 + 62 * apart;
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
