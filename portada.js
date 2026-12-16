'use strict'
;(()=>{
  const $=s=>document.querySelector(s), todo=s=>[...document.querySelectorAll(s)]
  const icono=nombre=>'<svg class="ico" aria-hidden="true"><use href="#'+nombre+'"/></svg>'
  const portada=$('.portada'), menu=$('#principal'), opciones=$('#opciones'), divs=$('#desplegar')
  const ventana=$('#ventana'), detalle=$('#detalle'), btnMenu=$('#navegar'), pausa=$('#movimiento'), tour=$('#tour')
  const vistas=[
    {id:'inicio',nombre:'Ingeniería de software',simbolo:'capas',titulo:'Tecnología que<br>mueve industrias',texto:'Desde el sur de Chile, desarrollamos software a medida para el transporte, el agro y el comercio.',accion:'Conoce BUSKIT',imagen:'lago',color:'#50e9d9'},
    {id:'transporte',nombre:'Transporte',simbolo:'bus',titulo:'Cada viaje,<br>bajo control',texto:'Vende pasajes, organiza tu flota y permite que cada pasajero siga su bus en tiempo real.',accion:'Ver Transporte',imagen:'santiago',color:'#54efdd'},
    {id:'agro',nombre:'Agro',simbolo:'hoja',titulo:'Tu campo,<br>en una pantalla',texto:'Diseñamos software para registrar faenas, seguir la producción y conocer los costos por predio.',accion:'Conocer Agro',imagen:'agro',color:'#9bf084'},
    {id:'comercio',nombre:'Comercio',simbolo:'tienda',titulo:'Tu comercio,<br>bajo control',texto:'Desarrollamos software propio para conectar compras, inventario, ventas, caja y despachos.',accion:'Ver Comercio',imagen:'comercio',color:'#ffab5e'},
    {id:'labs',nombre:'Labs',simbolo:'cubo',titulo:'Software<br>a tu medida',texto:'Creamos aplicaciones, integramos sistemas y automatizamos procesos para tu empresa.',accion:'Conocer Labs',imagen:'labs',color:'#c6a3ff'}
  ]
  const tiles=todo('.division')
  let activo=0,visita=false,tiempo=0,avance=0,ultimo=0,previo=0,origen=null,demora=0,mediciones=0
  const duracion=8.2
  const preferencia=matchMedia('(prefers-reduced-motion: reduce)')
  let animado=!preferencia.matches
  const ruta=i=>vistas[i].id+'/'
  const vista=i=>i?'#vista-'+vistas[i].id:'#inicio'
  const codigo=()=>Math.max(0,vistas.findIndex((v,i)=>vista(i)===location.hash))
  // Los enlaces anteriores con fragmento también conducen a la página de la división.
  function destinoAnterior(){
    const n=vistas.findIndex(v=>'#'+v.id===location.hash)
    // Los favoritos del sitio de buses deben seguir llegando a la sección correcta.
    const transporte=['operacion','clients','ingenieria','seguimiento','donde-viene-mi-bus','services','pasajes','venta-a-bordo','encomiendas','convenios','celular','conexion','a-medida','integraciones','about','preguntas','contact','footer','features','programacion','planillas','whatsapp-directo','san-pedro-de-atacama','atacama','santiago','temuco','puerto-montt','chiloe','puerto-natales']
    if(n<1&&!transporte.includes(location.hash.slice(1)))return false
    location.replace(n>0?ruta(n):ruta(1)+location.hash)
    return true
  }
  if(destinoAnterior())return
  const render=crearEscenario()
  function menusOff(){
    divs.setAttribute('aria-expanded','false')
    opciones.hidden=true
    menu.classList.remove('abierta')
    btnMenu.setAttribute('aria-expanded','false')
    btnMenu.setAttribute('aria-label','Abrir menú')
    btnMenu.querySelector('use').setAttribute('href','#menu')
  }
  opciones.innerHTML=vistas.slice(1).map((v,i)=>'<a href="'+ruta(i+1)+'" data-scene="'+(i+1)+'" style="--tono:'+v.color+'">'+icono(v.simbolo)+v.nombre+'</a>').join('')
  divs.onclick=()=>{
    opciones.hidden=!opciones.hidden
    divs.setAttribute('aria-expanded',String(!opciones.hidden))
  }
  btnMenu.onclick=()=>{
    if(menu.classList.contains('abierta'))return menusOff()
    menu.classList.add('abierta')
    btnMenu.setAttribute('aria-label','Cerrar menú');btnMenu.setAttribute('aria-expanded','true')
    btnMenu.querySelector('use').setAttribute('href','#cerrar')
  }
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('.cabecera'))menusOff()
  })
  document.addEventListener('focusin',e=>{if(!e.target.closest('.cabecera'))menusOff()})
  document.addEventListener('keydown',e=>{
    if(ventana.open)return
    if(e.key==='Escape'){
      if(!opciones.hidden){divs.click();divs.focus()}
      else if(menu.classList.contains('abierta')){menusOff();btnMenu.focus()}
      else if(visita)detener()
    }
    if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||!opciones.hidden||menu.classList.contains('abierta'))return
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      const n=(activo+(e.key==='ArrowLeft'?4:1))%5
      seleccionar(n)
      if(e.target.closest('.division'))(n?tiles[n-1]:$('#mas')).focus({preventScroll:true})
    }
  })
  const pieza=$('#pieza')
  function armar(){
    pieza.hidden=!animado||(activo!==0&&activo!==4)
    pieza.setAttribute('aria-label',activo===4?'Girar el cubo de Labs':'Desarmar y reconstruir el logo en partículas')
  }
  pieza.onclick=()=>render.animar()
  function rotuloTour(){
    const texto=visita?'Detener recorrido':'Ver recorrido'
    tour.querySelector('use').setAttribute('href',visita?'#pausa':'#play')
    tour.lastElementChild.textContent=texto
    tour.setAttribute('aria-label',texto)
  }
  function detener(){
    visita=false;avance=0;rotuloTour()
    tiles.forEach(t=>t.style.removeProperty('--avance'))
  }
  function elegir(n,inmediato=false){
    menusOff()
    activo=n
    armar()
    const v=vistas[n]
    render.elegir(n,tiempo,animado&&!inmediato)
    portada.dataset.escena=n
    todo('[data-scene]').forEach(el=>{
      if(+el.dataset.scene===n)el.setAttribute('aria-current','page')
      else el.removeAttribute('aria-current')
      el.style.removeProperty('--avance')
    })
    if(n)divs.setAttribute('aria-current','page');else divs.removeAttribute('aria-current')
    $('.linea use').setAttribute('href','#'+v.simbolo)
    $('.linea span').textContent=(n?'BUSKIT ':'')+v.nombre
    $('h1').innerHTML=v.titulo+'<span>.</span>'
    $('.bajada').textContent=v.texto
    $('#mas span').textContent=v.accion
    $('#mas').setAttribute('href',n?ruta(n):'#empresa')
    if(animado&&!inmediato){
      const grupo=$('.anuncio')
      grupo.getAnimations().forEach(f=>f.cancel())
      grupo.animate([{opacity:0,transform:'translateY(11px)'},{opacity:1,transform:'none'}],{duration:540,easing:'cubic-bezier(.2,.78,.2,1)'})
    }
  }
  function seleccionar(n,sinHistoria=false){
    detener()
    if(n!==activo)elegir(n)
    else{menusOff();if(animado)render.animar()}
    if(!sinHistoria&&n!==codigo())history.pushState(null,'',vista(n))
    window.scrollTo({top:0,behavior:'instant'})
  }
  function movimiento(estado){
    animado=estado
    armar()
    if(!estado){detener();render.congelar()}
    const opta=preferencia.matches&&!estado
    document.documentElement.classList.toggle('animar',estado)
    pausa.classList.toggle('activar',opta)
    pausa.querySelector('span').hidden=!opta
    pausa.querySelector('use').setAttribute('href',estado?'#pausa':opta?'#chispa':'#play')
    pausa.title=estado?'Pausar animaciones':opta?'Activar experiencia animada':'Activar animaciones'
    pausa.setAttribute('aria-label',pausa.title)
  }
  pausa.onclick=()=>movimiento(!animado)
  preferencia.addEventListener('change',e=>movimiento(!e.matches))
  tour.onclick=()=>{
    if(visita){detener();history.replaceState(null,'',vista(activo));return}
    if(!animado)movimiento(true)
    visita=true;avance=0
    rotuloTour();elegir(1)
  }
  function avanzar(dt){
    if(!visita)return
    avance+=dt/duracion
    if(avance>=1){
      avance=0
      if(activo<4)elegir(activo+1)
      else {detener();elegir(0);history.replaceState(null,'','#inicio');return}
    }
    if(activo)tiles[activo-1].style.setProperty('--avance',avance.toFixed(4))
  }
  function ciclo(ts){
    const dt=ultimo?Math.min(.067,(ts-ultimo)/1000):0
    ultimo=ts
    if(!ventana.open&&!document.hidden){
      if(animado){tiempo+=dt;avanzar(dt)}
      if(!animado||ts-previo>=13.5){
        if(animado&&dt>0&&tiempo>1&&mediciones<150){demora+=dt;mediciones++;if(mediciones===150&&demora/150>.032)render.reducir()}
        render.pintar(tiempo,tiempo);previo=ts
      }
    }
    requestAnimationFrame(ciclo)
  }
  window.addEventListener('hashchange',()=>{
    if(destinoAnterior())return
    if(ventana.open)ventana.close()
    if(location.hash!=='#divisiones')seleccionar(codigo(),true)
    mostrarEnlace()
  })
  window.addEventListener('pageshow',e=>{
    if(!e.persisted)return
    if(ventana.open)ventana.close()
    detener();elegir(codigo(),true);ultimo=0
  })
  document.addEventListener('visibilitychange',()=>{ultimo=0})
  // Deslizar sobre el escenario cambia de división. El desplazamiento vertical queda libre.
  portada.addEventListener('touchstart',e=>{
    origen=e.touches.length===1&&!e.target.closest('a,button:not(#pieza),nav')?[e.touches[0].clientX,e.touches[0].clientY]:null
  },{passive:true})
  portada.addEventListener('touchend',event=>{
    if(!origen)return
    const x=event.changedTouches[0].clientX-origen[0],y=event.changedTouches[0].clientY-origen[1]
    if(Math.abs(x)>65&&Math.abs(y)<Math.abs(x)*.5)seleccionar((activo+(x<0?1:4))%5)
    origen=null
  },{passive:true})
  function link(caption,topic){
    return '<button class="pill" data-info="'+topic+'">'+caption+' '+icono('arriba')+'</button>'
  }
  function mini(i,caption,sub){
    const v=vistas[i]
    return '<a class="proyecto" href="'+ruta(i)+(i===3?'#dimasur':'')+'"><img alt="" src="assets/'+v.imagen+'.webp"><span>'+sub+'</span><strong>'+caption+'</strong>'+icono('arriba')+'</a>'
  }
  function plantilla(i,tema,imagen,icon,subtitle,title,html,alt=''){
    let bloque=imagen?'<div class="vista"><img alt="'+alt+'" src="assets/'+imagen+'.webp">'+(i===4?'<img alt="" src="assets/cubo.webp">':'')+'</div>':''
    bloque+='<div class="ficha"><p class="linea">'+icono(icon)+subtitle+'</p><h2 id="vtitulo">'+title+'</h2>'+html+'</div>'
    ventana.style.setProperty('--luz',vistas[i].color)
    detalle.innerHTML=bloque
    ventana.dataset.tema=tema
    if(!ventana.open)ventana.showModal()
    ventana.scrollTop=0
    $('.cerrar').focus({preventScroll:true})
  }
  function mostrar(tema){
    if(tema==='proyectos'){
      plantilla(0,tema,'','capas','Proyectos','Software en operación.',
        '<p>Desde la venta de un pasaje hasta el cobro de un pedido en ferretería, cada proyecto nace de una tarea concreta.</p><div class="proyectos">'+mini(1,'Viajes en bus','Transporte')+mini(3,'Ferretería Dimasur','Comercio')+'</div>')
    }else if(tema==='empresa'){
      plantilla(0,tema,'lago','capas','Nuestra empresa','Ingeniería desde el sur de Chile.',
       '<p>En BUSKIT desarrollamos software desde 2007. Comenzamos junto a empresas de buses, conectando agencias, tripulaciones y pasajeros.</p><p>Con más de 60 millones de pasajes vendidos a través de BUSKIT, llevamos esa experiencia al agro, al comercio y a los proyectos a medida de Labs.</p><div class="botonera">'+link('Ver proyectos','proyectos')+'<button class="enlace" data-info="contacto-0">Hablemos '+icono('arriba')+'</button></div>')
    }else if(tema==='origen'){
      plantilla(0,tema,'gorbea','pico','Gorbea, La Araucanía','Aquí nace BUSKIT.',
        '<p>Desde la comuna de Gorbea, en el sur de Chile, diseñamos software junto a las personas que lo usan en terreno, en la oficina y en la ruta.</p><div class="botonera">'+link('Conoce BUSKIT','empresa')+'</div>',
        'Ilustración de Gorbea al atardecer, con la estación y el avión 488 en la plaza Reinaldo Müller.')
    }else if(tema.startsWith('contacto')){
      const id=tema.includes('-')?Number(tema.split('-')[1]):activo
      plantilla(id,tema,'','whatsapp','Contacto','Hablemos.',
        '<p>Cuéntanos qué necesita tu empresa y conversemos por WhatsApp.</p><label for="interes">Área de interés</label><select id="interes">'+vistas.map((v,i)=>'<option value="'+i+'">'+(i?'BUSKIT '+v.nombre:'Consulta general')+'</option>').join('')+'</select><p class="mensaje" aria-live="polite"></p><div class="botonera"><a class="pill" id="escribir" target="_blank" rel="noopener noreferrer">'+icono('whatsapp')+' Abrir WhatsApp '+icono('arriba')+'</a></div>')
      const area=$('#interes')
      area.value=String(id)
      area.onchange=()=>{
        const idx=Number(area.value)
        const mensaje=['Hola, me gustaría conversar sobre un proyecto de software para mi empresa.','Hola, me interesan las soluciones de BUSKIT Transporte para mi empresa de buses.','Hola, quiero conversar sobre software a medida para mi operación agrícola.','Hola, quiero conocer el software de gestión integral de BUSKIT Comercio.','Hola, me interesa desarrollar un proyecto a medida con BUSKIT Labs.'][idx]
        ventana.style.setProperty('--luz',vistas[idx].color)
        $('.mensaje').textContent=mensaje
        $('#escribir').href='https://wa.me/56966488750?text='+encodeURIComponent(mensaje)
      }
      area.onchange()
    }
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest('[data-scene],[data-info],#mas')
    if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
    if(+link.dataset.scene>0||(link.id==='mas'&&activo)){
      menusOff()
      return
    }
    e.preventDefault()
    const recuperar=opciones.contains(link)||menu.contains(link)&&menu.classList.contains('abierta')
    if(recuperar)(menu.classList.contains('abierta')?btnMenu:divs).focus({preventScroll:true})
    menusOff()
    if(link.dataset.scene)seleccionar(+link.dataset.scene)
    else mostrar(link.id==='mas'?'empresa':link.dataset.info)
  })
  $('.cerrar').onclick=()=>ventana.close()
  ventana.onclick=e=>{if(e.target===ventana)ventana.close()}
  function mostrarEnlace(){
    const tema=location.hash.slice(1)
    if(['contacto','proyectos','empresa'].includes(tema))mostrar(tema)
  }
  ventana.onclose=()=>{
    ultimo=0
    if(!ventana.open&&['#contacto','#proyectos','#empresa'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search)
  }
  movimiento(animado)
  elegir(codigo(),true)
  mostrarEnlace()
  requestAnimationFrame(ciclo)
})()
