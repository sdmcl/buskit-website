// La elección se limita a esta página. Al cambiar el sistema se respeta la nueva preferencia.
const siteMotion = (() => {
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  const button = document.querySelector('.motion-choice');
  const label = button.querySelector('span');
  const preference = new EventTarget();

  function apply(allow) {
    const override = system.matches && allow;
    const reduced = system.matches && !override;
    button.hidden = !system.matches;
    label.textContent = override ? 'Volver a la vista estática' : 'Activar experiencia animada';
    document.documentElement.classList.toggle('motion-enabled', override);
    if (preference.matches === reduced) return;
    preference.matches = reduced;
    preference.dispatchEvent(new Event('change'));
  }

  button.addEventListener('click', () => apply(preference.matches));
  system.addEventListener('change', () => apply(false));
  apply(false);
  return preference;
})();

(() => {
  const ticket = document.querySelector('#pasajes .ticket');
  const stops = ticket.querySelectorAll('.stops dd');
  const via = ticket.querySelector('.pass-via');
  const caption = ticket.querySelector('.pass-back p');
  const line = ticket.querySelector('.pass-stops');
  const views = Array.from(ticket.querySelectorAll('.pass-scenery img'));
  const reduced = siteMotion;

  // Cada secuencia corresponde a los paisajes del reverso en el orden del viaje.
  const cities = ['Puerto Montt', 'Temuco', 'Santiago'];
  const journeys = [[0, 1, 2], [2, 1], [1, 0], [2, 1, 0], [0, 1], [1, 2]];
  let journey = 0;
  let timer;
  let visible = false;

  function printFace(route) {
    stops[0].textContent = cities[route[0]];
    via.hidden = route.length === 2;
    stops[2].textContent = cities[route.at(-1)];
  }

  function visit(route, index) {
    const city = route[index];
    views.forEach((image, i) => image.classList.toggle('current', i === city));
    caption.firstElementChild.textContent = index === 0 ? 'Origen' : index === route.length - 1 ? 'Destino' : 'Escala';
    caption.lastElementChild.textContent = cities[city];
    line.style.setProperty('--progress', 100 * index / (route.length - 1) + '%');
  }

  function prepareTrip(route) {
    line.replaceChildren(...route.map((city, i) => {
      const label = document.createElement('span');
      label.textContent = cities[city];
      label.style.left = 100 * i / (route.length - 1) + '%';
      return label;
    }));
    visit(route, 0);
  }

  // Cambiar los datos de cada cara mientras queda fuera de vista evita saltos.
  function showTrip() {
    const route = journeys[journey];
    prepareTrip(route);
    ticket.classList.add('reversed');
    let index = 0;
    function advance() {
      visit(route, ++index);
      if (index < route.length - 1) {
        timer = setTimeout(advance, 1350);
        return;
      }
      journey = (journey + 1) % journeys.length;
      printFace(journeys[journey]);
      timer = setTimeout(() => {
        ticket.classList.remove('reversed');
        timer = setTimeout(showTrip, 5150);
      }, 1650);
    }
    timer = setTimeout(advance, 1500);
  }

  function sync() {
    clearTimeout(timer);
    const play = visible && !document.hidden && !reduced.matches;
    ticket.classList.toggle('running', play);
    ticket.classList.remove('reversed');
    if (reduced.matches) journey = 0;
    printFace(journeys[journey]);
    if (play) timer = setTimeout(showTrip, 4300);
  }

  new IntersectionObserver(entries => {
    visible = entries.at(-1).intersectionRatio >= .25;
    sync();
  }, { threshold: .25 }).observe(ticket);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
})();

;
// Convenios. Los datos se mantienen dentro de la ilustración.
(() => {
  const stage = document.querySelector('.agreements-show');
  if (!stage) return;

  const keyboard = [
    ['esc', '☀', '☼', '▥', '⌕', '◉', '☾', '◀', 'Ⅱ', '▶', '◁', '◀', '◀', '⏻'],
    ['º', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '’', '¡', '⌫'],
    ['⇥', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'ˊ', '+', '↵'],
    ['⇪', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ', '´', 'Ç'],
    ['⇧', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '-', '⇧'],
    ['fn', 'ctrl', 'alt', '⌘', '', '⌘', 'alt', '◀', '▲', '▶']
  ].map(row => '<div>' + row.map(key => '<span>' + key + '</span>').join('') + '</div>').join('');

  const icon = name => `<svg class="icon"><use href="#i-${name}"/></svg>`;
  stage.innerHTML = `
    <div class="cv-scene" aria-hidden="true">
      <div class="cv-book">
        <div class="cv-base">
          <div class="cv-keys">${keyboard}</div>
          <div class="cv-pad"></div>
          <div class="cv-bevel"></div>
        </div>
        <div class="cv-lid">
          <div class="cv-screen">
            <div class="cv-head">
              <img src="../assets/marca.svg" alt="">
              <span>${icon('company')}Portal empresa</span>
            </div>
            <div class="cv-trip">
              <b>Viajes del equipo</b>
              <div class="cv-route">
                <span>Puerto Montt</span><span>Temuco</span><span>Santiago</span>
              </div>
              <div class="cv-person">
                <span>Pasajera<strong>Paula Silva</strong></span>
                <span>Centro de costo<strong>Operaciones ${icon('check')}</strong></span>
              </div>
            </div>
            <div class="cv-ledger">
              <b>Cartola del convenio</b>
              <div><span>${icon('check')}Pasaje emitido</span><strong>$32.000</strong></div>
              <span>Paula Silva · Operaciones</span>
            </div>
          </div>
        </div>
      </div>
      <div class="cv-pass">
        <div class="cv-printed">
          <img src="../assets/grabado-sur.svg" alt="">
          <img src="../assets/buskit-logo.svg" alt="">
          <strong>Puerto Montt ${icon('next')} Santiago</strong>
          <span>Paula Silva · 08:30</span>
        </div>
        <div class="cv-number">Asiento<b>09</b><img src="../assets/folio-09.svg" alt=""></div>
      </div>
    </div>`;

  const reduced = siteMotion;
  let visible = false;
  function sync() {
    stage.classList.toggle('cv-playing', visible && !reduced.matches && !document.hidden);
  }
  new IntersectionObserver(entries => {
    visible = entries.at(-1).intersectionRatio >= .2;
    sync();
  }, { threshold: .2 }).observe(stage);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();

;
(() => {
  const stage = document.querySelector('.parcel-show');
  const reduced = siteMotion;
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

;
// El texto original sigue disponible para lectores de pantalla y sin canvas.
(() => {
  const panel = document.querySelector('.milestone');
  if (!panel) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const years = document.createElement('div');
  years.className = 'journey-years';
  years.innerHTML = '<time datetime="2007">2007</time><i></i><span>Rumbo a los 20 años</span><i></i><time datetime="2027">2027</time>';
  const figure = document.createElement('div');
  figure.className = 'journey-volume';
  figure.setAttribute('aria-hidden', 'true');
  figure.append(canvas, 'millones de pasajes vendidos');

  // Perfiles del signo, del seis y del cero. El interior se recorre en sentido inverso
  // para que la luz incida en la pared opuesta dentro de cada abertura.
  function contour(d, inside = false) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    const length = path.getTotalLength();
    const count = Math.ceil(length / 4.5);
    const points = Array.from({ length: count }, (_, i) => path.getPointAtLength(length * i / count));
    let area = 0;
    for (const [i, point] of points.entries()) {
      const next = points[(i + 1) % count];
      area += point.x * next.y - next.x * point.y;
    }
    if ((area < 0) !== inside) points.reverse();
    return points;
  }
  const profiles = [
    contour('M-322 -79h51q5 0 5 5v63h64q5 0 5 5v50q0 5 -5 5h-64v64q0 5 -5 5h-51q-5 0 -5 -5V49h-64q-5 0 -5 -5V-6q0 -5 5 -5h64v-63q0 -5 5 -5Z'),
    contour('M81 -79C74 -131 31 -160 -28 -160C-110 -160 -157 -99 -157 5C-157 107 -113 160 -31 160C40 160 89 114 89 51C89 -9 47 -52 -14 -52Q-59 -52 -87 -21C-84 -78 -64 -101 -29 -101Q3 -101 11 -73Z'),
    contour('M-33 7C29 7 31 100 -32 100C-97 100 -97 7 -33 7Z', true),
    contour('M260 -160C176 -160 129 -96 129 0S176 160 260 160S391 96 391 0S344 -160 260 -160Z'),
    contour('M260 -96C300 -96 317 -60 317 0S300 96 260 96S203 60 203 0S220 -96 260 -96Z', true)
  ];

  // Luz fría sobre los cantos mecanizados. La paleta se calcula una vez.
  const edge = Array.from({ length: 128 }, (_, i) => {
    const a = i * Math.PI / 64;
    const light = .5 + .5 * Math.cos(a + 1.1);
    const highlight = Math.max(0, Math.cos(3 * a + 1.3)) ** 14;
    return 'hsl(' + (193 - 18 * light) + ' 78% ' + (16 + 29 * light + 29 * highlight) + '%)';
  });

  function paint(time) {
    const phase = time * Math.PI / 6;
    const tilt = .26 + .085 * Math.sin(phase + 1.2);
    const turn = -.19 + .16 * Math.sin(phase);
    const roll = -.045 + .032 * Math.sin(phase - .9);
    const ax = Math.cos(tilt), bx = Math.sin(tilt);
    const ay = Math.cos(turn), by = Math.sin(turn);
    const az = Math.cos(roll), bz = Math.sin(roll);
    function project(point, depth) {
      const x = point.x * ay + depth * by;
      const z = depth * ay - point.x * by;
      const y = point.y * ax - z * bx;
      const scale = 1650 / (1650 - point.y * bx - z * ax);
      return {
        x: 448 + (x * az - y * bz) * scale,
        y: 206 + (y * az + x * bz) * scale
      };
    }

    ctx.clearRect(0, 0, 900, 430);
    const face = new Path2D();
    const back = new Path2D();
    const walls = new Map();
    for (const profile of profiles) {
      let p = project(profile.at(-1), 0);
      let q = project(profile.at(-1), -74);
      face.moveTo(p.x, p.y);
      back.moveTo(q.x, q.y);
      for (const point of profile) {
        const next = project(point, 0);
        const far = project(point, -74);
        const dx = next.x - p.x, dy = next.y - p.y;
        if (dx * (q.y - p.y) < dy * (q.x - p.x)) {
          // Las caras detrás de la cifra se descartan antes de pintar.
          const angle = Math.atan2(-dx, dy) + turn + .23 * Math.sin(phase);
          const color = edge[Math.round(angle * 64 / Math.PI) & 127];
          if (!walls.has(color)) walls.set(color, new Path2D());
          const wall = walls.get(color);
          wall.moveTo(p.x, p.y);
          wall.lineTo(next.x, next.y);
          wall.lineTo(far.x, far.y);
          wall.lineTo(q.x, q.y);
          wall.closePath();
        }
        face.lineTo(next.x, next.y);
        back.lineTo(far.x, far.y);
        p = next;
        q = far;
      }
      face.closePath();
      back.closePath();
    }
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#073743';
    ctx.fill(back, 'evenodd');
    ctx.lineWidth = 1.1;
    for (const [color, wall] of walls) {
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.fill(wall);
      ctx.stroke(wall);
    }
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#8afbeb91';
    ctx.stroke(back);

    const silver = ctx.createLinearGradient(423 + 110 * by, 41, 494, 368);
    silver.addColorStop(0, '#ffffff');
    silver.addColorStop(.27, '#eaf7fb');
    silver.addColorStop(.48, '#b8ced8');
    silver.addColorStop(.56, '#eef9fd');
    silver.addColorStop(.8, '#ffffff');
    silver.addColorStop(1, '#a3c2cd');
    const bevel = ctx.createLinearGradient(360, 42, 452, 342);
    bevel.addColorStop(0, '#fbffff');
    bevel.addColorStop(.5, '#92aebd');
    bevel.addColorStop(.76, '#ffffff');
    bevel.addColorStop(1, '#79c0c1');
    ctx.strokeStyle = bevel;
    ctx.lineWidth = 8;
    ctx.stroke(face);
    ctx.fillStyle = silver;
    ctx.fill(face, 'evenodd');
    ctx.strokeStyle = '#ffffffed';
    ctx.lineWidth = 1.6;
    ctx.stroke(face);

    // Un reflejo se desplaza por el metal sin oscurecer la cifra.
    const x = -310 + (time % 6) * 252;
    const shine = ctx.createLinearGradient(x - 175, 125, x + 105, 219);
    shine.addColorStop(0, '#ffffff00');
    shine.addColorStop(.43, '#ffffff4a');
    shine.addColorStop(.55, '#ffffffed');
    shine.addColorStop(.64, '#ffffff60');
    shine.addColorStop(1, '#ffffff00');
    ctx.fillStyle = shine;
    ctx.fill(face, 'evenodd');
  }

  const reduced = siteMotion;
  let active = false, frame, last = 0, time = 0;
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < 1000 / 36) return;
    time += Math.min(now - last, 80) / 1000;
    last = now;
    paint(time);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const moving = active && !document.hidden && !reduced.matches;
    panel.classList.toggle('journey-moving', moving);
    if (moving) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function resize() {
    const width = Math.min(1800, Math.round(panel.clientWidth * Math.min(2, devicePixelRatio)));
    if (!width) return;
    canvas.width = width;
    canvas.height = Math.round(width * 430 / 900);
    ctx.setTransform(width / 900, 0, 0, canvas.height / 430, 0, 0);
    paint(time);
  }
  panel.append(figure, years);
  panel.classList.add('journey');
  resize();
  new ResizeObserver(resize).observe(panel);
  new IntersectionObserver(entries => {
    active = entries.at(-1).isIntersecting;
    sync();
  }).observe(panel);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
})();

;
// Maqueta local N96. No inicia ventas ni solicita acceso al terminal.
(() => {
  const stage = document.querySelector('.klap-show');
  if (!stage) return;
  const logo = `
    <svg viewBox="0 0 104 46" aria-hidden="true">
      <path fill="var(--k, #00bd95)" d="M2 4Q2 0 6 0T10 4V19L19 11Q24 8 26 13Q27 16 24 18L17 24L25 31Q28 36 24 38Q21 40 18 37L10 29V35Q10 39 6 39T2 35Z"/>
      <path fill="currentColor" d="M30 4Q30 0 34 0T38 4V35Q38 39 34 39T30 35Z"/>
      <path fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"
        d="M65 25a10 10 0 1 0 0 .1M65 15v20M80 24a10 10 0 1 1 0 .1M80 15v27"/>
    </svg>`;

  // El papel sigue un arco. Cada banda muestra la parte correspondiente del mismo boleto.
  const roll = Array.from({ length: 10 }, (_, i) => {
    const angle = i * .09;
    const y = -100 * Math.sin(angle);
    const z = 100 * (Math.cos(angle) - 1);
    return `<span style="transform: translate3d(0,${y}em,${z}em) rotateX(${angle + .045}rad); --feed: ${(9 - i) * -9}em"></span>`;
  }).join('');

  // La ilustración reutiliza el diseño y las ondas del celular, sin controles activos.
  const seats = Array.from({ length: 12 }, (_, i) => {
    const occupied = [5, 6, 7, 8, 11].includes(i + 1);
    return `<span class="n96-place${occupied ? ' n96-taken' : ''}">${String(i + 1).padStart(2, '0')}</span>`;
  }).join('');
  stage.innerHTML = `
    <svg class="n96-wave" viewBox="0 0 800 600" aria-hidden="true" fill="none">
      <g stroke="#188b90" stroke-dasharray=".1 6" stroke-linecap="round" stroke-width="1.5">
        <use href="#wave-set" transform="rotate(-20 375 300)" opacity=".28"/>
        <use href="#wave-set" transform="rotate(-10 375 300)" opacity=".55"/>
        <use href="#wave-set" opacity=".86"/>
        <use href="#wave-set" transform="rotate(10 375 300)" opacity=".65"/>
        <use href="#wave-set" transform="rotate(20 375 300)" opacity=".45"/>
        <use href="#wave-set" transform="rotate(30 375 300)" opacity=".3"/>
        <use href="#wave-set" transform="rotate(40 375 300)" opacity=".2"/>
      </g>
      <use href="#mobile-wave" stroke="#00847c" stroke-width="3" stroke-linecap="round"/>
    </svg>
    <div class="n96" aria-hidden="true">
      <div class="n96-top">
        <svg viewBox="0 0 60 40">
          <g fill="none" stroke="white" stroke-width="2.4" stroke-linecap="round">
            <path d="M18 20q3 4 0 8m6-12q6 8 0 16m6-20q9 12 0 24m6-28q12 16 0 32"/>
          </g>
        </svg>
      </div>
      <div class="n96-side">
        <svg viewBox="0 0 74 226">
          <defs>
            <linearGradient id="n96-edge" x2="1" y2=".2">
              <stop stop-color="#a6b0b7"/><stop offset=".18" stop-color="#f9fcfd"/>
              <stop offset=".25" stop-color="#c6d2d6"/><stop offset=".6" stop-color="#9aaab1"/>
            </linearGradient>
            <linearGradient id="n96-plastic" x1="0" y1="0" x2=".42" y2=".8">
              <stop stop-color="#8affde"/><stop offset=".14" stop-color="#2edcba"/>
              <stop offset=".3" stop-color="#00b394"/><stop offset=".45" stop-color="#00826e"/>
              <stop offset=".57" stop-color="#12c69d"/><stop offset="1" stop-color="#007c74"/>
            </linearGradient>
          </defs>
          <path fill="url(#n96-plastic)" d="M5 0H46Q70 0 70 27T52 62Q28 67 28 94V214Q28 222 13 222H6Z"/>
          <path fill="none" stroke="#026456" stroke-width=".45" d="M48 2Q68 2 68 27T50 59"/>
          <path fill="url(#n96-edge)" d="M5 0H13Q24 4 24 27V216Q24 222 15 222H5Z"/>
          <path fill="#16344b" d="M7 0H13Q19 1 20 16V29Q17 25 9 25H7Z"/>
          <path fill="none" stroke="#71818c" stroke-width=".5" d="M6 26H17Q22 27 22 33V220"/>
          <g fill="#edf5f5" stroke="#8e9fa9" stroke-width="1">
            <rect x="12" y="52" width="7" height="18" rx="2"/>
            <rect x="12" y="75" width="7" height="28" rx="2"/>
          </g>
          <path stroke="white" stroke-width="1" d="M13 54V69M13 76V101"/>
        </svg>
        ${logo}
      </div>
      <div class="n96-rim"></div>
      <div class="n96-face">
        <div class="n96-printer">${logo}</div>
        <div class="n96-display">
          <div class="n96-sales">
            <div class="phone-top">
              <img src="../assets/marca.svg" alt="">
              <span>A bordo</span>
            </div>
            <div class="travel-heading">
              <b>Castro <svg class="icon"><use href="#i-next"/></svg> Puerto Montt</b>
              <span>06:20 – 09:45 · Semi cama</span>
            </div>
            <div class="phone-body">
              <div>
                <div class="deck-caption"><b>Elige asiento</b><span>Piso 2</span></div>
                <div class="mobile-seats">${seats}</div>
                <div class="seat-key"><span>Libre</span><span>Ocupado</span></div>
              </div>
              <span class="phone-action">Cobrar $10.000</span>
            </div>
          </div>
          <div class="n96-done">
            ${logo}
            <svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="29" fill="#0c9f80"/><path d="M16 30l10 10 18-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <b>Pago aprobado</b>
            <strong>$10.000</strong>
            <span>Castro → Puerto Montt</span>
            <span>Asiento 09 · 06:20</span>
            <small>Pasaje emitido</small>
          </div>
        </div>
        <div class="n96-lens"></div>
      </div>
      <div class="n96-roll">${roll}</div>
    </div>`;

  const reduced = siteMotion;
  let visible = false;
  function sync() {
    stage.classList.toggle('playing', visible && !document.hidden && !reduced.matches);
  }
  new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting;
    sync();
  }).observe(stage);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
})();

;
// Las dos caras giran en torno a la misma bisagra. El exterior es otra pantalla.
function connectMobile({ deck, format, occupied, sales, showSale, showCargo }) {
  const mobile = document.getElementById('celular');
  const get = selector => mobile.querySelector(selector);
  const stage = get('.mobile-stage');
  const display = get('#fold-display');
  const cases = [...mobile.querySelectorAll('[data-mobile]')];
  const play = get('.fold-play');
  const reduced = siteMotion;
  const modal = document.querySelector('.tour');
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const mark = '<img class="fd-mark" src="../assets/marca.svg" alt="BUSKIT">';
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
  const parcel = '<img src="../assets/encomiendas-buskit.webp" loading="lazy" alt="Bulto con etiqueta en la agencia">';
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

;
// Una sola línea de tiempo enlaza el pasaje, la ocupación y la recaudación.
(() => {
  const stage = document.querySelector('.connection-stage');
  if (!stage) return;

  const seats = Array.from({length: 20}, (_, i) =>
    `<i class="${i === 8 ? 'cx-nine' : [0, 6, 12, 16, 18].includes(i) ? 'cx-open' : ''}"></i>`
  ).join('');
  stage.innerHTML = `
    <canvas aria-hidden="true"></canvas>
    <div class="cx-stop">
      <div class="cx-model" aria-hidden="true">
        <div class="cx-desk">
          <div class="cx-stand"></div>
          <div class="cx-monitor">
            <img src="../assets/marca.svg" alt="">
            <div class="cx-seats">${seats}</div>
            <div class="cx-total"><b>$18.000</b></div>
          </div>
        </div>
        <div class="cx-desk cx-foreground">
          <div class="cx-ticket">
            <img src="../assets/buskit-logo.svg" alt="">
            <img src="../assets/folio-09.svg" alt="">
            <b>09</b>
          </div>
        </div>
      </div>
      <div class="cx-detail">Venta en boletería<strong>$18.000</strong><span>Temuco → Santiago</span></div>
    </div>
    <div class="cx-stop">
      <div class="cx-model" aria-hidden="true">
        <div class="cx-coach">
          <img src="../assets/perfil-buskit.webp" loading="lazy" width="2172" height="724" alt="">
          <div class="cx-marker">09</div>
        </div>
      </div>
      <div class="cx-detail">Ocupación del bus<strong><b>35</b> de 43</strong><span>Piso 2 · Asiento 09</span></div>
    </div>
    <div class="cx-stop">
      <div class="cx-model" aria-hidden="true">
        <div class="cx-fold">
          <div class="cx-leaf">
            <img src="../assets/marca.svg" alt="">
            <svg viewBox="0 0 88 88" fill="none">
              <g stroke-width="7" transform="rotate(-90,44,44)">
                <circle cx="44" cy="44" r="36" stroke="#35637b"/>
                <circle cx="44" cy="44" r="36" stroke="#50e9d9" stroke-dasharray="189 227"/>
              </g>
              <path d="M28 45l10 10 21-22" stroke="white" stroke-width="5" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="cx-leaf">
            <svg viewBox="0 0 84 128" fill="none">
              <path d="M3 14H81M3 45H81M3 76H81M3 107H81" stroke="#a6fdf7" opacity=".25"/>
              <path d="M4 94L18 78 31 82 42 58 53 62 65 39 79 22V108H4Z" fill="#50e9d9" opacity=".15"/>
              <path d="M4 94L18 78 31 82 42 58 53 62 65 39 79 22" stroke="#65faee" stroke-linejoin="round" stroke-width="4"/>
              <circle cx="79" cy="22" r="4.8" fill="white"/>
            </svg>
          </div>
          <div class="cx-notice"><b>+$18.000</b></div>
        </div>
      </div>
      <div class="cx-detail">Gerencia<strong>$4.842.000</strong><span>Recaudación del día</span></div>
    </div>`;

  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const stations = [...stage.querySelectorAll('.cx-model')];
  const occupied = stage.querySelector('.cx-detail b');
  const sales = stage.querySelector('.cx-stop:last-child strong');
  const reduced = siteMotion;
  let visible = false, frame = 0, elapsed = 0, last = 0, phase = -1;
  let links = [];
  function measure() {
    if (!ctx) return;
    const area = stage.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(area.width * dpr);
    canvas.height = Math.round(area.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const centers = stations.map(el => {
      const box = el.getBoundingClientRect();
      return { x: box.left + box.width / 2 - area.left, y: box.top + box.height * .55 - area.top };
    });
    links = centers.slice(1).map((end, i) => {
      const start = centers[i];
      const dx = end.x - start.x, dy = end.y - start.y;
      // El destello recorre el espacio visible, no el ancho oculto detrás del bus.
      const [from, to] = dy > dx ? [.22, .81] : i ? [.37, .84] : [.37, .66];
      return { start, from, to, length: Math.hypot(dx, dy), angle: Math.atan2(dy, dx) };
    });
    draw();
  }

  // Trabajar en el eje de cada enlace permite pasar a una ruta vertical en el celular.
  function signal({start, from, to, length, angle}, progress) {
    ctx.save();
    ctx.translate(start.x, start.y);
    ctx.rotate(angle);
    const bend = Math.min(27, length * .09);
    const wave = p => bend * Math.sin(p * Math.PI * 2);
    const head = from + progress * (to - from);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 1;
    for (let layer = -2; layer <= 2; layer++) {
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const p = i / 60;
        ctx.lineTo(p * length, wave(p + layer * .035) + layer * 3);
      }
      ctx.strokeStyle = layer ? '#43d7e34d' : '#66f9e79e';
      ctx.stroke();
    }
    for (let i = 0; i < 100; i++) {
      const p = (i * .618 + elapsed * .000067) % 1;
      const arm = 1 + Math.sin(i * 22) * .7;
      const y = wave(p) + arm * Math.sin(p * 17 + i * 5) * 10;
      ctx.fillStyle = '#6bfbee94';
      ctx.fillRect(p * length, y, arm, arm);
    }
    if (progress >= 0 && progress <= 1.25) {
      for (let j = 0; j < 36; j++) {
        const p = head - j * .008;
        if (p <= 0 || p >= 1) continue;
        const r = 1 - j / 36;
        ctx.globalAlpha = r * Math.min(1, (1 - p) * 10, (1.25 - progress) * 4);
        ctx.beginPath();
        ctx.arc(p * length, wave(p), 2.7 * r, 0, Math.PI * 2);
        ctx.fillStyle = '#65ffee';
        ctx.fill();
      }
      if (head < 1) {
        ctx.globalAlpha = Math.min(1, (1 - head) * 10);
        ctx.translate(head * length, wave(head));
        const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 22);
        glow.addColorStop(0, '#eaffff');
        glow.addColorStop(.23, '#65ffeebe');
        glow.addColorStop(1, '#34efef00');
        ctx.fillStyle = glow;
        ctx.fillRect(-22, -22, 44, 44);
      }
    }
    ctx.restore();
  }
  function draw() {
    const time = reduced.matches ? 6500 : elapsed;
    const next = time < 450 ? 0 : time < 2700 ? 1 : time < 5100 ? 2 : 3;
    if (phase !== next) {
      phase = next;
      stage.classList.toggle('cx-paid', phase >= 1);
      stage.classList.toggle('cx-seated', phase >= 2);
      stage.classList.toggle('cx-reported', phase === 3);
      occupied.textContent = phase >= 2 ? '36' : '35';
      sales.textContent = phase === 3 ? '$4.860.000' : '$4.842.000';
    }
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (links.length) {
      signal(links[0], (time - 1000) / 1700);
      signal(links[1], (time - 3100) / 2000);
    }
  }
  function tick(now) {
    if (last) elapsed = (elapsed + Math.min(now - last, 100)) % 8200;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    const animate = visible && !document.hidden && !reduced.matches;
    stage.classList.toggle('cx-running', animate);
    cancelAnimationFrame(frame);
    last = 0;
    draw();
    if (animate) frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(measure).observe(stage);
  new IntersectionObserver(entries => {
    visible = entries.at(-1).intersectionRatio >= .15;
    sync();
  }, { threshold: .15 }).observe(stage);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();

;
// Cuatro módulos alimentan un núcleo común. Cada regla se convierte en una vista.
(() => {
  const stage = document.querySelector('.bespoke-stage');
  if (!stage) return;

  const icon = name => `<svg class="icon"><use href="#i-${name}"/></svg>`;
  const modules = ['ticket', 'company', 'box', 'camera'].map(name =>
    `<div class="bm-module bm-${name}">${icon(name)}</div>`
  ).join('');
  const paths = ['M215 62H288Q301 62 313 74L378 139Q389 150 410 150H490',
                 'M127 292H269Q280 292 292 280L365 207Q377 195 396 195H490'];
  const circuit = paths.map((path, index) => `
    <g transform="translate(0 ${index ? -14 : 14})"><path d="${path}"/></g>
    <path d="${path}" />
    <path class="bm-signal" pathLength="100" d="${path}" style="animation-delay:-${index}.3s"/>
  `).join('');
  const sparks = Array.from({ length: 22 }, (_, i) =>
    `<i style="left:${6 + i * 4.2}%;animation-delay:-${(i * .67).toFixed(2)}s"></i>`
  ).join('');
  const sales = [['Santiago', '630.000', 100], ['Temuco', '450.000', 71.43], ['Puerto Montt', '324.000', 51.43]]
    .map(([city, total, amount]) => `
      <div><span>${city}</span><i style="width:${amount}%"></i><strong>$${total}</strong></div>`
    ).join('');

  stage.innerHTML = `
    <div class="bm-scene" aria-hidden="true">
      <div class="bm-board">
        <svg viewBox="0 0 1000 350" preserveAspectRatio="none">
          <g id="bm-traces">${circuit}</g>
          <use href="#bm-traces" transform="translate(1000 0) scale(-1 1)"/>
        </svg>
        ${modules}
        <div class="bm-chip"><img src="../assets/marca.svg" alt=""></div>
      </div>
      <div class="bm-projector">${sparks}</div>
      <div class="bm-display">
        <div class="bm-glass">
          <div class="bm-report">
            <b>Ventas por agencia</b>
            ${sales}
          </div>
          <div class="bm-reception">
            <b>Recepción de encomiendas</b>
            <div><img src="../assets/encomiendas-buskit.webp" loading="lazy" alt="">
              <div><strong>Envío 024</strong><span>${icon('check')} Foto registrada</span>
                <span>${icon('check')} Orden actualizada</span></div>
            </div>
          </div>
          <div class="bm-code">
            <span>alCerrarCaja(() =&gt; {<br>&nbsp; ventas.agruparPor(<em>'agencia'</em>)<br>&nbsp; informe.generar()<br>})</span>
            <span>alRecibirBulto(() =&gt; {<br>&nbsp; orden.adjuntar(<em>foto</em>)<br>&nbsp; orden.actualizar()<br>})</span>
          </div>
        </div>
      </div>
    </div>`;

  const reduced = siteMotion;
  let visible = false;
  function sync() {
    stage.classList.toggle('bm-playing', visible && !reduced.matches && !document.hidden);
  }
  new IntersectionObserver(entries => {
    visible = entries.at(-1).intersectionRatio >= .15;
    sync();
  }, { threshold: .15 }).observe(stage);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();

;
// Perfil lateral del bus de portada. Un único original de 2172 × 724 se
// proyecta a media escala para conservar la alineación entre las tres piezas.
const busExterior = (() => {
  const hubs = [270, 374, 845.5, 935.5];
  const rims = hubs.map((cx, i) => `
    <clipPath id="rim-${i}"><circle cx="${cx}" cy="315" r="27"/></clipPath>
    <g clip-path="url(#rim-${i})">
      <use href="#coach-side" class="rim" data-axis="${cx}"/>
    </g>`).join('');
  return `
    <defs>
      <image id="coach-side" href="../assets/perfil-buskit.webp" x="17" y="0" width="1086" height="362"/>
      <clipPath id="coach-top"><path d="M0 14H1120V122H225L190 112H0Z"/></clipPath>
      <clipPath id="coach-middle"><path d="M0 111H190L225 121H1120V248H0Z"/></clipPath>
      <clipPath id="coach-bottom"><rect y="247" width="1120" height="115"/></clipPath>
    </defs>
    <g id="casco-alto"><use href="#coach-side" clip-path="url(#coach-top)"/></g>
    <g id="casco-bajo"><use href="#coach-side" clip-path="url(#coach-middle)"/></g>
    <g id="casco-base">
      <use href="#coach-side" clip-path="url(#coach-bottom)"/>
      ${rims}
    </g>`;
})();

;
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

  // Un mismo plano de asientos alimenta el bus y el celular.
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
  const reduced = siteMotion;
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
// y el giro de las ruedas comparten la distancia del mismo recorrido.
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
  const graphic = document.querySelector('.payment-path');
  const status = graphic.querySelector('figcaption');
  const steps = [
    'BUSKIT envía el monto de la venta al PAX A920.',
    'El pasajero paga con su tarjeta.',
    'El terminal devuelve el resultado a BUSKIT.',
    'Pago aprobado. La venta queda registrada.'
  ];
  const reduced = siteMotion;
  const initial = status.textContent;
  let timer;
  let visible = false;

  function show(index) {
    graphic.dataset.phase = index + 1;
    status.textContent = steps[index];
    if (index < steps.length - 1) timer = setTimeout(() => show(index + 1), 1900);
    else timer = setTimeout(() => show(0), 3900);
  }

  function sync() {
    const active = visible && !document.hidden && !reduced.matches;
    graphic.classList.toggle('running', active);
    clearTimeout(timer);
    if (active) {
      timer = setTimeout(() => show(0), 520);
    } else {
      graphic.dataset.phase = 0;
      status.textContent = initial;
    }
  }
  new IntersectionObserver(entries => {
    visible = entries.at(-1).intersectionRatio >= .38;
    sync();
  }, { threshold: .38 }).observe(graphic);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
})();

;
(() => {
  const get = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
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
    const name = scene.dataset.label || scene.dataset.city;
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
  function showStage(index) {
    steps.forEach((step, i) => {
      const selected = index === i;
      step.setAttribute('aria-expanded', String(selected));
      document.getElementById(step.getAttribute('aria-controls')).hidden = !selected;
    });
    map.dataset.stage = index;
    map.dispatchEvent(new Event('fleetstage'));
  }
  steps.forEach((step, i) => step.addEventListener('click', () => {
    showStage(step.getAttribute('aria-expanded') === 'true' ? -1 : i);
  }));
  showStage(1);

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

  // Enlaces directos a cada paisaje.
  const landscapes = scenes.map(scene => '#' + scene.dataset.city.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll(' ', '-'));
  function openSection(hash) {
    const landscape = landscapes.indexOf(hash === '#atacama' ? '#san-pedro-de-atacama' : hash);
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
})();

;
// Maqueta de la Ruta 5 Sur. El terreno se proyecta una sola vez, al entrar en pantalla.
window.dibujarRelieve = function (ctx) {
  let seed = 9527;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const { sin, cos, exp, hypot, max, min, round } = Math;
  function polygon(points, color, edge) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = .65;
      ctx.stroke();
    }
  }
  function glow(x, y, r, color) {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x-r, y-r, 2*r, 2*r);
  }
  const coast = x => 407 - .53*x + 17*sin(x*.023) + 12*sin(x*.077) + 4*cos(x*.29) + 2*cos(x*.93);
  const ground = x => 516 - x*.594;
  const base = ctx.createLinearGradient(0,0,350,520);
  base.addColorStop(0,'#031726');
  base.addColorStop(.58,'#06435a');
  base.addColorStop(1,'#021929');
  ctx.fillStyle = base;
  ctx.fillRect(0,0,800,548);
  // Batimetría, retícula y destellos sobre el Pacífico.
  for (let i = 0; i < 17; i++) {
    ctx.beginPath();
    for (let x = 0; x <= 800; x += 3) {
      const y = coast(x) - 5 - i * (5 + .94*i);
      ctx.lineTo(x, y + 9*sin(x*.031+i*.64));
    }
    ctx.lineWidth = .8;
    ctx.strokeStyle = i < 2 ? '#66fffc55' : '#5ae3f727';
    ctx.stroke();
  }
  for (let j = -14; j < 30; j++) {
    for (const s of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(0, j*34);
      ctx.lineTo(800,j*34+s*363);
      ctx.strokeStyle = '#8dd8ff14';
      ctx.stroke();
    }
  }
  for (let i = 0; i < 2200; i++) {
    const x = random()*800, y = random()*450;
    ctx.fillStyle = i % 5 ? '#75d8ef21' : '#b6ffff56';
    ctx.fillRect(x,y,random()*4+.4,.6);
  }
  // Curva costera en capas sobre el mar.
  const shore = [[-10,600]];
  for (let x = -10; x <= 810; x += 2) shore.push([x,coast(x)]);
  shore.push([810,600]);
  ctx.save();
  ctx.shadowColor = '#0afff2';
  ctx.shadowBlur = 16;
  polygon(shore, '#0c3544', '#c2fff9');
  ctx.restore();
  ctx.save();
  ctx.clip();

  // Malla triangular en el plano del mapa. Las cumbres elevan los vértices
  // hacia la cámara, dejando una franja más llana para la carretera y las ciudades.
  const peaks = [
    [258,568,107,76,60], [394,525,124,94,67], [486,437,95,100,70],
    [537,415,78,69,54], [614,414,139,95,68], [657,337,105,71,62],
    [741,300,144,79,64], [793,224,122,90,63], [778,476,103,125,107]
  ];
  function vertex(x,y) {
    const d = y-ground(x);
    let ridge = 0;
    for (const [cx,cy,h,rx,ry] of peaks) {
      ridge = max(ridge, h * (1 - hypot((x-cx)/rx,(y-cy)/ry)));
    }
    const folds = sin(x/12+y/14)*.05 + cos(x/17-y/11)*.075;
    const rock = max(0,min(1,(d-18)/75));
    const height = (ridge*(1+folds*.68) + rock*(25 + folds*95 + random()*9))*.86;
    const z = height + random()*3.2 + 7*(1+sin(x/40+y/17))*min(1,Math.abs(d)/90);
    return {x,y,z,screen:[x, y-z*.7846]};
  }
  function facet(a,b,c) {
    const dx = b.x-a.x, dy = b.y-a.y, dz = b.z-a.z;
    const vx = c.x-a.x, vy = c.y-a.y, vz = c.z-a.z;
    const nx = dy*vz-dz*vy, ny = dz*vx-dx*vz, nz = dx*vy-dy*vx;
    if (ny*.7846 + nz < 0) return;
    const light = max(0, (.58*nz - .77*nx - .28*ny)/hypot(nx,ny,nz));
    const h = (a.z+b.z+c.z)/3;
    const mix = min(1,max(0,(h-39)/43));
    const snow = min(1,max(0,(h-64+random()*9)/18));
    const v = .18 + light*.82;
    const r = round(3 + v*(12 + mix*65 + snow*145));
    const g = round(33 + v*(42 + mix*76 + snow*82));
    const blue = round(43 + v*(44 + mix*134 + snow*48) + mix*24);
    const color = 'rgb(' + [r,g,blue] + ')';
    polygon([a.screen,b.screen,c.screen],color,color);
  }
  let previous;
  for (let y = -70; y < 720; y += 7) {
    const row = [];
    for (let x = -10; x < 823; x += 9) {
      const i = row.length;
      row.push(vertex(x+random()*6,y+random()*4));
      if (!previous || !i) continue;
      facet(previous[i-1],previous[i],row[i-1]);
      facet(row[i-1],previous[i],row[i]);
    }
    previous = row;
  }
  // Lagos y bosques.
  function lake(x,y,w,h) {
    const outline = [];
    for (let a = 0; a < 6.28; a += .12) {
      const r = 1 + .13*sin(a*6) + random()*.16;
      outline.push([x+w*r*cos(a),y+h*sin(a)*r-w*.25*cos(a)]);
    }
    const gradient = ctx.createLinearGradient(x,y-h,x,y+h);
    gradient.addColorStop(0,'#011c33');
    gradient.addColorStop(1,'#0e91a7');
    polygon(outline,gradient,'#78c7da91');
  }
  lake(295,454,40,20);
  lake(365,402,22,10);
  lake(186,498,31,12);
  function tree(x,y,h) {
    ctx.fillStyle = '#01182485';
    ctx.fillRect(x,y-1,h*.63,h*.18);
    polygon([[x-.31*h,y],[x,y-h],[x+.35*h,y]],'#022431');
    polygon([[x-.31*h,y],[x,y-h],[x-.04*h,y-.14*h]],'#18736d');
  }
  for(let i=0;i<1600;i++){
    const x = random()*800, y = random()*550;
    const d = y-ground(x);
    if (d < -39 || (d>26 && d<54)) {
      tree(x,y,3+random()*10);
    }
  }
  ctx.restore();

  // Pequeñas manzanas y edificios, con dos fachadas y una cubierta.
  function building(x,y,w,h,tower) {
    const top = y-h, k = w*.32;
    polygon([[x,y],[x-w,y-k],[x-w,top-k],[x,top]], tower ? '#4a96ae' : '#2e6479');
    polygon([[x,y],[x+w,y-k],[x+w,top-k],[x,top]],'#072333');
    polygon([[x,top],[x-w,top-k],[x,top-2*k],[x+w,top-k]],tower ? '#c7ffff' : '#7696a2');
    for (let i = 2; i < h-1; i += 3) {
      for (let j = 1; j<w; j+=2.4) {
        for (const sign of [-1,1]) {
          ctx.fillStyle = random() < .32 ? '#ffdf9d' : sign === 1 ? '#1d4a60':'#12384b';
          ctx.fillRect(x+j*sign-.4,top+i-j*.32,1.4,1.6);
        }
      }
    }
  }
  function town(x,y,w,h,n,scale) {
    glow(x,y,w*1.3,'#ffa95442');
    const lots = [];
    for (let i=0;i<n;i++) {
      const a=random()*6.28, r=Math.sqrt(random());
      const left = x + cos(a)*r*w;
      const base = y + sin(a)*r*h - .29*(left-x);
      if (base < coast(left)) continue;
      const width = (2 + random()*4)*scale;
      lots.push([left,base,width,width*(.75+random()*2.1)]);
    }
    if (scale>1) lots.push([x-4,y+4,12,82,true],[x-23,y-6,7,43],[x+19,y+9,8,51]);
    lots.sort((a,b)=>a[1]-b[1]);
    for(const lot of lots) building(...lot);
    for (let i=0;i<n*5;i++) {
      const a=random()*6.28, r=random()*1.25;
      const left = x + cos(a)*r*w;
      const base = y + sin(a)*r*h - .29*(left-x);
      if (base<coast(left)) continue;
      const size = random()*1.7;
      ctx.fillStyle = '#ffce7d';
      ctx.fillRect(left,base,size,size*.8);
      if (i%6===0) glow(left,base,6,'#ff994244');
    }
  }
  town(119,425,61,21,103,.85);
  town(324,288,55,20,73,.96);
  town(618,135,87,31,114,1.34);
  const shade = ctx.createLinearGradient(0,0,0,548);
  shade.addColorStop(0,'#02132177');
  shade.addColorStop(.25,'#02132100');
  shade.addColorStop(.83,'#02132100');
  shade.addColorStop(1,'#021321aa');
  ctx.fillStyle = shade;
  ctx.fillRect(0,0,800,548);
};

;
// Miniatura del bus de dos pisos. Coordenadas locales: frente +X, costado +Y, altura +Z.
(() => {
  const axles = [-34, -25, 24, 33];
  const roof = new Path2D('M-48 -11H40Q47 -11 48 -6V6Q47 11 40 11H-48Q-50 11 -50 9V-9Q-50 -11 -48 -11Z');
  const shell = new Path2D('M-48 -.2H45Q48 -.2 48 5L50 16V21Q50 23 48 23H-48Z');
  const stripe = new Path2D('M-48 7.4H25Q32 7.4 36 10L29 14L28 12H-38L-40 16H-48Z');
  const skirt = new Path2D('M-48 16H35L42 19L50 17V21Q50 23 48 23H-48Z');
  const paint = new Path2D('M-44 16.3H33Q37 16.3 42 20L32 17H24L17 19Z');
  const glints = new Path2D('M-38 1H-24L-31 7H-44ZM8 1H19L12 7H2ZM13 12H21L17 16H9Z');
  const windshield = new Path2D('M38 1H44Q47 1 48 6L49.7 16H38Z');
  const cap = new Path2D('M38 -11H41Q48 -11 48 -6V6Q48 11 41 11H38Q42 0 38 -11Z');

  function fade(ctx, x, y, x2, y2, ...stops) {
    const color = ctx.createLinearGradient(x, y, x2, y2);
    stops.forEach((stop, i) => color.addColorStop(i / (stops.length - 1), stop));
    return color;
  }

  function flare(ctx, x, y, r, color) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function ground(ctx) {
    ctx.fillStyle = '#00112870';
    ctx.fillRect(-52, -9, 101, 22);
    ctx.fillStyle = '#000918b3';
    ctx.fillRect(-49, -10, 98, 21);
    ctx.save();
    ctx.scale(3, 1);
    for (const y of [-7, 7]) {
      flare(ctx, 18, y, 8, '#c4f8ff9c');
      flare(ctx, 16, y, 4, '#fffed9fa');
    }
    ctx.restore();
  }

  function lounge(ctx, start, count, y, h) {
    ctx.fillStyle = fade(ctx, 0, y, 0, y + h, '#734228', '#f9ad50', '#4f3424', '#182b37');
    for (let i = 0; i < count; i++) ctx.fillRect(start + i * 7, y, 6, h);
    ctx.fillStyle = '#ffebbd';
    for (let i = 0; i < count; i++) ctx.fillRect(start + i * 7, y + .6, 5.7, .7);
  }

  function side(ctx) {
    ctx.fillStyle = fade(ctx, 0, 0, 0, 17, '#132b40', '#06101b', '#173a4f', '#030f20');
    ctx.fill(shell);
    lounge(ctx, -46, 12, 2, 4.6);
    lounge(ctx, -37, 9, 12, 3.5);
    ctx.fillStyle = '#c8f5ff35';
    ctx.fill(glints);
    ctx.fillStyle = fade(ctx, 0, 7, 0, 12, '#abc5d6', '#fff', '#e0f1fa');
    ctx.fill(stripe);
    ctx.font = '900 5px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#052f65';
    ctx.fillText('BUS', -12, 11.55);
    ctx.fillStyle = '#008d9c';
    ctx.fillText('KIT', -1.5, 11.55);
    ctx.fillStyle = fade(ctx, 38, 2, 48, 16, '#94d7ee', '#133752', '#001528');
    ctx.fill(windshield);
    ctx.fillStyle = '#97bfd4';
    ctx.fillRect(37, 1, .6, 16);
    ctx.fillStyle = fade(ctx, 0, 16, 0, 23, '#17598a', '#0a386c', '#05162f');
    ctx.fill(skirt);
    ctx.fillStyle = '#11deea';
    ctx.fill(paint);
    ctx.fillStyle = '#dff7ff';
    ctx.fillRect(-42, 15.7, 77, .6);
    for (const x of axles) {
      ctx.beginPath();
      ctx.arc(x, 22, 4.2, 0, 2 * Math.PI);
      ctx.fillStyle = '#020d19';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, 22, 2.7, 0, 2 * Math.PI);
      ctx.fillStyle = fade(ctx, x, 19, x, 25, '#f2ffff', '#486986', '#d2f3ff');
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, 22, 1.25, 0, 2 * Math.PI);
      ctx.fillStyle = '#14314c';
      ctx.fill();
    }
    ctx.fillStyle = '#ffb25c';
    for (const x of [-45, -15, 13, 40]) ctx.fillRect(x, 20, 1.7, .9);
    ctx.fillStyle = '#ff5246';
    ctx.fillRect(-48, 13, 1.4, 8);
    ctx.fillStyle = '#ecffff';
    ctx.fillRect(44, 18, 5.5, 1.5);
  }

  function back(ctx) {
    ctx.fillStyle = '#14335a';
    ctx.fillRect(-9.5, 0, 19, 23);
    ctx.fillStyle = fade(ctx, -9, 0, 9, 0, '#7a99b5', '#ecfaff', '#7394ab');
    ctx.fillRect(-9.5, 1, 19, 16);
    ctx.fillStyle = '#071a2a';
    ctx.fillRect(-8, 1.8, 16, 6);
    ctx.fillRect(-6, 12.6, 12, 3.8);
    ctx.fillStyle = '#ff543f';
    ctx.fillRect(-6, 1.4, 12, 1.2);
    for (const x of [-9, 7]) {
      ctx.fillRect(x, 11.8, 2, 9.6);
      flare(ctx, x + 1, 18, 5, '#ff3614ad');
    }
    ctx.fillStyle = '#fff0c0';
    ctx.fillRect(-9, 18, 2, 1.4);
    ctx.fillRect(7, 18, 2, 1.4);
    ctx.fillRect(-2, 19, 4, 1.7);
  }

  function top(ctx) {
    ctx.fillStyle = fade(ctx, 0, -11, 0, 11, '#00afce', '#d8eaf3', '#f5ffff', '#aad0de', '#05dfec');
    ctx.fill(roof);
    ctx.fillStyle = fade(ctx, 40, -11, 42, 11, '#215373', '#0c2d4b', '#0d2134');
    ctx.fill(cap);
    ctx.fillStyle = '#00dce7';
    ctx.fillRect(-47, 8.5, 86, 2.5);
    ctx.fillRect(-47, -11, 86, 1.6);
    ctx.fillStyle = '#ccffff';
    ctx.fillRect(-46, 8.7, 83, .7);
    // Unidad de climatización y dos escotillas.
    ctx.fillStyle = '#668ea4';
    ctx.fillRect(-40, -6, 22, 13);
    ctx.fillStyle = '#bad0de';
    ctx.fillRect(-41, -7, 22, 12);
    ctx.fillStyle = '#476479';
    for (let x = -39; x < -21; x += 2) ctx.fillRect(x, -5, 1.15, 8);
    ctx.fillStyle = '#33546e';
    for (const x of [-10, 22]) ctx.fillRect(x, -3.5, 6, 7);
    ctx.fillStyle = '#6598ac';
    for (const x of [-10, 22]) ctx.fillRect(x, -3.5, 6, 2.2);
  }

  window.dibujarBusFlota = function (ctx, rumbo) {
    const c = Math.cos(rumbo), s = Math.sin(rumbo);
    // Cada cara comparte la proyección ortográfica del suelo y la misma escala vertical.
    const k = .62, h = .7846;
    ctx.save();
    ctx.transform(c, k * s, -s, k * c, 0, 0);
    ground(ctx);
    ctx.restore();

    ctx.save();
    ctx.transform(-s, k * c, 0, h, -50 * c, -50 * k * s - 26 * h);
    back(ctx);
    ctx.restore();

    // Chaflán entre panel trasero y costado.
    ctx.save();
    ctx.transform(2 * (c - s), 2 * k * (s + c), 0, h, -50 * c - 9 * s, k * (9 * c - 50 * s) - 26 * h);
    ctx.fillStyle = '#607d9b';
    ctx.fillRect(-.15, -.5, 1.3, 23.5);
    ctx.fillStyle = '#ff453e';
    ctx.fillRect(0, 12, 1, 9);
    ctx.restore();

    ctx.save();
    ctx.transform(c, k * s, 0, h, -11 * s, 11 * k * c - 26 * h);
    side(ctx);
    ctx.restore();

    ctx.save();
    ctx.transform(c, k * s, -s, k * c, 0, -26 * h);
    top(ctx);
    ctx.restore();

    ctx.save();
    flare(ctx, 48 * c - 11 * s, k * (48 * s + 11 * c) - 7 * h, 5, '#d7fbffd9');
    flare(ctx, -49 * c - 10 * s, k * (10 * c - 49 * s) - 9 * h, 5, '#ff391a87');
    ctx.restore();
  };
})();

