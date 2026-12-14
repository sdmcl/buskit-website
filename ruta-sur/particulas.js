(() => {
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('.particles');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.Path2D) return;

  const motion = hero.querySelector('.motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 46rem)');
  const tour = document.querySelector('.tour');

  // Trazados en coordenadas originales. La carrocería tapa la estela de la ruta.
  // Los puntos de luz del primer plano recorren la silueta y sus detalles interiores.
  const layers = [
    {
      body: 'M1084 670Q1073 589 1100 490Q1112 438 1129 410Q1144 383 1203 378L1520 346L1585 349Q1605 349 1607 373Q1612 427 1606 526L1572 550Q1562 577 1547 571Q1530 592 1517 577L1395 630Q1376 673 1346 650Q1328 688 1303 671L1231 692Q1159 687 1084 670Z',
      lines: 'M1128 411Q1178 426 1264 416L1606 361M1098 494Q1174 513 1244 503L1598 407Q1608 404 1606 367M1084 594Q1156 626 1235 602Q1238 510 1265 421Q1272 391 1327 390L1591 354M1081 626Q1126 704 1259 629M1258 668L1300 591L1606 480M1307 560L1350 473Q1383 451 1594 409M1326 521L1556 459',
      wheels: [[1324,638,17,31],[1372,616,15,27],[1536,549,10,21],[1560,541,9,20]],
      beam: [1050,1620],
      road: 'M1610 522C1468 586 1355 647 1160 694C973 732 938 830 744 830S428 743 208 913',
      near: 'M1609 522C1393 629 1290 662 1152 689C991 716 916 667 760 859'
    },
    {
      body: 'M936 708Q925 573 961 489Q972 449 1027 444L1346 416L1424 419Q1448 419 1451 455L1455 608L1422 626Q1417 652 1398 640Q1387 663 1369 647L1237 685Q1223 715 1194 697Q1182 727 1158 718L1083 729Q998 729 936 708Z',
      lines: 'M970 468L1106 469L1446 427M945 547Q1012 564 1086 555L1141 516L1100 526M936 632Q1003 662 1085 645Q1081 534 1107 470Q1116 447 1168 451L1432 422M936 672Q1000 731 1109 663M1106 705L1142 638L1452 559M1151 610L1191 526Q1262 502 1447 477M1170 569L1406 528',
      wheels: [[1170,688,15,24],[1217,671,13,23],[1384,623,9,19],[1410,616,9,18]],
      beam: [916,1475],
      road: 'M1455 583C1268 647 1151 691 1003 731C843 769 813 855 652 844S362 709 164 920',
      near: 'M1455 583C1253 658 1168 681 1007 724C817 768 772 678 590 896'
    },
    {
      body: 'M1063 690Q1052 515 1107 391Q1120 356 1247 348L1338 347L1730 409Q1747 411 1749 464L1753 644L1707 659Q1698 686 1674 675Q1658 693 1635 672L1450 689Q1439 716 1390 701Q1370 728 1339 704L1212 702L1063 690Z',
      lines: 'M1109 389L1271 377L1746 420M1074 480Q1156 494 1249 475L1265 439L1320 438M1065 594Q1163 610 1245 594Q1248 458 1275 378Q1285 348 1349 368L1743 418M1061 637Q1118 706 1279 622M1280 674L1326 595L1754 580M1335 566L1385 466Q1444 447 1746 479M1364 519L1688 528',
      wheels: [[1361,671,20,34],[1422,662,19,34],[1657,642,11,25],[1693,633,12,25]],
      beam: [1040,1760],
      road: 'M1775 642C1480 670 1311 704 1148 706C971 715 821 836 680 821S363 736 160 898',
      near: 'M1767 641C1490 673 1333 697 1145 704C965 705 880 685 688 885'
    }
  ];

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  function sample(d, step) {
    path.setAttribute('d', d);
    const length = path.getTotalLength();
    const points = [];
    for (let distance = 0; distance < length; distance += step) {
      const { x, y } = path.getPointAtLength(distance);
      points.push({ x, y });
    }
    return points;
  }

  // Se muestrean los vectores una vez por escena, nunca durante el dibujo.
  function prepare(index) {
    const layer = layers[index];
    if (layer.mask) return layer;
    layer.image = hero.querySelectorAll('.scene img')[index];
    layer.mask = new Path2D(layer.body);
    layer.edges = sample(layer.body + layer.lines, 2.6);
    for (const [cx, cy, rx, ry] of layer.wheels) {
      for (let angle = 0; angle < Math.PI * 2; angle += .115) {
        layer.edges.push({ x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) });
      }
    }
    const curve = hero.querySelectorAll('.trace path')[index].getAttribute('d');
    layer.hills = sample(curve, 1);
    layer.asphalt = sample(layer.road, 1);
    layer.small = sample(layer.near, 1);
    return layer;
  }

  // Semilla estable para que no haya saltos al pausar, volver o redimensionar.
  let seed = 29;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const dust = Array.from({ length: 940 }, () => ({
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

  function spark(x, y, radius, alpha) {
    if (alpha < .015) return;
    ctx.globalAlpha = Math.min(alpha, 1);
    ctx.drawImage(glow, x - radius, y - radius, 2 * radius, 2 * radius);
  }

  function traceRoad(points, time, distant) {
    const rows = distant ? 5 : 23;
    const columns = mobile.matches ? 122 : 213;
    const drift = time * (distant ? .12 : .055);
    for (let i = 0; i < columns; i++) {
      const u = (i / columns + drift) % 1;
      const { x, y } = points[Math.floor(u * points.length)];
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
        spark(x + dx, y + dy, (1.45 + depth * 2.3) * (mobile.matches ? 1.48 : 1), brightness);
      }
    }
    for (const point of dust) {
      const u = (point.u + drift * (.4 + .65 * point.size)) % 1;
      const { x, y } = points[Math.floor(u * points.length)];
      const s = point.phase + time;
      const reach = (distant ? 35 : 166) * (.36 + u);
      const fade = Math.min(1, u * 12, (1 - u) * 10);
      spark(x + Math.cos(s) * reach * .15, y + point.spread * reach + 9 * Math.sin(s),
        1.5 + point.size * point.size * 5, fade * (.44 + .33 * Math.sin(s)));
    }
  }

  function drawCoach(layer, time) {
    // El recorte deja la fotografía intacta y evita que la carretera atraviese el bus.
    ctx.save();
    ctx.clip(layer.mask);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const [left, right] = layer.beam;
    const scan = right + 170 - (right - left + 340) * (time % 16 - .3) / 3.7;
    if (scan > left - 170 && scan < right + 170) {
      const band = ctx.createLinearGradient(scan - 150, 0, scan + 150, 0);
      band.addColorStop(0, '#06203300');
      band.addColorStop(.48, '#012839bd');
      band.addColorStop(.57, '#033f51ce');
      band.addColorStop(1, '#00384a00');
      ctx.fillStyle = band;
      ctx.globalAlpha = 1;
      ctx.fillRect(left, 310, right - left, 440);
      ctx.fillStyle = '#70fff0';
      for (let x = left; x < right; x += 5) {
        const strength = 1 - Math.abs(x - scan) / 134;
        if (strength <= 0) continue;
        for (let y = 320; y <= 730; y += 5) {
          ctx.globalAlpha = strength * (.4 + .31 * Math.sin(y * .7 + x * 6 + time));
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }
    }
    ctx.restore();
    for (let i = 0; i < layer.edges.length; i++) {
      const { x, y } = layer.edges[i];
      const energy = Math.max(0, 1 - Math.abs(x - scan) / 165);
      const scatter = energy * energy * Math.sin(i * 1.32);
      const twinkle = Math.sin(time * 1.3 + i * .023);
      spark(x + scatter * 1.7, y - scatter * 2.5, 1.9 + energy * 3.3, .09 + .09 * twinkle + energy);
      if (energy > 0 && i % 3 === 0) {
        spark(x + scatter * 62, y + Math.cos(i) * energy * 49, 4, energy * .8);
      }
    }
  }

  let layer, elapsed = 0, last = 0, frame = 0, visible = true;
  let paused = reduced.matches;
  function draw() {
    const time = elapsed / 1000;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    traceRoad(layer.hills, time, true);
    traceRoad(mobile.matches ? layer.small : layer.asphalt, time, false);
    drawCoach(layer, time);
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < 32) return;
    elapsed += Math.min(66, now - last);
    last = now;
    draw();
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = performance.now();
    if (visible && !paused && !document.hidden && !tour.open) frame = requestAnimationFrame(tick);
    motion.classList.toggle('paused', paused);
    motion.title = paused ? 'Activar partículas' : 'Pausar partículas';
    motion.setAttribute('aria-label', motion.title);
  }
  function changePhoto() {
    layer = prepare(Number(hero.dataset.photo || 0));
    canvas.width = Number(layer.image.getAttribute('width'));
    canvas.height = Number(layer.image.getAttribute('height'));
    // La misma silueta delimita la zona táctil en cada paisaje.
    const target = hero.querySelector('.coach-link svg');
    target.setAttribute('viewBox', '0 0 ' + canvas.width + ' ' + canvas.height);
    target.querySelector('path').setAttribute('d', layer.body);
    elapsed = paused ? 5000 : 0;
    draw();
    sync();
  }
  new MutationObserver(changePhoto).observe(hero, { attributes: true, attributeFilter: ['data-photo'] });
  new MutationObserver(sync).observe(tour, { attributes: true, attributeFilter: ['open'] });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(hero);
  mobile.addEventListener('change', draw);
  reduced.addEventListener('change', () => { paused = reduced.matches; changePhoto(); });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('click', () => {
    paused = !paused;
    if (!paused && reduced.matches && elapsed === 5000) elapsed = 0;
    sync();
  });
  motion.hidden = false;
  changePhoto();
})();
