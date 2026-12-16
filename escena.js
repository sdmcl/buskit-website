'use strict'
// Las posiciones se calculan respecto del área visual, incluso cuando el texto ocupa otra fila.
function crearEscenario(){
  const principal=document.getElementById('escenario')
  const superficie=document.querySelector('.portada')
  const rubro=Number(superficie.dataset.sector||0)
  const sitio=document.querySelector('.ancla')
  const ctx=principal.getContext('2d',{alpha:false})
  const volumen=document.createElement('canvas')
  let solido=null
  try{if(!rubro||rubro===4)solido=crearVolumen(volumen)}catch(e){console.warn('Vista 3D de reserva activa',e)}
  const cuadros=['lago','ruta-santiago','agro','comercio','labs','insignia','cubo','santiago','local']
  const fotos=cuadros.map((key,i)=>{
    if(rubro&&i!==rubro&&!(rubro===3&&i===8)&&!(rubro===4&&i===6))return null
    const img=new Image()
    img.fetchPriority=i===rubro||i===5?'high':'auto'
    img.onload=()=>{sucio=true}
    img.src=(rubro?'../':'')+'assets/'+key+'.webp'
    return img
  })
  const PI=Math.PI, vuelta=2*PI, {min,max,cos,sin,pow,abs,sqrt}=Math
  const limitar=(n,l=0,r=1)=>min(r,max(l,n))
  const suave=t=>{t=limitar(t);return t*t*(3-2*t)}
  const listo=img=>!!(img&&img.complete&&img.naturalWidth)
  let semilla=24810869
  function azar(){semilla=(Math.imul(1664525,semilla)+1013904223)>>>0;return semilla/4294967296}
  const puntos=Array.from({length:1650},()=>[azar(),azar(),azar(),azar(),azar()])
  const sprites=new Map()
  function halo(rgb){
    if(!sprites.has(rgb)){
      const c=document.createElement('canvas');c.width=c.height=150
      const g=c.getContext('2d'), col=g.createRadialGradient(75,75,0,75,75,75)
      for(const [k,o] of [[0,.98],[.11,.82],[.24,.58],[.5,.23],[.77,.047],[1,0]])col.addColorStop(k,'rgba('+rgb+','+o+')')
      g.fillStyle=col;g.fillRect(0,0,150,150)
      sprites.set(rgb,c)
    }
    return sprites.get(rgb)
  }
  function luz(x,y,rx,ry,rgb,alpha){
    ctx.globalAlpha=limitar(alpha)
    ctx.drawImage(halo(rgb),x-rx,y-ry,rx*2,ry*2)
    ctx.globalAlpha=1
  }
  function linea(x,y,X,Y,color,width,opacity=1){
    ctx.beginPath();ctx.strokeStyle=color;ctx.globalAlpha=limitar(opacity);ctx.lineWidth=width
    ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();ctx.globalAlpha=1
  }
  function elipse(x,y,r,q,color,a=1){
    ctx.globalAlpha=limitar(a);ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,r,q,0,0,vuelta);ctx.fill();ctx.globalAlpha=1
  }
  function chispa(x,y,r,rgb,a=1){
    luz(x,y,r*7,r*7,rgb,.42*a)
    luz(x,y,r*2.1,r*2.1,rgb,.85*a)
    ctx.fillStyle='rgba(218,255,255,'+limitar(.96*a)+')';ctx.fillRect(x-r*.48,y-r*.48,r,r)
  }
  let w=0,h=0,dpr=1,escala=1,ax,ay,aw,ah,celular,suelo,alto
  let sucio=true,cargado=false,reloj=0,escena=0,efecto=-10,instante=-1
  let origenEscena=0,px,py,sz,antigua=null,tiempoCambio=-5
  function medir(){
    const r=principal.getBoundingClientRect(),s=sitio.getBoundingClientRect()
    w=r.width;h=r.height
    ax=s.x-r.x+s.width/2;ay=s.y-r.y+s.height/2;aw=s.width;ah=s.height
    celular=s.width>w*.68
    suelo=s.bottom-r.y
    superficie.style.setProperty("--suelo",suelo+"px")
    alto=s.top-r.y
    superficie.style.setProperty("--tope",alto+"px")
    dpr=min(devicePixelRatio||1,celular?2:1.5,Math.sqrt(2780000/(w*h)))*escala
    principal.width=Math.ceil(w*dpr);principal.height=Math.ceil(h*dpr)
    principal.style.height='100%'
    ctx.setTransform(dpr,0,0,dpr,0,0)
    sucio=true
    if(antigua&&(antigua.width!==principal.width||antigua.height!==principal.height))antigua=null
  }
  const observador=new ResizeObserver(medir)
  observador.observe(sitio);observador.observe(principal)
  volumen.addEventListener('superficie',()=>{sucio=true})
  volumen.addEventListener('webglcontextlost',e=>{e.preventDefault();sucio=true})
  volumen.addEventListener('webglcontextrestored',()=>{try{solido=crearVolumen(volumen)}catch{solido=null} sucio=true})
  medir()
  function sueloEscena(img,x,y,width,height){
    ctx.fillStyle='#021321';ctx.fillRect(0,0,w,h)
    if(!listo(img))return
    ctx.drawImage(img,x,y,width,height)
    // Las sombras de los extremos continúan el cielo en pantallas altas.
    function fade(a,b,flip){
      const g=ctx.createLinearGradient(0,a,0,b)
      g.addColorStop(0,flip?'#02132100':'#021321')
      g.addColorStop(1,flip?'#021321':'#02132100')
      ctx.fillStyle=g;ctx.fillRect(0,a-1,w,b-a+2)
    }
    if(y>0)fade(y,y+height*(celular?.215:.104),false)
    if(y+height<h)fade(y+height*(celular?.79:.86),y+height,true)
    if(x>0){
      const g=ctx.createLinearGradient(x,0,x+width*.23,0);g.addColorStop(0,'#021321');g.addColorStop(1,'#02132100')
      ctx.fillStyle=g;ctx.fillRect(x-2,0,width*.24,h)
    }
    if(x+width<w-.25){
      const g=ctx.createLinearGradient(x+width*.91,0,x+width,0);g.addColorStop(0,'#02132100');g.addColorStop(1,'#021321')
      ctx.fillStyle=g;ctx.fillRect(x+width*.91,0,width*.10,h)
    }
  }
  function volumen3D(t,k,x,y,size,spin=0){
    const pixels=Math.round(limitar(size*dpr*1.68,240,cellLimit()))
    function cellLimit(){return celular?670:940}
    const objeto=(solido&&solido(t,k,pixels,spin))?volumen:fotos[5+k]
    if(objeto!==volumen&&!listo(objeto))return null
    ctx.drawImage(objeto,x-size*.5,y-size*.5,size,size)
    return objeto
  }
  const reflejo=document.createElement('canvas')
  reflejo.width=320;reflejo.height=176
  const agua=reflejo.getContext('2d')
  function duplicar(obj,t,x,y,s){
    if(!obj)return
    agua.clearRect(0,0,320,176)
    agua.save();agua.translate(0,176);agua.scale(1,-1)
    agua.drawImage(obj,0,-133,320,320);agua.restore()
    ctx.save();ctx.globalCompositeOperation='screen'
    for(let i=0;i<74;i++){
      const r=i/74,f=1-r
      const disp=(sin(i*4.2+t*2.6)*.019+cos(i*1.98+t*1.1)*.023+sin(i*29)*.037)
      const shift=disp*(.36+r)
      ctx.globalAlpha=f*(.27+.16*sin(i*2.34-t*2.1))
      ctx.drawImage(reflejo,0,limitar(37+117*r+disp*58,0,172),320,2,x+s*(-.5+shift),y+s*r*.3,s,s*.0043+.6)
    }
    ctx.restore()
  }
  function astro(t,sz){
    ctx.save();ctx.globalCompositeOperation='lighter'
    for(let i=0;i<160;i++){
      const [u,v,ph,p,q]=puntos[i]
      const x=w*u,y=(celular?alto:0)+v*(celular?ah*.42:ay*.77)
      const l=.54+sin(t*(.8+ph*.97)+p*7)*.43
      if(q>.95)chispa(x,y,sz*.003,'132,223,254',l*.63)
      else {ctx.fillStyle='rgba(190,233,255,'+l*.52+')';ctx.fillRect(x,y,.66+q,.66+q)}
    }
    ctx.restore()
  }
  // Muestreo de los dos trazos vectoriales para conservar la silueta cuando se separa.
  const nubeB=[]
  function prepararB(){
    if(nubeB.length)return
    const mascara=document.createElement('canvas')
    mascara.width=mascara.height=600
    const c=mascara.getContext('2d',{willReadFrequently:true})
    for(const [trazo,x,y] of monograma){
      c.setTransform(1,0,0,1,x,y)
      c.fill(new Path2D(trazo))
    }
    const a=c.getImageData(0,0,600,600).data
    for(let y=97;y<505;y+=5.2)for(let x=57;x<543;x+=5.2){
      const u=x+azar()*4.9,v=y+azar()*4.9
      if(a[(Math.floor(u)+Math.floor(v)*600)*4+3]>127)
        nubeB.push([u/600-.5,.5-v/600,.084-.17*azar()**4,azar(),azar(),azar()])
    }
  }
  function fragmentos(t,spin,x,y,s){
    prepararB()
    const k=sin(spin*PI),disp=k*k
    const yaw=-.47+.155*sin(t*.61)+spin*vuelta,pitch=-.106+.074*sin(t*.86),roll=-.041+.029*cos(t*.57)
    const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cl=cos(roll),sl=sin(roll)
    ctx.save()
    ctx.globalCompositeOperation='lighter'
    const tonos=['#5befe1','#11989d','#87feef','#5feeff','#3896ff','#ffffff']
    for(const [u,v,z,a,b,f] of nubeB){
      const fase=a*vuelta+spin*(b*3+1)
      const r=(.18+f**2*.64)*disp
      const X=u+cos(fase)*r, Y=v+sin(fase)*.67*r, Z=z+(b-.5)*1.27*disp
      const py=Y*cp-Z*sp,pz=Z*cp+Y*sp,px=X*cy+pz*sy,depth=pz*cy-X*sy
      const size=s*2.48/(2.48-depth)
      const rx=x+(px*cl-py*sl)*size,ry=y-(px*sl+py*cl)*size
      const d=size*(.0014+a*.0048)*(.65+.65*k)
      ctx.globalAlpha=limitar((.21+.72*b)*k*1.86)
      ctx.fillStyle=tonos[Math.floor(6*b)]
      ctx.fillRect(rx,ry,d,d)
    }
    luz(x,y,.42*s,.34*s,'29,222,248',disp*.28)
    ctx.restore()
  }
  // Las fibras rodean la insignia por delante y por detrás con distinta profundidad.
  function lazo(t,x,y,s,frente){
    ctx.save()
    ctx.globalCompositeOperation='lighter'
    ctx.lineCap='round'
    const turquesa='31,208,223'
    const amplitud=frente?.037:.089
    function pos(u,n){
      const k=(u*2.25-1.29)
      const z=sin(u*5.2+n*.7+t*.4)*.09
      const X=x+s*k
      const curva=frente?.339-.124*sin(k*3.75-.24)-.042*cos(k*5.1)-.11*k:.067-.135*cos(k*3.25-.2)-.11*k
      const oscilacion=sin(u*11+t*.58+z)*.025
      const giro=sin(u*9.35+t*.56+.45+n*.9)
      const Y=y+s*(curva+oscilacion+n*amplitud*giro)
      const a=suave((X-(celular?-.09:.32)*w)/(.22*w))*suave(u*4.8)
      return [X,Y,a,z]
    }
    const grad=ctx.createLinearGradient(x-s*1.29,0,x+s*.96,0)
    grad.addColorStop(0,'#11e0ec00');grad.addColorStop(.26,'#27e7f87a');grad.addColorStop(.63,'#35ecee');grad.addColorStop(.92,'#148aff')
    for(let j=-2;j<13;j++){
      const n=j<0?.04:(j-5)*.16
      ctx.strokeStyle=grad
      ctx.globalAlpha=j<0?.064:(j===5?.77:.19+sin(3.6*j)*.083)
      ctx.lineWidth=j<0?s*(j===-2?.034:.012):max(.48,s*(j===5?.003:.0013))
      ctx.beginPath()
      for(let a=0;a<=112;a++){
        const u=a/112
        const [X,Y]=pos(u,n)
        if(a===0)ctx.moveTo(X,Y);else ctx.lineTo(X,Y)
      }
      ctx.stroke()
    }
    ctx.fillStyle='#4deada'
    for(let j=0;j<850;j++){
      const [u,v,p,b,f]=puntos[j+45]
      const jn=(f*2-1)*(1+v*v*1.2)
      const [X,Y,a,z]=pos((u+t*(.064+p*.055))%1,jn)
      if(X<0||X>w||a<=0)continue
      const Y2=Y+s*(b-.5)*(.014+.128*v**4)
      const alpha=a*(.22+.78*sqsin(t*(.53+b)+p*7))*(.79-.36*v)
      const r=s*(.0012+.0038*b*b+z*.006)
      if(j%19===0)chispa(X,Y2,r*1.2,turquesa,alpha)
      else{
        ctx.globalAlpha=alpha
        ctx.fillStyle=j%8===0?'#c9fcfc':j%3===0?'#44b3ff':'#39efea'
        ctx.fillRect(X,Y2,r,r)
      }
    }
    for(let j=0;j<6;j++){
      const u=(t*.137+j*.1667)%1,[X,Y,a]=pos(u,(j-2)*.25)
      const vel=a*sqsin(u*PI)
      ctx.globalAlpha=1
      luz(X,Y,s*.080,s*.018,turquesa,vel*.32)
      chispa(X,Y,s*.005,'77,240,251',vel)
    }
    ctx.restore()
  }
  const sqsin=x=>sin(x)**2
  function inicio(t,spin){
    const s=min(aw*(celular?.74:.828),ah*(celular?1.04:.936),w*.77)
    const x=ax+(celular?0:-w*.005)
    const y=ay+s*(-.028+.014*sin(t*1.1))
    const base=ay+s*.414
    const ww=max(w*1.24,s*2.80,base*2.75)
    const hh=ww*856/1837
    const left=celular?x-.655*ww:-.026*w+.005*w*sin(t*.22)
    sueloEscena(fotos[0],left,base-hh*.667,ww,hh)
    astro(t,s)
    ctx.save();ctx.globalCompositeOperation='screen'
    luz(x,y,s*.8,s*.68,'0,158,204',.23)
    luz(x-.11*s,y+.095*s,s*.47,s*.36,'15,228,227',.18)
    luz(x,base,s*.48,s*.059,'20,232,228',.42)
    for(let i=0;i<80;i++){
      const [u,v,b,a,p]=puntos[i]
      const xx=x+(u-.5)*s*.94,yy=base+s*(v*v*.25+.004)
      linea(xx,yy,xx+s*(.015+.042*a),yy,'#53fdea',.7+b, (.21+.18*sin(t*1.7+v*23+p*4))*(1-v)*(1-abs(u-.5)*2))
    }
    ctx.restore()
    lazo(t,x,y,s,false)
    ctx.save();ctx.globalCompositeOperation='lighter'
    for(let i=910;i<1340;i++){
      const [a,b,c,e,g]=puntos[i]
      const q=t*.18+a*vuelta
      const R=.33+.29*e
      const X=x+s*(R*cos(q)+sin(t*.17+g*8)*.05)
      const Y=y+s*((b-.5)*.88+sin(q)*.08-.01)
      const l=(.65+.35*sin(q*4+t+c*21))*(.74-b*.37)*(.63+sin(q)*.21)
      if(g>.93)chispa(X,Y,s*.0033,'59,226,255',l)
      else{ctx.globalAlpha=l;ctx.fillStyle='#70e8fd';ctx.fillRect(X,Y,.7+1.5*c,.7+1.5*c)}
    }
    ctx.restore()
    const anima=spin>0&&spin<1
    const alfa=anima?1-suave(1.55*sin(spin*PI)):1
    ctx.globalAlpha=alfa
    const obj=alfa>0?volumen3D(t,0,x,y,s,spin):null
    ctx.globalAlpha=1
    if(anima)fragmentos(t,spin,x,y,s)
    if(alfa>.5)duplicar(obj,t,x,base,s)
    lazo(t,x,y,s,true)
    ctx.save();ctx.globalCompositeOperation='lighter'
    const pulso=sqsin(t*.64+.35)
    luz(x-.22*s,y-s*.31,s*.176,s*.021,'70,229,244',.33*pulso)
    luz(x+.02*s,base,s*.16,s*.013,'59,252,255',.48)
    ctx.restore()
    px=x;py=y;sz=s
  }
  // Mismo perfil de la unidad Marcopolo que circula en bus-kit.com.
  const perfilBus=new Path2D('M1064 680Q1055 647 1062 589L1075 485Q1090 416 1108 390Q1128 356 1247 349L1338 348L1729 409Q1747 412 1749 464L1753 645L1708 659Q1700 685 1675 676Q1661 693 1635 674L1449 692Q1438 715 1392 701Q1370 728 1338 705L1212 702Q1111 707 1064 680Z')
  // Avance en píxeles de la foto por segundo. Incluso a 15 fps los huecos
  // de las llantas recorren menos de medio intervalo entre dos cuadros.
  const avanceCalzada=208
  const ciudadCian='36,229,233'
  function carretera(t){
    ctx.save()
    ctx.globalCompositeOperation='lighter'
    for(let i=0;i<210;i++){
      const [u,v,ph,a,m]=puntos[i]
      const X=755+u*1050,Y=237+v*131
      if(Y<318-abs(.33-u)*163&&a>.25)continue
      chispa(X,Y,.65+m,'255,170,76',.26+.34*sqsin(t*.57+ph*7))
    }
    // Trazas que se desplazan por la ladera y el asfalto a velocidades distintas.
    for(let j=0;j<2;j++){
      const curva=x=>j?810-159*(x/1817)+26*sin(4.7*x/1817):374+x*.105
      const ancho=j?1510:927
      const inicio=j?290:600
      for(let k=-3;k<=3;k++){
        ctx.beginPath()
        for(let X=inicio;X<inicio+ancho;X+=16){
          const Y=curva(X)+k*(j?3.7:1.45)+sin(.014*X-t*.68)*k
          if(X===inicio)ctx.moveTo(X,Y);else ctx.lineTo(X,Y)
        }
        ctx.lineWidth=k===0?2.4:1
        ctx.strokeStyle=j?'#13cec9':'#26ccf5'
        ctx.globalAlpha=.23-.036*abs(k)
        ctx.stroke()
      }
      for(let k=0;k<440;k++){
        const [u,v,r,b,e]=puntos[k+40]
        const f=(u+t*(j?avanceCalzada/ancho:.083))%1
        const X=inicio+ancho*f,Y=curva(X)+(v-.5)*(j?49:14)+(b-.5)*27*e**3
        const a=limitar(5*f)*limitar((1-f)*6)*(.4+.46*r)
        if(k%8===0)chispa(X,Y,j?2.2:1.2,ciudadCian,a)
        else linea(X,Y,X+r*(j?11:5),Y-.4,'#35dbe3',.6+e,a)
      }
    }
    ctx.restore()
  }
  function transporte(t){
    carretera(t)
    if(!listo(fotos[7]))return
    // El movimiento lento de cámara es independiente de los ejes y la suspensión.
    const camara=47*cos(.63*t)+21*cos(.3*t+.6)
    const offset=(celular?.64:1)*camara
    const anchura=(celular?.998:1.052)-offset*.00063
    ctx.save()
    ctx.translate((celular?1378:1370)+offset,690-offset*.128+sin(8.2*t)*.9+sin(4.2*t)*.8)
    ctx.scale(anchura,anchura);ctx.rotate(sin(2.9*t)*.0012);ctx.translate(-1400,-690)
    elipse(1400,687,382,36,'#010716',.32)
    luz(1380,700,529,67,'0,3,7',.98)
    luz(1195,705,260,41,'1,4,8',1)
    ctx.save()
    ctx.globalCompositeOperation='lighter'
    for(const [x,y] of [[1068,664],[1220,679]]){
      luz(x-113,y+66,162,39,'255,154,57',.24)
      luz(x-101,y+68,82,13,'255,168,92',.37)
    }
    for(let j=0;j<60;j++){
      const u=(t*.9+puntos[j][0])%1,k=40*puntos[j][1]
      const a=(1-u)*suave(u*8)
      linea(1690+330*u,640+k-u*70,1719+330*u,634+k-u*70,'#35d8ee',1.75,a*.6)
    }
    ctx.restore()
    ctx.save()
    ctx.clip(perfilBus)
    ctx.drawImage(fotos[7],0,0,1817,866)
    // Los cuatro ejes comparten el recorrido en el plano de la foto. Al
    // girar el celular cambia el encuadre, pero se conserva el ángulo.
    const ruedas=window.llantasBus
    const recorrido=avanceCalzada*t-camara
    ruedas?.pintar(ctx,ruedas.recta,-recorrido/ruedas.recta[0].radio)
    const frente=1290+680*sin(.4*t)
    const brillo=ctx.createLinearGradient(frente-114,500,frente+105,580)
    brillo.addColorStop(0,'#b1edff00');brillo.addColorStop(.45,'#c2f3ff18');brillo.addColorStop(1,'#b1edff00')
    ctx.fillStyle=brillo;ctx.fillRect(1040,300,740,410)
    ctx.restore()
    ctx.globalCompositeOperation='lighter'
    for(const [x,y] of [[1068,664],[1220,679]]){
      luz(x-125,y+23,246,32,'255,182,83',.12)
      luz(x,y,63,16,'255,161,72',.43)
      luz(x,y,20,9,'255,208,142',.77)
    }
    ctx.restore()
  }
  function expande(t,k){
    const u=(t*.4+k/3)%1,a=sin(u*PI)
    ctx.save();ctx.globalCompositeOperation='lighter'
    ctx.strokeStyle='#ffb46c'
    ctx.lineWidth=1.1+u*.85
    ctx.globalAlpha=a*.65
    ctx.beginPath()
    ctx.ellipse(1360,454,130+u*215,28+u*75,-.11,-.73,PI+.54)
    ctx.stroke()
    ctx.restore()
  }
  // Proyección de una tarjeta, los estados del lector y el relieve de su teclado.
  const gesto=new Path2D('M836 -80H918V133Q899 148 875 179Q851 206 799 169Q779 183 760 192L753 191Q764 207 733 231Q707 269 673 251Q668 273 632 267L615 269L596 321Q593 334 580 335L364 347Q356 346 360 338L409 238Q412 232 427 231L555 214L555 177Q554 170 564 150L605 96C617 69 622 65 660 56L731 27Q761 -15 836 -80Z')
  function acercarTarjeta(t,f){
    if(!listo(fotos[8]))return
    const distancia=1-suave((f-.48)/1.52)+suave((f-2.48)/1.58)
    const altura=(celular?60:79)*distancia+2.1*sin(t*vuelta/5.6)
    ctx.save()
    ctx.translate(900+38*distancia,79-altura)
    // La trayectoria se apoya en la muñeca. La tarjeta conserva su geometría rígida.
    ctx.translate(774,110);ctx.rotate(.042*distancia);ctx.translate(-774,-110)
    ctx.clip(gesto);ctx.drawImage(fotos[3],-900,-80,1817,866)
    const r=490-195*cos(PI*2*f/5.6)
    const luz=ctx.createLinearGradient(r-45,300,r+64,326)
    luz.addColorStop(0,'#fff0');luz.addColorStop(.45,'#fff7d92e');luz.addColorStop(1,'#fff0')
    ctx.fillStyle=luz;ctx.fillRect(315,265,245,96)
    ctx.restore()
  }
  function pago(t){
    const fase=t%5.6,ok=suave((fase-2.04)*4.9)*(1-suave((fase-4.93)*2.1))
    const calor='255,150,43'
    if(fase<2.68)for(let k=0;k<3;k++)expande(t,k)
    ctx.save()
    ctx.transform(1,.045,-1.03,1,1318,418)
    const pantalla=ctx.createLinearGradient(0,0,182,80)
    pantalla.addColorStop(0,'#082446');pantalla.addColorStop(1,ok>.4?'#058675':'#375cad')
    ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(178,-2);ctx.lineTo(188,68);ctx.lineTo(-4,66);ctx.closePath()
    ctx.clip();ctx.fillStyle=pantalla;ctx.fillRect(0,-8,220,90)
    ctx.save();ctx.translate(92,33);ctx.scale(1,.83)
    ctx.strokeStyle='#8bd5ff';ctx.lineCap='round'
    for(let j=0;j<4;j++){
      ctx.lineWidth=4
      const a=1-(j*.1)
      ctx.globalAlpha=(1-ok)*a*(.6+.4*cos(4.5*t-j*1.07))
      ctx.beginPath();ctx.arc(-24,0,13+j*9,-.65,.65);ctx.stroke()
    }
    ctx.globalAlpha=ok
    ctx.strokeStyle='#c4ffe7';ctx.lineWidth=4.5
    ctx.beginPath();ctx.arc(0,0,23,0,vuelta);ctx.stroke()
    ctx.beginPath();ctx.moveTo(-10,-1);ctx.lineTo(-3,7);ctx.lineTo(11,-8);ctx.stroke()
    ctx.restore();ctx.restore()
    // Panel proyectado sobre las teclas físicas.
    ctx.save();ctx.transform(1,.044,-.904,1,1246,501)
    const botones=ctx.createLinearGradient(-2,-4,42,60)
    botones.addColorStop(0,'#4a535f');botones.addColorStop(.35,'#1d2833');botones.addColorStop(1,'#081325')
    ctx.beginPath();ctx.roundRect(-12,-5,193,60,6);ctx.fillStyle='#171e26';ctx.fill()
    ctx.font='bold 14px Arial';ctx.textAlign='center';ctx.textBaseline='middle'
    for(let j=0;j<9;j++){
      const x=(j%3)*62-2, y=Math.floor(j/3)*18.5
      ctx.fillStyle=botones;ctx.strokeStyle='#94a1b2';ctx.lineWidth=.9
      ctx.beginPath();ctx.roundRect(x,y,51,15,6);ctx.fill();ctx.stroke()
      ctx.fillStyle='#f2f6fd';ctx.fillText(String(j+1),x+25.5,y+8)
    }
    ctx.restore()
    ctx.save();ctx.globalCompositeOperation='lighter'
    luz(1362,458,147,52,ok>.6?'23,245,165':'24,130,245',.27)
    luz(1320,666,267,56,calor,.19)
    luz(1424,404,136,52,calor,(1-ok)*(.23+sin(fase*4.2)*.15))
    for(let k=0;k<145;k++){
      const [u,v,p,q,f]=puntos[k]
      const d=(u+t*.26)%1
      const x=1305-345*d+(p-.5)*53
      const y=415-192*d-119*sin(d*PI)+(v-.5)*(82-55*d)
      const a=sin(PI*d)*(.38+.42*q)*ok
      if(k%6===0)chispa(x,y,2.4*f+1,calor,.63*a)
      else linea(x,y,x+2.5,y-.6,'#ffab6a',2,.5*a)
    }
    for(let j=0;j<5;j++){
      ctx.strokeStyle='#ffba73';ctx.lineWidth=1.2
      ctx.globalAlpha=.31*sin(fase*PI/5.6)*ok
      ctx.beginPath();ctx.moveTo(1307,430+j*5)
      ctx.bezierCurveTo(1257,258,1052,155+j*12,964,230+j*3);ctx.stroke()
    }
    ctx.restore()
    acercarTarjeta(t,fase)
  }
  function dron(t){
    const ox=(celular?983:885)+(celular?40:90)*sin(.57*t),oy=249+22*cos(.73*t)+5*sin(t*2.1)
    const altura=612+57*sin(t*.86)
    ctx.save()
    ctx.globalCompositeOperation='lighter'
    const x2=min(757,ox-194+44*sin(t*.75))
    const r=128+27*cos(.72*t)
    const luzVerde=ctx.createLinearGradient(ox,oy,x2,altura)
    luzVerde.addColorStop(0,'#9ffa9642');luzVerde.addColorStop(.38,'#42ee9009');luzVerde.addColorStop(1,'#6aff751c')
    ctx.fillStyle=luzVerde;ctx.beginPath();ctx.moveTo(ox,oy)
    ctx.lineTo(x2-r,altura+11);ctx.lineTo(x2+r,altura-11);ctx.closePath();ctx.fill()
    for(let i=-4;i<=4;i++)linea(ox,oy+5,x2+i*.25*r,altura-i*2.75,'#8cff95',1.08,abs(i)===4?.4:.08)
    linea(x2-r,altura+11,x2+r,altura-11,'#aef978',2,.95)
    luz(x2,altura,r*1.14,22,'146,255,88',.44)
    for(let j=0;j<14;j++){
      const k=(j/14+t*.13)%1
      const off=2*k-1,Y=altura-11*off
      chispa(x2+off*r,Y,.84+2*sqsin(7*k),'138,245,65',.85)
    }
    ctx.restore()
    // Bastidor, cuatro brazos y hélices proyectados desde las coordenadas del dron.
    const yaw=.56+.28*sin(t*.6),inc=.19+.065*cos(t*.53),roll=cos(.57*t)*.075
    function proyectar(x,y,z){
      const a=x*cos(yaw)-z*sin(yaw),b=x*sin(yaw)+z*cos(yaw)
      const sc=535/(535-b)
      return [ox+(a-y*roll)*sc,oy+(b*inc+y+a*roll)*sc,sc]
    }
    const brazos=[[-49,-6,-51],[49,-6,-51],[-49,-6,51],[49,-6,51]].map((p,i)=>[...proyectar(...p),i,p]).sort((a,b)=>a[2]-b[2])
    function brazo([x,y,sc,i,p]){
      linea(ox,oy-1,x,y,'#061627',6.8*sc)
      linea(ox,oy-3,x,y-2,'#859ea0',1.6*sc)
      elipse(x,y,7*sc,6.5*sc,'#040e1a')
      elipse(x,y-6,7*sc,3*sc,'#779895')
      elipse(x,y-8,31*sc,5*sc,'#071015',.48)
      const an=t*85+(i%2)*PI*.72
      for(let k=0;k<5;k++){
        const ang=(i%2?an:-an)+.21*k
        const A=proyectar(p[0]+30*cos(ang),p[1]-8,p[2]+30*sin(ang))
        const B=proyectar(p[0]-30*cos(ang),p[1]-8,p[2]-30*sin(ang))
        linea(A[0],A[1],B[0],B[1],'#132126',2.1,.53-k*.095)
      }
      if(i===2||i===3)chispa(x,y+2,1.85,i===2?'255,47,16':'57,255,160',.7+.3*cos(t*5))
    }
    brazos.slice(0,2).forEach(brazo)
    for(const lado of [-1,1]){
      const a=proyectar(lado*16,3,0),b=proyectar(lado*21,22,0)
      linea(a[0],a[1],b[0],b[1],'#152433',3)
      linea(b[0]-9,b[1],b[0]+9,b[1],'#0d1720',2)
    }
    elipse(ox,oy,26,12,'#112027');elipse(ox,oy-5,24,9,'#b5c4b5')
    elipse(ox+3,oy-9,18,5,'#fff7d1')
    elipse(ox-2,oy+11,8,6,'#14282e')
    chispa(ox-3,oy+12,3.2,'100,252,105')
    brazos.slice(2).forEach(brazo)
  }
  function agro(t){
    ctx.save();ctx.globalCompositeOperation='lighter'
    const verde='136,243,73'
    luz(1736,249,117,93,'255,156,34',.25+.13*sin(t*1.23))
    for(let j=0;j<210;j++){
      const [u,v,p,q,k]=puntos[140+j]
      const x=1550+339*((u+t*.078)%1)
      const y=675-389*v+42*sin(t*.58+k*7)
      const a=suave((x-1550)/158)*.51*(1-v)*(.7+.3*sin(t*1.95+q*7))
      chispa(x,y,1.4+2*p,'255,191,95',a)
    }
    luz(1185,404,71,25,'255,214,120',.49)
    luz(1078,408,33,22,'255,209,129',.54)
    for(let j=0;j<14;j++){
      const offset=(j-.5)*85
      const end=260+j*162
      const camino=(u)=>[offset+(end-offset)*u,521+341*(u**1.25)-104*(offset/1800)+28*sin(u*.5)]
      for(let i=0;i<57;i++){
        const u=(i/57+t*.046)%1
        const [x,y]=camino(u)
        if(x>925&&y<700)continue
        const a=suave(u*4)*.46*sqsin(4*u+1)
        const [x2,y2]=camino(u+.009)
        linea(x,y,x2,y2,'#a4f966',1.9,a)
        if(i%5===0)chispa(x,y,1.5+2*u,verde,a)
      }
    }
    ctx.restore()
    dron(t)
  }
  function laboratorio(t,k,spin){
    const s=k.w*.272
    const x=k.x+.721*k.w,base=k.y+k.h*.668,y=base-s*(.473+.035*sin(t*1.13))
    const violeta='163,68,255'
    ctx.save()
    ctx.globalCompositeOperation='lighter'
    luz(x,y,s*.87,s*.87,violeta,.305+.12*sin(t*1.1))
    luz(x,base,s*.58,s*.18,'160,73,255',.56)
    luz(x,base,s*.38,s*.044,'149,61,255',.72)
    for(let i=0;i<820;i++){
      const [u,v,b,e,f]=puntos[i]
      const a=(u+t*(.14+.21*e))%1
      const r=(.15+.33*(f**4))*(.91+sin(a*3)*.12)
      const X=x+s*r*cos(vuelta*v+t*.54+a*2.1)
      const Y=base+s*r*sin(vuelta*v+t*.54+a*2.1)*.23-a*s*(.59+.29*f)
      const alfa=limitar((1-a)*3)*(.7-.39*b)*(.5+.5*sqsin(u*6+t))
      if(i%12===0)chispa(X,Y,1.7*s/320,violeta,alfa)
      else linea(X,Y,X,Y+s*.017*b,'#b689ff',.91*s/320,alfa)
    }
    for(let i=0;i<4;i++){
      const a=(i*.25+t*.47)%1
      ctx.lineWidth=.003*s;ctx.strokeStyle='#c689ff';ctx.globalAlpha=sin(a*PI)*.71
      ctx.beginPath();ctx.ellipse(x,base,s*a*.55,s*a*.117,0,0,vuelta);ctx.stroke()
    }
    ctx.restore()
    volumen3D(t,1,x,y,s,spin)
    px=x;py=y;sz=s
  }
  function sector(t,n,spin){
    const foto=n===3&&listo(fotos[8])?fotos[8]:fotos[n], a=n===1||n===3?1817:1837,b=n===1||n===3?866:856
    const factor=celular?[0,.737,.703,.739,.721][n]:[0,.757,.733,.739,.721][n],eje=[0,.562,.48,.46,.434][n]
    const ancho=celular?min(w*[1,1.81,1.81,1.96,1.82][n],ah*[1,3.5,2.96,3.37,3.32][n]):min(w*[1,1.106,1.023,1.059,1.066][n],ah*[1,3.45,3.04,3.26,3.34][n])
    const altura=ancho*b/a
    const x=ax-ancho*factor+(celular?0:w*.003)*sin(t*.4)
    const y=ay-altura*eje+(celular&&n===3?8:0)
    const k={x,y,w:ancho,h:altura}
    sueloEscena(foto,x,y,ancho,altura)
    px=ax;py=ay;sz=min(aw,ah)*.85
    if(!listo(foto))return
    if(n===4){laboratorio(t,k,spin);return}
    ctx.save()
    ctx.translate(x,y);ctx.scale(ancho/a,altura/b)
    if(n===1)transporte(t)
    if(n===2)agro(t)
    if(n===3)pago(t)
    ctx.restore()
  }
  // Una nube avanza desde el volumen anterior y reúne los colores de la nueva escena.
  function mezcla(now){
    const dt=limitar((now-tiempoCambio)/1.08)
    if(dt>=1){antigua=null;return}
    const fase=suave(dt*1.6)
    ctx.save()
    ctx.globalAlpha=1-fase
    ctx.drawImage(antigua,0,0,w,h)
    ctx.globalAlpha=1
    const brillo=sin(dt*PI)**2
    const tono=['38,231,221','77,209,236','157,234,105','255,173,76','142,79,253'][escena]
    ctx.globalCompositeOperation='lighter'
    const size=sz
    for(let i=0;i<puntos.length;i++){
      const [u,v,a,k,d]=puntos[i]
      const spin=u*vuelta+dt*(1+a*2)
      const radio=.15+.31*v+dt*dt*(.12+d*.91)
      const X=px+size*radio*cos(spin)+size*(.4-d)*.29
      const Y=py+size*radio*sin(spin)*(.86+.39*a)-size*.14*dt
      const alfa=brillo*(.32+a*.6)
      const r=size*.006*(.4+k*1.2)
      if(i%9===0)chispa(X,Y,r,tono,alfa)
      else{ctx.globalAlpha=alfa;ctx.fillStyle='rgb('+tono+')';ctx.fillRect(X,Y,r,r)}
    }
    luz(px,py,size*.64,size*.58,tono,brillo*.37)
    ctx.restore()
  }
  function pintar(t,now){
    reloj=t
    if(!w||!h||(!sucio&&instante===t))return
    sucio=false;instante=t
    const spin=suave((t-efecto)/(escena?1.45:2.28))
    ctx.save()
    if(!escena)inicio(t,spin)
    else sector(max(0,t-origenEscena),escena,spin)
    ctx.restore()
    if(antigua)mezcla(now)
    if(!cargado&&listo(fotos[rubro])){
      cargado=true
      document.querySelector('.espera').hidden=true
    }
  }
  function elegir(id,now,mov){
    if(id===escena)return
    if(mov&&!document.hidden){
      antigua=document.createElement('canvas')
      antigua.width=principal.width;antigua.height=principal.height
      antigua.getContext('2d').drawImage(principal,0,0)
      tiempoCambio=now
    }else antigua=null
    escena=id;origenEscena=now;efecto=-10;sucio=true
  }
  return {pintar,elegir,medir,animar:()=>{if(reloj-efecto>=2.28)efecto=reloj},reducir:()=>{if(escala>.74){escala=Math.max(.73,escala-.15);medir()}},congelar:()=>{antigua=null;sucio=true}}
}