;
// Recorrido a escala. Ningún dato del pasajero sale de la maqueta.
function montarParadero(figure, recorrido = false) {
  const get = selector => figure.querySelector(selector);
  const canvas = get('.boarding-road');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.dibujarBusFlota) return;
  const hud = get('.boarding-hud');
  const timeLabel = get('.eta-time');
  const distance = get('.eta-distance');
  const caption = get('.eta-label');
  const stop = get('.boarding-stop');
  const pause = get('.boarding-motion');
  const tour = document.querySelector('.tour');
  const reduced = siteMotion;
  const { sin, cos, PI } = Math;
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = t => .5 - .5 * cos(PI * clamp(t));
  const duration = 17;
  let time = reduced.matches ? 7 : 0;
  let paused = reduced.matches;
  let visible = false;
  let frame, last, rendered;

  // El eje une la entrada a la pantalla del teléfono y el refugio iluminado.
  // La altura de las caras del vehículo se proyecta en dibujarBusFlota.
  const road = u => [452 + 525 * u, 1028 - 630 * u];
  const heading = Math.atan2(-630 / .62, 525);
  function glow(color) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 48;
    const c = tile.getContext('2d');
    const g = c.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0,'#fff');
    g.addColorStop(.18,color);
    g.addColorStop(.45,color + '58');
    g.addColorStop(1,color + '00');
    c.fillStyle = g;
    c.fillRect(0,0,48,48);
    return tile;
  }
  const ice = glow('#4cffee');
  const gold = glow('#ffbd59');
  const red = glow('#ff4937');
  function shine(tile, x, y, w, h, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(tile,x-w,y-h,w*2,h*2);
  }

  const lamps = [[462,567],[684,419],[806,340],[1009,215],[1060,192],[1001,477],[885,646],[1158,268]];
  function city(t) {
    for (const [x,y] of lamps) {
      shine(gold,x,y,23,22,.47+.23*sin(x+t*2));
    }
    // Reflejos del agua en la bahía.
    for (let i=0; i<62; i++) {
      const v = (i*.618)%1;
      const x = 159+(i*89)%216;
      const y = 388+v*110;
      const value = (.5+.5*sin(i*3+t*2.6))**3;
      shine(i%3 ? gold : ice,x+3*sin(i+t),y,10,2.4,value*.82);
    }
    ctx.globalAlpha = 1;
  }

  function location(t, arrived) {
    const color = arrived ? '#ffcb70' : '#57fff0';
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.4;
    for (let i=0; i<3; i++) {
      const u = (t*.52+i/3)%1;
      ctx.beginPath();
      ctx.ellipse(1071,309,11+66*u,4+21*u,-.22,0,2*PI);
      ctx.globalAlpha = (1-u)**1.4;
      ctx.stroke();
    }
    shine(arrived ? gold : ice,1070,309,69,22,.92);
    ctx.globalAlpha = 1;
  }

  function signal(t, progress) {
    const u = .225+.65*progress;
    const [x,y] = road(u);
    const k = 4.28-1.48*progress;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(...road(.014));
    ctx.lineTo(...road(1));
    ctx.strokeStyle = '#16fff325';
    ctx.lineWidth = 17;
    ctx.stroke();
    ctx.strokeStyle = '#93fffad6';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([10,14]);
    ctx.lineDashOffset = -t*45;
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i=0; i<210; i++) {
      const a = (i*.618+t*(.083+.008*(i%9)))%1;
      const [px,py] = road(a);
      const width = (1-.45*a)*(8+18*sin(11*a-2*t)**2);
      const offset = sin(i*51+t*1.1)*width;
      const amplitude = (.55+.45*cos(i*7+t*3))*Math.min(1,a*13,(1-a)*16);
      const size = 3+(i%6);
      shine(ice,px+offset,py+.8*offset,size,size,amplitude*.9);
    }
    // Luces proyectadas sobre la calzada, delante y detrás del bus.
    ctx.translate(x,y);
    ctx.rotate(Math.atan2(-630,525));
    for (const side of [-1,1]) {
      shine(red,-40*k,side*7*k,16*k,4*k,.65);
      shine(gold,47*k,side*7*k,26*k,7*k,.58);
    }
    ctx.restore();

    ctx.save();
    ctx.translate(x,y);
    ctx.scale(k,k);
    window.dibujarBusFlota(ctx, heading);
    ctx.restore();
  }

  function show(node, value) {
    if (node.textContent !== value) node.textContent = value;
  }
  function draw() {
    const t = time;
    const progress = ease((t-2.5)/11.5);
    const here = progress >= 1;
    const meters = 3200 * (1-progress);
    const km = (meters/1000).toFixed(1).replace('.',',');
    show(caption, here ? 'En tu paradero' : 'Llegada estimada');
    show(timeLabel, here ? 'Ya llegó' : meters < 340 ? 'Llegando' : Math.ceil(meters/540)+' min');
    show(distance, here ? '' : meters >= 1000 ? km+' km' : Math.max(10,Math.round(meters/10)*10)+' m');
    hud.style.setProperty('--progress', .04+.96*progress);
    hud.style.setProperty('--flip', (180*(1-ease((t-1.85)/.82)+ease((t-15.8)/.86)))+'deg');
    hud.style.setProperty('--scan', (50-46*cos(t*3.8))+'%');
    stop.style.setProperty('--hover', (-.72+.68*sin(t*2.8))+'cqw');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    city(t);
    location(t,here);
    // El boleto gira mientras el recorrido vuelve a empezar.
    ctx.save();
    ctx.globalAlpha = ease(t/.58)*ease((duration-t)/.66);
    signal(t,progress);
    ctx.restore();
  }

  if (recorrido) {
    return fraction => {
      time = .65 + 14.85 * fraction;
      draw();
    };
  }

  function tick(now) {
    time = (time + Math.min(.08, (now-last)/1000))%duration;
    last = now;
    if (now-rendered >= 1000/45) {
      draw();
      rendered = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    pause.setAttribute('aria-label', paused ? 'Reanudar seguimiento' : 'Pausar seguimiento');
    get('.boarding-motion use').setAttribute('href', paused ? '#i-play' : '#i-pause');
    if (!visible || document.hidden || tour.open || paused) return;
    last = rendered = performance.now();
    frame = requestAnimationFrame(tick);
  }
  pause.hidden = false;
  pause.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    if (paused) time = 7;
    draw();
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(tour, { attributes: true, attributeFilter: ['open'] });
  new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting;
    sync();
  }).observe(figure);
  draw();
  sync();
}

window.crearParaderoRecorrido = figure => montarParadero(figure, true);
montarParadero(document.querySelector('.passenger .boarding'));

