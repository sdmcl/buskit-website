'use strict'
;(()=>{
  const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
  const html=document.documentElement, zona=$('.portada'), rubro=document.body.dataset.area
  const nav=$('#barra-rubro'), boton=$('#navegar'), menu=$('#principal'), pieza=$('#pieza')
  const pestanas=all('[role=tab]'), paneles=all('[role=tabpanel]')
  function abrir(estado){
    menu.classList.toggle('abierta',estado)
    boton.setAttribute('aria-expanded',String(estado))
    boton.setAttribute('aria-label',estado?'Cerrar menú':'Abrir menú')
    boton.querySelector('use').setAttribute('href',estado?'#cerrar':'#menu')
  }
  const secciones=all('#principal a[href^="#"]').map(a=>[a,$(a.hash)])
  function sombra(){
    nav.classList.toggle('opaco',window.scrollY>22)
    const y=nav.offsetHeight+window.innerHeight*.16
    secciones.forEach(([a,s])=>{
      const r=s.getBoundingClientRect()
      if(r.top<=y&&r.bottom>=y)a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    })
  }
  window.addEventListener('scroll',sombra,{passive:true})
  sombra()
  boton.onclick=()=>abrir(!menu.classList.contains('abierta'))
  document.addEventListener('click',e=>{if(!boton.contains(e.target))abrir(false)})
  document.addEventListener('focusin',e=>{if(!nav.contains(e.target))abrir(false)})
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('abierta')){abrir(false);boton.focus()}})
  function cambiar(i,escribir){
    pestanas.forEach((p,k)=>{
      p.setAttribute('aria-selected',String(k===i))
      p.tabIndex=i===k?0:-1
      paneles[k].hidden=i!==k
    })
    if(escribir)history.replaceState(null,'','#'+pestanas[i].dataset.url)
  }
  pestanas.forEach((t,i)=>{
    t.onclick=()=>cambiar(i,true)
    t.onkeydown=e=>{
      const j={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key]
      if(j==null)return
      e.preventDefault();cambiar(j,true);pestanas[j].focus({preventScroll:true})
    }
  })
  function destino(hash){
    const i=pestanas.findIndex(t=>'#'+t.dataset.url===hash)
    if(i<0)return false
    cambiar(i,false)
    const seccion=$('#soluciones')
    seccion.scrollIntoView({block:'start'})
    return true
  }
  all('.pistas a').forEach(a=>a.addEventListener('click',e=>{
    if(e.button||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return
    if(destino(a.hash)){
      e.preventDefault()
      if(location.hash!==a.hash)history.pushState(null,'',a.hash)
      pestanas.find(t=>t.getAttribute('aria-selected')==='true').focus({preventScroll:true})
    }
  }))
  window.addEventListener('hashchange',()=>destino(location.hash))
  if(location.hash)window.addEventListener('load',()=>destino(location.hash),{once:true})
  const n=(x,d=1)=>x.toLocaleString('es-CL',{maximumFractionDigits:d})
  const valor=(x,u)=>u==='$'?'$'+n(x,0):n(x)+(u?' '+u:'')
  const entradas=all('.control input'),pilares=all('#columnas i')
  function calcular(){
    const [a,b,c]=entradas.map(e=>{
      const v=Number(e.value),s=valor(v,e.dataset.unidad)
      e.previousElementSibling.textContent=s
      e.setAttribute('aria-valuetext',s)
      return v
    })
    let titulo,bajada,magnitud,negativo=false
    if(rubro==='agro'){
      const tn=a*b,unitario=c/tn
      titulo=valor(unitario,'$')
      bajada=valor(tn,'t')+' de producción total · '+valor(c/a,'$')+' por hectárea'
      magnitud=tn/1200
    }else if(rubro==='comercio'){
      const neto=Math.round(b*(100-c)/100), margen=neto-a
      negativo=margen<0
      titulo=valor(100*margen/neto,'%')
      bajada=valor(neto,'$')+' de venta · '+(margen===0?'Al costo':valor(Math.abs(margen),'$')+(negativo?' bajo el costo':' sobre el costo'))
      magnitud=neto/150000
    }else{
      const horas=a*b*c/60
      titulo=valor(horas,'h')
      bajada=n(a*c)+' registros mensuales · '+n(a*b,1)+' min por día'
      magnitud=horas/1860
    }
    $('#numero').textContent=titulo
    $('#numero').classList.toggle('largo',titulo.length>=10)
    $('#explicacion').textContent=bajada
    $('.indicador').classList.toggle('negativo',negativo)
    pilares.forEach((el,j)=>{
      el.style.height=(11+89*(j+1)/pilares.length)+'%'
      el.classList.toggle('encendida',j<Math.ceil(Math.sqrt(magnitud)*pilares.length))
    })
  }
  entradas.forEach(e=>e.oninput=calcular)
  calcular()
  const narrador=$('.historia'), pasos=all('.capitulo'), notas=all('.relato')
  const pausa=$('#movimiento'), pausaHistoria=$('#pausa-pasos')
  const preferencia=matchMedia('(prefers-reduced-motion: reduce)')
  let animado=!preferencia.matches,continua=animado,indice=0,avance=0,visible=true,enHistoria=false
  let anterior=0,reloj=0,desde=0,frame=0,lentas=0,muestras=0
  const render=crearEscenario()
  render.elegir(+zona.dataset.sector,0,false)
  function capitulo(i){
    avance=0;indice=i
    narrador.dataset.paso=String(i)
    pasos.forEach((el,j)=>{
      el.classList.toggle('completa',j<i)
      el.setAttribute('aria-pressed',String(i===j))
      el.style.removeProperty('--avance')
      notas[j].hidden=i!==j
    })
  }
  function icono(el,tipo,etiqueta){
    el.querySelector('use').setAttribute('href','#'+tipo)
    el.setAttribute('aria-label',etiqueta)
    el.title=etiqueta
  }
  function secuencia(sigue){
    continua=sigue
    narrador.classList.toggle('quieta',!sigue)
    icono(pausaHistoria,sigue?'pausa':'play',sigue?'Pausar secuencia':'Reproducir secuencia')
    pasos[indice].style.setProperty('--avance',sigue?avance:1)
    solicitar()
  }
  function movimiento(habilitar){
    animado=habilitar
    html.classList.toggle('animar',animado)
    html.classList.toggle('pausa',!animado)
    const ofrece=preferencia.matches&&!animado
    pausa.classList.toggle('activar',ofrece)
    pausa.querySelector('span').hidden=!ofrece
    icono(pausa,animado?'pausa':ofrece?'chispa':'play',animado?'Pausar animaciones':ofrece?'Activar experiencia animada':'Activar animaciones')
    if(pieza)pieza.hidden=!animado
    secuencia(animado)
    if(!animado){render.congelar();render.pintar(reloj,reloj)}
  }
  pasos.forEach((p,i)=>p.onclick=()=>{capitulo(i);secuencia(false)})
  pausaHistoria.onclick=()=>{if(!animado)movimiento(true);else secuencia(!continua)}
  pausa.onclick=()=>movimiento(!animado)
  if(pieza)pieza.onclick=()=>render.animar()
  preferencia.addEventListener('change',e=>movimiento(!e.matches))
  function solicitar(){
    if(!frame&&!document.hidden&&(visible||enHistoria&&continua))frame=requestAnimationFrame(ciclo)
  }
  function ciclo(t){
    frame=0
    const delta=anterior?Math.min(100,t-anterior)/1000:0
    anterior=t
    if(animado&&enHistoria&&continua){
      avance+=delta/6.7
      if(avance>=1)capitulo((indice+1)%pasos.length)
      pasos[indice].style.setProperty('--avance',avance.toFixed(4))
    }
    if(visible){
      if(animado)reloj+=delta
      if(animado&&delta>0&&muestras<120){
        muestras++;lentas+=delta
        if(muestras===120&&lentas/muestras>.032)render.reducir()
      }
      if(!animado||t-desde>=13.5){render.pintar(reloj,reloj);desde=t}
    }
    solicitar()
  }
  const mirar=new IntersectionObserver(cambios=>{
    for(const entrada of cambios){
      const e=entrada.target
      if(e===zona)visible=entrada.isIntersecting
      if(e===narrador)enHistoria=entrada.isIntersecting&&entrada.intersectionRatio>=.2
      e.classList.toggle('fuera',!entrada.isIntersecting)
    }
    anterior=0;solicitar()
  },{threshold:[0,.2]})
  ;[zona,narrador,$('#soluciones'),$('#calculo'),$('#contacto')].forEach(e=>mirar.observe(e))
  document.addEventListener('visibilitychange',()=>{anterior=0;solicitar()})
  window.addEventListener('pageshow',()=>{anterior=0;sombra();calcular();solicitar()})
  movimiento(animado)
})()
