// El vuelo solo reserva memoria y dibuja mientras la firma de Gorbea está activa.
(() => {
  'use strict';
  const area = document.body.dataset.area || 'transporte';
  // Coordenadas en el lienzo original de cada vehículo. Las ruedas usan
  // [centro X, centro Y, radio de rodadura, radio visible de la llanta].
  const modelos = {
    transporte: {
      archivo: 'perfil-buskit.webp', suelo: 707, escala: 1,
      ruedas: [506, 714, 1657, 1837].map(x => [x, 630, 79, 54]),
      nombre: 'un bus de dos pisos', cierre: 'conectamos destinos.', color: '#69ffeb'
    },
    agro: {
      archivo: 'gorbea-cosechadora.svg', suelo: 650, escala: 0.81,
      ruedas: [[545, 495, 155, 153], [973, 543, 107, 105]],
      marca: [726, 224, 229, 55],
      nombre: 'una cosechadora', cierre: 'sembramos futuro.', color: '#b3fa91'
    },
    comercio: {
      archivo: 'gorbea-camion.svg', suelo: 590, escala: 0.97,
      ruedas: [242, 1095, 1283].map(x => [x, 508, 82, 70]),
      marca: [566, 77, 740, 178],
      nombre: 'un camión BUSKIT', cierre: 'impulsamos tu negocio.', color: '#ffbe7d'
    },
    labs: {
      archivo: 'gorbea-rover.svg', suelo: 530, escala: 0.69,
      ruedas: [189, 604, 1015].map(x => [x, 407, 123, 110]),
      marca: [439, 160, 356, 85],
      nombre: 'un rover que proyecta un cubo violeta', cierre: 'convertimos ideas en código.', color: '#d5baff'
    }
  };
  const modelo = modelos[area];
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const origin = document.querySelector('footer .origin');
  const foot = origin.closest('footer');
  const message = document.getElementById('gorbea-relato');
  const template = document.createElement('template');
  function crearVista() {
    if (!template.content.firstElementChild) {
      template.innerHTML = `
    <div id="gorbea-vuelo">
      <audio id="gorbea-pista" preload="none" src="../assets/gorbea-488.mp3"></audio>
      <img id="gorbea-vehiculo" hidden alt="">
      <img id="gorbea-tela" hidden alt="" src="../assets/buskit-logo.svg">
      <div id="gorbea-diorama">
        <div id="gorbea-camara" aria-hidden="true">
          <canvas id="gorbea-tierra"></canvas>
          <canvas id="gorbea-luz"></canvas>
          <canvas id="gorbea-parque"></canvas>
          <canvas id="gorbea-estela"></canvas>
      <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 600 340" width="1200" height="680" id="avion488">
      <defs>
       <linearGradient id="dural" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#93abc3"/><stop offset=".065" stop-color="#eef9ff"/><stop offset=".2" stop-color="#fff8ef"/><stop offset=".42" stop-color="#d7e1ed"/><stop offset=".49" stop-color="#a9c2d8"/><stop offset=".58" stop-color="#edf9fc"/><stop offset=".65" stop-color="#a7bcd1"/><stop offset=".8" stop-color="#557393"/><stop offset=".92" stop-color="#273955"/><stop offset="1" stop-color="#ecac87"/>
       </linearGradient>
       <linearGradient id="tubo" x1="0" y1="0" x2=".05" y2="1"><stop stop-color="#7991a8"/><stop offset=".15" stop-color="#f7ffff"/><stop offset=".28" stop-color="#f5f7ee"/><stop offset=".47" stop-color="#809db4"/><stop offset=".55" stop-color="#7593ae"/><stop offset=".62" stop-color="#b9d3dd"/><stop offset=".85" stop-color="#304b68"/><stop offset="1" stop-color="#f1b585"/></linearGradient>
       <linearGradient id="pala" x1="0" y1="0" x2="0.18" y2=".95"><stop stop-color="#d2e6f5"/><stop offset=".36" stop-color="#8aa4c1"/><stop offset=".54" stop-color="#c0d0dd"/><stop offset=".95" stop-color="#fbf6e7"/><stop offset="1" stop-color="#6888a6"/></linearGradient>
       <linearGradient id="mar" x1="0" y1="0" x2="1" y2=".6"><stop stop-color="#1e4d90"/><stop offset=".5" stop-color="#3987cc"/><stop offset="1" stop-color="#07396c"/></linearGradient>
       <linearGradient id="cristal488" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#599ab4"/><stop offset=".45" stop-color="#173755"/><stop offset=".62" stop-color="#0b1a33"/><stop offset="1" stop-color="#ae807a"/></linearGradient>
       <radialGradient id="cromo" cx=".3" cy=".26" r=".8"><stop stop-color="#fff"/><stop offset=".35" stop-color="#bbd9f0"/><stop offset=".56" stop-color="#6a849d"/><stop offset=".62" stop-color="#213d54"/><stop offset=".89" stop-color="#9a735f"/><stop offset="1" stop-color="#fff2c9"/></radialGradient>
       <linearGradient id="eje" x1=".08" y1=".1" x2="1" y2=".84"><stop stop-color="#fff8da"/><stop offset=".24" stop-color="#e6f7fe"/><stop offset=".5" stop-color="#7491a9"/><stop offset=".85" stop-color="#33485c"/><stop offset="1" stop-color="#ffd7a9"/></linearGradient>
       <radialGradient id="giro"><stop stop-color="#eaffff" stop-opacity=".19"/><stop offset=".75" stop-color="#deeeff" stop-opacity=".02"/><stop offset=".98" stop-color="#a6e1ff" stop-opacity=".16"/><stop offset="1" stop-color="#f8e3c4" stop-opacity=".38"/></radialGradient>
       <path id="estrella" d="M0-13 3-4 13-4 5 1 8 11 0 5-8 11-5 1-13-4-3-4Z" fill="white"/>
       <g id="deriva">
        <path d="M-9 22C-14 12-18-35-14-51C-11-66 6-71 16-60C31-43 40-11 40 2C39 19 28 33 12 35Q-3 36-9 22Z" fill="url(#dural)" stroke="#435c77" stroke-width="1.7"/>
        <path d="M4-65Q19-68 33-27C40-4 47 24 18 34Q-2 40-7 20L-12-21Q-16-57 4-65Z" fill="url(#mar)"/>
        <path d="M2-64Q0-37 7 33M-9-36L2-38M-9-12L4-13M-7 9L5 9" fill="none" stroke="#c3e5ff" stroke-opacity=".6"/>
        <use xlink:href="#estrella" transform="translate(16 -21) scale(1.1)"/>
        <path d="M-13-53Q-9-68 5-66" fill="none" stroke="#f0fdff" stroke-width="3"/>
       </g>
       <g id="radial">
        <ellipse rx="32" ry="43" fill="url(#eje)" stroke="#abc2d4" stroke-width="1.2"/>
        <ellipse cx="4" rx="26" ry="36" fill="#071628" stroke="#546683" stroke-width="2"/>
        <g transform="translate(4) scale(.71 1)" fill="#364968" stroke="#b4c8d8" stroke-width="1.25">
          <g id="piston"><path d="M-6-12-8-31H8L6-12Z"/><path d="M-8-26H8M-8-22H8M0-30V-11" stroke="#8da5ad" stroke-width="2.5"/></g>
          <use xlink:href="#piston" transform="rotate(40)"/><use xlink:href="#piston" transform="rotate(80)"/><use xlink:href="#piston" transform="rotate(120)"/><use xlink:href="#piston" transform="rotate(160)"/><use xlink:href="#piston" transform="rotate(200)"/><use xlink:href="#piston" transform="rotate(240)"/><use xlink:href="#piston" transform="rotate(280)"/><use xlink:href="#piston" transform="rotate(320)"/>
        </g>
        <path d="M5-12L23-8V8L5 12Q-8 11-7 0T5-12Z" fill="url(#tubo)"/>
       </g>
       <g id="aspas">
         <path id="helice" d="M-4 0C-3-18-17-62-5-85Q0-91 4-85Q12-54 5 0Z" fill="#17293b" stroke="#b7d2e9" stroke-width="1.4"/>
         <path id="punta" d="M-8-77Q-5-89 0-88Q5-88 6-77Z" fill="#ffbb35"/>
         <use xlink:href="#helice" transform="rotate(180)"/><use xlink:href="#punta" transform="rotate(180)"/>
       </g>
       <g id="cabeza"><ellipse rx="12" ry="11" fill="url(#cromo)" stroke="#bcd5ed" stroke-width="1.1"/><path d="M-3-7Q3-9 8-3" fill="none" stroke="white" stroke-width="2.2"/></g>
       <g id="ventana"><rect width="26" height="23" rx="6" fill="#8596a6"/><rect x="2" y="2" width="22" height="19" rx="4" fill="url(#cristal488)" stroke="#eff7ff" stroke-width="1.5"/><path d="M6 5H17L5 12Z" fill="white" opacity=".22"/></g>
      </defs>
      <g id="tren">
       <g fill="#172f46" stroke="#91b1bc" stroke-width="3">
        <path d="M318 216 332 282 347 282 369 206 355 208 339 260 327 212Z"/>
        <path d="M441 171 455 240 463 238 475 167 469 162 457 211 449 162Z"/>
        <path d="M82 141 81 206 91 206 110 144 102 139 89 188 91 139Z"/>
       </g>
       <g id="rueda" transform="translate(338 285) rotate(10)">
         <ellipse cy="1" rx="21" ry="27" fill="#0d192a"/><ellipse cx="5" rx="20" ry="27" fill="#30495c"/>
         <ellipse cx="6" rx="19" ry="25" fill="#102133"/><ellipse cx="9" rx="11" ry="16" fill="url(#tubo)" stroke="#223a53" stroke-width="2"/>
         <ellipse cx="10" rx="6" ry="10" fill="#102234"/><ellipse cx="11" rx="3" ry="6" fill="#afc5cf"/>
       </g>
       <use xlink:href="#rueda" transform="translate(458 234) scale(.8) translate(-338 -285)"/>
       <use xlink:href="#rueda" transform="translate(85 205) scale(.54) translate(-338 -285)"/>
      </g>
      <!-- Ala de estribor y góndola lejana -->
      <g id="alaLejana">
       <path d="M286 136 509 33Q524 29 555 34Q566 37 559 43L434 158Z" fill="url(#pala)" stroke="#47617a" stroke-width="1.5"/>
       <path d="M360 103 505 41 535 41 419 121M467 54 507 66M441 65 481 85" fill="none" stroke="#506688" stroke-width="1.6"/>
       <path d="M555 34Q566 37 559 43L471 124" stroke="#fff4df" stroke-width="4" fill="none"/>
       <path d="M384 116 474 82 505 83 505 149 381 148Z" fill="url(#tubo)"/>
       <use xlink:href="#radial" transform="translate(504 116) scale(.83)"/>
       <g transform="translate(522 116) scale(.48 .83)"><circle r="87" fill="url(#giro)"/><g id="rotor2" transform="rotate(45)"><use xlink:href="#aspas"/></g></g>
       <use xlink:href="#cabeza" transform="translate(523 116) scale(.85)"/>
      </g>
      <path d="M49 136 111 90 161 95 123 145Z" fill="url(#pala)" stroke="#577484"/>
      <use xlink:href="#deriva" transform="translate(104 87) scale(.83)"/>
      <!-- Revestimiento y cabina -->
      <path d="M51 133C135 128 225 93 341 91L392 91Q417 91 437 104L469 127C500 131 555 139 568 155C584 175 553 195 513 203C464 213 356 205 301 192L81 156Q46 151 51 133Z" fill="url(#dural)" stroke="#33465b" stroke-width="1.6"/>
      <path d="M68 138C135 134 251 129 354 131L463 138 446 151Q249 136 66 144Z" fill="url(#mar)"/>
      <path d="M74 147Q303 141 444 155" fill="none" stroke="#31689c" stroke-width="2"/>
      <g stroke="#2a475c" fill="none">
       <path d="M167 116Q159 140 173 169M267 99Q258 155 275 185M357 92Q342 170 367 201M469 128Q449 177 473 207M504 134Q483 169 506 204M535 140Q517 166 537 195M48 141Q142 146 296 168T574 171" opacity=".45"/>
       <path d="M170 116Q162 140 176 169M270 99Q261 155 278 185M360 92Q345 170 370 201M472 128Q452 177 476 207M507 134Q486 169 509 204M538 140Q520 166 540 195M51 144Q142 149 296 171T574 174" stroke-dasharray="1.5 4" stroke-width="1.5" opacity=".75"/>
       <path d="M179 169V123Q179 115 187 114L212 110Q219 109 219 118V176Z" opacity=".46"/>
      </g>
      <path d="M150 122Q273 89 385 93M474 130Q539 137 559 150" fill="none" stroke="#fff6e1" stroke-width="3.5" stroke-linecap="round"/>
      <g transform="translate(186 117) skewY(-3)"><use xlink:href="#ventana" transform="scale(.93 .78)"/><use xlink:href="#ventana" transform="translate(42 -3)"/><use xlink:href="#ventana" transform="translate(84 -4)"/><use xlink:href="#ventana" transform="translate(127 -5)"/></g>
      <path d="M364 128 365 99 392 99 400 130ZM405 131 399 99 413 101 446 133ZM451 133 424 105Q437 109 464 130L463 134Z" fill="url(#cristal488)" stroke="#778fa3" stroke-width="1.6"/>
      <path d="M370 103H385L370 118ZM404 102 418 107 408 117Z" fill="#d3feff" opacity=".55"/>
      <path d="M345 92 348 80 355 80 357 91Z" fill="#b4ccdb"/><path d="M346 81 350 76H354L356 81Z" fill="#ee5442"/>
      <path d="M544 170a7 8 0 1 0 14-1a7 8 0 1 0-14 1M562 168a4.5 6 0 1 0 9-1a4.5 6 0 1 0-9 1" fill="url(#cristal488)" stroke="#e9e2da" stroke-width="1.3"/>
      <text x="133" y="135" transform="rotate(-5 133 135)" font-family="Arial,sans-serif" font-size="16" font-weight="900" fill="#142b43">488</text>
      <path d="M45 133 126 142 62 181 11 177Q2 176 13 166Z" fill="url(#pala)" stroke="#44617e"/>
      <use xlink:href="#deriva" transform="translate(29 174) scale(1.03)"/>
      <!-- Ala de babor -->
      <g id="alaCercana">
       <path d="M311 161 60 263Q45 270 51 277L110 305Q121 309 137 305L438 193 428 184Z" fill="url(#pala)" stroke="#344f71" stroke-width="1.8"/>
       <path d="M52 277 115 301Q123 303 137 298L437 189 439 195 136 308Q121 311 110 307L54 282Z" fill="#344f6b"/>
       <path d="M71 260 149 290 160 293M100 247 179 279M211 202 289 238M258 184 337 222M60 271 269 190" stroke="#576e8f" stroke-width="1.2" fill="none"/>
       <path d="M59 276 125 302 393 202" fill="none" stroke="#fff4da" stroke-width="3"/>
       <g transform="translate(172 250) matrix(1 -.36 .5 .48 0 0)"><circle r="32" fill="#cb3e47"/><circle r="24" fill="white"/><circle r="19" fill="#145092"/><use xlink:href="#estrella" transform="scale(1.18)"/></g>
       <path d="M114 304h12" stroke="#ff5442" stroke-width="5" stroke-linecap="round"/>
      </g>
      <path d="M236 214Q238 198 292 176L364 165Q382 163 395 173L394 247Q374 256 343 248L254 225Q235 222 236 214Z" fill="url(#tubo)" stroke="#475970" stroke-width="1.8"/>
      <path d="M304 174Q271 209 299 237M341 168Q312 208 339 247M355 166Q322 208 356 250" stroke="#4e6a87" stroke-width="2" fill="none"/>
      <path d="M309 173Q276 209 304 238M361 166Q328 208 362 251" fill="none" stroke="#304868" stroke-width="1.3" stroke-dasharray="2 4"/>
      <path d="M248 201Q295 171 377 167" stroke="#fff9e5" stroke-width="3" fill="none"/>
      <use xlink:href="#radial" transform="translate(390 208)"/>
      <g transform="translate(412 208) scale(.59 1)"><circle r="87" fill="url(#giro)"/><g id="rotor1" transform="rotate(-35)"><use xlink:href="#aspas"/></g></g>
      <use xlink:href="#cabeza" transform="translate(412 208)"/>
      <circle id="luz488" cx="351" cy="78" r="5" fill="#ff634d"/>
      </svg>
        </div>
      </div>
      <div id="gorbea-mandos">
        <button type="button" id="gorbea-sonido" aria-label="Sonido del vuelo" aria-pressed="true">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3z"/><path class="on" d="M16 8q4 4 0 8M19 5q7 7 0 14"/><path class="off" d="m16 9 6 6m0-6-6 6"/></svg>
        </button>
        <button type="button" id="gorbea-cerrar" aria-label="Cerrar el vuelo">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></svg>
        </button>
      </div>
    </div>`;
    }
    return template.content.firstElementChild.cloneNode(true);
  }
  let muted = false,
    stop = null;
  origin.addEventListener('click', () => {
    if (stop) stop();
    else start();
  });
  function start() {
    const view = crearVista();
    const el = (id) => view.querySelector('#gorbea-' + id);
    const planePart = (id) => view.querySelector('#' + id);
    const controls = new AbortController();
    const { signal } = controls;
    const scrollAtStart = window.scrollY;
    const covered = [...document.querySelectorAll('body > :is(.skip,.saltar,header,main):not([inert])')];
    const stage = el('diorama'),
      camera = el('camara'),
      sky = el('tierra'),
      park = el('parque'),
      water = el('luz'),
      wake = el('estela'),
      p = planePart('avion488');
    const c = wake.getContext('2d'),
      k = water.getContext('2d'),
      clases = document.documentElement.classList;
    const quiet = clases.contains('pausa') ||
      (media.matches && !clases.contains('animar') && !clases.contains('motion-enabled'));
    const cloth = document.createElement('canvas'),
      fabric = cloth.getContext('2d'),
      logo = el('tela'),
      vehiculo = el('vehiculo'),
      rotulo = area === 'agro' ? new Image() : logo;
    vehiculo.src = '../assets/' + modelo.archivo;
    if (rotulo !== logo) rotulo.src = '../assets/marca.svg';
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
      addText('GORBEA', 0, -51, '800 20px "DM Sans",DM, Arial', '#fff3dc');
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
      const type = '900 ' + fs + 'px "DM Sans",DM,Arial';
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
        '650 ' + size + 'px "DM Sans",DM,sans-serif',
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
    function girarDisco(x, y, radio, angulo) {
      g.save();
      g.translate(x, y);
      g.rotate(angulo);
      g.beginPath();
      g.arc(0, 0, radio, 0, tau);
      g.clip();
      g.drawImage(vehiculo, x - radio, y - radio, 2 * radio, 2 * radio, -radio, -radio, 2 * radio, 2 * radio);
      g.restore();
    }
    function faro(x, y, alcance, color) {
      const base = modelo.suelo;
      path(
        [[x, y - 9], [x, y + 10], [x - alcance, base + 35], [x - alcance, base - 39]],
        gradient(x - alcance, 0, x, 0, [color + '00', color + '99'])
      );
      halo(x - alcance * 0.44, base, alcance * 0.59, color + '69', 0.12);
    }
    function luz(x, y, r, color) {
      halo(x, y, r, color + 'dc');
      oval(x, y, r * 0.12, r * 0.075, '#fffae9');
    }
    function luces(t) {
      g.globalCompositeOperation = 'lighter';
      if (area === 'agro') {
        luz(335, 128, 105, '#ffde94');
        luz(340, 312, 91, '#ffbc62');
        luz(1080, 350, 70, '#ff3824');
        const pulso = pow(0.5 + 0.5 * cos(t * 8), 4);
        halo(395, 70, 37 + 92 * pulso, '#ff960ce0');
        oval(395, 70, 14, 10, '#ffba48');
      } else if (area === 'comercio') {
        luz(50, 420, 125, '#ffe2a6');
        luz(49, 486, 95, '#ffc16d');
        luz(1460, 464, 80, '#fc2915');
        for (const x of [349, 408, 694, 972, 1190, 1410]) halo(x, 402, 29, '#ff9900af');
      } else if (area === 'labs') {
        luz(103, 205, 155, '#7fdaff');
        halo(1095, 203, 75, '#ff3663c8');
        halo(1055, 33, 28 + 37 * (1 + sin(5 * t)), '#ff526eb4');
      } else {
        for (const a of [373, 611, 1058, 1398, 1750, 1966, 2098]) {
          halo(a, 598, 33, '#f59928b4');
          oval(a, 598, 7, 6, '#ffb240');
        }
        halo(2137, 480, 116, '#ff2121b8');
        halo(100, 580, 159, '#ffc16de2');
        halo(120, 640, 125, '#ffca6fe3');
        oval(94, 571, 22, 9, '#ffffa8');
      }
    }
    // El proyector viaja sobre el chasis. Vista ortográfica del cubo de Labs,
    // con las caras visibles y sus divisiones calculadas en cada fotograma.
    function holograma(t, trip) {
      const altura = smooth(trip, 0.09, 0.22) * (1 - smooth(trip, 0.79, 0.9));
      if (!altura) return;
      g.save();
      g.translate(610, 102);
      const y = (-345 + 20 * sin(3.4 * t)) * altura;
      g.globalCompositeOperation = 'lighter';
      halo(0, 0, 207, '#ac55ffe0', 0.27);
      halo(0, y, 380 * altura, '#8a40ffb4');
      path(
        [[-92, 0], [-170, y], [170, y], [92, 0]],
        gradient(0, 0, 0, y, ['#d491ffd4', '#8946fd10'])
      );
      for (let i = 0; i < 33; i++) {
        const a = (t * 0.72 + i * 0.377) % 1;
        const x = (72 + 185 * a) * sin(i * 42.4 + 0.35 * t);
        oval(x, y * a * 1.48, 5, 6, '#af92ffb0');
      }
      g.translate(0, y);
      g.scale(altura, altura);
      g.rotate(0.085 * sin(t * 1.5));
      g.globalCompositeOperation = 'source-over';
      const giro = t * 0.83 + 0.78, a = cos(giro), b = sin(giro), tilt = 0.39 + 0.07 * sin(t * 2);
      const proyectar = (x, y, z) => [
        141 * (x * a + z * b),
        141 * (y * cos(tilt) + (z * a - x * b) * sin(tilt))
      ];
      const cara = (pt, color) => {
        path([pt(-1,-1), pt(1,-1), pt(1,1), pt(-1,1), pt(-1,-1)], color, '#f0d5ff', 9);
        for (const i of [-1 / 3, 1 / 3]) {
          line(...pt(-1,i), ...pt(1,i), '#ddadff', 6);
          line(...pt(i,-1), ...pt(i,1), '#ddadff', 6);
        }
      };
      g.lineJoin = 'round';
      cara((x, z) => proyectar(x, -1, z), '#be82ffee');
      cara((x, y) => proyectar(x, y, Math.sign(a)), '#8830e8ec');
      cara((z, y) => proyectar(-Math.sign(b), y, z), '#5013b0ea');
      g.globalCompositeOperation = 'lighter';
      halo(...proyectar(Math.sign(b), -1, Math.sign(a)), 92, '#edbbffbb');
      g.restore();
    }
    function recorrido(t) {
      const trip = unit((t - (slim ? 4.69 : 4.14)) / (slim ? 8.01 : 8.65));
      if (!trip || trip >= 1 || !vehiculo.naturalWidth) return;
      const ancho = vehiculo.naturalWidth;
      const natural = min(W * (slim ? 0.439 : 0.228), F * 0.47) * modelo.escala;
      // En la versión estática encuadrar el vehículo entre los dos árboles.
      const w = quiet && slim ? min(natural, W * 0.345) : natural;
      const u = w / ancho;
      const distancia = quiet && slim ? 0.308 * W + w / 2 : trip * (W + w);
      g.save();
      g.translate(W - distancia, road - modelo.suelo * u);
      g.scale(u, u);
      oval(ancho / 2, modelo.suelo + 3, ancho * 0.48, ancho * 0.017, '#00141e90');
      if (area === 'transporte') {
        path(
          [[53, 531], [124, 624], [-618, 765], [-597, 654]],
          gradient(-600, 0, 80, 0, ['#ffc77100', '#ffda8c8f'])
        );
        halo(-54, 730, 500, '#ffae535f', 0.158);
      } else if (area === 'agro') faro(335, 128, 990, '#ffc060');
      else if (area === 'comercio') faro(50, 420, 522, '#ffd482');
      else faro(103, 205, 615, '#91ccff');

      g.drawImage(vehiculo, 0, 0);
      if (modelo.marca && rotulo.naturalWidth) g.drawImage(rotulo, ...modelo.marca);
      for (const [x, y, radio, recorte] of modelo.ruedas) {
        girarDisco(x, y, recorte, -distancia / (u * radio));
      }
      if (area === 'agro') girarDisco(134, 426, 106, -2.25 * t);
      if (area === 'labs') holograma(t, trip);
      luces(t);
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
      let fs = min(W * (slim ? 0.091 : 0.076), F * 0.113);
      msg = document.createElement('canvas');
      msg.width = Math.round(W * dpr);
      msg.height = Math.ceil(F * 0.407 * dpr);
      let h = msg.getContext('2d', { willReadFrequently: true });
      h.setTransform(dpr, 0, 0, dpr, 0, 0);
      const tipografia = () => {
        h.font = '750 ' + fs + 'px "DM Sans",DM,sans-serif';
        if ('letterSpacing' in h) h.letterSpacing = -fs * 0.045 + 'px';
      };
      tipografia();
      const ancho = h.measureText(modelo.cierre).width;
      if (ancho > W * 0.91) {
        fs *= W * 0.91 / ancho;
        tipografia();
      }
      h.textAlign = 'center';
      const center = F * (slim ? 0.235 : 0.216);
      h.fillStyle = '#f6fffd';
      h.fillText('Desde Gorbea,', W * 0.5, center - 0.188 * fs);
      h.fillStyle = modelo.color;
      h.fillText(modelo.cierre, W * 0.5, center + 0.854 * fs);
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
      const t = quiet ? (slim ? 7.4 : 7.68) : time;
      view.style.opacity = quiet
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
      toggle.hidden = quiet;
      toggle.setAttribute('aria-pressed', String(!muted));
      track.muted = muted;
      track.volume = 0.78;
      for (const image of new Set([logo, vehiculo, rotulo])) {
        image.addEventListener(
          'load',
          () => {
            if (image === logo) printLogo();
            if (quiet) draw(0);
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
      media.addEventListener('change', finish, { signal });
      document.body.append(view);
      stop = finish;
      for (const target of covered) target.inert = true;
      message.textContent =
        'El avión 488 despega de la plaza Reinaldo Müller y vuelve a su lugar. Por el puente pasa ' +
        modelo.nombre + '. Desde Gorbea, ' + modelo.cierre + ' Presiona Escape para volver.';
      printLogo();
      size();
      draw(0);
      if (quiet) {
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