;
function montarMapaFlota(map, recorrido = false) {
  const camera = map.querySelector('.fleet-camera');
  const terrain = map.querySelector('.terrain');
  const scene = map.querySelector('.journey');
  const graph = map.querySelector('.fleet-graph');
  const status = map.querySelector('.fleet-status');
  const speed = map.querySelector('.fleet-speed');
  const toggle = map.querySelector('.fleet-motion');
  if (recorrido) {
    // cloneNode copia la clase del original, pero no los píxeles de sus lienzos.
    map.classList.remove('ready');
    if (toggle) toggle.hidden = true;
  }
  const motion = siteMotion;
  const { sin, cos, PI, min, max, round } = Math;
  const clamp = n => min(1,max(0,n));
  const ctx = scene.getContext('2d');
  // El relieve es opaco y se rasteriza solo una vez. Evita enviar miles
  // de triángulos estáticos junto a cada actualización del bus.
  const base = terrain.getContext('2d', { alpha: false, willReadFrequently: true });
  const pen = graph.getContext('2d');
  if (!ctx || !base || !pen || !window.dibujarBusFlota || !window.dibujarRelieve) return () => {};

  // La misma curva guía las ruedas, la estela y los hitos de las tres ciudades.
  const road = document.createElementNS('http://www.w3.org/2000/svg','path');
  const south = 'M134 437 C198 424 202 379 245 370 S309 334 348 305';
  const path = south + ' C403 264 446 289 480 244 S578 178 624 158';
  road.setAttribute('d',path);
  const length = road.getTotalLength();
  const roadShape = new Path2D(path);
  const at = p => road.getPointAtLength(clamp(p)*length);
  const firstLeg = road.cloneNode();
  firstLeg.setAttribute('d',south);
  const stop = firstLeg.getTotalLength()/length;
  const markers = [0,stop,1];
  const stations = markers.map(at);

  function roadLine(c, color, width) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.lineCap = 'round';
    c.stroke(roadShape);
  }
  function drawMap() {
    window.dibujarRelieve(base);
    // Viaducto, pretiles, asfalto y demarcación.
    base.save();
    base.translate(0,6);
    base.shadowBlur = 10;
    base.shadowColor = '#000e19';
    roadLine(base,'#001220',19);
    base.restore();
    roadLine(base,'#76bdd5',18);
    roadLine(base,'#143b51',16);
    roadLine(base,'#081c32',11);
    base.setLineDash([6,6]);
    roadLine(base,'#b3d9df',1.8);
    base.setLineDash([]);
    // Guías físicas de los nombres, fuera de la trayectoria.
    for (const [x,y,u,v] of [[134,408,104,309],[348,275,296,227],[604,137,527,110]]) {
      base.beginPath();
      base.moveTo(x,y);
      base.lineTo(u,v+12);
      base.lineTo(u,v);
      base.strokeStyle = '#a0fbf9a6';
      base.lineWidth = 1.5;
      base.stroke();
      base.fillStyle = '#8affef';
      base.beginPath();
      base.arc(u,v,3,0,2*PI);
      base.fill();
    }
  }

  function ripple({x,y}, age, radius) {
    ctx.beginPath();
    ctx.ellipse(x,y,8+radius*age,5+.62*radius*age,0,0,2*PI);
    ctx.strokeStyle = 'rgba(98,255,229,' + (1-age)*.86 + ')';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  function light(x,y,r,color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,2*PI);
    ctx.fill();
  }
  // Se muestrea una vez para que las partículas sigan las curvas sin consultar el SVG por fotograma.
  let trail;
  function sparks(p,t) {
    ctx.save();
    for (let i=0; i<78; i++) {
      const age = (i*.618 + t*.52)%1;
      const progress = p - .055 - age*.21;
      if (progress < 0) continue;
      const point = trail[round(progress*600)];
      const spread = 6 + age*23;
      ctx.globalAlpha = .85 * (1-age) * clamp((1-p)*9);
      light(point.x + sin(i*7)*spread, point.y + cos(i*5)*spread, 1+i%3*.6, '#9fffee');
    }
    ctx.restore();
  }
  function track(position,p,t) {
    ctx.save();
    ctx.setLineDash([length*p,length*2]);
    ctx.shadowBlur = 13;
    ctx.shadowColor = '#00ffeb';
    roadLine(ctx,'#13e3ca',9);
    roadLine(ctx,'#cbffff',3);
    ctx.restore();
    sparks(p,t);
    const next = p < stop ? 1 : 2;
    for (let i=0; i<stations.length; i++) {
      const {x,y} = stations[i];
      const reached = markers[i] <= p;
      if (i===next) ripple(stations[i], t%2/2,29);
      light(x,y,14,'#001e30');
      light(x,y,11,reached ? '#41ffe4' : '#bfd7ed');
      light(x,y,7,reached ? '#fff' : '#0a3648');
    }
    ripple(position,t%2/2,88);
    ripple(position,(t+1)%2/2,88);
    // Pequeñas balizas de señal, en profundidad sobre el punto GPS.
    const signal = t%1.8/1.8;
    ctx.save();
    ctx.translate(position.x,position.y-45);
    ctx.shadowBlur = 7;
    ctx.shadowColor = '#10ffde';
    light(0,0,4,'#7effeb');
    for(let i=0;i<3;i++){
      ctx.globalAlpha *= .92;
      ctx.strokeStyle = i/3 < signal ? '#bbfff8' : '#439990';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0,0,10+i*7,-PI*.76,-PI*.24);
      ctx.stroke();
    }
    ctx.restore();
    // Una trama de puntos transmite la posición al siguiente terminal.
    const end = stations[next];
    const dx = end.x - position.x, dy = end.y - position.y;
    if (dx < 80) return;
    ctx.save();
    ctx.globalAlpha *= clamp((dx-80)/35);
    const phase = (t/2.6)%1;
    for (let i=1; i<52; i++) {
      const u = i/52;
      const flash = max(0,1-Math.abs(u-phase)*11);
      const z = 4*u*(1-u)*min(next===1 ? 42 : 75,dx*.45) + 45*(1-u);
      light(position.x+dx*u,position.y+dy*u-z,1.2+flash*2.3,
        flash>.28 ? '#fff' : '#9cfff3b0');
    }
    ctx.restore();
  }

  // Reloj compartido del viaje de muestra. Las rampas de velocidad se integran
  // para que el bus frene al entrar a la terminal y salga sin saltos.
  const cycle = 24;
  function leg(elapsed, seconds, from, to, name) {
    const t = elapsed / seconds;
    const ramp = .14;
    const tail = min(t,1-t);
    const travel = tail < ramp ? tail*tail/(2*ramp) : tail-ramp/2;
    const part = travel/(1-ramp);
    const p = from+(to-from)*(t>.5 ? 1-part : part);
    const kmh = clamp(tail/ramp)*(84+4*sin(elapsed*2.2)+2*cos(elapsed*4.3)+sin(elapsed*7));
    return { p, kmh, state: 'Hacia ' + name };
  }
  function trip(t) {
    if (t<2) return {p:0,kmh:0,state:'Bus asignado'};
    if (t<9) return leg(t-2,7,0,stop,'Temuco');
    if (t<11) return {p:stop,kmh:0,state:'En Temuco'};
    if (t<21) return leg(t-11,10,stop,1,'Santiago');
    return {p:1,kmh:0,state:t<22 ? 'En Santiago' : 'Planilla cerrada'};
  }
  let lastRead = -1;
  function telemetry(t, kmh, state) {
    if (status.textContent !== state) status.textContent = state;
    if (speed.textContent !== String(round(kmh))) speed.textContent = round(kmh);
    if (Math.abs(lastRead-t) < .075) return;
    lastRead = t;
    pen.clearRect(0,0,180,60);
    pen.beginPath();
    let y;
    for (let x=1; x<=174; x+=2) {
      const sample = trip((cycle+t-(173-x)/20)%cycle).kmh;
      y = 54 - sample*.49;
      pen.lineTo(x,y);
    }
    pen.strokeStyle = '#53f8e0';
    pen.lineWidth = 2.5;
    pen.stroke();
    pen.lineTo(173,60);
    pen.lineTo(1,60);
    const fill = pen.createLinearGradient(0,0,0,60);
    fill.addColorStop(0,'#3cf6dc70');
    fill.addColorStop(1,'#3cf6dc00');
    pen.fillStyle = fill;
    pen.fill();
    pen.beginPath();
    pen.arc(173,y,4.3,0,2*PI);
    pen.fillStyle = '#b5fff4';
    pen.fill();
  }
  function draw(t) {
    const {p,kmh,state} = trip(t);
    const current = at(p);
    const front = at(p+.05), back = at(p-.05);
    const heading = Math.atan2((front.y-back.y)/.62, front.x-back.x);
    ctx.clearRect(0,0,800,548);
    const fade = clamp(min(t,cycle-t)/.85);
    ctx.globalAlpha = fade;
    track(current,p,t);
    ctx.save();
    ctx.translate(current.x,current.y);
    ctx.scale(1.18,1.18);
    window.dibujarBusFlota(ctx,heading);
    ctx.restore();
    ctx.globalAlpha = 1;
    // Seguimiento suave de la cámara, volviendo al plano general al llegar.
    const pan = sin(PI*p);
    camera.style.transform = 'translate(' + (0.5-p)*8*pan + '%,' + (p-.5)*7*pan + '%) scale(' + (1+.076*pan) + ')';
    telemetry(t, kmh, state);
  }

  const startTime = () => ({ 0: .88, 2: 22.1 }[map.dataset.stage] ?? (motion.matches ? 14.6 : 3.8));
  let visible = false, paused = motion.matches, frame = 0;
  let time = recorrido ? 1 : startTime(), previous;
  function prepare() {
    if (map.classList.contains('ready')) return;
    const scale = min(2,max(1, map.clientWidth * window.devicePixelRatio / 800));
    for (const c of [base,ctx,pen]) {
      const ratio = c === pen ? 2 : scale;
      c.canvas.width = round((c === pen ? 180 : 800)*ratio);
      c.canvas.height = round((c === pen ? 60 : 548)*ratio);
      c.scale(ratio,ratio);
    }
    trail = Array.from({length: 601}, (_,i) => at(i/600));
    drawMap();
    draw(time);
    map.classList.add('ready');
    if (!recorrido) toggle.hidden = false;
  }
  if (recorrido) {
    // La galería pone el reloj. Se omite el fundido del bucle al principio y al final.
    prepare();
    return progreso => draw(1 + (cycle - 2) * clamp(progreso));
  }
  function tick(now) {
    const delta = now-previous;
    if (delta >= 1000/60 - 1) {
      time = (time+min(100,delta)/1000)%cycle;
      previous = now;
      draw(time);
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const label = paused ? 'Reproducir recorrido GPS' : 'Pausar recorrido GPS';
    toggle.setAttribute('aria-label',label);
    toggle.title = label;
    toggle.querySelector('use').setAttribute('href',paused ? '#i-play' : '#i-pause');
    if (!visible || document.hidden || document.querySelector('.tour').open) return;
    prepare();
    draw(time);
    previous = performance.now();
    if (!paused) frame = requestAnimationFrame(tick);
  }
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  map.addEventListener('fleetstage', () => {
    if (map.dataset.stage !== '-1') time = startTime();
    sync();
  });
  motion.addEventListener('change', () => { paused = motion.matches; sync(); });
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(document.querySelector('.tour'),{attributes:true,attributeFilter:['open']});
  // Prepara la maqueta antes de que asome, sin adelantar el viaje fuera de pantalla.
  new IntersectionObserver(([entry],observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    prepare();
  },{rootMargin:'280px'}).observe(map);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(map);
}

window.crearMapaRecorrido = figure => montarMapaFlota(figure, true);
montarMapaFlota(document.querySelector('.fleet .map'));

;
// Teleférico de Santiago. El anclaje recorre el cable y la cabina cuelga
// de él. Los reflejos y los marcos se pintan una sola vez a doble resolución.
function createCableCar(ctx) {
  function cabin(colors) {
    const sprite = document.createElement('canvas');
    sprite.width = 192;
    sprite.height = 200;
    const pen = sprite.getContext('2d');
    pen.setTransform(2, 0, 0, 2, 96, 10);

    function glaze(x1, y1, x2, y2, stops) {
      const fill = pen.createLinearGradient(x1, y1, x2, y2);
      stops.forEach((color, i) => fill.addColorStop(i / (stops.length - 1), color));
      return fill;
    }
    function part(d, fill, line, width = 1) {
      const path = new Path2D(d);
      if (fill) {
        pen.fillStyle = fill;
        pen.fill(path);
      }
      if (line) {
        pen.strokeStyle = line;
        pen.lineWidth = width;
        pen.stroke(path);
      }
    }
    const frame = '#0d1425';
    const paint = glaze(-44, 40, 44, 46, colors);
    const glass = glaze(0, 31, 3, 70, ['#091127', '#396896', '#7596bc', '#2e4867', '#0d1527']);
    const metal = glaze(-9, 0, -2, 0, ['#f7b48e', '#788da3', '#2a3a4f']);

    // Horquilla, travesaño y techo con el filo iluminado por el poniente.
    part('M-2 0H3V5L-5 12V21H-11V11Z', metal, frame, 1.8);
    part('M-18 25V21L-13 18H9L15 20V26Z', frame);
    part('M-14 21H9', null, '#91b0be', 1.2);
    part('M-39 34Q-37 24-26 24L15 22Q32 22 39 31L42 42Q46 67 39 79Q36 86 23 88L-17 91Q-34 90-39 83Q-48 72-39 34Z', paint, frame, 2.4);
    part('M-39 35Q-36 27-27 26L15 24Q31 24 37 31', null, '#ffc7a4', 1.6);
    part('M-38 35L15 32Q33 32 38 35L40 64Q39 69 35 70L17 74L-21 77Q-39 76-41 70Q-44 56-38 35Z', glass, frame, 2.5);

    // Vidrios curvos. Cordillera, destellos del valle y perfiles de pasajeros.
    part('M-38 54L-28 47L-23 50L-15 43L-9 47L-5 45L9 51L15 49L24 51L39 47V66L16 72L-26 74L-40 68Z', '#16233896');
    part('M-39 59L-27 56L-15 55L14 49L10 54L-21 59L-40 62Z', '#ffb58b9e');
    part('M-32 73Q-31 62-23 62C-30 53-16 48-16 57V61Q-9 63-8 74ZM8 72Q8 62 14 60C6 49 22 47 21 56L20 60Q27 63 26 70Z', frame);
    part('M-31 36L-24 36L-39 65L-40 58ZM-10 36L1 35L-19 71L-24 72ZM7 35L13 34L-6 70L-9 71Z', '#c8ecff3d');
    part('M22 34L36 36L39 67L24 71Z', '#06172f9e');
    part('M-25 35Q-29 48-27 75M-4 34L-4 75M18 33Q22 50 20 73M32 34L35 70M-40 65L-25 68L20 65L39 61', null, frame, 2.8);
    part('M-23 38L-6 37M-1 37L16 36M-26 75L17 72M-40 71L-30 73', null, '#ffe7bf', 1.4);
    part('M-4 76V88M20 74L19 86', null, '#0815298a', 1.5);
    part('M-33 84L-17 87L19 84L36 79L30 86L-19 91L-29 89Z', '#081529ac');
    return sprite;
  }

  const blue = cabin(['#8be9ff', '#00b6ff', '#0386f7', '#015cae', '#062456']);
  const red = cabin(['#ffaf69', '#ff5839', '#fc3027', '#d70928', '#650a27']);
  const start = 560, span = 1817 - start;

  function line(time, near, lift) {
    const from = (near ? 141 : 131) - lift;
    const rise = from - (near ? 101 : 81);
    const sag = 16;
    const dir = near ? 1 : -1;
    // Misma parábola para la línea dibujada y el punto de suspensión.
    ctx.lineWidth = near ? 2.1 : 1.4;
    ctx.strokeStyle = near ? '#091225ee' : '#142036bd';
    ctx.beginPath();
    ctx.moveTo(start, from);
    ctx.quadraticCurveTo(start + span / 2, from - rise / 2 + sag / 2, 1817, from - rise);
    ctx.stroke();
    for (let i = -1; i <= 2; i++) {
      // La proyección aumenta el tamaño y el desplazamiento al aproximarse.
      const depth = (near ? .46 + .455 * i : .733 + .406 * i) + dir * time * .032;
      const u = depth * (.83 + .17 * depth);
      if (u < 0 || u > 1.05) continue;
      const x = start + span * u;
      const y = from - rise * u + sag * u * (1 - u);
      const scale = (.43 + .62 * u) * (near ? 1 : .77);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.globalAlpha *= Math.min(1, u * 9) * (near ? 1 : .92);
      const slope = Math.atan((sag * (1 - 2 * u) - rise) / span);
      ctx.rotate(slope);
      ctx.fillStyle = '#0a1220';
      ctx.fillRect(-13, -2.6, 26, 5);
      ctx.fillStyle = '#e4af88';
      ctx.fillRect(-10, -2.4, 20, 1);
      ctx.rotate(-slope + Math.sin(time * 2.7 + i * 5 + dir) * .023);
      ctx.drawImage(near ? red : blue, -48, -5, 96, 100);
      ctx.restore();
    }
  }

  // Grupos de oficinas sobre la foto de la Gran Torre Santiago (1817 × 866).
  // Coordenadas del primer vano, cantidad de ventanas y desfase en segundos.
  // El vértice luminoso y el reflejo del poniente quedan libres.
  const offices = [
    [1108,229,2,1.8], [1113,236,2,4.6], [1108,244,3,.3],
    [1116,251,2,3.5], [1110,258,2,1.1], [1115,265,3,2.6],
    [1108,273,3,4.2], [1118,280,2,.8], [1109,287,2,3.3],
    [1091,298,3,2.1], [1115,301,3,5.2], [1089,306,2,.2],
    [1108,310,3,1.4], [1094,315,2,3.9], [1116,320,2,1],
    [1089,325,3,4.8], [1110,330,4,2.3], [1096,335,2,.7],
    [1088,344,4,3.6], [1115,347,3,2.1], [1093,354,3,1.3],
    [1109,357,3,4.4]
  ];
  function tower(time) {
    ctx.save();
    for (let i = 0; i < offices.length; i++) {
      const [x, y, count, offset] = offices[i];
      const period = 4.7 + (i * 7 % 9) * .33;
      const phase = (time + offset) % period;
      const t = Math.max(0, Math.min(1, phase * 3, (period * .52 - phase) * 3));
      const on = t * t * (3 - 2 * t);
      const pitch = y < 260 ? 3 : 3.4;
      ctx.globalAlpha = (1 - on) * .82;
      ctx.fillStyle = '#122943';
      ctx.fillRect(x, y, pitch * count, 2.6);
      if (!on) continue;
      ctx.globalAlpha = on * .16;
      ctx.fillStyle = '#ffbd6a';
      ctx.fillRect(x - 1, y - 1, pitch * count + 2, 4.6);
      ctx.globalAlpha = on;
      ctx.fillStyle = i % 4 ? '#ffe09c' : '#f5fbff';
      for (let j = 0; j < count; j++) {
        ctx.fillRect(x + pitch * j, y, pitch - .72, 2.45);
      }
    }
    ctx.restore();
  }

  return function santiago(time, framing) {
    // En tabletas el texto llega más lejos sobre el cerro.
    const lift = Math.max(0, Math.min(32, (framing.left - 975) * .4));
    tower(time);
    line(time, false, lift);
    line(time, true, lift);
  };
}

;
// El automotor y su imagen en el agua comparten la pendiente del puente del Cautín.
function createTrenCautin(ctx) {
  const { sin, cos, PI } = Math;
  const track = new Path2D('M876 338H1121V355L1117 361 1114 365 1112 362 1108 366 1104 374 1103 380 1096 382 1092 399H892L893 380 888 372 888 362 883 364 882 355 876 352Z');
  // Ventanas del río entre estribos, pilares y copas de los árboles cercanos.
  const river = new Path2D(
    'M925 393L959 386V412L949 411 939 405 929 407 925 406Z' +
    'M970 386L1011 387V415L1000 414 992 419 979 418 970 414Z' +
    'M1022 389L1062 390V425L1048 421 1036 423 1022 418Z' +
    'M1071 413L1112 420V432L1071 426Z'
  );
  const car = document.createElement('canvas');
  car.width = 720;
  car.height = 136;
  const pen = car.getContext('2d');
  pen.scale(4,4);
  pen.translate(90,28);

  function halo(x,y,r,color) {
    const glow = pen.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,color);
    glow.addColorStop(1,'transparent');
    pen.fillStyle = glow;
    pen.fillRect(x-r,y-r,2*r,2*r);
  }
  // Dos coches articulados dibujados una vez a cuatro veces su tamaño.
  function coach(front) {
    pen.fillStyle = '#28232a';
    pen.fillRect(1,-5,68,4);
    for (const x of [6,11,59,64]) {
      pen.beginPath();
      pen.arc(x,-2.1,2,0,PI*2);
      pen.fill();
    }
    pen.fillStyle = '#475062';
    pen.fillRect(12,-18.4,25,2.5);
    pen.fillRect(49,-18,9,2);
    const body = new Path2D('M1 -3V-16Q1 -17 4 -17H62C69 -17 71 -12 75 -9Q78 -7 76 -4L74 -3Z');
    const silver = pen.createLinearGradient(0,-17,0,-3);
    silver.addColorStop(0,'#fff9d4');
    silver.addColorStop(.18,'#c1c9cc');
    silver.addColorStop(.75,'#fff1d9');
    silver.addColorStop(1,'#627795');
    pen.fillStyle = silver;
    pen.fill(body);
    pen.fillStyle = '#224e76';
    pen.fill(new Path2D('M1 -4V-7H57Q62 -7 66 -10L70 -13L76 -7L74 -4Z'));
    pen.fillStyle = '#102d4a';
    pen.fillRect(1,-14.3,60,6.4);
    pen.fill(new Path2D('M63 -15.8L68 -15L74 -9L68 -9Q65 -10 63 -15.8'));
    pen.fillStyle = '#65b1c9';
    pen.fillRect(1,-7.9,58,1);
    for (let i=0;i<9;i++) {
      const x = 3 + i*6.4;
      if (i===1 || i===7) {
        pen.fillStyle = '#386789';
        pen.fillRect(x,-14.8,5.5,11.6);
        pen.fillStyle = '#ffe6ae';
        pen.fillRect(x+.7,-12.9,1.7,4.8);
        pen.fillRect(x+3.2,-12.9,1.7,4.8);
      } else {
        pen.fillStyle = i%3===0 ? '#ffc16f' : '#ffdfa1';
        pen.fillRect(x,-13,4.9,3.7);
        pen.fillStyle = '#aa6447';
        pen.fillRect(x+.6,-10.7,1.4,1.6);
      }
    }
    const light = front ? '#fff5d0' : '#ff4728';
    const gleam = pen.createLinearGradient(0,0,75,0);
    gleam.addColorStop(0,'#ffd9b000');
    gleam.addColorStop(front ? .78 : .25,'#ffd9b033');
    gleam.addColorStop(1,'#ffd9b000');
    pen.fillStyle = gleam;
    pen.fill(body);
    halo(75,-6,front ? 11 : 6,front ? '#ffb44ec2' : '#ff391398');
    pen.fillStyle = light;
    pen.fillRect(72.8,-7,3.7,2.1);
  }
  pen.fillStyle = '#2a2c37';
  pen.fillRect(-2,-15,4,12);
  coach(true);
  pen.scale(-1,1);
  coach(false);

  return function trenCautin(time, framing) {
    const scale = framing.small ? 1.18 : 1;
    const x = 1000 + (time - 5.1)*46;
    const y = 379.5 + (x - 1000)*.034;
    ctx.save();
    ctx.clip(river);
    // Reflejos rotos por pequeñas ondas, con un retardo de fase entre franjas.
    ctx.translate(x,y+27);
    ctx.transform(1,.071,0,1,0,0);
    for (let i=0;i<15;i++) {
      const drift = 3*sin(i*2.3+time*3.4) + 1.6*cos(i*1.9-time*4);
      ctx.globalAlpha = (.31+.13*sin(i*2.1+time*3))*(1-i/18);
      ctx.drawImage(car,0,106-i*6,720,6,drift-90*scale,i*1.14,180*scale,1.3);
      ctx.fillStyle = '#ffefad';
      ctx.fillRect(drift + 75*scale - 5,i*1.14,10,1);
    }
    ctx.restore();
    ctx.save();
    ctx.clip(river);
    ctx.fillStyle = '#fff7cc';
    for (let i=0;i<80;i++) {
      const u = 925 + (i*73.23)%154;
      const v = 390 + (i*37.7)%23 + (u-1000)*.055;
      const shimmer = sin(i*2.7 + time*(2+i%5));
      if (shimmer < .5) continue;
      ctx.globalAlpha = .74*(shimmer-.5);
      ctx.fillRect(u+2*shimmer,v,5*shimmer,1);
    }
    ctx.restore();

    ctx.save();
    ctx.clip(track);
    ctx.translate(x,y);
    ctx.transform(scale,.034*scale,0,scale,0,0);
    ctx.fillStyle = '#251c2bc9';
    ctx.fillRect(-74,-1.4,148,2.5);
    ctx.globalAlpha = .94;
    ctx.drawImage(car,-90,-28,180,34);
    ctx.restore();
  };
}

