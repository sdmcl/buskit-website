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
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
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
