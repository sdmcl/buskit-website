// Simulador local. Comparte la disponibilidad del bus sin usar cámara ni servicios externos.
function connectMobile({ deck, format, occupied, sales, showSale, showCargo }) {
  const mobile = document.getElementById('celular');
  const get = selector => mobile.querySelector(selector);
  const stage = get('.mobile-stage');
  const status = get('[role=status]');
  const cases = mobile.querySelectorAll('[data-mobile]');
  const seats = get('.mobile-seats');
  const book = get('#book');
  const cargo = get('#mobile-cargo');
  const capture = get('#capture');
  const photo = document.querySelector('#lab-cargo .attached-photo');
  const fullTrip = 3;
  let choice, photoStep;

  function announce(message) {
    status.textContent = message;
    stage.classList.add('synced');
  }
  stage.addEventListener('animationend', event => {
    if (event.target.matches('.signal-pulse')) stage.classList.remove('synced');
  });

  for (const trigger of document.querySelectorAll('[data-mobile]')) {
    trigger.addEventListener('click', () => {
      for (const button of cases) {
        const active = trigger.dataset.mobile === button.dataset.mobile;
        button.setAttribute('aria-pressed', active);
        document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
      }
      status.textContent = '';
    });
  }

  for (let i = deck.start; i < deck.start + deck.count; i++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.value = i;
    button.textContent = format(i);
    button.addEventListener('click', () => {
      choice = i;
      refreshSeats();
    });
    seats.appendChild(button);
  }
  const mobileSale = () => sales.find(sale => sale.mobile);
  function refreshSeats() {
    const sale = mobileSale();
    get('.mobile-pick').hidden = Boolean(sale);
    get('.phone-result').hidden = !sale;
    if (sale) {
      get('.phone-result p').textContent = 'Asiento ' + format(sale.seat) + ' · Piso 1';
      book.textContent = 'Deshacer compra';
      return;
    }
    if (choice && occupied(choice)) choice = null;
    for (const button of seats.children) {
      const seat = Number(button.value);
      button.disabled = Boolean(occupied(seat));
      if (!choice && !button.disabled) choice = seat;
      button.setAttribute('aria-label', 'Asiento ' + format(seat) + (button.disabled ? ', ocupado' : ', libre'));
      button.setAttribute('aria-pressed', seat === choice);
    }
    book.disabled = !choice;
    book.textContent = choice ? 'Simular compra · ' + format(choice) : 'Sin cupos en el piso 1';
  }
  book.addEventListener('click', () => {
    const sale = mobileSale();
    if (sale) {
      sales.splice(sales.indexOf(sale), 1);
      announce('Compra deshecha. El asiento vuelve a estar libre.');
    } else if (choice && !occupied(choice)) {
      sales.push({ seat: choice, leg: fullTrip, mobile: true });
      announce('Compra simulada. Asiento ' + format(choice) + ' ocupado en el bus interactivo.');
    }
    refreshSeats();
    mobile.dispatchEvent(new Event('availabilitychange'));
  });
  get('#mobile-travel a').addEventListener('click', () => showSale(mobileSale()));

  const instructions = [
    ['Apunta a la etiqueta del bulto.', 'Simular escaneo'],
    ['Bulto identificado. Registra una foto para la agencia.', 'Simular foto'],
    ['Foto disponible en la orden de flete de la agencia.', 'Reiniciar ejemplo']
  ];
  function showPhoto(step) {
    photoStep = step;
    cargo.dataset.step = step;
    get('.photo-hint').textContent = instructions[step][0];
    capture.textContent = instructions[step][1];
    photo.hidden = get('#mobile-cargo a').hidden = step !== 2;
  }
  capture.addEventListener('click', () => {
    showPhoto((photoStep + 1) % instructions.length);
    announce(instructions[photoStep][0]);
  });
  get('#mobile-cargo a').addEventListener('click', showCargo);

  function reset() {
    choice = null;
    refreshSeats();
    showPhoto(0);
    status.textContent = '';
  }
  return { refreshSeats, reset };
}
