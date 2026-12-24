// Formulario «Escríbenos»: se abre al tocar el correo de contacto (enlaces con data-contacto) y
// envía el mensaje a la función «contacto» de Supabase, que lo guarda y avisa al equipo.
// La página no lleva claves. Sin JavaScript, el enlace sigue abriendo el correo.
(function () {
  var URL_FUNCION = 'https://xypivwflicrdpbvyhpgs.supabase.co/functions/v1/contacto';
  var enlaces = document.querySelectorAll('[data-contacto]');
  if (!enlaces.length || typeof HTMLDialogElement !== 'function') return;

  var AYUDAS = {
    pregunta: '¿Qué quieres saber sobre Échele Mano?',
    trabajar: 'Cuéntanos tu oficio, tu municipio y tu experiencia.',
    problema: 'Cuéntanos qué pasó y, si lo tienes, el número de referencia del trabajo (EM-…).',
    datos: 'Cuéntanos si quieres consultar, corregir o borrar tus datos.',
    empresa: 'Cuéntanos de tu empresa y qué te interesa.',
    otro: 'Escribe tu mensaje.',
  };

  var dialogo = document.createElement('dialog');
  dialogo.className = 'formulario';
  dialogo.setAttribute('aria-labelledby', 'contacto-titulo');
  dialogo.innerHTML =
    '<button type="button" class="formulario-cerrar" aria-label="Cerrar" data-cerrar>×</button>' +
    '<form novalidate>' +
    '<div data-paso="datos">' +
    '<p class="antetitulo">Contacto</p>' +
    '<h2 id="contacto-titulo">Escríbenos</h2>' +
    '<p class="formulario-intro">Cuéntanos qué necesitas y te respondemos por WhatsApp o por correo.</p>' +
    '<label class="campo"><span>¿Sobre qué nos escribes?</span>' +
    '<select name="motivo" required>' +
    '<option value="" disabled selected>Elige el motivo</option>' +
    '<option value="pregunta">Tengo una pregunta</option>' +
    '<option value="trabajar">Quiero trabajar con Échele Mano</option>' +
    '<option value="problema">Tengo un problema con un trabajo</option>' +
    '<option value="datos">Mis datos personales</option>' +
    '<option value="empresa">Soy una empresa o quiero una alianza</option>' +
    '<option value="otro">Otro</option>' +
    '</select></label>' +
    '<label class="campo"><span>Nombre</span><input name="nombre" autocomplete="name" maxlength="80" required /></label>' +
    '<div class="campo-doble">' +
    '<label class="campo"><span>Celular (WhatsApp)</span><input name="celular" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="300 123 4567" maxlength="14" /></label>' +
    '<label class="campo"><span>Correo</span><input name="correo" type="email" autocomplete="email" maxlength="120" placeholder="tu@correo.com" /></label>' +
    '</div>' +
    '<p class="campo-nota">Déjanos al menos uno de los dos para responderte.</p>' +
    '<label class="campo"><span>Mensaje</span><textarea name="mensaje" rows="4" maxlength="1000" required placeholder="Elige primero el motivo"></textarea></label>' +
    '<label class="campo-trampa" aria-hidden="true">Sitio web <input name="sitio_web" tabindex="-1" autocomplete="off" /></label>' +
    '<label class="casilla"><input type="checkbox" name="acepta_datos" required />' +
    '<span>Acepto que Todero S.A.S. use estos datos para responder mi mensaje, según la ' +
    '<a href="/privacidad.html" target="_blank" rel="noopener">política de privacidad</a>.</span></label>' +
    '<p class="formulario-error" role="alert" hidden></p>' +
    '<button type="submit" class="boton principal formulario-enviar">Enviar mensaje</button>' +
    '<p class="campo-nota centro">También puedes escribir a <a href="mailto:contacto@echelemano.com">contacto@echelemano.com</a></p>' +
    '</div>' +
    '<div class="formulario-listo" data-paso="listo" hidden>' +
    '<div class="listo-icono" aria-hidden="true">✓</div>' +
    '<h2>¡Gracias<span data-nombre></span>!</h2>' +
    '<p>Recibimos tu mensaje y te responderemos lo antes posible.</p>' +
    '<button type="button" class="boton secundario" data-cerrar>Cerrar</button>' +
    '</div>' +
    '</form>';
  document.body.appendChild(dialogo);

  var form = dialogo.querySelector('form');
  var error = form.querySelector('.formulario-error');
  var enviar = form.querySelector('.formulario-enviar');
  var pasoDatos = form.querySelector('[data-paso="datos"]');
  var pasoListo = form.querySelector('[data-paso="listo"]');

  enlaces.forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      pasoDatos.hidden = false;
      pasoListo.hidden = true;
      error.hidden = true;
      dialogo.showModal();
      setTimeout(function () {
        form.motivo.focus();
      }, 50);
    });
  });
  dialogo.querySelectorAll('[data-cerrar]').forEach(function (b) {
    b.addEventListener('click', function () {
      dialogo.close();
    });
  });
  dialogo.addEventListener('click', function (e) {
    if (e.target === dialogo) dialogo.close();
  });
  form.addEventListener('input', function () {
    error.hidden = true;
  });
  form.motivo.addEventListener('change', function () {
    form.mensaje.placeholder = AYUDAS[form.motivo.value] || '';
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
    var correo = form.correo.value.trim();
    if (!form.motivo.value) return mostrarError('Elige el motivo de tu mensaje.', form.motivo);
    if (form.nombre.value.trim().length < 2) return mostrarError('Escribe tu nombre.', form.nombre);
    if (!celular && !correo)
      return mostrarError('Déjanos un celular o un correo para responderte.', form.celular);
    if (celular && !/^3\d{9}$/.test(celular))
      return mostrarError('Escribe un celular de 10 dígitos que empiece por 3.', form.celular);
    if (correo && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo))
      return mostrarError('Revisa tu correo.', form.correo);
    if (form.mensaje.value.trim().length < 10)
      return mostrarError('Cuéntanos un poco más (mínimo 10 caracteres).', form.mensaje);
    if (!form.acepta_datos.checked)
      return mostrarError('Para enviarnos tus datos, acepta la política de privacidad.', form.acepta_datos);

    var nombre = form.nombre.value.trim();
    enviar.disabled = true;
    enviar.textContent = 'Enviando…';
    fetch(URL_FUNCION, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: nombre,
        celular: celular,
        correo: correo,
        motivo: form.motivo.value,
        mensaje: form.mensaje.value.trim(),
        acepta_datos: true,
        sitio_web: form.sitio_web.value,
      }),
    })
      .then(function (r) {
        return r.json().catch(function () {
          return { ok: false };
        });
      })
      .then(function (r) {
        if (!r.ok) throw new Error(r.error || '');
        var primerNombre = nombre.split(/\s+/)[0];
        form.querySelector('[data-nombre]').textContent = primerNombre ? ', ' + primerNombre : '';
        pasoDatos.hidden = true;
        pasoListo.hidden = false;
        form.reset();
      })
      .catch(function (err) {
        mostrarError(
          (err && err.message) || 'No pudimos enviar tu mensaje. Revisa tu internet e inténtalo de nuevo.'
        );
      })
      .then(function () {
        enviar.disabled = false;
        enviar.textContent = 'Enviar mensaje';
      });
  });
})();
