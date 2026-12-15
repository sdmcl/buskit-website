(() => {
  const form = document.querySelector('.contact-form');
  const status = form.querySelector('.contact-status');
  const submit = form.querySelector('button[type="submit"]');
  const initialStatus = status.textContent;

  for (const link of document.querySelectorAll('[data-consulta]')) {
    link.addEventListener('click', () => {
      form.elements.sistema.value = link.dataset.consulta;
      status.textContent = initialStatus;
    });
  }

  // La portada de GitHub Pages usa el correo del visitante. El receptor HTTP
  // se conserva para las instalaciones que disponen de un servicio de envío.
  if (form.dataset.contacto === 'correo') {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const { empresa, correo, sistema, mensaje } = form.elements;
      const asunto = 'BUSKIT · ' + sistema.selectedOptions[0].textContent;
      const texto = [
        'Empresa: ' + empresa.value.trim(),
        'Correo de contacto: ' + correo.value.trim(),
        'Sistema de interés: ' + sistema.selectedOptions[0].textContent,
        '', mensaje.value.trim()
      ].join('\r\n');
      const destino = ['pablo', 'bus-kit.com'].join('@');
      status.textContent = 'Confirma el envío en tu aplicación de correo. Si no se abre, revisa tu aplicación de correo predeterminada.';
      location.href = 'mailto:' + destino + '?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(texto);
    });
    return;
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    if (location.protocol === 'file:') {
      status.textContent = 'El envío de consultas requiere abrir la página desde el sitio web.';
      return;
    }

    submit.disabled = true;
    status.textContent = 'Enviando consulta…';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams(new FormData(form))
      });
      const result = response.headers.get('content-type')?.includes('application/json')
        ? await response.json() : null;
      if (response.ok && result?.recibida === true) {
        form.reset();
        status.textContent = 'Consulta recibida. El equipo comercial te responderá al correo indicado.';
      } else if (response.status === 429) {
        status.textContent = 'Se alcanzó el límite de envíos. Intenta nuevamente más tarde.';
      } else {
        status.textContent = 'No se pudo enviar la consulta. Tus datos siguen en el formulario para que puedas reintentar.';
      }
    } catch {
      status.textContent = 'La conexión se interrumpió. Tus datos siguen en el formulario.';
    } finally {
      submit.disabled = false;
    }
  });
})();