;
// El reloj y las pausas pertenecen a la portada. Coordenadas del paisaje original.
function createSouthernEffects(ctx, invalidate) {
  const tren = createTrenCautin(ctx);
  const launch = new Image();
  launch.onload = invalidate;
  launch.src = '../assets/lancha-puerto-montt.svg';

  // Deja fuera los muelles, los mástiles y las embarcaciones amarradas.
  const bay = new Path2D('M1188 205H1620L1580 278H1460L1444 245H1435V232H1423V241H1387V230H1374V240L1349 248 1306 242 1282 223H1247L1240 230H1188Z');
  const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  pool.addColorStop(0, '#041f35');
  pool.addColorStop(1, '#041f3500');
  const mist = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  mist.addColorStop(0, '#ffe0bc');
  mist.addColorStop(.55, '#ffe2cb6b');
  mist.addColorStop(1, '#ffeddb00');

  function haze(gradient, x, y, width, height, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width, height);
    ctx.fillStyle = gradient;
    ctx.globalAlpha = alpha;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  // Reflejos fijos en el agua, con destellos que se encienden en fases distintas.
  const ripples = Array.from({ length: 108 }, (_, i) => ({
    x: 1354 + 247 * ((i * .618034) % 1),
    y: 213 + 60 * ((i * .34752) % 1),
    phase: i * 4.17,
    rate: 2.8 + (i % 8) * .29
  }));

  function puertoMontt(time, framing) {
    const t = time / 10.8;
    const x = 1218 + (Math.min(1540, framing.right - 38) - 1218) * t;
    const y = 216 + 8 * t + 13 * t ** 3 + .5 * Math.sin(time * 3.1);
    const width = 59 + 16 * t;
    ctx.save();
    ctx.clip(bay);
    ctx.fillStyle = '#fffce7';
    for (const wave of ripples) {
      const light = Math.sin(time * wave.rate + wave.phase);
      if (light < .46) continue;
      ctx.globalAlpha = (light - .46) * 1.4;
      ctx.fillRect(wave.x, wave.y, 4.4 * light, 1);
      if (light > .975) ctx.fillRect(wave.x + 1.6, wave.y - 1.2, .9, 3.4);
    }
    if (!launch.naturalWidth) {
      ctx.restore();
      return;
    }

    // La estela se abre desde popa. Las franjas del reflejo se desplazan
    // por separado para romper la imagen invertida sobre las ondulaciones.
    ctx.translate(x, y);
    ctx.scale(width / 120, width / 120);
    haze(pool, -3, 2, 73, 9, .9);
    ctx.fillStyle = '#e9ffff';
    for (let i = 0; i < 90; i++) {
      const age = (time * .37 + i * .618034) % 1;
      const side = i % 2 ? 1 : -1;
      const spread = 3 + age * (14 + 9 * Math.sin(i * 1.7));
      ctx.globalAlpha = (.85 - .78 * age) * Math.min(1, age * 14);
      ctx.fillRect(-42 - age * 154, spread * side - age * 5 + Math.sin(i + time * 4),
        4 + age * 9, 1.5);
    }
    ctx.scale(1, -1);
    for (let i = 0; i < 8; i++) {
      ctx.globalAlpha = .45 - .05 * i;
      const offset = Math.sin(3 * time + i * 2.5) * (i + 1);
      ctx.drawImage(launch, 0, 50 - i * 6, 120, 6, -60 + offset, -3 - i * 2.6, 120, 2.25);
    }
    ctx.restore();

    ctx.translate(x, y);
    ctx.scale(width / 120, width / 120);
    ctx.rotate(.012 * Math.sin(3.1 * time + 1));
    ctx.drawImage(launch, -60, -57, 120, 60);
    ctx.fillStyle = '#ebffff';
    for (let i = 0; i < 20; i++) {
      const age = (time * 1.5 + i * .37) % 1;
      ctx.globalAlpha = .85 * Math.sin(Math.PI * age);
      ctx.fillRect(50 - 40 * age, -2 + Math.sin(time * 7 + i) * 2, 6, 1.35);
    }
  }

  // Dos filas irregulares en perspectiva. Cada ave alterna batidos y planeos.
  const flock = [
    [0, 0, .97], [-49, -8, .83], [-93, -18, .76], [-151, -25, .69],
    [-53, 16, 1.08], [-119, 24, 1.15], [-165, 45, .98], [-225, 49, .88]
  ];
  function bird(x, y, size, time, index) {
    const phase = index * 2.46;
    const beat = time * (11.5 + index * .32) + phase;
    const effort = Math.min(1, Math.max(0, .7 + Math.sin(time * 1.7 + phase)));
    // El extremo flexible del ala sigue al hombro con un pequeño retardo.
    const joint = -3 + 5 * Math.sin(beat) * effort;
    const tip = -1.5 + 10 * Math.sin(beat - .53) * effort;
    ctx.save();
    ctx.translate(x, y - .85 * Math.sin(beat) * effort);
    ctx.scale(size, size);
    ctx.rotate(-.06 + .12 * Math.sin(time + phase));
    ctx.globalAlpha = Math.min(.95, .61 + .32 * size);
    ctx.beginPath();
    ctx.moveTo(-7, 1);
    ctx.lineTo(-2, -.4);
    ctx.quadraticCurveTo(-7, joint - 2.7, -15, tip);
    ctx.quadraticCurveTo(-9, joint + 1.6, -.9, 1.2);
    ctx.quadraticCurveTo(2, 2.2, 5.3, .2);
    ctx.lineTo(8.3, -.2);
    ctx.quadraticCurveTo(6.6, -2, 3.1, -.9);
    ctx.quadraticCurveTo(9, joint + .4, 13.6, tip * .76);
    ctx.quadraticCurveTo(8, joint - 2.7, .4, -.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function temuco(time, framing) {
    // Dos capas de bruma se deslizan a velocidades distintas sobre el valle.
    for (let i = 0; i < 18; i++) {
      const x = 752 + i * 59 + time * 10;
      const y = 298 + 10 * Math.sin(i * 1.72 + time * .46);
      haze(mist, x, y, 118 + 30 * Math.cos(i), 16 + 6 * Math.sin(i), .13);
      haze(mist, x - time * 4, y - 7, 69, 9, .17);
    }
    for (let i = 0; i < 8; i++) {
      haze(mist, 989 + i * 109 + time * 4, 228 + 10 * Math.sin(i * 1.6), 142, 14, .095);
    }

    // La luz cálida aparece entre los bancos de niebla al fondo del cauce.
    const sunrise = .5 - .5 * Math.cos(time * Math.PI / 5.4);
    for (let i=0; i<7; i++) {
      const x = 942 + i*57 + 50*Math.sin(time*.41+i);
      haze(mist, x, 351 - i*2.7, 87, 9 + 3*Math.cos(i+time), .12 + .15*sunrise);
    }
    tren(time,framing);
    const t = time / 10.8;
    const start = Math.max(1080, Math.min(framing.left + 173, 1190));
    const lead = start + (Math.min(framing.right - 28, 1485) - start) * t;
    const height = 165 - 45 * t + 2 * Math.sin(Math.PI * t);
    const apparentSize = 1 + Math.max(0, .68 - framing.sx);
    ctx.fillStyle = '#231d25';
    flock.forEach(([dx, dy, size], index) => {
      const x = lead + dx + 6 * Math.sin(time * .74 + index);
      const y = height + dy + 4 * Math.sin(time * 1.12 + index * 1.7);
      bird(x, y, size * apparentSize, time, index);
    });
  }

  return { 'Puerto Montt': puertoMontt, Temuco: temuco };
}

;
// Paso de cuatro tiempos. El origen de la figura está en el suelo entre los cascos.
function createArriero(ctx) {
  const { cos, sin, PI } = Math;
  const ink = '#19141a', dark = '#27191b', leather = '#532d20';
  const paths = new Map();
  function shape(color, d, width) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    if (width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke(paths.get(d));
    } else {
      ctx.fillStyle = color;
      ctx.fill(paths.get(d));
    }
  }
  function fade(x,y,u,v,...colors) {
    const g = ctx.createLinearGradient(x,y,u,v);
    colors.forEach((c,i) => g.addColorStop(i/(colors.length-1), c));
    return g;
  }
  function oval(color,x,y,w,h) {
    ctx.beginPath();
    ctx.ellipse(x,y,w,h,0,0,2*PI);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function bone(color,x,y,u,v,a,b) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x-a,y);
    ctx.lineTo(x+a,y);
    ctx.lineTo(u+b,v);
    ctx.lineTo(u-b,v);
    ctx.closePath();
    ctx.fill();
    oval(color,u,v,b,b);
  }

  function leg(back, far, phase, lift) {
    // Mientras el casco apoya, retrocede exactamente lo que avanza el caballo.
    const p = phase%1;
    const swing = Math.max(0,(p-.6)/.4);
    const bend = sin(PI*swing);
    const step = p<.6 ? 1-2*p/.6 : -cos(PI*swing);
    const root = (back ? -27 : 20) + (far ? 1.5 : -1);
    const hoof = root + step*14 + (back ? -2 : 1);
    const floor = far ? 123 : 125;
    const ankle = floor - 6 - bend*(back ? 7 : 10);
    const joint = root + step*6 + (back ? -6+3*bend : 1+9*bend);
    const upper = root + step*3 + (back ? 7+3*bend : -2+4*bend);
    const coat = far ? dark : '#673726';
    const lower = far ? ink : '#36211f';
    const y = back ? 98 : 99;
    const kneeY = y - 4*bend + lift*.35;
    oval('#20111980',hoof,floor,5-bend*2,1.5-bend);
    bone(coat,root,66+lift,upper,82+lift,10,back ? 6 : 4.8);
    bone(coat,upper,82+lift,joint,kneeY,back ? 5.8 : 4.6,3);
    bone(lower,joint,kneeY,hoof-1-bend*2,ankle,2.5,2);
    bone(far ? '#443133' : '#bd865e',hoof-1-bend*2,ankle,hoof,ankle+3,2,2.3);
    if (!far) {
      bone('#a86943',upper-4,82+lift,joint-2,kneeY,1.1,.4);
      bone('#80503a',joint-1.9,kneeY,hoof-2.4-bend*2,ankle,.6,.4);
    }
    ctx.save();
    ctx.translate(hoof,ankle+3);
    ctx.rotate(.65*bend);
    shape(ink,'M-2 -1.5L2 -1.5Q4 0 5 3H-3Z');
    ctx.restore();
  }

  function mount(phase) {
    ctx.save();
    ctx.translate(-38,58);
    ctx.rotate(.08*sin(phase)+.1*sin(phase*2.2));
    shape(ink,'M2 -3C-14 -3 -8 26 -20 42Q-12 41 -9 32L-12 41C-3 34 -2 19 0 12L4 4Z');
    shape('#754339','M1 -2C-10 -1 -7 20 -15 32M-4 4Q-12 10 -14 25',1);
    ctx.restore();
    shape(fade(-14,49,-19,87,'#d18c56','#925333','#5c3023','#261920'),
      'M-41 68C-44 52 -32 46 -19 51Q-4 56 15 49Q26 46 30 58C37 70 27 80 16 80Q3 88 -18 79Q-38 86 -41 68Z');
    shape(fade(-39,53,-17,75,'#e2a672','#834226','#693623'),
      'M-40 61Q-35 46 -20 52Q-12 58 -17 70L-18 81Q-32 76 -37 74Z');
    shape('#572a21','M-37 73Q-28 77 -18 69L-20 81Z');
    shape('#eeaf76','M-41 65Q-41 46 -18 51Q-37 50 -41 65Z');
    shape('#21171c','M-19 50L15 48L13 66Q-5 72 -22 65Z');
    shape('#be8050','M-19 52L-20 64Q-8 68 12 65',1.2);
    shape('#3d201c','M-16 49Q-10 48 4 49L7 45L11 51L7 58L-17 57Z');
    shape('#41201a','M10 65L14 65L13 80L10 82Z');
  }

  function neck(nod) {
    ctx.save();
    ctx.translate(21,59);
    ctx.rotate(nod);
    ctx.translate(-21,-59);
    shape('#241820','M5 51Q15 49 18 41L16 42Q27 29 43 32L37 40L22 51Z');
    shape(fade(23,34,33,69,'#b66c3a','#80402a','#4c2720','#653420'),
      'M11 53Q18 50 24 42Q32 31 43 33L48 43Q39 43 33 62Q32 75 19 78L16 66Z');
    shape('#301b1b','M15 54Q29 30 42 34Q32 35 26 51L26 45Q20 56 16 62L18 54Z');
    shape('#eca16a','M21 44Q29 30 43 33Q31 32 21 44Z');
    shape('#34201f','M39 34L36 25Q43 29 43 35L44 26Q48 28 46 36Z');
    shape(fade(52,37,42,52,'#cc8452','#934924','#472523'),
      'M37 41Q36 33 45 33L50 37L59 53Q60 58 55 58L50 56L45 49Q36 49 37 41Z');
    shape('#342124','M50 53L57 50L60 55Q58 61 53 58Z');
    shape('#edc497','M49 37L58 51L55 51L48 42Z');
    oval(ink,46,40,1.7,1.3);
    oval('#ffe5ab',46.6,39.7,.55,.48);
    oval(ink,56,54,1.4,.9);
    shape(dark,'M39 32L43 46L53 55M50 53L57 50M41 37L49 36',1.55);
    oval('#f6be67',52,55,1.55,1.55);
    ctx.restore();
    // La brida se mantiene sujeta a la mano cuando el cuello cabecea.
    ctx.beginPath();
    ctx.moveTo(15,40);
    ctx.quadraticCurveTo(35,61,52+4*nod,55+31*nod);
    ctx.quadraticCurveTo(27,64,15,40);
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = ink;
    ctx.stroke();
  }

  function boina() {
    // Boina de lana con vuelo hacia la nuca y el pequeño rabillo tejido.
    shape('#151522','M-13 10L1 8L2 13Q-6 13 -13 16Z');
    shape('#212030','M-11 4L-11.6 .2Q-11.6 -1 -10 -.65L-9 3Z');
    const wool = 'M-14 14Q-22 15 -22 10Q-21 4 -11 2Q-4 1 2 6Q6 10 2 11Q-6 11 -14 14Z';
    shape(fade(-10,2,-8,14,'#796568','#394055','#232339','#151521'),wool);
    shape('#10121f','M-21 12Q-15 13 -10 10Q-4 9 3 10Q-6 11 -13 14Q-19 15 -21 12Z');
    shape('#b88663','M-21 7Q-17 2 -10 2Q-4 1 2 6Q-6 1 -13 4Z');
    shape('#555064','M-19 10Q-15 6 -9 5Q-13 7 -19 10Z');
  }

  function rider(phase) {
    ctx.save();
    ctx.translate(0,.7*sin(phase*2-.5));
    shape('#27222a','M-11 51L1 49Q16 53 12 63L7 78L0 77L3 63L-10 58Z');
    shape('#534346','M-5 55L9 55L10 61L7 63L8 60Z');
    shape('#301a18','M1 63L11 63L7 78L14 81Q15 84 9 84L-1 83Z');
    shape('#946346','M1 65L9 65L8 69L2 68Z');
    shape('#cb8e55','M6 62L1 82L8 84L11 81',1.35);
    shape('#402221','M1 27L8 36L17 39L14 43L6 42L1 38Z');
    oval('#be815d',16,40,3.1,2.4);
    // Perfil, barba y pañuelo.
    shape('#b86a44','M-9 11L1 9L2 15L4 18L2 19L1 23L-3 23L-5 26L-12 22Z');
    shape(ink,'M-14 12L1 12L-4 15L-5 19L2 19Q2 28 -7 23L-10 21L-15 22L-12 17Z');
    shape('#db9060','M-1 14L2 15L4 18L1 18L0 17L-4 18Z');
    shape('#2e191c','M-2 15L1 14L.6 15.3Z');
    oval('#a95634',-5,16,1.1,1.7);
    boina();
    shape('#ead1a0','M-12 20L-3 24L-1 29L-14 23Z');
    ctx.save();
    ctx.translate(-7,25);
    ctx.rotate(.043*sin(phase*2)+.024*cos(phase*3.5));
    const cloth = 'M-23 21Q-14 15 -8 2Q-6 -5 4 0L21 14L15 18L13 30L4 34L-11 30L-20 23Z';
    shape(fade(-11,1,4,33,'#ff9b45','#c54c2b','#96301d','#591a1c'),cloth);
    shape('#73201e','M-17 21L-4 6L-9 24ZM-6 26L2 5L1 25ZM4 7L13 18L10 26Z');
    shape('#ee7339','M-5 19L-2 1L-6 8L-13 19ZM4 4L15 15L12 16Z');
    shape('#e6b275','M-20 21L-9 27L3 30L13 26M14 10L10 15',2);
    shape(ink,'M-18 19L-8 24L3 27L14 23',1.2);
    ctx.restore();
    ctx.restore();
  }

  return function arriero(time,x,y,scale) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    ctx.translate(0,-125);
    const walk = time*.6;
    const phase = walk*2*PI;
    const lift = -.85*cos(phase*2);
    const shadow = ctx.createRadialGradient(0,0,0,0,0,1);
    shadow.addColorStop(0,'#150919c2');
    shadow.addColorStop(1,'#1d091500');
    ctx.save();
    ctx.translate(0,124);
    ctx.scale(62,5);
    ctx.fillStyle = shadow;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
    leg(true,true,walk+.50,lift);
    leg(false,true,walk+.25,lift);
    leg(true,false,walk,lift);
    leg(false,false,walk+.75,lift);
    ctx.translate(0,lift);
    mount(phase);
    neck(.05 + .085*sin(phase*2+.45));
    rider(phase);
    ctx.restore();
  };
}

;
// Rebaño en profundidad. Las ovejas más cercanas cruzan por delante del caballo.
function createEstancia(ctx) {
  const arriero = createArriero(ctx);
  const { PI, sin, cos, floor } = Math;
  let seed = 1589;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const frames = [];

  // Doce fases del paso y seis para las ovejas que pastan, compartidas por el rebaño.
  function oveja(phase, grazing) {
    const c = document.createElement('canvas');
    c.width = 108;
    c.height = 72;
    const g = c.getContext('2d');
    g.setTransform(2,0,0,2,50,62);
    function oval(x,y,w,h,fill,rot=0) {
      g.fillStyle = fill;
      g.beginPath();
      g.ellipse(x,y,w,h,rot,0,2*PI);
      g.fill();
    }
    oval(-3,0,21,3.2,'#25130eb3');
    oval(-7,1.4,17,2.3,'#26152366');
    const wool = g.createLinearGradient(-5,-26,1,-5);
    wool.addColorStop(0,'#fff6ce');
    wool.addColorStop(.45,'#ffe8b9');
    wool.addColorStop(.78,'#c69871');
    wool.addColorStop(1,'#715458');
    for (const [index,x] of [-11,8,-8,11].entries()) {
      const a = phase + [0,2.4,PI,5.54][index];
      const dx = grazing ? 0 : 4*sin(a);
      const dy = grazing ? 0 : 3*Math.max(0,cos(a));
      g.beginPath();
      g.moveTo(x,-11);
      g.lineTo(x+dx*.55-1,-5-dy);
      g.lineTo(x+dx,-dy);
      g.lineWidth = 2.25;
      g.strokeStyle = '#382621';
      g.stroke();
    }
    g.translate(0,grazing ? 0 : .65*cos(phase*2));
    oval(-15,-14,3.6,5,wool,.5);
    oval(0,-15,16,10,wool);
    for (let i=0;i<11;i++) {
      const a = i*PI/10;
      oval(13*cos(a),-15-7*sin(a),4,3.8,wool);
    }
    g.translate(11,-17);
    g.rotate(grazing ? 1.37+.28*sin(phase) : .12*sin(phase));
    oval(2,-1,5,6,'#dfbd94');
    oval(6,-2,4.3,6,'#44302c',-.52);
    oval(8,1,3.6,2.3,'#2b2021');
    oval(1,-5,4,1.8,'#50382d',-.26);
    oval(5,-7,4,2,'#fff5d4');
    oval(6.9,-2, .85,.85,'#f8e6ae');
    return c;
  }

  // Cada hilera tiene una distancia distinta y avanza desde el mismo potrero.
  const flock = [];
  for (let row=0;row<12;row++) {
    const depth = row/11;
    const count = 31-row*2;
    for (let j=0;j<count;j++) {
      const u = (j+random()*.84)/count;
      const y = 375 + 153*depth**1.65 + random()*(7+depth*17) + 7*sin(10*u+depth*4);
      const size = (.24+.72*depth**1.65)*(.8+random()*.35);
      const x = 744 + u*(628-237*depth**2) + 33*sin(row*1.8+u*4);
      flock.push({x,y,size,phase:random()*12,grazing:random()<.22,rate:.83+random()*.27});
    }
  }
  flock.sort((a,b)=>a.y-b.y);
  return function estancia(time,framing) {
    if (!frames.length) {
      for (let i=0;i<18;i++) frames.push(oveja(i*PI/(i<12 ? 6 : 3),i>=12));
    }
    const scale = framing.small ? 1.07 : .97;
    const horseX = 842 + Math.min(105, Math.max(0,framing.left-780)) + 28*scale*time;
    const horseY = 469 - time*2;
    let behind = true;
    ctx.save();
    for (const s of flock) {
      if (behind && s.y >= horseY) {
        arriero(time,horseX,horseY,scale);
        behind = false;
      }
      const gait = time*s.rate;
      const x = s.x + (s.grazing ? 0 : 24*s.size*gait);
      const y = s.y + 2.1*sin(.92*gait + s.phase);
      const index = s.grazing ? 12+floor(s.phase+gait*1.7)%6 : floor(s.phase+gait*11)%12;
      const w = s.size*54;
      ctx.drawImage(frames[index],x-w*.46,y-s.size*31,w,s.size*36);
    }
    ctx.restore();
  };
}

;
// Una máscara conserva el perfil de las Torres y otra limita el reflejo al agua.
function createAurora(ctx) {
  const { sin, cos, min, max, PI } = Math;
  const sky = new Path2D('M0 0H1817V200L1770 208 1718 224 1660 230 1620 239 1574 228 1535 231 1477 238 1420 257 1385 244 1359 246 1341 212 1324 163 1306 152 1288 169 1272 217 1245 158 1222 121 1195 114 1179 131 1156 175 1137 211 1112 174 1086 157 1069 185 1052 166 1026 190 995 245 962 254 925 237 881 251 833 242 775 272 688 251 610 247 540 268 486 244 416 250 331 208 263 238 205 246 145 196 0 158Z');
  const water = new Path2D('M361 332L680 329L1177 338L1410 340L1270 352L500 360L549 372L487 390L360 389Z');
  const twilight = ctx.createLinearGradient(0,0,0,620);
  twilight.addColorStop(0,'#030c26ef');
  twilight.addColorStop(.42,'#10183692');
  twilight.addColorStop(.65,'#14254956');
  twilight.addColorStop(1,'#0c16323d');
  const stars = Array.from({length:490},(_,i)=>[1817*(i*.618034%1),312*(i*.42439%1),.55+1.8*(i*.179%1)**5]);

  // Tiras verticales con distintas alturas para el borde ondulante y sus pliegues.
  const curtain = document.createElement('canvas');
  curtain.width = 1100;
  curtain.height = 280;
  const g = curtain.getContext('2d');
  const colors = ['#76ff8b','#3cffba','#4debff'];
  const strips = colors.map(color=>{
    const strip = document.createElement('canvas');
    strip.width = 5;
    strip.height = 170;
    const pen = strip.getContext('2d');
    const light = pen.createLinearGradient(0,0,0,170);
    light.addColorStop(0,'#8341b000');
    light.addColorStop(.28,'#ba65fc55');
    light.addColorStop(.53,color+'70');
    light.addColorStop(.82,color+'ae');
    light.addColorStop(.87,color+'fe');
    light.addColorStop(.89,color+'cc');
    light.addColorStop(1,color+'00');
    pen.fillStyle = light;
    pen.fillRect(0,0,5,170);
    return strip;
  });
  function ribbon(t,layer) {
    for (let i=0;i<1100;i++) {
      const x = i+21*t+120*layer;
      const a = x*.013+1.46*sin(x*.011+t*.51);
      const fold = sin(x*.025+t*.53) + .45*cos(x*.057+t*.73);
      const y = 166 + 39*cos(a) + 32*sin(x*.006+t*.77) + 10*fold - layer*59;
      const height = 164+48*sin(x*.024+.3*t)+18*fold+7*cos(x*.36);
      const pulse = .68+.17*cos(x*.37+t)+.08*sin(i*1.31)+.12*cos(x*.053-t);
      g.globalAlpha = (.74-.38*layer)*pulse;
      const k = 1+Math.round(.96*cos(x*.007));
      g.drawImage(strips[k],i,y-.87*height,1.4,height);
    }
  }
  return function aurora(t) {
    const progress = min(1,max(0,(t-1.45)/5.25));
    const night = (.5-.5*cos(PI*progress))*min(1,(10.8-t)/1.1);
    if (night<=0) return;
    g.clearRect(0,0,1100,280);
    g.globalCompositeOperation = 'lighter';
    ribbon(t,0);
    ribbon(t,1);
    ctx.save();
    ctx.globalAlpha = night;
    ctx.fillStyle = twilight;
    ctx.fillRect(0,0,1817,866);
    ctx.save();
    ctx.clip(sky);
    ctx.fillStyle = '#061c35';
    ctx.globalAlpha = .62*night;
    ctx.fillRect(0,0,1817,330);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#cbe4ff';
    for (let i=0;i<stars.length;i++) {
      const [x,y,r] = stars[i];
      ctx.globalAlpha = night*(.47+.39*sin(i*.73+t*1.8));
      ctx.fillRect(x,y,r,r);
    }
    ctx.globalAlpha = night;
    ctx.save();
    ctx.transform(1,0,-.28,1,49,0);
    ctx.drawImage(curtain,-76,0,1969,305);
    ctx.restore();
    ctx.restore();
    ctx.clip(water);
    ctx.globalCompositeOperation = 'lighter';
    for (let i=0;i<35;i++) {
      ctx.globalAlpha = night*(.18+.08*cos(i*3.17+t*1.21));
      ctx.drawImage(curtain,0,224-i*6,1100,6,8*sin(i+t*2)-10,326+2*i,1837,2);
    }
    ctx.restore();
  };
}

;
// La sombra y las articulaciones se proyectan desde las coordenadas del recorte (480 × 720).
function createNatales(ctx, invalidate) {
  const estancia = createEstancia(ctx);
  const aurora = createAurora(ctx);
  const natalio = new Image();
  natalio.onload = invalidate;
  natalio.src = '../assets/natalio.webp';

  const head = new Path2D('M145 0H330V179Q262 202 200 184L145 122Z');
  const arm = new Path2D('M0 125H140L154 256Q168 306 136 323L0 335Z');
  const body = new Path2D('M82 283L135 254L176 196L205 180H320L480 194V720H90Z');

  function joint(surface, shape, x, y, rotation) {
    surface.save();
    surface.translate(x, y);
    surface.rotate(rotation);
    surface.translate(-x, -y);
    surface.clip(shape);
    surface.drawImage(natalio, 0, 0);
    surface.restore();
  }

  const link = document.querySelector('.natalio-link');
  const reduced = siteMotion;
  let previousFrame, tilt, wave, snapshot, pieces, animation, restore;
  let progress = 0;
  function pose(surface) {
    joint(surface, body, 0, 0, 0);
    joint(surface, head, 256, 184, tilt);
    joint(surface, arm, 122, 287, wave);
  }

  // Se conserva la postura exacta del saludo al tocar la figura. Dibujar recortes
  // transparentes también funciona al abrir la página directamente con file://.
  function capture(small) {
    snapshot = document.createElement('canvas');
    snapshot.width = 480;
    snapshot.height = 720;
    pose(snapshot.getContext('2d'));
    pieces = [];
    const step = small ? 15 : 10;
    const spread = reduced.matches ? .12 : 1;
    for (let y=0; y<720; y+=step) {
      for (let x=0; x<480; x+=step) {
        const angle = Math.random()*Math.PI*2;
        const radius = (70 + Math.random()*345)*spread;
        pieces.push({
          x, y, step, delay: .36*y/720 + .12*Math.random(),
          dx: radius*Math.cos(angle)-120*spread,
          dy: radius*Math.sin(angle)-240*spread
        });
      }
    }
  }
  function disperse() {
    ctx.save();
    for (const point of pieces) {
      const { x,y,step,dx,dy,delay } = point;
      const t = Math.max(0,Math.min(1,(progress-delay)/.52));
      if (t >= 1) continue;
      const size = step*(1-.65*t);
      ctx.globalAlpha = 1-t*t;
      ctx.drawImage(snapshot,x,y,step,step,x+dx*t*t,y+dy*t,size,size);
    }
    ctx.globalCompositeOperation = 'lighter';
    for (let i=0; i<160; i++) {
      const t = (progress-i%13*.036)*1.84;
      if (t <= 0 || t >= 1) continue;
      const radius = reduced.matches ? 0 : t*t;
      const x = 235+80*Math.sin(i)-radius*(155+370*Math.cos(i*5));
      const y = i/160*685+25-radius*(280+170*Math.sin(i*7));
      ctx.fillStyle = i%3 ? '#80fff4' : '#ffbd65';
      ctx.globalAlpha = .18*Math.sin(t*Math.PI);
      ctx.fillRect(x-5,y-5,18,18);
      ctx.globalAlpha *= 5;
      ctx.fillRect(x,y,8,8);
    }
    ctx.restore();
  }
  function reset() {
    cancelAnimationFrame(animation);
    clearTimeout(restore);
    link.removeAttribute('aria-busy');
    link.classList.remove('retry');
    snapshot = pieces = previousFrame = null;
    progress = 0;
  }
  function openBusSur() {
    // Abrir únicamente tras pintar el último fotograma, sin ceder el control
    // de la página original a la ventana externa.
    const tab = window.open('about:blank','_blank');
    if (tab) {
      tab.opener = null;
      tab.location.replace(link.href);
      restore = setTimeout(() => { reset(); invalidate(); }, 450);
      return;
    }
    reset();
    link.classList.add('retry');
    invalidate();
  }
  link.addEventListener('click', event => {
    if (link.classList.contains('retry') || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (link.hidden || snapshot || !previousFrame) return;
    capture(previousFrame.small);
    link.setAttribute('aria-busy','true');
    const started = performance.now();
    function step(now) {
      progress = Math.min(1,Math.max(0,(now-started)/840));
      invalidate();
      animation = requestAnimationFrame(progress < 1 ? step : openBusSur);
    }
    animation = requestAnimationFrame(step);
  });
  function cancel() {
    if (!snapshot) return;
    reset();
    invalidate();
  }
  document.addEventListener('keydown', event => { if (event.key === 'Escape') cancel(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });

  function shadow(x, y, radius, height) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radius, height);
    const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    fill.addColorStop(0, '#09070af7');
    fill.addColorStop(1, '#14091000');
    ctx.fillStyle = fill;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function natales(time, framing) {
    estancia(time, framing);
    aurora(time);
    if (!natalio.naturalWidth) return;
    // La posición de los cascos sigue el borde inclinado del camino.
    const x = Math.min(1710, framing.right - 56);
    const y = 664 + (1710 - x) * .38;
    const scale = .34;
    if (framing !== previousFrame) {
      previousFrame = framing;
      const percent = (value, total) => value*100/total + '%';
      link.style.left = percent(x - 210*scale, ctx.canvas.width);
      link.style.top = percent(y - 709*scale, ctx.canvas.height);
      link.style.width = percent(388*scale, ctx.canvas.width);
      link.style.height = percent(716*scale, ctx.canvas.height);
      link.hidden = false;
    }
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.translate(-245, -709);
    ctx.save();
    ctx.globalAlpha = 1-progress;
    shadow(265, 708, 210, 22);
    shadow(180, 707, 44, 9);
    shadow(298, 707, 49, 10);
    ctx.restore();
    if (snapshot) return disperse();

    const greeting = Math.sin(Math.PI * Math.min(1, time / 9.7)) ** 2;
    wave = .09 + (.07 + .24 * greeting) * Math.sin(5.6 * time);
    tilt = .085 * Math.sin(time * 1.65) - .045 * greeting;
    pose(ctx);
  }
  natales.reset = reset;
  return natales;
}

;
// Recreación del proyecto del MOP. La vista mira desde el canal hacia el tablero,
// con la pila sur a la izquierda y la norte más alta y cercana a la derecha.
function createChacao(ctx) {
  const width = 1200;
  const towers = [
    { x: 124, top: 55, foot: 185, depth: 12, fork: 0 },
    { x: 543, top: 34, foot: 195, depth: 15, fork: 29 },
    { x: 1059, top: 9, foot: 203, depth: 18, fork: 0 }
  ];
  const deck = x => 133 + x * .007 + .000022 * (x - 600) ** 2;
  const size = x => .76 + x * .00024;
  const columns = towers.flatMap(t => {
    if (!t.fork) return [t.x];
    const joint = t.top + 56;
    const offset = t.fork * (deck(t.x) - joint) / (t.foot - joint);
    return [t.x - offset, t.x + offset];
  });
  const structure = document.createElement('canvas');
  structure.width = width * 2;
  structure.height = 422;
  const pen = structure.getContext('2d');
  pen.scale(2, 2);

  // Se reutilizan las mismas ópticas en el tablero, los vehículos y las balizas.
  function light(color, edge) {
    const stamp = document.createElement('canvas');
    stamp.width = stamp.height = 40;
    const p = stamp.getContext('2d');
    const glow = p.createRadialGradient(20, 20, 0, 20, 20, 20);
    glow.addColorStop(0, '#ffffea');
    glow.addColorStop(.12, color);
    glow.addColorStop(.31, edge + '95');
    glow.addColorStop(.65, edge + '24');
    glow.addColorStop(1, edge + '00');
    p.fillStyle = glow;
    p.fillRect(0, 0, 40, 40);
    return stamp;
  }
  const amber = light('#ffd293', '#ff862b');
  const red = light('#ff8162', '#ff2012');
  const white = light('#fffde9', '#bdddff');

  function stroke(path, color, thickness) {
    pen.lineWidth = thickness;
    pen.strokeStyle = color;
    pen.stroke(path);
  }
  function bar(ax, ay, bx, by, color, thickness) {
    const path = new Path2D();
    path.moveTo(ax, ay);
    path.lineTo(bx, by);
    stroke(path, color, thickness);
  }

  // Dos juegos de cables. Las péndolas tocan la misma parábola que dibuja el cable.
  function suspensions(front) {
    const supports = [
      [6, deck(6) - 2],
      ...towers.map(t => [t.x - (front ? 0 : t.depth), t.top + (front ? 0 : 2)]),
      [1193, deck(1193) - 1]
    ];
    for (let i = 1; i < supports.length; i++) {
      const [a, h] = supports[i - 1], [b, k] = supports[i];
      const mid = (a + b) / 2;
      const sag = b - a > 300 ? deck(mid) - (h + k) / 2 - 15 : 8;
      const cable = new Path2D();
      cable.moveTo(a, h);
      cable.quadraticCurveTo(mid, (h + k) / 2 + 2 * sag, b, k);
      const count = Math.round((b - a) / (9.3 * size(mid)));
      for (let j = 1; j < count; j++) {
        const u = j / count;
        const x = a + (b - a) * u;
        const y = h + (k - h) * u + 4 * sag * u * (1 - u);
        bar(x, y, x, deck(x), front ? '#30405ac4' : '#27405c85', size(x));
        if (front) {
          bar(x, y, x, y + 2.2, '#192737', 1.7);
          if (j % 4 === 0) pen.drawImage(amber, x - 3, y - 3, 6, 6);
        }
      }
      stroke(cable, front ? '#172736' : '#35475a', (front ? 3.2 : 2) * size(mid));
      pen.save();
      pen.translate(0, -.8);
      stroke(cable, front ? '#c2c8d3' : '#8796aa', front ? 1 : .6);
      pen.restore();
    }
  }

  function concrete(t, front) {
    const x = t.x - (front ? 0 : t.depth);
    const y = t.top + (front ? 0 : 2);
    const base = t.foot - (front ? 0 : 3);
    const scale = size(x);
    const edge = (x > 700 ? 1 : -1) * scale;
    const finish = pen.createLinearGradient(x, y, x, base);
    finish.addColorStop(0, '#bbc4d0');
    finish.addColorStop(.39, '#718099');
    finish.addColorStop(.58, '#eca775');
    finish.addColorStop(.8, '#52627b');
    finish.addColorStop(1, '#263746');

    function column(ax, ay, bx, by) {
      const w = (t.fork ? 8.4 : 7.2) * scale;
      bar(ax, ay, bx, by, '#172b43', w + 1);
      bar(ax + edge, ay, bx + edge, by, front ? finish : '#627089', w * .59);
      bar(ax + 3 * edge, ay, bx + 3 * edge, by, '#ffddb378', 1.2);
      for (let z = ay + 6; z < by; z += 5.5) {
        const c = ax + (bx - ax) * (z - ay) / (by - ay);
        bar(c - w / 2, z, c + w / 2, z, '#0b1c331e', .55);
      }
    }
    // La pila de Roca Remolino se bifurca en cuatro apoyos.
    const joint = t.fork ? y + 56 : base;
    column(x, y - 1, x, joint + 2);
    if (t.fork) {
      for (const side of [-1, 1]) column(x, joint, x + side * t.fork, base);
    }
    bar(x, y - 2, x, y + 2, '#253145', 10 * scale);
    bar(x - 3, y - 2, x + 3, y - 2, '#bfcad3', 1);
    if (!front) {
      bar(x, y + 7, t.x, y + 5, '#314259', 4.7);
      bar(x, y + 5, t.x, y + 3, '#d9ae8d', 1.2);
      bar(x, y + 43, t.x, y + 41, '#263649', 5);
      bar(x, y + 41, t.x, y + 39, '#788ca1', 1.35);
    }
  }

  function build() {
    suspensions(false);
    for (const t of towers) {
      const l = t.x - t.depth - t.fork - 7;
      const r = t.x + t.fork + 7;
      const y = t.foot;
      pen.fillStyle = '#0d263a';
      pen.fillRect(l, y - 6, r - l, 10);
      pen.fillStyle = '#81909a';
      pen.fillRect(l + 1, y - 6, r - l - 2, 2);
      pen.fillStyle = '#44576a';
      pen.fillRect(l + 2, y - 3, r - l - 8, 4);
      concrete(t, false);
    }
    const road = new Path2D();
    road.moveTo(0, deck(0));
    for (let x = 10; x <= width; x += 10) road.lineTo(x, deck(x));
    pen.save();
    pen.translate(0, 3.5);
    stroke(road, '#101c31', 10);
    stroke(road, '#932d2c', 5.2);
    pen.translate(0, -2.2);
    stroke(road, '#ff884b', 1.3);
    pen.translate(0, -2.9);
    stroke(road, '#273342', 3.3);
    pen.translate(0, -1.5);
    stroke(road, '#ffbd7a', .8);
    pen.restore();
    for (let x = 2; x < width; x += size(x) * 5) {
      bar(x, deck(x) - 4, x, deck(x) + 1, '#16263d', .8);
    }
    for (let x = 15; x < width; x += 32 * size(x)) {
      const y = deck(x) - 12 * size(x);
      bar(x, y, x, deck(x), '#1e3042', 1);
      pen.drawImage(amber, x - 7, y - 7, 14, 14);
      pen.drawImage(amber, x - 11, deck(x) - 3, 22, 5);
    }
    suspensions(true);
    for (const t of towers) concrete(t, true);
    // Ambos macizos de anclaje se funden con el perfil de las laderas.
    for (const x of [0, width]) {
      pen.save();
      pen.translate(x, deck(x));
      if (x) pen.scale(-1, 1);
      pen.fillStyle = '#122434';
      pen.fill(new Path2D('M0 -1H8L20 -6L28 -3L34 4V11L18 14L11 13L0 12Z'));
      pen.fillStyle = '#404e5c';
      pen.fill(new Path2D('M6 1L20 -6L24 -4L20 2L19 11H6Z'));
      pen.fillStyle = '#36485a';
      pen.fill(new Path2D('M19 2L24 -4L28 -3L27 10L19 11Z'));
      bar(6, 1, 20, -6, '#a79987', 1);
      pen.drawImage(amber, 18, -10, 12, 12);
      pen.restore();
    }
    const fade = pen.createLinearGradient(0, 0, width, 0);
    fade.addColorStop(0, '#0000');
    fade.addColorStop(.024, '#000');
    fade.addColorStop(.983, '#000');
    fade.addColorStop(1, '#0000');
    pen.globalCompositeOperation = 'destination-in';
    pen.fillStyle = fade;
    pen.fillRect(0, 0, width, 211);
  }
  build();

  return function bridge(time) {
    ctx.drawImage(structure, 0, 0, width, 211);
    ctx.save();
    // Velocidades distintas en cada sentido y luz más intensa al acercarse.
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 15; i++) {
        const distance = i * 80 + 19 * Math.sin(7 * i + dir);
        const x = (distance + width + dir * time * (dir > 0 ? 26 : 32)) % width;
        const y = deck(x) - (dir > 0 ? 2.8 : .5);
        if (columns.some(column => Math.abs(x - column) < 4)) continue;
        ctx.globalAlpha = size(x) * Math.min(1, x / 28, (width - x) / 28);
        const far = dir > 0;
        ctx.drawImage(far ? red : white, x - 11, y - 2.5, 22, 5);
        ctx.drawImage(far ? red : amber, x - 6, y - 4.5, 12, 9);
      }
    }
    for (const t of towers) {
      const phase = Math.sin(time * 3.75 + t.x * .004);
      ctx.globalAlpha = .34 + .65 * Math.max(0, phase) ** 4;
      ctx.drawImage(red, t.x - 10, t.top - 14, 20, 20);
      ctx.drawImage(red, t.x - t.depth - 7, t.top - 9, 14, 14);
      for (const x of [t.x - t.depth - t.fork - 4, t.x + t.fork + 4]) {
        ctx.globalAlpha = .9;
        ctx.drawImage(amber, x - 7, t.foot - 10, 14, 14);
        for (let i = 1; i < 22; i++) {
          const wave = Math.sin(i * 11 + time * 4 + x);
          ctx.globalAlpha = (.38 + wave * .28) * (1 - i / 22);
          ctx.drawImage(amber, x - 9 + wave * 3, t.foot + 3 + i * 1.75, 18 + 4 * wave, 3);
        }
      }
    }
    ctx.restore();
  };
}

