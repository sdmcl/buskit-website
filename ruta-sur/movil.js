// Las dos caras giran en torno a la misma bisagra. El exterior es otra pantalla.
function connectMobile({ deck, format, occupied, sales, showSale, showCargo }) {
  const mobile = document.getElementById('celular');
  const get = selector => mobile.querySelector(selector);
  const stage = get('.mobile-stage');
  const display = get('#fold-display');
  const cases = [...mobile.querySelectorAll('[data-mobile]')];
  const play = get('.fold-play');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const modal = document.querySelector('.tour');
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const mark = '<img class="fd-mark" src="assets/marca.svg" alt="BUSKIT">';
  const status = `<div class="fd-status" aria-hidden="true">14:08
    <svg viewBox="0 0 50 16" fill="none" stroke="currentColor"><path d="M2 13V10M7 13V8M12 13V5M17 13V2" stroke-width="3"/>
      <rect x="24" y="2" rx="3" width="22" height="11"/><path stroke-width="6" d="M26 7.5h15"/><path d="M48 5v5"/></svg></div>`;
  const curve = 'M0 102 C18 102 22 80 36 83 S57 92 68 72 S87 69 103 60 S114 35 129 36 S149 52 169 35 S188 37 200 24 S223 26 238 7';
  const graph = `<svg class="fd-curve" viewBox="0 0 244 120" aria-hidden="true">
    <defs><linearGradient id="fd-glow" x2="0" y2="1"><stop stop-color="#51f7d8" stop-opacity=".57"/><stop offset="1" stop-color="#25d5cb" stop-opacity="0"/></linearGradient></defs>
    <path d="M0 22H240M0 62H240M0 102H240" stroke="#a9e8f557" stroke-dasharray="2 5"/>
    <path d="${curve}V120H0Z" fill="url(#fd-glow)"/>
    <path d="${curve}" stroke="#5efcdd" fill="none" stroke-width="3.8" stroke-linecap="round"/>
    <circle cx="238" cy="7" r="5" fill="white" stroke="#4ce8cd" stroke-width="2"/>
  </svg>`;
  const agencyBars = (rows) => rows.map(([agency, amount, percent], i) =>
    `<div class="fd-agency"><span>${agency}</span><strong>${amount}</strong><i style="--size:${percent}%;--delay:${i * .26}s"></i></div>`).join('');
  const heading = (label, value) => `<div class="fd-total"><span>${label}</span><strong>${value}</strong></div>`;
  const line = (label, value) => `<div class="fd-line"><span>${label}</span><b>${value}</b></div>`;
  const tag = (name, text) => `<div class="fd-tag">${icon(name)}${text}</div>`;
  const route = (origin, time) => `<div class="fd-trip"><span>${time}</span>
    <strong>${origin}</strong><strong>Santiago</strong></div>`;
  const ticket = `<div class="fd-ticket">${tag('ticket', 'Pasaje digital')}<b>Temuco ${icon('next')} Santiago</b>
    <span>Salida 14:30 · Piso 2</span><span>Asiento</span><strong>09</strong>
    <i></i><b>$18.000</b></div>`;
  const fleetMap = `<svg class="fd-map" viewBox="0 0 220 282" aria-hidden="true">
    <defs><pattern id="fd-blocks" width="30" height="50" patternTransform="rotate(24)" patternUnits="userSpaceOnUse">
      <path d="M0 0h30v50H0zM0 16h30M0 32h30" fill="#143c4d" stroke="#285462" stroke-width="2"/></pattern></defs>
    <rect width="220" height="282" fill="url(#fd-blocks)"/>
    <path d="M-5 46Q69 41 92 131T232 229" fill="none" stroke="#367fa3" stroke-width="12"/>
    <path d="M0 277L220 167M-5 2L220 131M10 166L209 1" fill="none" stroke="#498791" stroke-width="3"/>
    <path id="fd-path" d="M43 251L84 221Q98 210 85 182L64 152Q55 131 80 118L113 106Q164 90 151 70L136 34" stroke="#50e9d9" fill="none" stroke-width="5"/>
    <g fill="#092936" stroke="white" stroke-width="4"><circle cx="43" cy="251" r="6"/><circle cx="136" cy="34" r="6"/></g>
    <g fill="white" font-size="16" font-weight="700"><text x="60" y="258">Temuco</text><text x="22" y="39">Santiago</text></g>
    <g id="fd-gps"><circle r="29" fill="#55edd8" opacity=".24"/><circle r="19" fill="#50e9d9"/>
      <use href="#i-bus" x="-12" y="-12" width="24" height="24" fill="none" stroke="#062c3b" stroke-width="2"/></g>
  </svg>`;
  const parcel = '<img src="assets/encomiendas-buskit.webp" loading="lazy" alt="Bulto con etiqueta en la agencia">';
  const scenes = {
    management: [
      `${tag('brief', 'Gerencia')}${heading('Recaudación de hoy', '<span id="fd-money">$4.860.000</span>')}
        ${graph}<div class="fd-axis"><span>06:00</span><span>10:00</span><span>14:00</span></div>
        <div class="fd-stats"><div>Pasajeros<b id="fd-passengers">270</b></div><div>Salidas<b>12</b></div></div>`,
      `<h3>Ventas por agencia</h3>
       ${agencyBars([['Puerto Montt', '$2.250.000', 94], ['Temuco', '<span id="fd-temuco">$1.620.000</span>', 68], ['Santiago', '$990.000', 42]])}`,
      ['ticket', 'Venta registrada', 'Temuco · +$18.000']
    ],
    reports: [
      `${tag('bars', 'Informe de ventas')}${heading('Ventas del mes', '$56.000.000')}
       <div class="fd-columns">${[44, 61, 81, 72, 88, 99].map((height,i)=>
        `<div><i style="--size:${height}%;--delay:${i*.12}s"></i>${['Jul','Ago','Sep','Oct','Nov','Dic'][i]}</div>`).join('')}</div>
       ${line('Mes anterior','$50.000.000')}`,
      `<h3>Detalle del mes</h3>${agencyBars([['Puerto Montt', '$25.000.000', 96], ['Temuco', '$18.000.000', 69], ['Santiago', '$13.000.000', 50]])}`,
      ['bars', 'Ventas del mes', '+12 % frente a noviembre']
    ],
    sales: [
      `${tag('ticket', 'Venta de pasajes')}${route('Temuco', 'Salida 14:30')}
       ${line('Elige asiento','Piso 2')}<div class="fd-pick" aria-hidden="true">
       ${Array.from({length:12}, (_,i) => `<span class="${i===8 ? 'fd-chosen' : occupied(i+1)&2 ? 'fd-busy' : ''}">${format(i+1)}</span>`).join('')}</div>`,
      ticket, ['check','Pasaje emitido','Asiento 09 · Piso 2']
    ],
    fleet: [
      `${tag('pin', 'Control de flota')}${fleetMap}`,
      `<h3>Bus 024</h3><div class="fd-enroute"><i></i>En ruta</div>
        ${heading('Velocidad GPS','<span id="fd-speed">84</span> km/h')}
        ${line('Origen', 'Puerto Montt')}${line('Escala', 'Temuco')}`,
      ['bus','Próxima parada','Terminal Santiago']
    ],
    travel: [
      `${tag('company','Convenios')}${route('Puerto Montt', '08:30 · Escala en Temuco')}
      ${line('Elige asiento',deck.label)}<div class="fd-pick fd-seats" role="group" aria-label="Asientos para ambos tramos"></div>
      <div class="fd-receipt" hidden>${icon('check')}Pasaje emitido<span>Convenio · Operaciones</span></div>`,
      `<h3>Viaje de empresa</h3>${line('Centro de costo','Operaciones')}${line('Asiento','<span id="fd-choice"></span>')}
        <button type="button" id="book"></button><a class="fd-jump" href="#ingenieria" hidden>Ver en el bus ${icon('ext')}</a>`,
      ['company','Convenio activo','Puerto Montt → Santiago']
    ],
    cargo: [
      `${tag('camera','Registro de bultos')}<div class="fd-photo">${parcel}<i></i></div>`,
      `<h3>Orden de flete</h3>${line('Envío', '024')}${line('Agencia', 'Puerto Montt')}
       <div class="fd-proof">${parcel}</div><a class="fd-jump" href="#ingenieria">Ver en bodega ${icon('ext')}</a>`,
      ['check','Foto guardada','Orden de flete 024']
    ]
  };
  // La vista principal gira con la tapa. Es el mismo DOM en ambos formatos.
  const wing = side => `<div class="fd-wing ${side ? 'fd-right' : 'fd-left'}">
    <div class="fd-edge" aria-hidden="true"></div><div class="fd-bezel">
      <div class="fd-screen"><div class="fd-top">${side ? status : mark + status}</div>
      ${Object.entries(scenes).map(([id, pair]) => `<div class="fd-view" data-page="${id}" hidden>${pair[side]}</div>`).join('')}
      </div></div>
    </div>`;
  display.innerHTML = `<div class="fd-device">${wing(1)}<div class="fd-hinge"></div>${wing(0)}</div>
    <div class="fd-overlay" aria-hidden="true"><div class="fd-note"></div></div>`;
  const device = get('.fd-device');
  const overlay = get('.fd-overlay');
  const left = get('.fd-left');
  const right = get('.fd-right');
  const formats = [...mobile.querySelectorAll('[data-fold]')];
  const note = get('.fd-note');
  const seats = get('.fd-seats');
  const buy = get('#book');
  const jump = get('[data-page="travel"] a');
  const companyView = jump.parentNode;
  const receipt = get('.fd-receipt');
  const seatLabel = get('.fd-left [data-page="travel"] .fd-line span');
  const path = get('#fd-path');
  const distance = path.getTotalLength();
  const marker = get('#fd-gps');
  const speed = get('#fd-speed');
  const money = get('#fd-money');
  const passengers = get('#fd-passengers');
  const temuco = get('#fd-temuco');
  const pesos = new Intl.NumberFormat('es-CL');
  const pages = [...mobile.querySelectorAll('.fd-view')];
  const seconds = 10.6, opening = 3.35, unfold = 1.4, close = 9.55;
  let index = 0, time = 0, frame, previous;
  let visible = false, paused = false, photo = false;
  let choice = null, current, compact, transition, fold = 1, pinnedAt;

  function refreshSeats() {
    for (const seat of seats.children) {
      const number = Number(seat.value);
      const taken = Boolean(occupied(number));
      seat.disabled = taken || sales.length > 0;
      if (!choice && !seat.disabled) choice = number;
      seat.setAttribute('aria-label', 'Asiento ' + format(number) + (taken ? ', ocupado' : ', libre'));
      seat.setAttribute('aria-pressed', number === choice);
    }
    jump.hidden = !sales.length;
    receipt.hidden = !sales.length;
    seatLabel.textContent = sales.length ? 'Asiento ' + format(choice) : 'Elige asiento';
    buy.textContent = sales.length ? 'Deshacer compra' : 'Comprar · ' + format(choice);
    get('#fd-choice').textContent = format(choice);
  }
  for (let i = deck.start; i < deck.start + deck.count; ++i) {
    const seat = document.createElement('button');
    seat.type = 'button';
    seat.value = i;
    seat.textContent = format(i);
    seat.addEventListener('click', () => {
      if (sales.length) return;
      choice = i;
      refreshSeats();
    });
    seats.append(seat);
  }
  refreshSeats();
  buy.addEventListener('click', () => {
    if (sales.length) sales.pop();
    else if (!occupied(choice)) sales.push({ seat: choice, leg: 3, mobile: true });
    refreshSeats();
    message();
    mobile.dispatchEvent(new Event('availabilitychange'));
  });
  jump.addEventListener('click', showSale);
  get('[data-page="cargo"] a').addEventListener('click', () => { photo = true; showCargo(); });

  function message() {
    const [symbol, title, detail] = current === 'travel' && sales.length
      ? ['check', 'Pasaje emitido', 'Asiento ' + format(choice) + ' · ' + deck.label]
      : scenes[current][2];
    note.innerHTML = `${icon(symbol)}<div><strong>${title}</strong><span>${detail}</span></div>`;
  }
  function select(i, openCover) {
    index = i;
    time = openCover ? (paused || reduced.matches ? 2.5 : 0) : 7.9;
    pinnedAt = null;
    stage.classList.toggle('fd-static', paused);
    current = cases[i].dataset.mobile;
    transition = null;
    mobile.dataset.feature = current;
    display.setAttribute('aria-describedby', 'info-' + current);
    cases.forEach((button, n) => {
      button.setAttribute('aria-pressed', i === n);
      get('#info-' + button.dataset.mobile).classList.toggle('active', i === n);
    });
    pages.forEach(page => { page.hidden = page.dataset.page !== current; });
    message();
    render();
  }

  const clamp = t => Math.max(0, Math.min(1, t));
  const smooth = t => .5 - Math.cos(Math.PI * clamp(t)) * .5;
  function screenMode(single) {
    if (compact === single) return;
    compact = single;
    display.classList.toggle('fd-single', single);
    formats[0].setAttribute('aria-pressed', single);
    formats[1].setAttribute('aria-pressed', !single);
    // Una sola selección y un solo botón de emisión, también en la pantalla exterior.
    (single ? seats.parentNode : companyView).append(buy, jump);
  }
  function render() {
    const still = reduced.matches, t = time;
    const dataTime = pinnedAt ?? t;
    const closing = smooth((t - close) / (seconds - close));
    fold = transition
      ? transition.from + (transition.to - transition.from) * smooth(transition.progress)
      : 1 - smooth((t - opening) / unfold) + closing;
    const depth = -12 * Math.sin(fold * Math.PI);
    const interactive = current === 'travel' || current === 'cargo';
    const progress = interactive ? (smooth((t - opening) / unfold) + closing) / 2 : t / seconds;
    const phase = (index + progress) * Math.PI;
    const yaw = still ? -8 : -11 + 6 * Math.sin(phase);
    const angle = 10 + 170 * fold;
    screenMode(angle + yaw > 90);
    if (right.inert !== (fold > .08)) right.inert = fold > .08;
    if (left.inert !== (fold > .08 && fold < .92)) left.inert = fold > .08 && fold < .92;
    const pose = `translate3d(${-25 * fold}%,${still ? 0 : Math.cos(phase) * 1.2}%,${depth}em) rotateX(5deg) rotateY(${yaw}deg) rotateZ(${2 - 5 * fold}deg)`;
    device.style.transform = pose;
    overlay.style.transform = pose;
    left.style.transform = `rotateY(${angle}deg)`;
    cases[index].style.setProperty('--read', still || paused ? 1 : t / seconds);
    const reveal = (1 - smooth(fold * 5)) * (paused || still ? 1 : smooth((t - 6.2) / .58) * (1 - smooth((t - 9) / .5)));
    note.style.transform = `translate3d(${reveal * 2.1}em,${(1-reveal)*.7}em,${reveal * 3.2}em) scale(${reveal})`;
    if (current === 'management') {
      const delta = Math.round(smooth((dataTime - 4.7) / 1.9) * 18) * 1000;
      const total = '$' + pesos.format(4842000 + delta);
      if (money.textContent !== total) {
        money.textContent = total;
        temuco.textContent = '$' + pesos.format(1602000 + delta);
        passengers.textContent = delta === 18000 ? '270' : '269';
      }
    } else if (current === 'fleet') {
      const point = path.getPointAtLength(distance * (.09 + .78 * dataTime / seconds));
      marker.setAttribute('transform', `translate(${point.x} ${point.y})`);
      const kmh = String(Math.round(84 + 3 * Math.sin(dataTime * 1.2)));
      if (speed.textContent !== kmh) speed.textContent = kmh;
    } else if (current === 'cargo' && t > 2.45) photo = true;
  }
  function tick(now) {
    const elapsed = Math.min(.1, (now - previous) / 1000);
    previous = now;
    if (transition) {
      transition.progress += elapsed / unfold;
      if (transition.progress >= 1) {
        transition = null;
        render();
        sync();
        return;
      }
    } else time += elapsed;
    if (time >= seconds) select((index + 1) % cases.length, true);
    else render();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const running = visible && (!paused || transition) && !document.hidden && !modal.open && !reduced.matches;
    stage.classList.toggle('in-view', running && !paused);
    play.hidden = reduced.matches;
    play.classList.toggle('stopped', paused);
    play.setAttribute('aria-label', (paused ? 'Reanudar' : 'Pausar') + ' recorrido del celular');
    if (!running) return;
    previous = performance.now();
    frame = requestAnimationFrame(tick);
  }
  play.addEventListener('click', () => {
    paused = !paused;
    if (!paused) pinnedAt = null;
    sync();
  });
  formats.forEach(button => button.addEventListener('click', () => {
    const single = button.dataset.fold === 'single';
    pinnedAt ??= time;
    paused = true;
    stage.classList.add('fd-static');
    time = single ? 2.5 : 7.9;
    transition = reduced.matches || fold === Number(single) ? null
      : { from: fold, to: Number(single), progress: 0 };
    render();
    sync();
  }));
  for (const trigger of document.querySelectorAll('[data-mobile]')) {
    trigger.addEventListener('click', () => {
      const i = cases.findIndex(b => b.dataset.mobile === trigger.dataset.mobile);
      const direct = trigger.tagName === 'A';
      select(i, !direct && (paused || reduced.matches ? compact : true));
      if (direct && !paused && !reduced.matches) {
        time = opening + unfold;
        render();
      }
      sync();
    });
  }
  // Detener la rotación al operar los asientos o los enlaces con el teclado.
  function hold() {
    paused = true;
    stage.classList.add('fd-static');
    render();
    sync();
  }
  display.addEventListener('focusin', hold);
  display.addEventListener('pointerdown', event => {
    if (event.target.closest('a,button,.fd-seats')) hold();
  });
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(modal, { attributes: true, attributeFilter: ['open'] });
  reduced.addEventListener('change', () => { select(index, false); sync(); });
  new IntersectionObserver(entries => {
    visible = entries.at(-1).intersectionRatio >= .32;
    sync();
  }, { threshold: .32 }).observe(stage);
  select(0, !reduced.matches);
  sync();
  return { hasPhoto: () => photo };
}
