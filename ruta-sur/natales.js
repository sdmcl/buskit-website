// La sombra y las articulaciones se proyectan desde las coordenadas del recorte (480 × 720).
function createNatales(ctx, invalidate) {
  const estancia = createEstancia(ctx);
  const aurora = createAurora(ctx);
  const natalio = new Image();
  natalio.onload = invalidate;
  natalio.src = 'assets/natalio.webp';

  const head = new Path2D('M145 0H330V179Q262 202 200 184L145 122Z');
  const arm = new Path2D('M0 125H140L154 256Q168 306 136 323L0 335Z');
  const body = new Path2D('M82 283L135 254L176 196L205 180H320L480 194V720H90Z');

  function joint(shape, x, y, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.translate(-x, -y);
    ctx.clip(shape);
    ctx.drawImage(natalio, 0, 0);
    ctx.restore();
  }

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

  return function natales(time, framing) {
    estancia(time, framing);
    aurora(time);
    if (!natalio.naturalWidth) return;
    // La posición de los cascos sigue el borde inclinado del camino.
    const x = Math.min(1710, framing.right - 56);
    const y = 664 + (1710 - x) * .38;
    const scale = .34;
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.translate(-245, -709);
    shadow(265, 708, 210, 22);
    shadow(180, 707, 44, 9);
    shadow(298, 707, 49, 10);

    const greeting = Math.sin(Math.PI * Math.min(1, time / 9.7)) ** 2;
    const wave = .09 + (.07 + .24 * greeting) * Math.sin(5.6 * time);
    const tilt = .085 * Math.sin(time * 1.65) - .045 * greeting;
    joint(body, 0, 0, 0);
    joint(head, 256, 184, tilt);
    joint(arm, 122, 287, wave);
  };
}