;
// Caicai Vilú. La cabeza sigue al cuello, las ondas atraviesan el lomo y cada
// intersección con la superficie del canal levanta su propia estela de espuma.
function createChiloe(ctx) {
  const bridge = createChacao(ctx);
  const { PI, cos, sin } = Math;
  const ease = x => .5 - .5 * cos(PI * Math.max(0, Math.min(1, x)));
  const sea = 399;
  const reflection = document.createElement('canvas');
  reflection.width = 520;
  reflection.height = 105;
  const mirror = reflection.getContext('2d');

  function gradient(g, colors) {
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }

  // Cabeza en perfil, con el brillo cálido del ocaso en la cresta y el ojo.
  const skull = document.createElement('canvas');
  skull.width = 350;
  skull.height = 198;
  const pen = skull.getContext('2d');
  pen.scale(3, 3);
  pen.translate(61, 40);
  const paint = (path, fill, stroke, width = 1) => {
    const shape = new Path2D(path);
    if (fill) {
      pen.fillStyle = fill;
      pen.fill(shape);
    }
    if (stroke) {
      pen.lineWidth = width;
      pen.strokeStyle = stroke;
      pen.stroke(shape);
    }
  };
  const skin = gradient(pen.createLinearGradient(0,-17,0,17),
    ['#ffc588','#2cb3a9','#07404b','#041f32','#10898a','#a9ffea']);
  const fin = gradient(pen.createLinearGradient(10,-27,15,2),
    ['#ffd993','#dd7040','#113945','#031d2e']);
  paint('M-18 -9Q-1 -22 2 -34L5 -20L20 -32L16 -21L37 -25L24 -15L44 -14L14 0Z', fin, '#edbc87', .8);
  paint('M-45 5Q-34 19 -17 18L8 15Q21 1 12 -11Q-8 -24 -23 -13L-32 -7L-49 -5Q-56 -5 -55 1L-52 5Z',skin,'#092735',1.3);
  paint('M-53 0Q-45 -1 -43 -3L-31 -5L-13 -14Q-5 -14 4 -9L-11 -7L-24 -1L-28 -4L-42 1Z','#119596');
  paint('M-51 5Q-37 11 -18 6L-10 4Q-15 13 -29 12Q-47 12 -51 5Z','#001320');
  paint('M-47 9Q-22 16 -8 5Q-24 24 -47 9Z','#bdccae');
  paint('M-56 -1Q-54 -7 -48 -5L-30 -7L-22 -14Q-13 -21 -4 -17L9 -12',null,'#ffe0ab',1.4);
  paint('M-45 -1l-5 2q2 -6 5 -2M-29 -5Q-23 -8 -10 -6Q-23 5 -29 -5','#032033');
  paint('M-28 -5Q-21 -7 -15 -5Q-22 2 -28 -5Z','#ffb328');
  paint('M-24 -6L-21 -6L-22 -1Z','#2a2109');
  paint('M-28 -6L-19 -6M-38 -3L-33 -4M-9 -11L-4 -12',null,'#fff7d7',1.2);
  paint('M-6 -6Q10 -5 35 -10Q16 2 28 7Q10 4 2 12Z',skin);
  paint('M-6 -6Q10 -5 35 -10M-4 -3L21 -5M-3 -1L15 1M0 1L9 5',null,'#86fbde',.85);

  function spine(t, rise) {
    const points = [];
    // El cuello emerge antes que el resto del cuerpo.
    const lift = 64 + 9 * sin(2.2 * t);
    for (let i = 0; i < 30; i++) {
      const v = i / 30;
      const a = 1 - v;
      points.push({
        x: 3 * v * a * a * (39 + 8 * sin(t * 2)) + 3 * v * v * a * 4 + v ** 3 * 44,
        y: -lift * a ** 3 - 3 * v * a * a * (lift - 6) - 3 * v * v * a * 19 + 17 * v ** 3,
        radius: 13.6 + 3 * v
      });
    }
    for (let i = 0; i <= 92; i++) {
      const v = i / 92;
      const crest = 2 * PI * v * 2.53 - t * 3.25;
      const wave = (35 + 3 * sin(2 * t)) * sin(crest) * (1 - .6 * v);
      points.push({ x: 44 + 342 * v, y: 17 + ease(v * 8) * (wave - 12), radius: 16.6 - 14 * v });
    }
    for (const p of points) p.y += (1 - rise) * 134;
    return points;
  }

  function ripple(x, t, width, alpha) {
    ctx.save();
    ctx.translate(x, 0);
    ctx.scale(width, 1);
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 23; i++) {
      const phase = (i * .37 + t * .76) % 1;
      ctx.globalAlpha = alpha * (1 - phase) * .8;
      ctx.strokeStyle = i % 3 ? '#50ffe7' : '#f2f7ec';
      const dx = 30 * sin(i * 17) + 18 * phase;
      const dy = cos(i * 8) * (1 + 8 * phase);
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.quadraticCurveTo(dx + 8, dy + 2, dx + 12 + phase * 13, dy);
      ctx.stroke();
    }
    ctx.restore();
  }

  function swim(t, rise) {
    const points = spine(t, rise);
    const wake = [];
    ctx.save();
    ctx.beginPath();
    ctx.rect(-90, -180, 540, 182);
    ctx.clip();
    // Los anillos se orientan con la tangente local. El perfil se afina hacia la cola.
    const palette = ['#ffe1a3','#169e9f','#073648','#00172b','#034c5c','#65dfce','#f5d395'];
    for (let i = points.length - 1; i > 0; i--) {
      const p = points[i], prev = points[i - 1];
      const angle = Math.atan2(p.y - prev.y, p.x - prev.x);
      const radius = p.radius;
      if (p.y * prev.y <= 0) wake.push(p.x);
      if (p.y > radius + 12) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(angle);
      ctx.scale(1, radius / 16);
      if (i % 2 === 0) {
        ctx.fillStyle = '#d79052';
        ctx.beginPath();
        ctx.moveTo(-6, -14);
        ctx.lineTo(4, -21 - 4 * sin(i * .7));
        ctx.lineTo(3, -12);
        ctx.fill();
      }
      ctx.fillStyle = gradient(ctx.createLinearGradient(0, -16, 0, 16), palette);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 16, 0, 0, PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8cffe6';
      ctx.fillRect(1, -9 + 1.8 * sin(i * .67), 2.2, 2);
      ctx.fillStyle = '#ffc88c';
      ctx.fillRect(1, 7 + 1.5 * cos(i * .8), 1.7, 1.6);
      ctx.restore();
    }
    ctx.translate(0, points[0].y);
    ctx.rotate(.1 * sin(t * 1.8) + .38 * (1 - rise));
    ctx.drawImage(skull, -61, -40, skull.width / 3, skull.height / 3);
    ctx.restore();

    // Reflejo quebrado en las ondulaciones del agua, siempre debajo del animal.
    const { e, a } = ctx.getTransform();
    const edge = Math.round(e - 64 * a);
    const span = Math.round(469 * a);
    ctx.save();
    ctx.resetTransform();
    mirror.clearRect(0, 0, span, 105);
    mirror.drawImage(ctx.canvas, edge, sea - 105, span, 105, 0, 0, span, 105);
    for (let i = 1; i < 35; i++) {
      const shift = sin(t * 4.5 + i * 1.8) * (2 + i * .24);
      ctx.globalAlpha = .32 * rise * (1 - i / 35);
      ctx.drawImage(reflection, 0, 105 - 3 * i, span, 3, edge + shift, sea + 2 * i, span, 1.6);
    }
    ctx.restore();
    ripple(34, t, 1.6, .84);
    for (const x of wake) ripple(x, t + x * .07, .83, .76);
    const width = 70 + t * 24;
    for (let i = 0; i < 85; i++) {
      const phase = (i * .376 + t * 1.22) % 1;
      const x = 19 + (i * 389 % 83) / 83 * width;
      ctx.globalAlpha = .78 * (1 - phase);
      ctx.fillStyle = i % 4 ? '#baffee' : '#ffcb92';
      ctx.fillRect(x, sin(i) * 4 - 4 * phase * (1 - phase) * (i % 19), 1.7, 1.7);
    }
    ctx.globalAlpha = 1;
  }

  return function chiloe(time, { left, right, sx }) {
    ctx.save();
    ctx.translate(510, 101);
    bridge(time);
    ctx.restore();
    const rise = ease((time - .54) / 1.68) * ease((10.2 - time) / 1.4);
    const pad = Math.max(890, left + 79);
    const start = Math.max(1160, pad + 70);
    ctx.translate(Math.min(right - 190, start + (pad - start) * time / 10.8), sea);
    const scale = sx < .52 ? 1.09 : 1;
    ctx.scale(scale, scale);
    swim(time, rise);
  };
}

;
// El mismo reloj de la ruta gobierna el vuelo y cada partícula de la nave.
function createOvni(ctx) {
  const { sin, cos, PI, sqrt } = Math;
  const clamp = x => Math.min(1, Math.max(0, x));
  const smooth = t => t * t * (3 - 2 * t);
  const surface = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 416;
    canvas.height = 168;
    const c = canvas.getContext('2d');
    c.setTransform(2, 0, 0, 2, 208, 84);
    return c;
  };
  const hull = surface();
  const ship = surface();
  function paint(gradient, colors) {
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }
  function oval(c, x, y, rx, ry, fill) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, PI * 2);
    c.fillStyle = fill;
    c.fill();
  }
  const metal = paint(hull.createLinearGradient(-87, 0, 87, 0),
    ['#b994fc','#28295b','#386686','#d7ffff','#5986a1','#151932','#11142b','#60588d','#bff8ff']);
  const glass = paint(hull.createRadialGradient(-10,-31,1,-6,-27,28),
    ['#edffff','#76ecff','#18496b','#07172e','#6553a6']);
  const shell = paint(hull.createLinearGradient(-86,-6,86,-6),
    ['#8677bf','#172d52','#4285a2','#e0fbff','#a2ccdf','#83a8c1','#304d73','#15183d','#b4d3fe']);
  // Cúpula de cristal, corona, fuselaje y anillos concéntricos vistos desde abajo.
  hull.fillStyle = glass;
  hull.fill(new Path2D('M-30 -12 Q-22 -28 0 -28 Q22 -28 30 -12 Z'));
  hull.fillStyle = '#ceffff';
  hull.fill(new Path2D('M-25 -18 Q-15 -29 2 -27 Q-12 -26 -19 -18 Z'));
  oval(hull, 0,-13,37,5,metal);
  const crown = new Path2D('M-87 6 Q-86 -2 -63 -8 L-36 -15 Q0 -23 36 -15 L63 -8 Q86 -2 87 6 Z');
  hull.fillStyle = shell;
  hull.fill(crown);
  hull.save();
  hull.translate(0,5);
  oval(hull, 0,1,87,12,metal);
  oval(hull, 0,2,85,11,'#adfffe');
  oval(hull, 0,4,84,12,'#031529');
  oval(hull, 0,7,74,12,metal);
  oval(hull, 0,8,73,11,'#18183b');
  oval(hull, 0,10,64,11,'#849ed4');
  oval(hull, 0,11,63,11,'#030f21');
  oval(hull, 0,14,45,9,metal);
  oval(hull, 0,15,43,8,'#062d40');
  oval(hull, 0,17,35,6,'#3bfaff');
  oval(hull, 0,18,31,6,'#103458');
  oval(hull, 0,19,26,6,'#06182c');
  oval(hull, 0,21,19,4,'#6af7ff');
  oval(hull, 0,21,13,3,'#f6ffff');
  hull.restore();

  // Grabado sobre la chapa. La marca sigue el arco de la corona y el brillo
  // se mueve sobre ambos antes de aplicar la máscara de partículas.
  const logo = document.querySelector('.brand img');
  function engrave() {
    if (!logo.naturalWidth) return;
    const stamp = document.createElement('canvas');
    stamp.width = 152;
    stamp.height = 36;
    const ink = stamp.getContext('2d');
    ink.drawImage(logo, 0, 0, 152, 36);
    ink.globalCompositeOperation = 'source-in';
    for (const [color, relief] of [['#d9fcff', .48], ['#0d3850', 0]]) {
      ink.fillStyle = color;
      ink.fillRect(0, 0, 152, 36);
      for (let x = -19; x < 19; x++) {
        const arc = .0023 * (x + .5) ** 2;
        hull.drawImage(stamp, (x+19)*4, 0, 4, 36, x, -17 + arc + relief, 1, 9);
      }
    }
  }
  if (logo.complete) engrave();
  else logo.addEventListener('load', engrave, { once: true });
  const glint = paint(ship.createLinearGradient(-18,0,18,0),
    ['#c7fbff00','#dbfdff14','#e1faff48','#a7efff0d','#e7fcff00']);

  // Texturas pequeñas reutilizadas en las luces de posición y los fragmentos.
  const sprites = ['#35fff2', '#ac89ff', '#71cdff'].map(color => {
    const s = document.createElement('canvas');
    s.width = s.height = 32;
    const c = s.getContext('2d');
    c.fillStyle = paint(c.createRadialGradient(16,16,0,16,16,16),
      ['#ffffff',color,color+'56',color+'19',color+'00']);
    c.fillRect(0,0,32,32);
    return s;
  });
  function light(c, index, x, y, w, h) {
    c.drawImage(sprites[index], x - w, y - h, w * 2, h * 2);
  }
  function saucer(time, edge, arriving) {
    ship.clearRect(-104,-42,208,84);
    ship.drawImage(hull.canvas,-104,-42,208,84);
    ship.save();
    ship.clip(crown);
    ship.translate(57*sin(time*1.32),-10);
    ship.rotate(.34);
    ship.fillStyle = glint;
    ship.fillRect(-18,-30,36,60);
    ship.restore();
    ship.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 22; i++) {
      const a = time * .93 + i * PI / 11;
      const x = cos(a) * 79;
      const y = 9 + sin(a) * 10;
      const r = 2.2 + 1.3 * Math.abs(sin(a));
      light(ship, i % 4 ? 0 : 1, x, y, 2.9*r, 2*r);
      oval(ship, x, y, r * .8, 1.35, i % 4 ? '#96fffa' : '#ddb6ff');
    }
    for (let i = 0; i < 14; i++) {
      const a = -time * 1.4 + i * PI / 7;
      const pulse = .6 + .4 * cos(4*a+time);
      light(ship, 1, 54*cos(a), 16+9*sin(a), 7*pulse, 4);
    }
    light(ship, 0, 0, 27, 44+6*cos(time*4), 15);
    light(ship, 2, -16, -24, 16, 6);
    light(ship, 1, 75, 3, 16, 8);
    if (edge < 104 && edge > -104) {
      const dir = arriving ? 1 : -1;
      ship.globalCompositeOperation = 'destination-in';
      ship.fillStyle = paint(ship.createLinearGradient(edge-16*dir,0,edge+16*dir,0),
        ['#fff','#fff0']);
      ship.fillRect(-104,-42,208,84);
    }
    ship.globalCompositeOperation = 'source-over';
    ctx.drawImage(ship.canvas,-104,-42,208,84);
  }

  // La semilla fija evita que la nube cambie al pausar, redimensionar o repetir.
  let seed = 7369;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const particles = Array.from({length: 560}, (_, i) => {
    const u = random()*2 - 1;
    const height = sqrt(1-u*u) * (Math.abs(u) < .3 ? 25 : 17);
    return {
      x: 86*u, y: 2 + height*(random()*2-1),
      phase: random()*PI*2, distance: 58 + 156*random(),
      start: clamp(.5+.43*u+.14*(random()-.5)),
      radius: 1.5 + 4*random()**2, color: i%5 < 3 ? 0 : i%2 + 1
    };
  });

  return function ovni(time, x, y, scale = 1) {
    if (time <= 1.4 || time >= 9.4) return;
    const arriving = time < 5;
    const age = arriving ? time - 1.4 : 9.4 - time;
    const travel = arriving ? 1.35 : 1.75;
    const sweep = (age-travel)/.95;
    const edge = (arriving ? 1 : -1) * (sweep-.5) * 208;
    const opacity = ctx.globalAlpha;
    ctx.save();
    ctx.translate(x, y + 3*scale*sin(time*1.75));
    ctx.scale(scale,scale);
    ctx.rotate(-.07 + .066*sin(time*1.57));
    if (sweep > 0) saucer(time,edge,arriving);
    if (sweep < 1) {
      ctx.globalCompositeOperation = 'lighter';
      for (const p of particles) {
        const progress = (age-.95*(arriving ? p.start : 1-p.start))/travel;
        if (progress <= 0 || progress >= 1) continue;
        const scatter = (1-progress)**2;
        const radius = scatter*p.distance;
        const angle = p.phase + scatter*(arriving ? 1.45 : -1.1);
        const px = p.x + cos(angle)*radius;
        const py = p.y + sin(angle)*radius*.63;
        const fade = smooth(clamp(progress*4))*smooth(clamp((1-progress)*5));
        ctx.globalAlpha = opacity * fade * (.7+.3*sin(8*time+p.phase));
        light(ctx,p.color,px,py,p.radius,p.radius);
      }
    }
    ctx.restore();
  };
}

;
// Chajnantor. Los haces de luz son una licencia artística de la escena.
// Los puntos de partida corresponden a los focos elevados de las cuatro antenas.
function createAlma(ctx) {
  const ovni = createOvni(ctx);
  const { sin, cos, PI, min, max } = Math;
  const clamp = x => max(0,min(1,x));
  const smooth = x => x*x*(3-2*x);
  const beams = [
    [980,282,-177,'#70eaff',0],
    [1235,273,-117,'#67ffed',.36],
    [1480,242,-68,'#ffaa51',.68],
    [1658,320,-36,'#95aeff',1.02]
  ];
  const meteors = [
    [.42,1520,36,-318,139], [1.26,1150,92,-192,87],
    [4.16,1730,124,-253,91], [5.65,932,84,209,103],
    [8.12,1495,44,-345,151], [8.55,1280,52,-235,116]
  ];

  // Los destellos se preparan una vez para no crear degradados por estrella.
  function sprite(color) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const pen = c.getContext('2d');
    const g = pen.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#fff');
    g.addColorStop(.095,color);
    g.addColorStop(.3,color+'70');
    g.addColorStop(1,color+'00');
    pen.fillStyle = g;
    pen.fillRect(0,0,64,64);
    return c;
  }
  const glows = beams.map(b=>sprite(b[3]));
  const stars = ['#e2f7ff','#b5caff','#ffe1c9'].map(sprite);
  const field = Array.from({length:580}, (_,i) => ({
    x: 1817*((.618034*i)%1),
    y: 245*((i*.317837)%1),
    r: 1.3+5.5*((i*.15531)%1)**4,
    rate: 1.1+2.6*((i*.127)%1),
    phase: i*2.69
  }));
  function glow(img,x,y,r,h=r) {
    ctx.drawImage(img,x-r,y-h,r*2,h*2);
  }
  function stroke(x,y,u,v,color,width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(u,v);
    ctx.stroke();
  }
  function starField(t) {
    let i = 0;
    for (const s of field) {
      const pulse = (.5+.5*sin(s.phase+t*s.rate))**4;
      ctx.globalAlpha = .07+.9*pulse;
      const star = stars[i%3];
      glow(star,s.x,s.y,s.r);
      if (i%27===0) {
        glow(star,s.x,s.y,13,1.5);
        glow(star,s.x,s.y,1.4,10);
      }
      i++;
    }
    for (const [start,x,y,dx,dy] of meteors) {
      const u = (t-start)/1.12;
      if (u<=0 || u>=1) continue;
      const hx = x+u*dx, hy = y+u*dy;
      const tx = hx-.54*dx, ty = hy-.54*dy;
      const line = ctx.createLinearGradient(hx,hy,tx,ty);
      line.addColorStop(0,'#ffffff');
      line.addColorStop(.21,'#bfeaffca');
      line.addColorStop(1,'#7a9eff00');
      ctx.globalAlpha = sin(u*PI)**1.3;
      stroke(hx,hy,tx,ty,line,2.1);
      glow(stars[0],hx,hy,11);
      for (let j=1;j<17;j++) {
        const v = j/42;
        glow(stars[1],hx-v*dx,hy-v*dy+sin(j*7.5)*v*11,2.8-j*.12);
      }
    }
  }
  function laser(t,i) {
    const [x,y,lean,color,delay] = beams[i];
    const reach = smooth(clamp((t-delay)/.76));
    if (!reach) return;
    const dx = (lean + 29*sin(t*.64+i*.9))*reach, dy = (-y-28)*reach;
    const power = .78+.16*cos(t*3+i);
    const ray = ctx.createLinearGradient(x,y,x+dx,y+dy);
    ray.addColorStop(0,color);
    ray.addColorStop(.64,color+'cb');
    ray.addColorStop(1,color+'40');
    for (const [width,alpha] of [[19,.055],[8,.18],[2.4,.98]]) {
      ctx.globalAlpha = alpha*power;
      stroke(x,y,x+dx,y+dy,ray,width);
    }
    ctx.globalAlpha = power*reach;
    glow(glows[i],x,y,29);
    glow(glows[i],x,y,43,3.6);
    // Cada pulso alcanza una región distinta del cielo y deja un halo tenue.
    const u = (t*.47+i*.36)%1;
    glow(glows[i],x+dx*u,y+dy*u,6);
    ctx.globalAlpha = power*.45;
    glow(glows[i],x+dx*.66,y+dy*.66,58,25);
    ctx.globalAlpha = power*.5;
    glow(glows[i],x+3,y+53,52,19);
  }

  return function alma(time,frame) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    starField(time);
    for (let i=0; i<beams.length; i++) laser(time,i);
    ctx.restore();

    // Vuelo entre el borde de la barra superior y los receptores de ALMA.
    const travel = smooth(clamp((time-2)/6.6));
    const right = min(1490,frame.right-155);
    const left = min(right-75,max(984,frame.left+106));
    const x = left+(right-left)*(.25+.58*travel);
    const y = min(204,max(159,frame.skyTop+55))+12*sin(time*.93);
    const scale = (frame.small ? 1.26 : 1)*(.92+.15*travel);
    ovni(time,x,y,scale);
  };
}

