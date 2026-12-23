// Esconde lo que se agrega a la página por fuera de su contenido (por ejemplo, el sello y el
// recuadro que pone el hosting). Lo propio de la página es el encabezado, el contenido y el pie.
(function () {
  var propios = { HEADER: 1, MAIN: 1, FOOTER: 1, DIALOG: 1, SCRIPT: 1, STYLE: 1, LINK: 1, NOSCRIPT: 1, TEMPLATE: 1 };
  function esconder(nodo) {
    if (nodo.nodeType !== 1 || propios[nodo.tagName]) return;
    nodo.style.setProperty('display', 'none', 'important');
    nodo.setAttribute('aria-hidden', 'true');
  }
  function revisar(raiz) {
    Array.prototype.forEach.call(raiz.children, esconder);
  }
  function iniciar() {
    revisar(document.body);
    var obs = new MutationObserver(function (cambios) {
      cambios.forEach(function (c) {
        Array.prototype.forEach.call(c.addedNodes, esconder);
      });
    });
    obs.observe(document.body, { childList: true });
    // Por si algo se agrega fuera del <body>
    var obsHtml = new MutationObserver(function (cambios) {
      cambios.forEach(function (c) {
        Array.prototype.forEach.call(c.addedNodes, function (n) {
          if (n.nodeType === 1 && n.tagName !== 'BODY' && n.tagName !== 'HEAD') esconder(n);
        });
      });
    });
    obsHtml.observe(document.documentElement, { childList: true });
  }
  if (document.body) iniciar();
  else document.addEventListener('DOMContentLoaded', iniciar);
})();
