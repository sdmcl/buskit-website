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