;
(() => {
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('.particles');
  const ctx = canvas.getContext('2d');
  const lights = hero.querySelector('.starlight');
  const backdrop = lights.getContext('2d');
  if (!ctx || !backdrop || !window.Path2D) return;

  const motion = hero.querySelector('.motion');
  const reduced = siteMotion;
  const mobile = matchMedia('(max-width: 46rem)');
  const tour = document.querySelector('.tour');

  // Coordenadas de diseño por paisaje. El eje de avance sigue la pendiente
  // del carril. La pintura se proyecta dentro de un contorno vectorial cerrado.
  const profiles = {
    lago: {
      body: 'M1084 666Q1078 645 1084 591L1098 497Q1111 437 1130 408Q1142 383 1200 379L1504 349Q1548 344 1590 350Q1605 350 1607 373Q1611 413 1605 526L1572 548Q1567 576 1547 570Q1539 588 1518 577L1393 628Q1380 666 1350 653Q1332 689 1302 671L1230 691Q1126 680 1084 666Z',
      nose: [1155,690], slope: .39, travel: [248,130], lamps: [[1086,657],[1217,675]],
      roof: [1320,371], contact: [1592,539],
      lines: 'M1128 411Q1178 426 1264 416L1606 361M1098 494Q1174 513 1244 503L1598 407Q1608 404 1606 367M1084 594Q1156 626 1235 602Q1238 510 1265 421Q1272 391 1327 390L1591 354M1081 626Q1126 704 1259 629M1258 668L1300 591L1606 480M1307 560L1350 473Q1383 451 1594 409M1326 521L1556 459',
      wheels: [[1324,638,17,31],[1372,616,15,27],[1536,549,10,21],[1560,541,9,20]],
      beam: [1050,1620],
      road: 'M1610 522C1468 586 1355 647 1160 694C973 732 938 830 744 830S428 743 208 913',
      near: 'M1609 522C1393 629 1290 662 1152 689C991 716 916 667 760 859'
    },
    curva: {
      body: 'M936 706Q930 653 941 562Q953 493 971 467Q983 449 1027 444L1347 416L1420 420Q1448 418 1451 466L1454 608L1423 626Q1419 648 1396 641Q1388 662 1367 649L1235 689Q1223 719 1193 700Q1185 728 1156 719L1082 728Q986 724 936 706Z',
      nose: [1010,726], slope: .32, travel: [275,45], lamps: [[938,698],[1072,713]],
      roof: [1214,428], contact: [1440,620],
      lines: 'M970 468L1106 469L1446 427M945 547Q1012 564 1086 555L1141 516L1100 526M936 632Q1003 662 1085 645Q1081 534 1107 470Q1116 447 1168 451L1432 422M936 672Q1000 731 1109 663M1106 705L1142 638L1452 559M1151 610L1191 526Q1262 502 1447 477M1170 569L1406 528',
      wheels: [[1170,688,15,24],[1217,671,13,23],[1384,623,9,19],[1410,616,9,18]],
      beam: [916,1475],
      road: 'M1455 583C1268 647 1151 691 1003 731C843 769 813 855 652 844S362 709 164 920',
      near: 'M1455 583C1253 658 1168 681 1007 724C817 768 772 678 590 896'
    },
    recta: {
      body: 'M1064 680Q1055 647 1062 589L1075 485Q1090 416 1108 390Q1128 356 1247 349L1338 348L1729 409Q1747 412 1749 464L1753 645L1708 659Q1700 685 1675 676Q1661 693 1635 674L1449 692Q1438 715 1392 701Q1370 728 1338 705L1212 702Q1111 707 1064 680Z',
      nose: [1157,708], slope: .126, travel: [223,153], lamps: [[1068,664],[1220,679]],
      roof: [1383,356], contact: [1740,649],
      lines: 'M1109 389L1271 377L1746 420M1074 480Q1156 494 1249 475L1265 439L1320 438M1065 594Q1163 610 1245 594Q1248 458 1275 378Q1285 348 1349 368L1743 418M1061 637Q1118 706 1279 622M1280 674L1326 595L1754 580M1335 566L1385 466Q1444 447 1746 479M1364 519L1688 528',
      wheels: [[1361,671,20,34],[1422,662,19,34],[1657,642,11,25],[1693,633,12,25]],
      beam: [1040,1760],
      road: 'M1775 642C1480 670 1311 704 1148 706C971 715 821 836 680 821S363 736 160 898',
      near: 'M1767 641C1490 673 1333 697 1145 704C965 705 880 685 688 885'
    }
  };

  // Cada atractivo comparte el reloj de la carretera y se detiene junto con el bus.
  function invalidate() {
    trailTime = -Infinity;
    draw();
  }
  const effects = {
    'San Pedro de Atacama': createAlma(backdrop),
    Santiago: createCableCar(backdrop),
    'Chiloé': createChiloe(backdrop),
    ...createSouthernEffects(backdrop, invalidate),
    'Puerto Natales': createNatales(backdrop, invalidate)
  };
  const layers = Array.from(hero.querySelectorAll('.scene'), scene => ({
    effect: effects[scene.dataset.city],
    ...profiles[scene.dataset.lens],
    night: scene.hasAttribute('data-stars'),
    image: scene.querySelector('.finish'),
    background: scene.querySelector('.landscape'),
    curve: scene.querySelector('.trace path').getAttribute('d')
  }));

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  // La calzada es continua. Basta una muestra cada 12 unidades e interpolar
  // entre ellas para que las luces puedan recorrer fracciones de píxel.
  function sample(d) {
    path.setAttribute('d', d);
    const length = path.getTotalLength();
    const segments = Math.max(1, Math.ceil(length / 12));
    return Array.from({ length: segments + 1 }, (_, i) => {
      const { x, y } = path.getPointAtLength(length * i / segments);
      return { x, y };
    });
  }

  function position(points, u) {
    const distance = u * (points.length - 1);
    const i = Math.min(Math.floor(distance), points.length - 2);
    const t = distance - i;
    const a = points[i], b = points[i + 1];
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }

  // Una máscara pequeña y solo vectorial evita recorrer el trazado SVG
  // completo por cada chispa. Las fotos locales quedan en su propio lienzo.
  function contour(layer) {
    const [left, right] = layer.beam;
    const step = 2.6;
    const mask = document.createElement('canvas');
    mask.width = Math.ceil((right - left) / step);
    mask.height = Math.ceil(450 / step);
    const pen = mask.getContext('2d', { willReadFrequently: true });
    pen.scale(1 / step, 1 / step);
    pen.translate(-left, -300);
    pen.lineWidth = step;
    pen.stroke(layer.mask);
    pen.stroke(layer.shell);
    const pixels = pen.getImageData(0, 0, mask.width, mask.height).data;
    const points = [];
    for (let i = 0; i < pixels.length / 4; i++) {
      if (pixels[i * 4 + 3] < 120) continue;
      points.push({
        x: left + (i % mask.width + .5) * step,
        y: 300 + (Math.floor(i / mask.width) + .5) * step
      });
    }
    return points;
  }

  // Se muestrean los vectores una vez por escena, nunca durante el dibujo.
  function prepare(index) {
    const layer = layers[index];
    if (layer.mask) return layer;
    layer.mask = new Path2D(layer.body);
    layer.shell = new Path2D(layer.lines);
    layer.edges = contour(layer);
    layer.fragments = [];
    const [left, right] = layer.beam;
    const step = 7;
    for (let y = 330; y < 736; y += step) {
      for (let x = left; x < right; x += step) {
        if (!ctx.isPointInPath(layer.mask, x, y)) continue;
        // El frente de desintegración avanza desde la cola hacia los faros.
        const delay = .42 * (right - x) / (right - left) + random() * .13;
        const angle = random() * Math.PI * 2;
        const radius = 75 + random() * 325;
        layer.fragments.push({
          x, y, delay, vx: radius * Math.cos(angle) + 115, vy: radius * Math.sin(angle) - 88,
          spin: random() * 2 - 1, light: random()
        });
      }
    }
    for (const [cx, cy, rx, ry] of layer.wheels) {
      for (let angle = 0; angle < Math.PI * 2; angle += .115) {
        layer.edges.push({ x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) });
      }
    }
    layer.hills = sample(layer.curve);
    if (layer.effect === effects.Santiago) {
      // El carril visible queda por delante de la sombra del bus. El segundo
      // trazado sigue la línea blanca desde la curva hasta el primer plano.
      layer.asphalt = sample('M1880 654C1680 677 1520 730 1280 735S982 694 690 733S330 804 170 896');
      layer.stripe = sample('M1880 663C1615 693 1270 769 918 902');
    } else {
      layer.asphalt = sample(layer.road);
      layer.small = sample(layer.near);
    }
    return layer;
  }

  // Semilla estable para que no haya saltos al pausar, volver o redimensionar.
  let seed = 29;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const dust = Array.from({ length: 650 }, () => ({
    u: random(), spread: random() - .5, size: random(), phase: random() * 6.28
  }));
  const glow = document.createElement('canvas');
  glow.width = glow.height = 32;
  const light = glow.getContext('2d');
  const radial = light.createRadialGradient(16, 16, 0, 16, 16, 16);
  radial.addColorStop(0, '#ffffff');
  radial.addColorStop(.18, '#8bfff7');
  radial.addColorStop(.35, '#32ffee9e');
  radial.addColorStop(1, '#03eedd00');
  light.fillStyle = radial;
  light.fillRect(0, 0, 32, 32);

  function spark(x, y, radius, alpha, surface = ctx) {
    if (alpha < .015) return;
    surface.globalAlpha = Math.min(alpha, 1);
    surface.drawImage(glow, x - radius, y - radius, 2 * radius, 2 * radius);
  }

  // El primer plano de la galería comparte carrocería y carretera con Puerto Montt.
  window.crearSalidaRecorrido = surface => {
    const bus = layers.find(item => item.body === profiles.lago.body);
    const c = surface.getContext('2d');
    const mask = new Path2D(bus.body);
    const road = sample(bus.road);
    const [x, y] = bus.nose;
    return fraction => {
      if (!bus.image.naturalWidth) return;
      const dx = 67 - 182 * fraction;
      const scale = 1.01 + fraction * .13;
      c.clearRect(0,0,surface.width,surface.height);
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (const point of dust) {
        const u = (point.u + fraction * .84) % 1;
        const p = position(road, u);
        spark(p.x, p.y + point.spread * 34 + 10*Math.sin(u*20-fraction*14),
          2+point.size*6, .22+.46*point.size, c);
      }
      c.restore();
      c.save();
      c.translate(x+dx,y-dx*bus.slope);
      c.scale(scale,scale);
      c.translate(-x,-y);
      c.save();
      c.translate(1350,620);
      c.rotate(-.31);
      c.scale(330,67);
      const shadow = c.createRadialGradient(0,0,.36,0,0,1);
      shadow.addColorStop(0,'#010915f5');
      shadow.addColorStop(1,'#01091500');
      c.fillStyle = shadow;
      c.fillRect(-1,-1,2,2);
      c.restore();
      c.save();
      c.clip(mask);
      c.drawImage(bus.image,0,0);
      for (const [cx,cy,rx,ry] of bus.wheels) {
        c.save();
        c.translate(cx,cy);
        c.scale(rx,ry);
        c.beginPath();
        c.arc(0,0,.83,0,2*Math.PI);
        c.clip();
        c.rotate(-fraction*12);
        c.drawImage(bus.image,cx-rx,cy-ry,rx*2,ry*2,-1,-1,2,2);
        c.restore();
      }
      c.restore();
      c.globalCompositeOperation = 'lighter';
      for (const [lx,ly] of bus.lamps) spark(lx,ly,24,.54,c);
      c.restore();
    };
  };

  function traceRoad(points, time, distant) {
    const rows = distant ? 6 : 17;
    const small = mobile.matches;
    // El viaducto detrás del bus abarca 915 unidades de la imagen de Santiago.
    const bridge = distant && layer.effect === effects.Santiago;
    const columns = bridge ? (small ? 255 : 408) : (small ? 108 : 176);
    const drift = time * (bridge ? .05 : distant ? .12 : .055);
    for (let i = 0; i < columns; i++) {
      const u = (i / columns + drift) % 1;
      const { x, y } = position(points, u);
      if (bridge && small && (x < framing.left-30 || x > framing.right+30)) continue;
      const depth = distant ? .15 + .33 * u : .16 + .96 * u;
      const fade = Math.min(1, u * 11, (1 - u) * 9);
      const phase = 12 * u - time * .95;
      for (let j = 0; j < rows; j++) {
        const v = 2 * j / (rows - 1) - 1;
        const wave = Math.sin(phase + v * 2.3);
        const scale = depth * (distant ? 15 : 42);
        const dx = scale * (.35 * wave + v * .58);
        const dy = scale * (v + .65 * wave + .3 * Math.sin(phase * 1.5 + v));
        const brightness = fade * (distant ? .7 : 1.1) * (.66 + .3 * Math.sin(phase - v * 3));
        spark(x + dx, y + dy, (1.45 + depth * 2.3) * (small ? 1.48 : 1), brightness, backdrop);
      }
    }
    for (const point of dust) {
      const u = (point.u + drift * (.4 + .65 * point.size)) % 1;
      const { x, y } = position(points, u);
      const s = point.phase + time;
      const reach = (distant ? 35 : 166) * (.36 + u);
      const fade = Math.min(1, u * 12, (1 - u) * 10);
      spark(x + Math.cos(s) * reach * .15, y + point.spread * reach + 9 * Math.sin(s),
        1.5 + point.size * point.size * 5, fade * (.44 + .33 * Math.sin(s)), backdrop);
    }
  }

  // Dos corrientes a distinta profundidad. La luz viaja por la trama de
  // puntos con el reloj del bus, incluso después de pausar y reanudar.
  function santiagoRoad(time) {
    const small = mobile.matches;
    const columns = small ? 164 : 222;
    backdrop.save();
    backdrop.globalCompositeOperation = 'lighter';
    for (let i = 0; i < columns; i++) {
      const u = (i / columns + time * .087) % 1;
      const { x, y } = position(layer.asphalt, u);
      if ((small && x < framing.left - 60) || x > framing.right + 60) continue;
      const depth = .55 + .8 * u;
      const fade = Math.min(1, u * 19, (1 - u) * 6);
      const phase = 19 * u - time * 1.41;
      const pulse = (.5 + .5 * Math.cos(phase - time * 1.4)) ** 5;
      const radius = (small ? 4.6 : 3.1) * (.84 + .52 * depth);
      for (let j = -6; j <= 6; j++) {
        const v = j / 6;
        const wave = Math.sin(phase + v * 1.8);
        const dx = depth * (v * 10 + wave * 4);
        const dy = depth * (v * 20 + wave * 11 + 4 * Math.sin(phase * 1.7 - v));
        const shimmer = Math.sin(i * 13.7 + j * 7.3 + time * 2);
        const shine = .75 + .23 * Math.cos(phase + v * 3.4) + .18 * shimmer;
        // Despeja los controles del recorrido en las pantallas más estrechas.
        const clearance = small ? clamp((763 - y - dy) / 31) : 1;
        spark(x + dx, y + dy, radius * (1 + .24 * pulse + .17 * shimmer),
          fade * clearance * (shine + pulse * .46) * (1 - .42 * v * v), backdrop);
      }
    }
    for (const p of dust) {
      const edge = p.size > .65;
      const u = (p.u + time * (.066 + p.size * .051)) % 1;
      const { x, y } = position(edge ? layer.stripe : layer.asphalt, u);
      const flicker = .5 + .5 * Math.sin(p.phase + time * 2.3);
      const fade = Math.min(1, u * 14, (1 - u) * 7);
      const dy = p.spread * (edge ? 13 : 86) + 5 * Math.sin(p.phase + time);
      const r = (small ? 1.35 : 1) * (1.5 + 4.4 * flicker ** 2);
      spark(x, y + dy, r, fade * (.16 + .74 * flicker), backdrop);
    }
    backdrop.restore();
  }

  const scenery = canvas.parentElement;
  const target = hero.querySelector('.coach-link svg');
  const outline = target.querySelector('path');
  const locator = hero.querySelector('.locator');
  const natalioLink = hero.querySelector('.natalio-link');
  const clamp = x => Math.min(1, Math.max(0, x));
  const smooth = x => x * x * (3 - 2 * x);
  const duration = 10800;
  const assembly = 1380;
  let layer, elapsed = 0, frame, last, entering = 0, leaving = 0, follow;
  let paused = reduced.matches;
  let visible = true;
  let ready = false;
  let framing;

  // El encuadre se mide al cambiar de paisaje o de pantalla, fuera del ciclo de dibujo.
  function fit() {
    const bounds = canvas.getBoundingClientRect();
    const margin = 12;
    const available = mobile.matches ? margin : Math.max(...['h1', '.actions', '.lead'].map(
      selector => hero.querySelector(selector).getBoundingClientRect().right)) + margin;
    const px = canvas.width / bounds.width;
    const left = (available - bounds.left) * px;
    const right = (hero.clientWidth - margin - bounds.left) * px;
    const [nose] = layer.nose;
    const [front, rear] = layer.beam;
    const patagonia = layer.effect === effects['Puerto Natales'];
    const lane = patagonia ? Math.min(1600, right - 136) : right;
    const maxScale = Math.min(patagonia ? .91 : 1 / .9, (lane - left) / (rear - front));
    const far = Math.min(layer.travel[0], lane - nose - (rear - nose) * maxScale * .9 / 1.38);
    const end = Math.max(-layer.travel[1], left - nose + (nose - front) * maxScale);
    const pin = locator.offsetWidth / 2;
    const inset = bounds.top - hero.getBoundingClientRect().top;
    const skyTop = Math.max(0, document.querySelector('.masthead').offsetHeight - inset) * canvas.height / bounds.height;
    framing = { left, right, maxScale, far, end, pin, skyTop, small: mobile.matches, sx: bounds.width / canvas.width, sy: bounds.height / canvas.height };
    trailTime = -Infinity;
  }

  // Las dos huellas de luz, la sombra de contacto y las ruedas son independientes.
  function pool(x, y, width, height, rotation, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(width, height);
    const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    fill.addColorStop(0, color);
    fill.addColorStop(1, 'transparent');
    ctx.fillStyle = fill;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function onPavement(alpha) {
    const [x, y] = layer.nose;
    const dx = layer.contact[0] - x;
    const dy = layer.contact[1] - y;
    const heading = Math.atan2(dy, dx);
    ctx.globalAlpha = alpha;
    pool(x + dx * .48, y + dy * .47, dx * .78, 48, heading, '#00050aff');
    pool(x + dx * .44, y + dy * .42, dx * .64, 24, heading, '#010407ef');
    for (const [cx, cy, rx, ry] of layer.wheels) {
      pool(cx, cy + ry, rx * 2.4, 10, heading, '#00040afa');
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const [lx, ly] of layer.lamps) {
      const ground = ly + 54;
      pool(lx - 66, ground + 19, 131, 27, heading, '#c86e2da0');
      pool(lx - 32, ground + 5, 50, 11, heading, '#ffb75ad9');
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  function wheel(cx, cy, rx, ry, angle) {
    // En coordenadas circulares gira solo la llanta. La luz del metal no gira.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx / ry, 1);
    ctx.beginPath();
    ctx.arc(0, 0, ry * .78, 0, Math.PI * 2);
    ctx.clip();
    ctx.rotate(angle);
    ctx.drawImage(layer.image, cx - rx, cy - ry, rx * 2, ry * 2, -ry, -ry, ry * 2, ry * 2);
    ctx.rotate(-angle);
    const sheen = ctx.createLinearGradient(0, -ry, 0, ry);
    sheen.addColorStop(0, '#efffff80');
    sheen.addColorStop(.47, '#709ecc00');
    sheen.addColorStop(1, '#0116277a');
    ctx.fillStyle = sheen;
    ctx.fillRect(-ry, -ry, ry * 2, ry * 2);
    ctx.restore();
  }

  function body(time, angle, split) {
    ctx.save();
    ctx.clip(layer.mask);
    const [left, right] = layer.beam;
    const span = right - left;
    if (split > 0) {
      // El borde iluminado mantiene continua la pintura entre los fragmentos.
      const edge = right - span * split / .42;
      const reveal = ctx.createLinearGradient(edge - 22, 0, edge + 140, 0);
      reveal.addColorStop(0, '#6beaff00');
      reveal.addColorStop(.42, '#36fff8bb');
      reveal.addColorStop(1, '#062b4300');
      ctx.beginPath();
      ctx.rect(left, 300, Math.max(0, edge + 85 - left), 450);
      ctx.clip();
      ctx.drawImage(layer.image, 0, 0);
      ctx.fillStyle = reveal;
      ctx.fillRect(left, 300, span, 450);
    } else {
      ctx.drawImage(layer.image, 0, 0);
    }
    if (layer.night) {
      ctx.fillStyle = 'rgba(15, 43, 91, .19)';
      ctx.fillRect(left, 300, span, 450);
    }
    for (const axle of layer.wheels) wheel(...axle, angle);
    // Reflejo en movimiento sobre la carrocería.
    const x = left - 150 + (span + 450) * ((time / 4.7) % 1);
    const reflection = ctx.createLinearGradient(x - 80, 360, x + 40, 409);
    reflection.addColorStop(0, '#c4f8ff00');
    reflection.addColorStop(.6, '#e6ffff21');
    reflection.addColorStop(1, '#c4f8ff00');
    ctx.fillStyle = reflection;
    ctx.fillRect(left, 308, span, 440);
    ctx.restore();
    ctx.globalAlpha = clamp(1 - split * 3);
    for (const [lx, ly] of layer.lamps) {
      pool(lx, ly, 22, 19, 0, '#ffbe5a98');
      pool(lx, ly, 36, 2.5, 0, '#fff8cdde');
    }
    ctx.globalAlpha = 1;
  }

  function scatter(split) {
    const energy = Math.sin(Math.PI * split);
    ctx.globalAlpha = energy * .58;
    ctx.strokeStyle = '#65fff1';
    ctx.lineWidth = 1.5;
    ctx.stroke(layer.mask);
    ctx.stroke(layer.shell);

    // Cada partícula conserva la textura del lugar exacto de donde salió.
    // La textura se dibuja sin leer píxeles de fotos cargadas desde file://.
    for (const p of layer.fragments) {
      const age = (split - p.delay) / .45;
      if (age <= 0 || age >= 1) continue;
      const distance = age * age;
      const turn = Math.sin(age * Math.PI) * p.spin;
      const x = p.x + p.vx * distance + turn * 45;
      const y = p.y + p.vy * distance + turn * 38 + 78 * distance * distance;
      const size = 7.6 * (1 - age * .92);
      ctx.globalAlpha = clamp((1 - age) * 2.3);
      ctx.drawImage(layer.image, p.x - 3, p.y - 3, 7, 7, x - size / 2, y - size / 2, size, size);
      if (p.light > .61) spark(x, y, size + 2, Math.sin(age * Math.PI) * .94);
    }
    for (let i = 0; i < layer.edges.length; i += 2) {
      const { x, y } = layer.edges[i];
      const k = split * split * 340;
      spark(x + k * (.55 + Math.sin(i * 13)), y + k * Math.cos(i * 3),
        3 + 3 * Math.cos(i) ** 2, energy);
    }
    ctx.globalAlpha = 1;
  }

  // La estela tiene su propio lienzo y reloj. El vehículo se actualiza en
  // cada cuadro sin tener que volver a trazar todos los puntos de la carretera.
  let trailTime = -Infinity;
  function drawLandscape(time) {
    if (time >= trailTime && time - trailTime < .03) return;
    trailTime = time;
    backdrop.clearRect(0, 0, lights.width, lights.height);
    traceRoad(layer.hills, time, true);
    if (layer.stripe) santiagoRoad(time);
    else traceRoad(mobile.matches ? layer.small : layer.asphalt, time, false);
    if (layer.effect) {
      backdrop.save();
      backdrop.globalAlpha = 1;
      layer.effect(time, framing);
      backdrop.restore();
    }
  }

  function draw() {
    if (!ready) return;
    const time = elapsed / 1000;
    const u = elapsed / duration;
    const split = leaving ? smooth(clamp(leaving / assembly)) :
      entering ? smooth(entering / assembly) : smooth(clamp((elapsed - duration + assembly) / assembly));
    const [frontX, frontY] = layer.nose;
    const { far, end, maxScale } = framing;
    // Avance en perspectiva. El eje delantero recorre la calzada a velocidad
    // constante en profundidad, que crece en pantalla al acercarse a la cámara.
    const depth = 1.38 - .48 * u;
    const scale = maxScale * .9 / depth;
    const progress = .9 * u / depth;
    const drift = far - progress * (far - end);
    const suspension = scale * (.23 * Math.sin(time * 3.2) + .09 * Math.sin(time * 5.7));
    const x = frontX * (1 - scale) + drift;
    const y = frontY * (1 - scale) - drift * layer.slope;
    const lift = y + suspension;
    // Integra el avance sobre el radio proyectado de la rueda delantera.
    const angle = -Math.hypot(1, layer.slope) * (far - end) * 1.38 * Math.log(1.38 / depth)
      / (.48 * layer.wheels[0][3] * maxScale);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawLandscape(time);
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, x, y);
    onPavement(1 - smooth(clamp(split * 1.8)));
    ctx.translate(0, suspension / scale);
    if (split < 1) body(time, angle, split);
    if (split > 0) scatter(split);
    ctx.restore();

    // La zona pulsable y el indicador del techo usan la misma proyección.
    outline.setAttribute('transform', 'matrix(' + [scale, 0, 0, scale, x, lift].join(' ') + ')');
    // Despeja las antenas y la estancia en la vista estrecha.
    const field = layer.effect === effects['Puerto Natales'];
    const compact = framing.small && layer.effect === effects['San Pedro de Atacama'];
    const rear = layer.effect === effects['Chiloé'] || field;
    const roofX = compact ? 979 : layer.roof[0] + (rear ? 114 : 0);
    const pinX = Math.min((x + roofX * scale) * framing.sx, framing.right * framing.sx - framing.pin);
    const pinY = (lift + (compact ? 507 : layer.roof[1]) * scale) * framing.sy;
    locator.classList.toggle('assembling', split > .48);
    locator.style.transform = 'translate3d(' + pinX + 'px,' + pinY + 'px,0) translate(-50%, -100%)';
  }
  function finishExit() {
    const navigate = follow;
    follow = null;
    leaving = 0;
    hero.classList.remove('departing');
    navigate();
    document.getElementById('ingenieria').dispatchEvent(new Event('assemble'));
    // Se arma de nuevo cuando la portada vuelve a ser visible.
    elapsed = Math.min(elapsed, duration * .46);
    entering = assembly;
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    // requestAnimationFrame sigue la frecuencia nativa. Limita únicamente los
    // saltos grandes al recuperar el foco o después de una pausa del navegador.
    const dt = Math.max(0, Math.min(50, now - last));
    last = now;
    if (natalioLink.hasAttribute('aria-busy')) return;
    if (leaving) {
      leaving += dt;
      draw();
      if (leaving >= assembly) finishExit();
      return;
    }
    elapsed += dt;
    entering = Math.max(0, entering - dt);
    if (elapsed >= duration) {
      hero.dispatchEvent(new Event('nextlandscape'));
      return;
    }
    draw();
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = performance.now();
    if (ready && visible && !paused && !document.hidden && !tour.open) frame = requestAnimationFrame(tick);
    motion.classList.toggle('paused', paused);
    motion.title = paused ? 'Activar animación' : 'Pausar animación';
    motion.setAttribute('aria-label', motion.title);
  }
  function interrupt() {
    if (!follow) return;
    leaving = 0;
    follow = null;
    hero.classList.remove('departing');
    entering = paused ? 0 : assembly;
  }
  function changePhoto() {
    interrupt();
    effects['Puerto Natales'].reset();
    natalioLink.hidden = true;
    layer = prepare(Number(hero.dataset.photo || 0));
    canvas.width = lights.width = Number(layer.image.getAttribute('width'));
    canvas.height = lights.height = Number(layer.image.getAttribute('height'));
    target.setAttribute('viewBox', '0 0 ' + canvas.width + ' ' + canvas.height);
    outline.setAttribute('d', layer.body);
    const midScene = layer.effect === effects['San Pedro de Atacama'] || layer.effect === effects.Temuco;
    elapsed = paused ? (midScene ? 5100 : duration * .75) : 0;
    entering = paused ? 0 : assembly;
    ready = false;
    sync();
    const current = layer;
    Promise.all([current.image.decode(), current.background.decode()]).then(() => {
      if (layer !== current) return;
      ready = true;
      fit();
      scenery.classList.add('driving');
      locator.classList.add('tracking');
      draw();
      sync();
    }).catch(() => {
      if (layer === current) {
        scenery.classList.remove('driving');
        outline.removeAttribute('transform');
        locator.classList.remove('tracking', 'assembling');
        locator.removeAttribute('style');
      }
    });
  }
  hero.addEventListener('explorecoach', event => {
    if (!ready || paused || reduced.matches) return;
    event.preventDefault();
    if (follow) return;
    follow = event.detail;
    leaving = Math.max(1, entering, elapsed - duration + assembly);
    entering = 0;
    hero.classList.add('departing');
  });
  new MutationObserver(changePhoto).observe(hero, { attributes: true, attributeFilter: ['data-photo'] });
  new MutationObserver(sync).observe(tour, { attributes: true, attributeFilter: ['open'] });
  new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting;
    if (!visible) interrupt();
    sync();
  }).observe(hero);
  new ResizeObserver(() => {
    fit();
    draw();
  }).observe(hero);
  reduced.addEventListener('change', () => { paused = reduced.matches; changePhoto(); });
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') interrupt();
  });
  motion.addEventListener('click', () => {
    paused = !paused;
    if (paused) {
      interrupt();
      entering = 0;
      elapsed = Math.min(elapsed, duration - assembly);
      draw();
    }
    sync();
  });
  motion.hidden = false;
  changePhoto();
})();

