(() => {
  const ticket = document.querySelector('#pasajes .ticket');
  const stops = ticket.querySelectorAll('.stops dd');
  const via = ticket.querySelector('.pass-via');
  const caption = ticket.querySelector('.pass-back p');
  const line = ticket.querySelector('.pass-stops');
  const views = Array.from(ticket.querySelectorAll('.pass-scenery img'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Cada secuencia corresponde a los paisajes del reverso en el orden del viaje.
  const cities = ['Puerto Montt', 'Temuco', 'Santiago'];
  const journeys = [[0, 1, 2], [2, 1], [1, 0], [2, 1, 0], [0, 1], [1, 2]];
  let journey = 0;
  let timer;
  let visible = false;

  function printFace(route) {
    stops[0].textContent = cities[route[0]];
    via.hidden = route.length === 2;
    stops[2].textContent = cities[route.at(-1)];
  }

  function visit(route, index) {
    const city = route[index];
    views.forEach((image, i) => image.classList.toggle('current', i === city));
    caption.firstElementChild.textContent = index === 0 ? 'Origen' : index === route.length - 1 ? 'Destino' : 'Escala';
    caption.lastElementChild.textContent = cities[city];
    line.style.setProperty('--progress', 100 * index / (route.length - 1) + '%');
  }

  function prepareTrip(route) {
    line.replaceChildren(...route.map((city, i) => {
      const label = document.createElement('span');
      label.textContent = cities[city];
      label.style.left = 100 * i / (route.length - 1) + '%';
      return label;
    }));
    visit(route, 0);
  }

  // Cambiar los datos de cada cara mientras queda fuera de vista evita saltos.
  function showTrip() {
    const route = journeys[journey];
    prepareTrip(route);
    ticket.classList.add('reversed');
    let index = 0;
    function advance() {
      visit(route, ++index);
      if (index < route.length - 1) {
        timer = setTimeout(advance, 1350);
        return;
      }
      journey = (journey + 1) % journeys.length;
      printFace(journeys[journey]);
      timer = setTimeout(() => {
        ticket.classList.remove('reversed');
        timer = setTimeout(showTrip, 5150);
      }, 1650);
    }
    timer = setTimeout(advance, 1500);
  }

  function sync() {
    clearTimeout(timer);
    const play = visible && !document.hidden && !reduced.matches;
    ticket.classList.toggle('running', play);
    ticket.classList.remove('reversed');
    if (reduced.matches) journey = 0;
    printFace(journeys[journey]);
    if (play) timer = setTimeout(showTrip, 4300);
  }

  new IntersectionObserver(entries => {
    visible = entries.at(-1).intersectionRatio >= .25;
    sync();
  }, { threshold: .25 }).observe(ticket);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
})();
