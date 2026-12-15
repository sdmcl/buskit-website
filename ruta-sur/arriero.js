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