;
// Un solo reloj para las seis etapas y los modelos de cada capítulo.
(() => {
  const select = q => document.querySelector(q);
  const tour = select('.tour');
  const reduced = siteMotion;
  const get = q => tour.querySelector(q);
  const set = get('.story-set');
  const pause = get('.pause');
  const link = get('.story-actions a');
  const chapters = [
    {
      name: 'Salida', title: 'Antes de salir', tag: 'Programación',
      text: 'Tráfico asigna el bus y la tripulación para salir de Puerto Montt rumbo a Santiago, con escala en Temuco.',
      image: '../assets/los-lagos.webp', target: 'programacion', seconds: 8
    },
    {
      name: 'Boletería', title: 'En la boletería', tag: 'Venta de pasajes',
      text: 'La agencia confirma el asiento 09. El pasaje queda asociado al tramo y a la caja del turno.',
      image: '../assets/agencia-bus.webp', target: 'pasajes', seconds: 9, model: '#pasajes .ticket'
    },
    {
      name: 'Bodega', title: 'En la bodega', tag: 'Encomiendas',
      text: 'El equipo registra el bulto 024, lo etiqueta y lo incorpora al manifiesto de carga. En destino pueden comprobar quién lo recibió.',
      image: '../assets/encomiendas-buskit.webp', target: 'encomiendas', seconds: 10, model: '#encomiendas .parcel-show'
    },
    {
      name: 'Paradero', title: 'En el paradero', tag: 'Seguimiento para pasajeros',
      text: 'Con el QR de su boleto, el pasajero ve dónde viene el bus y cuánto falta para que llegue a su parada.',
      image: '../assets/paradero-etm.webp', target: 'donde-viene-mi-bus', seconds: 10, model: '.passenger .boarding'
    },
    {
      name: 'A bordo', title: 'A bordo', tag: 'Venta con KLAP',
      text: 'La tripulación consulta los asientos libres, cobra el pasaje y entrega el boleto desde el terminal KLAP N96.',
      image: '../assets/ruta-temuco.webp', target: 'venta-a-bordo', seconds: 9, model: '#venta-a-bordo .klap-show'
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
    background.src = chapter.model ? chapter.image : '../assets/ruta-puerto-montt.webp';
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

;
(() => {
  const chat = document.getElementById('whatsapp-directo');
  const destination = chat.href;
  const scene = document.querySelector('.wa-scene');
  const bubble = scene.querySelector('.wa-bubble');
  const preview = bubble.querySelector('.wa-text');
  const messages = {
    general: preview.textContent,
    flota: 'Hola, me interesa el control de flota con GPS de BUSKIT.',
    pasajes: 'Hola, quiero conocer el sistema de venta de pasajes de BUSKIT.',
    klap: 'Hola, quiero vender pasajes a bordo con BUSKIT y KLAP.',
    encomiendas: 'Hola, quiero conocer el sistema de encomiendas de BUSKIT.',
    convenios: 'Hola, quiero gestionar convenios de empresas con BUSKIT.',
    medida: 'Hola, necesito un desarrollo a medida para mi empresa de buses.'
  };
  function prepare(topic) {
    const message = messages[topic] || messages.general;
    preview.textContent = message;
    chat.href = bubble.href = destination + '?text=' + encodeURIComponent(message);
  }
  prepare('general');
  document.querySelector('.quick-chat').href = chat.href;
  for (const link of document.querySelectorAll('[data-consulta]')) {
    link.addEventListener('click', event => {
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) prepare(link.dataset.consulta);
    });
  }

  const qr = document.getElementById('wa-qr');
  const trigger = document.querySelector('.wa-show-qr');
  if (qr.showModal) {
    trigger.hidden = false;
    trigger.addEventListener('click', () => qr.showModal());
    qr.querySelector('button').addEventListener('click', () => qr.close());
    qr.addEventListener('click', event => {
      if (event.target !== qr) return;
      const box = qr.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) qr.close();
    });
  }

  // Estela en perspectiva sobre el carril, desde los faros hacia el primer plano.
  const canvas = scene.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const glow = document.createElement('canvas');
  glow.width = glow.height = 48;
  const brush = glow.getContext('2d');
  const light = brush.createRadialGradient(24, 24, 0, 24, 24, 24);
  light.addColorStop(0, '#e4fffe');
  light.addColorStop(.16, '#69fff4');
  light.addColorStop(.42, '#2ce3d786');
  light.addColorStop(1, '#1ad3cb00');
  brush.fillStyle = light;
  brush.fillRect(0, 0, 48, 48);

  function draw(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 190; i++) {
      const t = (i / 190 + time * .078) % 1;
      const x = 1850 - 1920 * t;
      const y = 114 + 212 * t + 26 * Math.sin(t * 10 + time * .72);
      const depth = 1 + t * .85;
      const fade = Math.min(1, t * 12, (1 - t) * 5, (canvas.height - y) / 45);
      if (fade <= 0) continue;
      for (let j = -6; j <= 6; j++) {
        const wave = Math.sin(t * 14 + time * 1.2 + j * .16);
        const size = (5.7 + 1.6 * wave) * depth;
        const py = y + j * 3.6 * depth + wave * 14;
        ctx.globalAlpha = fade * (.62 - Math.abs(j) * .067);
        ctx.drawImage(glow, x + j * 3.8, py, size, size);
      }
      const flicker = Math.sin(i * 63.4 + time * 1.9);
      ctx.globalAlpha = fade * (.42 + .34 * flicker);
      ctx.drawImage(glow, x, y + 58 * Math.cos(i * 41 + time * .8), 11, 11);
    }
  }
  const reduced = siteMotion;
  let visible = false, frame = 0, last = 0, elapsed = 0;
  function update(now) {
    if (now - last >= 1000 / 30) {
      elapsed += Math.min(100, now - last) / 1000;
      last = now;
      draw(elapsed);
    }
    frame = requestAnimationFrame(update);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const moving = visible && !document.hidden && !qr.open && !reduced.matches;
    scene.classList.toggle('moving', moving);
    if (moving) {
      last = performance.now();
      frame = requestAnimationFrame(update);
    } else if (visible) draw(elapsed);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(scene);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  qr.addEventListener('close', sync);
  trigger.addEventListener('click', sync);
})();

;
// El vuelo solo reserva memoria y dibuja mientras la firma de Gorbea está activa.
(() => {
  'use strict';
  const origin = document.querySelector('footer .origin');
  const foot = document.getElementById('footer');
  const template = document.getElementById('gorbea-escena');
  const message = document.getElementById('gorbea-relato');
  let muted = false,
    stop = null;
  origin.addEventListener('click', () => {
    if (stop) stop();
    else start();
  });
  function start() {
    const view = template.content.firstElementChild.cloneNode(true);
    const el = (id) => view.querySelector('#gorbea-' + id);
    const planePart = (id) => view.querySelector('#' + id);
    const controls = new AbortController();
    const { signal } = controls;
    const scrollAtStart = window.scrollY;
    const covered = [...document.querySelectorAll('body > :is(.skip,.masthead,main):not([inert])')];
    const stage = el('diorama'),
      camera = el('camara'),
      sky = el('tierra'),
      park = el('parque'),
      water = el('luz'),
      wake = el('estela'),
      p = planePart('avion488');
    const c = wake.getContext('2d'),
      k = water.getContext('2d'),
      quiet = siteMotion;
    const cloth = document.createElement('canvas'),
      fabric = cloth.getContext('2d'),
      logo = el('tela'),
      bus = el('bus');
    if (!c || !k || !fabric || !sky.getContext('2d') || !park.getContext('2d')) return;
    const { sin, cos, PI, max, min, abs, pow, sqrt } = Math,
      tau = PI * 2;
    const unit = (v) => max(0, min(1, v)),
      mix = (a, b, t) => a + (b - a) * t;
    function smooth(t, a = 0, b = 1) {
      let r = unit((t - a) / (b - a));
      return r * r * (3 - 2 * r);
    }
    let W,
      F,
      H,
      dpr,
      slim,
      dock,
      S,
      river,
      road,
      sign,
      signs = [],
      houses = [],
      shimmers = [],
      stars = [],
      seed = 488,
      g;
    function rand() {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      return (seed >>> 0) / 4294967296;
    }
    function path(points, fill, stroke, width = 1) {
      g.beginPath();
      for (let i = 0; i < points.length; i++) g[i ? 'lineTo' : 'moveTo'](...points[i]);
      if (fill) {
        g.closePath();
        g.fillStyle = fill;
        g.fill();
      }
      if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = width;
        g.stroke();
      }
    }
    function box(x, y, w, h, col) {
      g.fillStyle = col;
      g.fillRect(x, y, w, h);
    }
    function line(x, y, a, b, col, r = 1) {
      path(
        [
          [x, y],
          [a, b]
        ],
        null,
        col,
        r
      );
    }
    function oval(x, y, rx, ry, col, r = 0) {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x, y, rx, ry, r, 0, tau);
      g.fill();
    }
    function gradient(x, y, X, Y, stops) {
      let grad = g.createLinearGradient(x, y, X, Y);
      for (let i = 0; i < stops.length; i++) {
        const s = stops[i];
        if (typeof s === 'string') grad.addColorStop(i / (stops.length - 1), s);
        else grad.addColorStop(s[0], s[1]);
      }
      return grad;
    }
    function skyGrad(y, Y, ...stops) {
      return gradient(0, y, 0, Y, stops);
    }
    function halo(x, y, r, col, aspect = 1) {
      g.save();
      g.translate(x, y);
      g.scale(1, aspect);
      let a = g.createRadialGradient(0, 0, 0, 0, 0, r);
      a.addColorStop(0, col);
      a.addColorStop(1, col.slice(0, 7) + '00');
      oval(0, 0, r, r, a);
      g.restore();
    }
    function addText(text, x, y, font, col, align = 'center') {
      g.font = font;
      g.fillStyle = col;
      g.textAlign = align;
      g.fillText(text, x, y);
    }
    function randomEdge(x, y, w, h, clr) {
      let pts = [],
        s = rand() * 5;
      for (let i = 0; i < 98; i++) {
        let t = i / 97;
        pts.push([
          x + w * t,
          y +
            h *
              (0.3 * t -
                sin(PI * t) ** 1.65 *
                  (0.72 + 0.17 * sin(21 * t + s) + 0.08 * sin(t * 56 + s) + rand() * 0.11))
        ]);
      }
      pts.push([x + w * 0.68, y + h * 0.33], [x + w * 0.23, y + h * 0.18]);
      path(pts, clr);
    }
    function cerro(fn, amp, shade, edge, trees) {
      let pts = [],
        j = 0;
      for (let i = 0; i <= W + 2; i += 1.25) {
        const x = i / W;
        j = 0.9 * j + rand() - 0.5;
        let y =
          fn(x) * F + amp * (0.14 * sin(44 * x) + 0.075 * sin(x * 102 + 1) + 0.05 * sin(66 * x) + j * 0.025);
        if (trees) y -= S * rand() ** 2 * trees;
        pts.push([i, y]);
      }
      path([...pts, [W, F], [0, F]], shade);
      if (edge) path(pts, null, edge, S * 0.62);
      return pts;
    }
    function bosque(x, y, h, color, side = 1) {
      const wid = h * (0.11 + 0.09 * rand());
      box(x - 0.009 * h, y - h, 0.018 * h, h, color);
      for (let i = 0; i < 12; i++) {
        let a = i / 13,
          b = wid * (0.12 + a) * (0.8 + 0.4 * rand()),
          t = y - h * 0.99 + h * a * 0.88;
        path(
          [
            [x - 0.03 * b, t - h * 0.055],
            [x - b * side, t + 0.195 * h],
            [x - 0.32 * b, t + 0.161 * h],
            [x, t + 0.206 * h],
            [x + b, t + 0.2 * h],
            [x + 0.4 * b, t + 0.093 * h]
          ],
          color
        );
      }
    }
    function arbol(x, y, h, base, dark, top) {
      g.save();
      g.translate(x, y);
      g.scale(h / 100, h / 100);
      path(
        [
          [-2, 0],
          [-0.6, -94],
          [2, -7],
          [5, 1]
        ],
        dark
      );
      for (let i = 0; i < 9; i++) {
        let a = i * 2.4,
          px = cos(a) * (18 + rand() * 14),
          py = -65 + sin(a) * 20;
        line(0, -23, px, py, dark, 1.8);
        oval(px, py, 16, 17, dark);
      }
      for (let i = 0; i < 260; i++) {
        const a = rand() * tau,
          r = sqrt(rand()),
          px = 38 * cos(a) * r,
          py = sin(a) * r * 31;
        const shade = py < -16 && rand() > 0.3 ? top : rand() > 0.62 ? base : dark;
        oval(px, py - 66, 1 + rand() * 7, 1 + rand() * 6, shade);
      }
      g.restore();
    }
    function casa(x, y, u, palette) {
      g.save();
      g.translate(x, y);
      g.scale(u, u);
      let w = 16 + rand() * 19,
        h = 9 + rand() * 9,
        roof = rand() * 6 + 6;
      const colors = ['#a26364', '#566681', '#836679', '#657690', '#b4816d', '#ab7661'];
      let color = colors[palette % colors.length];
      box(0, -h, w, h + 2, '#293b57');
      box(w * 0.73, -h, w * 0.27, h + 2, '#142b47');
      path(
        [
          [-2, -h],
          [w * 0.24, -h - roof],
          [w * 0.92, -h - roof],
          [w + 2, -h]
        ],
        color
      );
      path(
        [
          [w * 0.66, -h],
          [w * 0.92, -h - roof],
          [w + 2, -h]
        ],
        '#26334b'
      );
      line(w * 0.23, -h - roof, w * 0.92, -h - roof, '#ffbe8999', 0.9);
      if (rand() > 0.5) box(0.54 * w, -h - roof - 4, 2.8, 6, '#2b3447');
      for (let t = 3; t < w - 3; t += 7) {
        box(t, 3 - h, 3.7, 4.8, '#071930');
        if (rand() > 0.4) {
          let m = g.getTransform();
          houses.push([
            (m.e + (t + 1.85) * m.a) / dpr,
            (m.f + (5.5 - h) * m.d) / dpr,
            3.6 * u,
            4.8 * u,
            rand()
          ]);
        }
      }
      g.restore();
    }
    // Antigua estación, con andén y corredor de madera.
    function estacion(x, y, w) {
      g.save();
      g.translate(x, y);
      g.scale(w / 310, w / 310);
      let wooden = skyGrad(-56, 0, '#643d42', '#bb6a50', '#563444');
      box(-146, -59, 292, 61, wooden);
      for (let j = -50; j < 0; j += 4) box(-145, j, 290, 1, '#4d284664');
      for (let j = -134; j < 141; j += 33) {
        box(j - 10, -42, 22, 41, '#dfb382');
        box(j - 8, -40, 18, 39, '#162b43');
        box(j - 6, -37, 14, 23, skyGrad(-38, -12, '#ffe8a4', '#ff9653', '#87444b'));
        for (let k = 0; k < 3; k++) box(j - 7, -34 + 8 * k, 16, 1.6, '#49343e');
        box(j, -39, 1.8, 26, '#332d43');
        halo(j, -26, 25, '#ffae4938');
      }
      path(
        [
          [-173, -50],
          [-121, -93],
          [114, -93],
          [173, -50]
        ],
        skyGrad(-93, -51, '#622936', '#b85843', '#683242')
      );
      path(
        [
          [-173, -50],
          [-121, -93],
          [-86, -50]
        ],
        '#743742'
      );
      for (let j = -116; j < 118; j += 8) line(j, -92, j + 12, -50, '#301c3659', 1.2);
      box(-123, -95, 239, 3.8, '#f9ab77');
      box(-92, -111, 13, 21, '#633c46');
      box(-96, -113, 21, 4, '#de805c');
      box(82, -106, 13, 16, '#633c46');
      box(79, -109, 19, 4, '#e98f5f');
      box(-171, -51, 342, 6, '#201a32');
      box(-170, -52, 340, 2, '#ffc78e');
      for (let j = -150; j <= 150; j += 50) {
        box(j, -47, 4, 49, '#e4ad78');
        box(j + 3, -47, 3, 48, '#413040');
        if (j < 146) line(j + 4, -31, j + 16, -45, '#e7ae76', 3);
        if (j > -140) line(j + 1, -31, j - 12, -45, '#e7ae76', 3);
      }
      box(-162, -3, 324, 5, '#d4976a');
      box(-169, 2, 338, 7, '#152c44');
      box(-59, -73, 118, 30, '#eed1a4');
      box(-56, -70, 112, 24, '#0c2840');
      addText('GORBEA', 0, -51, '800 20px "DM Sans", Arial', '#fff3dc');
      g.restore();
    }
    function scene() {
      seed = 488;
      g = sky.getContext('2d');
      houses = [];
      stars = [];
      shimmers = [];
      g.lineJoin = 'round';
      box(
        0,
        0,
        W,
        F,
        skyGrad(
          0,
          F,
          [0, '#04182d'],
          [0.2, '#114265'],
          [0.345, '#64779c'],
          [0.425, '#ba818c'],
          [0.503, '#feac77'],
          [0.566, '#ffe9a1'],
          [0.65, '#3b536c'],
          [1, '#051825']
        )
      );
      g.globalCompositeOperation = 'screen';
      halo(0.66 * W, F * 0.54, F * 0.39, '#ff793fb0');
      halo(0.72 * W, F * 0.525, F * 0.2, '#ffad6780');
      halo(0.3 * W, F * 0.16, F * 0.54, '#0099a527');
      for (let i = 0; i < (W * F) / 1700; i++) {
        let x = rand() * W,
          y = rand() * 0.39 * F,
          r = rand() ** 6 * 1.25 + 0.22;
        g.globalAlpha = (0.24 + rand() * 0.76) * (1 - (y / F) * 2.3);
        oval(x, y, r, r, '#e2f8ff');
        if (r > 1.08) stars.push([x, y, rand()]);
      }
      g.globalAlpha = 1;
      let moonX = W * (slim ? 0.138 : 0.846),
        moonY = F * 0.123;
      halo(moonX, moonY, 65 * S, '#e2ecf93a');
      g.globalCompositeOperation = 'source-over';
      g.save();
      g.translate(moonX, moonY);
      g.rotate(-0.5);
      g.scale(S, S);
      g.beginPath();
      g.moveTo(0, -22);
      g.bezierCurveTo(30, -19, 30, 19, 0, 22);
      g.bezierCurveTo(17, 14, 17, -14, 0, -22);
      g.fillStyle = '#fff1ce';
      g.fill();
      g.restore();
      for (let i = 0; i < 66; i++) {
        let y = F * (0.328 + rand() * 0.22),
          x = W * (rand() * 1.27 - 0.27),
          w = W * (0.05 + 0.3 * rand());
        randomEdge(
          x,
          y,
          w,
          (2 + rand() * 9) * S,
          y < 0.405 * F ? '#dfafa52b' : rand() > 0.5 ? '#705b7640' : '#ffdeac77'
        );
      }
      const sun = F * 0.499;
      halo(0.668 * W, sun, 0.28 * F, '#ffb165d6', 0.6);
      oval(0.668 * W, sun, 24 * S, 24 * S, '#fff1ab');
      cerro((x) => 0.529 - 0.017 * cos(13 * x) - 0.029 * cos(32 * x), 0.047 * F, '#a2617299', '#ffe5c35a', 0);
      cerro(
        (x) => 0.534 - 0.09 * expBell(x, 0.93, 0.156) + 0.013 * sin(x * 15),
        0.052 * F,
        '#7a5167',
        '#bb8990',
        1.5
      );
      // Maulén al oeste. La cumbre, larga y arbolada, se recorta contra la luz.
      cerro(
        (x) => 0.564 - 0.158 * expBell(x, 0.18, 0.201) + 0.009 * sin(x * 23),
        0.038 * F,
        skyGrad(0.385 * F, 0.58 * F, '#273d57', '#375b64', '#625469'),
        '#a68b8266',
        4.5
      );
      let forest = cerro(
        (x) => 0.567 - 0.097 * expBell(x, 0.19, 0.24) - 0.039 * expBell(x, 0.95, 0.09),
        0.035 * F,
        skyGrad(0.451 * F, 0.59 * F, '#1a3948', '#193a4b', '#52667a'),
        null,
        2
      );
      for (let [x, y] of forest) if (rand() < 0.27) bosque(x, y + 4 * S, (3 + rand() * 11) * S, '#214253');
      g.globalCompositeOperation = 'screen';
      halo(0.651 * W, sun, F * 0.265, '#ffa77370', 0.53);
      g.globalCompositeOperation = 'source-over';
      cerro((x) => 0.575 + 0.017 * sin(x * 9), 0.041 * F, '#153447', null, 5);
      for (let i = 0; i < 350; i++) {
        let x = W * rand(),
          y = (0.54 + 0.047 * rand()) * F - abs(0.52 - x / W) * 0.023 * F;
        casa(x, y, S * (0.16 + rand() * 0.36), i);
      }
      for (let i = 0; i < 63; i++) {
        const x = W * rand(),
          y = river - S * (4 + rand() * 10);
        if (rand() < 0.65) bosque(x, y, S * (18 + rand() * 32), '#102d3f');
        else arbol(x, y, S * (20 + rand() * 38), '#1c4650', '#102d3f', '#394b4d');
      }
      for (let j = 0; j < 34; j++) casa((W * j) / 33, river - 6 * S, S * (0.79 + rand() * 0.6), j);
      const stationW = min(W * (slim ? 0.36 : 0.211), F * 0.474);
      estacion(W * (slim ? 0.258 : 0.235), river - 10 * S, stationW);
      for (let j = 0; j < 16; j++) {
        let x = rand();
        if (x < 0.42 && x > 0.036) continue;
        arbol(x * W, river - 4 * S, S * (20 + rand() * 68), '#153b44', '#0d2938', '#585049');
      }
      box(0, river - 3 * S, W, 5 * S, '#062537');
      // Río Donguil, imagen invertida de la ribera y reflejo de las últimas luces.
      g.save();
      g.beginPath();
      g.rect(0, river, W, road - river);
      g.clip();
      box(0, river, W, road - river, skyGrad(river, road, '#214a64', '#b28586', '#52758b', '#102f47'));
      g.save();
      g.translate(0, river);
      g.scale(1, -0.67);
      g.globalAlpha = 0.57;
      g.drawImage(sky, 0, 0, sky.width, Math.round(river * dpr), 0, -river, W, river);
      g.restore();
      box(
        0,
        river,
        W,
        road - river,
        gradient(0, 0, W, 0, ['#061d36c2', '#0637455b', '#f8955922', '#1d305467'])
      );
      halo(0.665 * W, river + 21 * S, 0.175 * W, '#ffa96891', 0.32);
      for (let i = 0; i < 1430; i++) {
        let x = rand() * W,
          y = river + rand() * (road - river);
        const bounce = abs(x / W - 0.665) < rand() * 0.118;
        box(
          x,
          y,
          (2 + rand() * 23) * S,
          0.4 + rand() * 0.6,
          bounce ? '#ffd79a80' : rand() > 0.5 ? '#0f466942' : '#acdce232'
        );
      }
      for (let i = 0; i < 155; i++) shimmers.push([rand(), rand(), rand(), rand()]);
      g.restore();
      // Puente y avenida.
      const deck = road - S * 9;
      box(0, deck - 12 * S, W, 1.7 * S, '#051e32');
      for (let j = 0; j < W; j += max(9, 21 * S)) box(j, deck - 12 * S, S * 2, 15 * S, '#041929');
      box(0, deck, W, F - deck, '#122435');
      box(0, deck, W, 2 * S, '#ffdbb488');
      box(0, deck + 3 * S, W, 20 * S, skyGrad(deck, deck + 26 * S, '#465063', '#152237', '#334151'));
      for (let j = -12; j < W; j += 47 * S) box(j, road + 3 * S, 23 * S, 0.96 * S, '#ffdba4b5');
      for (let i = 0; i < 9; i++) {
        let x = (W * (i + 0.12)) / 8.32,
          y = deck - 29 * S;
        line(x, deck, x, y, '#152537', 1.9 * S);
        line(x, y, x + 7 * S, y - 3 * S, '#152537', 1.8 * S);
        oval(x + 7 * S, y - 2 * S, 2.6 * S, 1.3 * S, '#ffe2a9');
        halo(x + 7 * S, y, 14 * S, '#ffac55a3');
        halo(x + 8 * S, road, 20 * S, '#ffaf6b55', 0.29);
      }
    }
    function expBell(v, m, s) {
      return Math.exp(-(((v - m) / s) ** 2));
    }
    // Primer plano inspirado en las baldosas de la plaza y las bases de las ruedas.
    function soporte(x, y, h, w) {
      g.save();
      g.translate(x, y);
      oval(4, h, w * 0.93, h * 0.36, '#0513258a');
      for (let j of [-1, 1]) {
        let a = j * w * 0.45;
        line(a + 4, -h * 0.23, a + 4, h * 0.78, '#162032', w * 0.102);
        line(a, 0, a, h, '#293841', w * 0.128);
        line(a - 1, 0, a - 1, h, '#efccb1', w * 0.043);
        line(a, h, a + 4, h * 0.78, '#0b1c24', w * 0.09);
      }
      box(-w * 0.5, -h * 0.06, w, h * 0.19, '#262d3b');
      path(
        [
          [-0.5 * w, 0],
          [-0.5 * w + 4, -h * 0.28],
          [0.5 * w + 4, -h * 0.28],
          [w * 0.5, 0]
        ],
        '#9ca2a4'
      );
      line(-w * 0.5, 0, w * 0.5, 0, '#ffe5b6', max(0.55, h * 0.092));
      g.restore();
    }
    function farol(x, y, h) {
      g.save();
      g.translate(x, y);
      g.scale(h / 120, h / 120);
      oval(0, 0, 7, 2, '#061626c2');
      box(-3, -13, 6, 13, '#152a39');
      box(-1.62, -101, 3.24, 94, gradient(-2, 0, 2, 0, ['#0c1b26', '#c39978', '#172537']));
      g.strokeStyle = '#0a2436';
      g.lineWidth = 2.3;
      g.beginPath();
      g.moveTo(0, -101);
      g.bezierCurveTo(-6, -104, -8, -107, -8, -114);
      g.lineTo(8, -114);
      g.bezierCurveTo(7, -107, 5, -104, 0, -101);
      g.stroke();
      oval(0, -115, 9.7, 3.1, '#082431');
      oval(0, -113, 8, 1.8, '#fff7bd');
      halo(0, -113, 27, '#ff9842c9');
      oval(0, -112, 5, 1.5, '#fffbe5');
      g.restore();
      halo(x, y, h * 0.45, '#ffa9586b', 0.26);
    }
    function banca(x, y, w) {
      g.save();
      g.translate(x, y);
      g.scale(w / 100, w / 100);
      oval(4, 0, 63, 7, '#0616238a');
      for (const j of [11, 35, 56, 74, 88]) line(j - 50, -28, j - 50, 0, '#182536', 3);
      for (let j = 0; j < 3; j++) {
        box(-50, -26 + 5 * j, 100, 4, '#7b4336');
        box(-50, -26 + 5 * j, 100, 1, '#dd9863');
      }
      path(
        [
          [-50, -12],
          [50, -12],
          [47, -8],
          [-54, -8]
        ],
        '#bd7650'
      );
      box(-54, -8, 101, 2.6, '#563639');
      for (let a of [-48, 46]) line(a, -8, a - 2, 2, '#142129', 4);
      g.restore();
    }
    function refugio(x, y, w) {
      g.save();
      g.translate(x, y);
      g.scale(w / 146, w / 146);
      for (const X of [-54, -38, 42, 59]) {
        box(X, -52, 5, 52, '#422732');
        box(X, -50, 1.8, 51, '#d69359');
        line(X + 2, -30, X + 2 - (X > 0 ? 20 : -20), -54, '#855439', 4);
        box(X - 2, -4, 10, 5, '#9d8d7d');
      }
      path(
        [
          [-74, -47],
          [-32, -75],
          [35, -75],
          [73, -47]
        ],
        '#142738'
      );
      path(
        [
          [-74, -47],
          [-32, -75],
          [10, -47]
        ],
        '#704139'
      );
      path(
        [
          [-65, -49],
          [-32, -69],
          [3, -49]
        ],
        '#2f2c31'
      );
      line(-74, -47, -32, -75, '#f6b268', 3);
      line(-32, -75, 10, -47, '#936447', 4);
      box(-73, -48, 146, 4, '#a66a47');
      box(-37, -46, 64, 2, '#ffedb2');
      halo(-5, -39, 47, '#ffba5f66');
      g.restore();
    }
    function flores(x, y, w, h) {
      oval(x, y, w, h, '#051d27');
      for (let n = 0; n < 240; n++) {
        let a = tau * rand(),
          v = sqrt(rand()),
          X = x + cos(a) * w * v,
          Y = y + sin(a) * h * v;
        oval(
          X,
          Y,
          rand() * 3.8 * S + 0.5,
          S * (0.6 + rand() * 3),
          ['#385540', '#425836', '#166058', '#638053', '#163535'][n % 5],
          a
        );
        if (n % 5 === 0)
          oval(X, Y - 2 * S, (0.63 + rand()) * S, 1.3 * S, ['#ffc972', '#e87858', '#edf1ab'][n % 3]);
      }
    }
    function plaza() {
      seed = 1262;
      g = park.getContext('2d');
      signs = [];
      const s = S,
        ground = road + 13 * s,
        w = min(W * (slim ? 0.383 : 0.245), 0.451 * F);
      dock = { x: W * (slim ? 0.239 : 0.245), y: F * 0.862 - 0.222 * w, angle: -0.176, width: w };
      box(0, ground, W, F - ground, skyGrad(ground, F, '#3f574c', '#142e38', '#092334', '#051927'));
      box(0, ground, W, 3 * s, '#c9bfa7');
      box(0, ground + 3 * s, W, 3 * s, '#364155');
      for (let i = 0; i < W; i += 31 * s) line(i, ground, i + 3 * s, ground + 6 * s, '#34304388', s);
      const cx = dock.x,
        cy = F * 0.875,
        rx = W * 0.263,
        ry = F * 0.113;
      halo(cx, cy, rx * 1.16, '#9d85786b', ry / rx);
      oval(cx, cy + ry * 0.1, rx, ry, '#091724');
      oval(cx, cy + ry * 0.03, rx, ry, '#5d6460');
      oval(cx, cy, rx, ry, skyGrad(cy - ry, cy + ry, '#fbdcac', '#77858b', '#284255', '#0b2534'));
      g.save();
      g.beginPath();
      g.ellipse(cx, cy, rx * 0.99, ry * 0.962, 0, 0, tau);
      g.clip();
      for (let j = -17; j < 18; j++) {
        let z = cx + (j * rx) / 10;
        line(cx + (z - cx) * 0.63, cy - ry, cx + (z - cx) * 1.52, cy + ry, '#21354b66', s);
        if (j % 4 === 1)
          line(cx + (z - cx) * 0.63, cy - ry, cx + (z - cx) * 1.52, cy + ry, '#18273342', rx / 16);
      }
      for (let j = 0; j < 13; j++)
        box(cx - rx, cy - ry + ry * 2 * pow(j / 12, 1.6), rx * 2, 0.83 * s, '#1424365a');
      for (let i = 0; i < 4500; i++)
        box(
          cx - rx + rand() * rx * 2,
          cy - ry + rand() * ry * 2,
          s,
          s,
          rand() < 0.5 ? '#00203235' : '#fce7da26'
        );
      halo(cx, cy, rx * 0.83, '#ffca7f52', (ry * 0.86) / rx);
      g.restore();
      // Arbolado detrás del monumento, paradero y mobiliario de madera.
      for (let j of [-0.008, 0.053, 0.405, 0.43, 0.97, 1.002]) {
        arbol(
          j * W,
          ground + 12 * s,
          (j === 0.053 ? 119 : j === 0.405 || j === 0.43 ? 121 : 165) * s,
          '#1c4144',
          '#0a2731',
          '#44553e'
        );
      }
      refugio(0.411 * W, ground + (slim ? 52 : 29) * s, min(0.118 * W, s * 138));
      banca(0.077 * W, cy - 0.34 * ry, min(0.103 * W, s * 109));
      banca(0.422 * W, cy - 0.29 * ry, min(0.095 * W, s * 106));
      farol(0.046 * W, cy, 133 * s);
      farol(0.481 * W, cy + 7 * s, 135 * s);
      farol(0.961 * W, cy + 2 * s, 160 * s);
      for (let [X, Y, H, ww] of [
        [85, 220, 35, 47],
        [458, 256, 31, 65],
        [338, 312, 33, 68]
      ]) {
        let a = dock.angle,
          z = w / 600;
        soporte(
          cx + ((X - 300) * cos(a) - (Y - 170) * sin(a)) * z,
          dock.y + ((X - 300) * sin(a) + (Y - 170) * cos(a)) * z,
          H * z,
          ww * z
        );
      }
      const size = min(F * 0.026, W * (slim ? 0.03 : 0.018));
      const ph = cy + ry * 0.686;
      let pad = size * 13.15;
      // La placa se monta por encima de las flores.
      const sw = min(W * (slim ? 0.412 : 0.407), F * 0.83),
        sx = W * 0.725,
        sy = F * (slim ? 0.866 : 0.864),
        fs = sw / 4.46;
      sign = { sx, sy, sw, fs };
      const low = sy + fs * 0.51,
        base = sw * 0.55;
      halo(sx, low, base * 1.2, '#030f1de0', 0.24);
      path(
        [
          [sx - base, sy + 2 * s],
          [sx - base + fs * 0.15, sy - 6 * s],
          [sx + base - 7 * s, sy - 6 * s],
          [sx + base, sy + 2 * s]
        ],
        '#b98966'
      );
      box(
        sx - base,
        sy + 2 * s,
        base * 2,
        low - sy,
        skyGrad(sy, low, '#071822', '#163438', '#182730', '#06121d')
      );
      box(sx - base, sy + 2 * s, base * 2, 2 * s, '#e2a673');
      for (let j = -1; j < 2; j += 2) {
        line(sx + sw * 0.31 * j, sy + fs * 0.266, sx + sw * 0.434 * j, sy + fs * 0.266, '#bb8860', 1.1 * s);
        oval(sx + sw * 0.298 * j, sy + fs * 0.266, 1.8 * s, 1.8 * s, '#fcd490');
      }
      addText(
        'Tierra generosa',
        sx,
        sy + fs * 0.339,
        'italic bold ' + fs * 0.293 + 'px Georgia,serif',
        '#ffe6ac'
      );
      const type = '900 ' + fs + 'px "DM Sans",Arial';
      g.font = type;
      let letters = Array.from('GORBEA'),
        widths = letters.map((v) => g.measureText(v).width),
        total = widths.reduce((a, b) => a + b, 0) + 0.15 * fs;
      let X = sx - total / 2;
      for (let i = 0; i < letters.length; i++) {
        const ch = letters[i],
          x = X + widths[i] * 0.5,
          y = sy - 2 * s;
        for (let d = Math.ceil(fs * 0.09); d >= 0; d--) {
          addText(
            ch,
            x + d,
            y - d * 0.58,
            type,
            d
              ? skyGrad(y - fs * 0.7, y, '#97aab1', '#528491', '#125666', '#0c3549')
              : skyGrad(y - fs * 0.76, y, '#fffacc', '#b9cccd', '#607d8a')
          );
        }
        signs.push([ch, x, y, type]);
        X += widths[i] + 0.03 * fs;
      }
      for (let j = 0; j < 13; j++) {
        if (j === 6 || j === 7 || j === 8 || j === 9 || j === 10 || j === 11) continue;
        let x = j * 0.087 * W;
        if (abs(x - cx) < pad * 0.38) continue;
        flores(x, F * (0.954 + 0.019 * cos(j * 3.7)), W * 0.074, F * 0.027);
      }
      for (let j of [0.545, 0.61, 0.672, 0.75, 0.837, 0.935, 0.999])
        flores(j * W, low + 6 * s, W * 0.054, F * 0.013);
      if (slim) {
        const ly = low + 14 * s;
        for (let i = 0; i < 8; i++) {
          const xx = sx + (sw * (i - 3.5)) / 7;
          halo(xx, ly, 16 * s, '#ffb94469', 0.68);
          box(xx - S, ly, 2 * S, 2 * S, '#ffd99f');
        }
        for (let j = 0; j < 14; j++) flores((W * j) / 13, F * 0.971, W * 0.056, F * 0.019);
      }
      box(0, 0.944 * F, W, F * 0.056, skyGrad(F * 0.944, F, '#041a2900', '#071f2a'));
      box(cx - pad / 2, ph - size * 1.13, pad, size * 1.7, '#041c2b');
      box(cx - pad / 2, ph - size * 1.14, pad, size * 0.055, '#e3be8f');
      addText(
        'Plaza Reinaldo Müller',
        cx,
        ph + size * 0.07,
        '650 ' + size + 'px "DM Sans",sans-serif',
        '#ffedca'
      );
    }
    function ciudad(t) {
      g = k;
      g.clearRect(0, 0, W, F);
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (let [x, y, r] of stars) {
        g.globalAlpha = (0.16 + 0.13 * sin(t * 3 + r * 97)) * (1 - (y / F) * 2.2);
        g.drawImage(light, x - 6, y - 6, 12, 12);
      }
      for (const [x, y, w, h, r] of houses) {
        let j = smooth(t, 0.42 + r * 3.35 + (x / W) * 2, 0.6 + r * 3.35 + (x / W) * 2);
        g.globalAlpha = (0.24 + 0.76 * j) * (0.85 + 0.12 * sin(3 * t + 789 * r));
        box(x - w * 0.5, y - h * 0.5, w, h, r > 0.23 ? '#ffad58' : '#ffeab8');
        if (w > 1.5 && r > 0.43) halo(x, y, w * 2.65, '#ff913a81');
      }
      for (const [u, v, r, f] of shimmers) {
        let x = u * W + sin(t * 1.38 + f * 87) * 7 * S,
          y = river + v * (road - river - 18 * S);
        g.globalAlpha = (0.27 + 0.25 * sin(3.5 * t + r * 45)) * (1 - v * 0.6);
        box(x, y, (5 + 16 * f) * S, S * 0.9 + 0.3, u < 0.37 || abs(u - 0.665) < 0.14 ? '#ffbb66' : '#49d1e7');
      }
      g.restore();
      recorrido(t);
    }
    function recorrido(t) {
      const trip = unit((t - (slim ? 4.69 : 4.14)) / (slim ? 8.01 : 8.65));
      if (!trip || trip >= 1 || !bus.naturalWidth) return;
      const w = min(W * (slim ? 0.439 : 0.228), F * 0.47),
        u = w / 2172;
      g.save();
      g.translate(W - trip * (W + w), road - 707 * u);
      g.scale(u, u);
      oval(1086, 710, 1042, 36, '#00141e90');
      path(
        [
          [53, 531],
          [124, 624],
          [-618, 765],
          [-597, 654]
        ],
        gradient(-600, 0, 80, 0, ['#ffc77100', '#ffda8c8f'])
      );
      halo(-54, 730, 500, '#ffae535f', 0.158);
      g.drawImage(bus, 0, 0, 2172, 724);
      for (let a of [506, 714, 1657, 1837]) {
        g.save();
        g.translate(a, 630);
        g.rotate((-trip * (W + w)) / (u * 79));
        g.beginPath();
        g.arc(0, 0, 54, 0, tau);
        g.clip();
        g.drawImage(bus, -a, -630, 2172, 724);
        g.restore();
      }
      g.globalCompositeOperation = 'lighter';
      for (let a of [373, 611, 1058, 1398, 1750, 1966, 2098]) {
        halo(a, 598, 33, '#f59928b4');
        oval(a, 598, 7, 6, '#ffb240');
      }
      halo(2137, 480, 116, '#ff2121b8');
      halo(100, 580, 159, '#ffc16de2');
      halo(120, 640, 125, '#ffca6fe3');
      oval(94, 571, 22, 9, '#ffffa8');
      g.restore();
    }
    function brillo(t) {
      g = c;
      g.save();
      let { sx, sy, sw, fs } = sign;
      for (let i = 0; i < signs.length; i++) {
        let [ch, x, y, type] = signs[i],
          a = 3.12 + 0.206 * i,
          j = smooth(t, a - 0.06, a + 0.21);
        if (!j) continue;
        let flash = expBell(t, a + 0.19, 0.23);
        g.globalAlpha = j;
        g.shadowColor = '#58e9e7';
        g.shadowBlur = (0.088 + 0.19 * flash) * fs * dpr;
        addText(ch, x, y, type, skyGrad(y - fs * 0.76, y, '#fffae2', '#e8fdff', '#6bf3e9'));
        g.shadowBlur = 0;
        halo(x, y + 3 * S, fs * 0.43, '#39e2d172', 0.36);
        g.globalAlpha = j * (0.19 + 0.76 * flash);
        shine(x, y - fs * 0.65, fs * 0.368);
        if (flash > 0.05) {
          for (let n = 0; n < 12; n++) {
            let a = n * 2.39,
              r = (1 - flash) * fs * 0.43;
            shine(x + r * cos(a), y - fs * 0.65 + r * sin(a), 3.25 * S);
          }
        }
      }
      g.globalCompositeOperation = 'multiply';
      g.globalAlpha = (1 - smooth(t, 1.56, 2.3) + smooth(t, 13.42, 14.48)) * 0.82;
      halo(dock.x, dock.y + dock.width * 0.239, dock.width * 0.55, '#031424e0', 0.106);
      g.restore();
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 39; i++) {
        g.globalAlpha = 0.17 + 0.16 * sin(t * 1.6 + i * 29);
        let x = (0.5 + sin(i * 23) * 0.484) * W + 5 * S * cos(t + i),
          y = F * (0.904 + 0.056 * sin(i * 71.9)) + (5 * sin(t + i) - 8) * S;
        shine(x, y, S * (3 + 2 * cos(i * 8)));
      }
      g.restore();
    }
    let elapsed = 0,
      len,
      request = 0,
      startAt = 0,
      quietTimer;
    const duration = 16.45,
      track = el('pista'),
      toggle = el('sonido');
    function size() {
      W = innerWidth;
      H = innerHeight;
      F = min(H, Math.round(foot.getBoundingClientRect().top));
      if (F < 0.42 * H || F < 285) F = H;
      slim = W / F < 1.12;
      S = min(W / (slim ? 708 : 1000), F / 600);
      len = min(W * (slim ? 0.386 : 0.304), F * 0.662, 710);
      dpr = min(max(1.5, devicePixelRatio || 1), 2, 3400 / W, sqrt(5e6 / (W * F)));
      stage.style.height = F + 'px';
      for (const cv of [sky, water, park, wake]) {
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(F * dpr);
        cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      river = F * (slim ? 0.588 : 0.598);
      road = F * (slim ? 0.704 : 0.724);
      scene();
      plaza();
      texto();
    }
    function printLogo() {
      cloth.width = 1200;
      cloth.height = 364;
      const a = fabric.createLinearGradient(0, 0, 0, 364);
      [
        [0, '#d1dfea'],
        [0.046, '#fff'],
        [0.41, '#f8ffff'],
        [0.89, '#e0eff4'],
        [1, '#94adb9']
      ].forEach(([x, k]) => a.addColorStop(x, k));
      fabric.fillStyle = a;
      fabric.fillRect(0, 0, 1200, 364);
      fabric.fillStyle = '#023268';
      fabric.fillRect(0, 4, 1200, 11);
      fabric.fillRect(0, 346, 1200, 10);
      fabric.fillStyle = '#06b9b0';
      fabric.fillRect(0, 16, 1200, 6);
      fabric.fillRect(0, 337, 1200, 8);
      fabric.strokeStyle = '#809daa';
      fabric.lineWidth = 2;
      fabric.setLineDash([8, 7]);
      fabric.strokeRect(18, 29, 1154, 301);
      if (logo.complete && logo.naturalWidth) fabric.drawImage(logo, 119, 66, 960, 230);
      else {
        fabric.font = 'bold 205px Arial';
        fabric.fillStyle = '#073265';
        fabric.fillText('BUSKIT', 173, 257);
      }
      for (let n = 0; n < 364; n += 4) {
        fabric.fillStyle = '#3b525609';
        fabric.fillRect(0, n, 1200, 1);
      }
    }

    function trace(pts, col, width) {
      c.beginPath();
      c.moveTo(...pts[0]);
      if (pts.length === 3) c.quadraticCurveTo(...pts[1], ...pts[2]);
      else c.lineTo(...pts[1]);
      c.lineWidth = width;
      c.strokeStyle = col;
      c.stroke();
    }
    function dot(x, y, r, col) {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, PI * 2);
      c.fill();
    }
    const light = document.createElement('canvas');
    light.width = light.height = 48;
    {
      let b = light.getContext('2d'),
        a = b.createRadialGradient(24, 24, 0, 24, 24, 24);
      [
        [0, '#ffffff'],
        [0.085, '#abfffa'],
        [0.2, '#52eee9bf'],
        [0.47, '#11cece58'],
        [1, '#0392cc00']
      ].forEach(([u, v]) => a.addColorStop(u, v));
      b.fillStyle = a;
      b.fillRect(0, 0, 48, 48);
    }
    function shine(x, y, r) {
      c.drawImage(light, x - r, y - r, r * 2, r * 2);
    }
    function flutter(x, y, w, t, slope) {
      const L = w * 0.345,
        A = w * (slim ? 0.92 : 1.034),
        B = (A * 364) / 1200,
        phase = t * 4.65;
      const bx = x - L,
        by = y + L * (0.085 - slope) + sin(phase * 0.65) * B * 0.055;
      const uAmp = slim ? 0.62 : 0.78;
      const fold = (u) =>
        by +
        B *
          (u * (0.095 - slope * 1.8) +
            uAmp * (0.045 * (sin(u * 6.8 - phase) - sin(-phase)) + 0.062 * u * sin(u * 12.2 - phase * 1.25)));
      const deep = (u) => B * (1 + 0.026 * sin(phase - u * 7) - 0.022 * u);
      const ring = max(1, w * 0.0065);
      c.save();
      c.lineCap = 'round';
      let at = fold(0),
        v = deep(0) * 0.46,
        joint = [x - 0.215 * w, by - B * 0.018];
      trace([[x, y], [x - L * 0.32, y + 0.032 * w], joint], '#faead1', max(0.85, w * 0.004));
      for (let side of [-1, 1]) trace([joint, [bx, at + side * v]], '#ffeeda', max(0.85, w * 0.0038));
      trace(
        [
          [bx, at - v * 1.12],
          [bx, at + v * 1.12]
        ],
        '#68869c',
        ring * 2
      );
      trace(
        [
          [bx + ring * 0.3, at - v * 1.12],
          [bx + ring * 0.3, at + v * 1.12]
        ],
        '#eefcfe',
        ring * 0.95
      );
      let slices = Math.max(54, Math.round(A * dpr * 0.46)),
        sw = 1200 / slices,
        dx = A / slices;
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'medium';
      for (let i = slices - 1; i >= 0; i--) {
        let u = (i + 0.5) / slices,
          cy = fold(u),
          dt = deep(u),
          left = bx - (i + 1) * dx,
          top = cy - dt * 0.5;
        let bend = (fold((i + 1) / slices) - fold(i / slices)) / dx;
        c.save();
        c.translate(left, top + bend * dx * 0.5);
        c.transform(1, -bend, 0, 1, 0, 0);
        const pad = i ? Math.min(sw * 0.5, (1.17 * sw) / (dpr * dx)) : 0;
        c.drawImage(cloth, 1200 - (i + 1) * sw, 0, sw + pad, 364, 0, 0, dx * (1 + pad / sw), dt);
        let sha = uAmp * (0.075 * sin(phase - u * 6.8) + 0.076 * u * cos(u * 12.2 - phase * 1.25) - 0.075);
        c.fillStyle = sha < 0 ? 'rgba(9,38,79,' + -sha + ')' : 'rgba(255,255,255,' + sha + ')';
        c.fillRect(0, 0, dx + 0.15 / dpr, dt);
        c.restore();
      }
      for (let z of [at - v, at + v]) {
        dot(bx - ring, z, ring * 1.7, '#e8e8d7');
        dot(bx - ring, z, ring, '#446674');
      }
      c.restore();
    }

    function despegue(t) {
      if (t <= 1.56) return dock;
      let a = unit((t - 1.56) / 3.02),
        b = a * a * (2 - a),
        z = smooth(a, 0, 1);
      const x = mix(dock.x, W * 1.19, b),
        y = mix(dock.y, F * 0.184, z);
      return {
        x,
        y,
        width: dock.width * (1 + 0.15 * sin(PI * a) - 0.54 * b),
        angle: dock.angle - 0.235 * sin(a * PI) + 0.163 * z
      };
    }
    function cruzar(t) {
      let u = t - 4.6,
        arrive = 2.73,
        out = 5.87;
      let a = 0.66,
        velocity = 0.044;
      if (slim) {
        a = 0.725;
        velocity = 0.018;
      }
      const width = len * (0.86 + 0.14 * smooth(u, 1.1, 3.8) - 0.16 * smooth(u, out, 6.97));
      let left = -0.22,
        q;
      if (u < arrive) {
        let b = unit(u / arrive);
        q = a - velocity * (arrive - u) - (a - left - velocity * arrive) * pow(1 - b, 1.8);
      } else if (u < out) q = a + velocity * (u - arrive);
      else {
        let z = (u - out) / 1.48;
        q = a + velocity * (u - arrive) + (0.76 + 0.15 * slim) * z * z;
      }
      const x = q * W;
      const y =
        F *
        ((slim ? 0.353 : 0.319) +
          0.028 * sin(u * 1.91 - 0.55) -
          0.075 * smooth(u, 0, 2.3) +
          0.045 * smooth(u, 2.6, 5.1) -
          0.2 * smooth(u, out + 0.03, out + 1.61));
      const angle = -0.067 + 0.055 * cos(u * 1.91 - 0.55) - 0.22 * smooth(u, out, out + 1.45);
      return { x, y, width, angle };
    }

    function vuelta(t) {
      if (t >= 14.45) return dock;
      let a = unit((t - 11.85) / 2.6),
        j = 1 - pow(1 - a, 1.66);
      return {
        x: mix(-dock.width * 0.61, dock.x, j),
        y: mix(0.48 * F, dock.y, smooth(a, 0, 1)),
        width: dock.width * (0.79 + 0.21 * j),
        angle: mix(0.11, dock.angle, smooth(a, 0.16, 0.89))
      };
    }
    function rastro(t, fn, t0, end) {
      if (t < t0 || t > end) return;
      c.save();
      c.globalCompositeOperation = 'lighter';
      const fade = smooth(t, t0, t0 + 0.52) * (1 - smooth(t, end - 0.91, end));
      let pts = [];
      for (let i = 0; i <= 82; i++) {
        let a = i / 82,
          pose = fn(t - a * 1.1);
        pts.push([pose.x, pose.y]);
      }
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        for (let i = 0; i < pts.length; i++) {
          let a = i / 82,
            [x, y] = pts[i];
          c[i ? 'lineTo' : 'moveTo'](x, y + S * a * (sin((x / W) * 16 + j * 2) * 7 + j * 3));
        }
        c.globalAlpha = fade * (j === 0 ? 0.48 : 0.18);
        c.lineWidth = (j + 1) * 0.97 * S;
        c.strokeStyle = j ? '#24ccdf' : '#c0fff8';
        c.stroke();
      }
      for (let i = 0; i < 161; i++) {
        let a = i / 161,
          [x, y] = pts[(a * 82) | 0];
        c.globalAlpha = (1 - a) * (0.55 + 0.42 * sin(i * 35.221 + t * 9)) * fade;
        shine(
          x + sin(i * 138) * a * S * 24,
          y + cos(i * 27.1) * a * S * 49 + 21 * a * a * S,
          (4 + sin(i * 28) * 2.7) * S
        );
      }
      c.restore();
    }
    let msg,
      bits = [];
    function texto() {
      const fs = min(W * (slim ? 0.091 : 0.076), F * 0.113);
      msg = document.createElement('canvas');
      msg.width = Math.round(W * dpr);
      msg.height = Math.ceil(F * 0.407 * dpr);
      let h = msg.getContext('2d', { willReadFrequently: true });
      h.setTransform(dpr, 0, 0, dpr, 0, 0);
      h.font = '750 ' + fs + 'px "DM Sans",sans-serif';
      h.textAlign = 'center';
      if ('letterSpacing' in h) h.letterSpacing = -fs * 0.045 + 'px';
      let center = F * (slim ? 0.235 : 0.216);
      h.fillStyle = '#f6fffd';
      h.fillText('Desde Gorbea,', W * 0.5, center - 0.188 * fs);
      h.fillStyle = '#69ffeb';
      h.fillText('conectamos Chile.', W * 0.5, center + 0.854 * fs);
      const pixels = h.getImageData(0, 0, msg.width, msg.height).data;
      bits = [];
      seed = 488;
      let step = max(1, Math.round((fs * dpr) / 22));
      for (let y = 0; y < msg.height; y += step)
        for (let x = 0; x < msg.width; x += step) {
          if (pixels[(y * msg.width + x) * 4 + 3] < 98) continue;
          let u = x / msg.width;
          bits.push([x / dpr, y / dpr, 9.05 + u * 2.05 + rand() * 0.54, rand(), rand(), rand()]);
        }
    }
    function mensaje(t) {
      if (t < 9.05) return;
      const show = smooth(t, 11.81, 12.68);
      c.save();
      if (show > 0) {
        c.globalAlpha = show;
        c.shadowColor = '#062944b5';
        c.shadowBlur = 8 * dpr;
        c.drawImage(msg, 0, 0, W, msg.height / dpr);
        c.shadowBlur = 0;
      }
      if (t < 13.19) {
        c.globalCompositeOperation = 'lighter';
        for (let [x, y, start, seed, a, b] of bits) {
          if (t < start) continue;
          let phase = smooth(t, start, start + 1.02 + seed * 0.34);
          let u = 1 - phase,
            r = phase * PI;
          const X = x + u * (0.12 * W * (seed - 0.36)) + 0.066 * W * sin(r * 2) * (a - 0.4);
          const Y = mix((0.32 + 0.054 * (a - 0.5)) * F, y, phase) + sin(r) * 0.24 * F * (b - 0.65);
          c.globalAlpha =
            (0.5 + 0.45 * cos(3.7 * t + seed * 371)) *
            smooth(t, start, start + 0.23) *
            (1 - smooth(t, 12.08, 13.17));
          shine(X, Y, (1.2 + seed * 4) * min(1.25, S + 0.19));
        }
      }
      c.restore();
    }
    function remolque(t, o) {
      const { x, y, width: w, angle: r } = o,
        z = w / 600,
        dx = -244,
        dy = -19;
      const tipX = x + z * (dx * cos(r) - dy * sin(r)),
        tipY = y + z * (dx * sin(r) + dy * cos(r));
      const start = x - w * (slim ? 1.68 : 1.8),
        ty = y + w * (0.05 - r * 0.49);
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 124; i++) {
        const a = (i * 0.149 + t * 0.61) % 1;
        c.globalAlpha = (1 - a) * (0.4 + 0.35 * cos(4 * t + i * 43.82));
        shine(
          start - a * w * 1.12,
          ty + sin(i * 7.7 + t * 2) * w * (0.08 + 0.19 * a) + w * 0.11 * a,
          2 + w * 0.014 * (1 + sin(i * 256))
        );
      }
      c.restore();
      flutter(tipX, tipY, w, t, -r);
    }
    function giro(t, n) {
      const u = max(t - 0.37 - n * 0.13, 0),
        fin = 14.2 - 0.37 - n * 0.13;
      const off = unit((u - fin) / 1.33);
      const cycles = u < 1 ? (u * u) / 2 : min(u, fin) - 0.5 + 1.33 * (off - off * off * 0.5);
      return [cycles * (n === 1 ? 1573 : 1492) + n * 71, smooth(u, 0, 0.89) * (1 - off)];
    }
    function avion(t, pose) {
      const { x, y, width, angle } = pose,
        z = width / 600;
      p.style.transform =
        'translate3d(' +
        x +
        'px,' +
        y +
        'px,0) rotate(' +
        angle +
        'rad) scale(' +
        z +
        ') translate(-300px,-170px)';
      const flying = smooth(t, 1.76, 2.32) * (1 - smooth(t, 12.03, 12.94));
      planePart('tren').setAttribute(
        'transform',
        'translate(0 178) scale(1 ' + max(0.005, 1 - flying) + ') translate(0 -178)'
      );
      planePart('tren').setAttribute('opacity', 1 - flying);
      for (let n = 1; n <= 2; n++) {
        const [rot, rate] = giro(t, n);
        planePart('rotor' + n).setAttribute('transform', 'rotate(' + rot + ')');
        planePart('rotor' + n).setAttribute('opacity', 1 - 0.45 * rate);
      }
      const bank = sin(t * 1.91 - 0.75) * 4.9 * flying;
      planePart('alaCercana').setAttribute('transform', 'rotate(' + bank + ' 354 188)');
      planePart('alaLejana').setAttribute('transform', 'rotate(' + bank + ' 401 150)');
      planePart('luz488').setAttribute('opacity', String(0.09 + 0.91 * pow(max(0, cos(5 * t)), 20)));
    }
    function draw(time) {
      const t = quiet.matches ? 7.88 : time;
      view.style.opacity = quiet.matches
        ? '1'
        : String(smooth(t, 0, 0.45) * (1 - smooth(t, 15.82, duration)));
      let zoom = 1 + (slim ? 0.62 : 0.94) * (1 - smooth(t, 1.05, 3.48));
      camera.style.transformOrigin = slim ? '7% 81%' : '13% 81%';
      camera.style.transform = 'scale(' + zoom + ')';
      c.clearRect(0, 0, W, F);
      ciudad(t);
      brillo(t);
      const pose = t < 4.6 ? despegue(t) : t < 11.85 ? cruzar(t) : vuelta(t);
      rastro(t, despegue, 1.6, 5.71);
      rastro(t, vuelta, 12.02, 14.68);
      mensaje(t);
      if (t >= 4.6 && t < 11.85) remolque(t, pose);
      avion(t, pose);
    }

    function finish() {
      if (signal.aborted) return;
      controls.abort();
      cancelAnimationFrame(request);
      clearTimeout(quietTimer);
      track.pause();
      track.removeAttribute('src');
      track.load();
      view.remove();
      for (const target of covered) target.inert = false;
      message.textContent = '';
      stop = null;
      if (document.activeElement === document.body) origin.focus({ preventScroll: true });
    }
    function tick(now) {
      if (signal.aborted) return;
      // El mismo reloj dirige los motores y la escena. Sin audio se mantiene el recorrido.
      let wall = max(0, (now - startAt) / 1000);
      elapsed = wall;
      if (!track.paused && track.readyState >= 2 && abs(track.currentTime - wall) < 0.7)
        elapsed = track.currentTime;
      if (elapsed >= duration || wall > duration + 0.72) return finish();
      draw(elapsed);
      request = requestAnimationFrame(tick);
    }
    function arrancar() {
      toggle.hidden = quiet.matches;
      toggle.setAttribute('aria-pressed', String(!muted));
      track.muted = muted;
      track.volume = 0.78;
      for (const image of [logo, bus]) {
        image.addEventListener(
          'load',
          () => {
            if (image === logo) printLogo();
            if (quiet.matches) draw(0);
          },
          { signal }
        );
      }
      toggle.addEventListener(
        'click',
        () => {
          muted = !muted;
          track.muted = muted;
          toggle.setAttribute('aria-pressed', String(!muted));
        },
        { signal }
      );
      el('cerrar').addEventListener('click', finish, { signal });
      stage.addEventListener('click', finish, { signal });
      foot.addEventListener(
        'click',
        (e) => {
          if (e.target.closest('a')) finish();
        },
        { signal }
      );
      document.addEventListener(
        'keydown',
        (e) => {
          if (e.key === 'Escape') finish();
        },
        { signal }
      );
      document.addEventListener(
        'visibilitychange',
        () => {
          if (document.hidden) finish();
        },
        { signal }
      );
      window.addEventListener('pagehide', finish, { signal });
      window.addEventListener(
        'scroll',
        () => {
          if (abs(window.scrollY - scrollAtStart) > 12) finish();
        },
        { signal, passive: true }
      );
      let viewportWidth = innerWidth;
      window.addEventListener(
        'resize',
        () => {
          const wide = innerWidth !== viewportWidth;
          viewportWidth = innerWidth;
          if (wide || abs(innerHeight - H) > 2) {
            size();
            draw(elapsed);
          }
        },
        { signal }
      );
      quiet.addEventListener('change', finish, { signal });
      document.body.append(view);
      stop = finish;
      for (const target of covered) target.inert = true;
      message.textContent =
        'El avión 488 despega de la plaza Reinaldo Müller y vuelve a su lugar. Desde Gorbea, conectamos Chile. Presiona Escape para volver.';
      printLogo();
      size();
      draw(0);
      if (quiet.matches) {
        quietTimer = setTimeout(finish, 5000);
        return;
      }
      // La reproducción se solicita dentro del toque, sin cargar la pista en la portada.
      startAt = performance.now();
      track.addEventListener(
        'playing',
        () => {
          const delay = (performance.now() - startAt) / 1000 - track.currentTime;
          if (delay > 0.5 && track.duration > delay && !signal.aborted) track.currentTime += delay;
        },
        { signal, once: true }
      );
      track.play().catch(() => {
        if (!signal.aborted) toggle.hidden = true;
      });
      request = requestAnimationFrame(tick);
    }
    try {
      arrancar();
    } catch (error) {
      finish();
      throw error;
    }
  }
})();
