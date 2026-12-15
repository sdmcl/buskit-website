(() => {
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('.particles');
  const ctx = canvas.getContext('2d');
  const lights = hero.querySelector('.starlight');
  const backdrop = lights.getContext('2d');
  if (!ctx || !backdrop || !window.Path2D) return;

  const motion = hero.querySelector('.motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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
