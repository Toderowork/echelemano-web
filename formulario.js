// Formulario «Quiero probarla»: se abre en una ventana y envía los datos a la función
// «interesados» de Supabase, que los guarda. La página no lleva claves.
(function () {
  var URL_FUNCION = 'https://xypivwflicrdpbvyhpgs.supabase.co/functions/v1/interesados';
  var dialogo = document.getElementById('formulario');
  var form = document.getElementById('formulario-piloto');
  if (!dialogo || !form || typeof dialogo.showModal !== 'function') return; // sin soporte: queda el enlace a Contacto

  var error = form.querySelector('.formulario-error');
  var enviar = form.querySelector('.formulario-enviar');
  var pasoDatos = form.querySelector('[data-paso="datos"]');
  var pasoListo = form.querySelector('[data-paso="listo"]');

  function abrir(e) {
    e.preventDefault();
    var menu = document.getElementById('menu-movil');
    if (menu && !menu.hidden) document.querySelector('.menu-abrir').click();
    pasoDatos.hidden = false;
    pasoListo.hidden = true;
    error.hidden = true;
    dialogo.showModal();
    setTimeout(function () {
      form.nombre.focus();
    }, 50);
  }
  document.querySelectorAll('[data-formulario]').forEach(function (a) {
    a.addEventListener('click', abrir);
  });
  dialogo.querySelectorAll('[data-cerrar]').forEach(function (b) {
    b.addEventListener('click', function () {
      dialogo.close();
    });
  });
  // Cerrar al tocar fuera de la ventana
  dialogo.addEventListener('click', function (e) {
    if (e.target === dialogo) dialogo.close();
  });

  function actualizarRol() {
    var trabajador = form.rol.value === 'trabajador';
    form.querySelector('[data-solo="trabajador"]').hidden = !trabajador;
    form.querySelector('[data-texto-contratante]').hidden = trabajador;
    form.querySelector('[data-texto-trabajador]').hidden = !trabajador;
  }
  form.querySelectorAll('input[name="rol"]').forEach(function (r) {
    r.addEventListener('change', actualizarRol);
  });
  actualizarRol();

  form.addEventListener('input', function () {
    error.hidden = true;
  });
  function mostrarError(texto, campo) {
    error.textContent = texto;
    error.hidden = false;
    if (campo) campo.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    error.hidden = true;
    var celular = form.celular.value.replace(/\D/g, '').replace(/^57(?=3\d{9}$)/, '');
    if (form.nombre.value.trim().length < 2) return mostrarError('Escribe tu nombre.', form.nombre);
    if (!/^3\d{9}$/.test(celular))
      return mostrarError('Escribe un celular de 10 dígitos que empiece por 3.', form.celular);
    if (!form.municipio.value) return mostrarError('Elige tu municipio.', form.municipio);
    if (!form.acepta_datos.checked)
      return mostrarError('Para enviarnos tus datos, acepta la política de privacidad.', form.acepta_datos);

    var datos = {
      nombre: form.nombre.value.trim(),
      celular: celular,
      municipio: form.municipio.value,
      rol: form.rol.value,
      oficio: form.rol.value === 'trabajador' ? form.oficio.value : '',
      mensaje: form.mensaje.value.trim(),
      acepta_datos: true,
      sitio_web: form.sitio_web.value,
    };
    enviar.disabled = true;
    enviar.textContent = 'Enviando…';
    fetch(URL_FUNCION, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    })
      .then(function (r) {
        return r.json().catch(function () {
          return { ok: false };
        });
      })
      .then(function (r) {
        if (!r.ok) throw new Error(r.error || '');
        var primerNombre = datos.nombre.split(/\s+/)[0];
        form.querySelector('[data-nombre]').textContent = primerNombre ? ', ' + primerNombre : '';
        pasoDatos.hidden = true;
        pasoListo.hidden = false;
        form.reset();
        actualizarRol();
      })
      .catch(function (err) {
        mostrarError(
          (err && err.message) || 'No pudimos enviar tus datos. Revisa tu internet e inténtalo de nuevo.'
        );
      })
      .then(function () {
        enviar.disabled = false;
        enviar.textContent = 'Enviar';
      });
  });
})();
