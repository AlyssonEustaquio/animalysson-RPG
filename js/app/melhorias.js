/* Melhorias transversais: teclado e foco, modal acessível, rotas por hash e buscas sem engasgo. */
(function () {
  var VIEWS = ["character", "items", "monsters", "spells", "maps", "dice"];

  /* 1. Campos clicáveis da ficha: foco por teclado, Enter/Espaço e papel de botão. */
  function tornarAcessiveis(raiz) {
    (raiz || document).querySelectorAll(".clickable[onclick]").forEach(function (el) {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
      if (!el.hasAttribute("role")) el.setAttribute("role", "button");
    });
  }

  /* 2. Modal: role/aria, foco inicial, foco preso (Tab) e retorno do foco ao fechar. */
  var retornoFoco = null;
  var modalAberta = false;

  function focaveis(modal) {
    return Array.prototype.filter.call(
      modal.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'),
      function (el) { return !el.disabled && el.offsetParent !== null; }
    );
  }

  function ajustarModal() {
    var modal = document.querySelector("#modal-root .modal");
    if (!modal) {
      if (modalAberta) {
        modalAberta = false;
        if (retornoFoco && document.contains(retornoFoco)) retornoFoco.focus();
        retornoFoco = null;
      }
      return;
    }
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    var titulo = modal.querySelector("h2");
    if (titulo) modal.setAttribute("aria-label", titulo.textContent);
    modal.setAttribute("tabindex", "-1");
    if (!modalAberta) {
      modalAberta = true;
      retornoFoco = document.activeElement;
    }
    var ativo = document.activeElement;
    if (!ativo || ativo === document.body || !modal.contains(ativo)) modal.focus({ preventScroll: true });
  }

  /* Observa só inserções/remoções (não atributos), então não há laço com os setAttribute acima. */
  var agendado = false;
  function aoMudar() {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(function () {
      agendado = false;
      tornarAcessiveis(document.getElementById("app"));
      ajustarModal();
    });
  }
  new MutationObserver(aoMudar).observe(document.body, { childList: true, subtree: true });

  document.addEventListener("keydown", function (e) {
    var alvo = e.target;
    if ((e.key === "Enter" || e.key === " ") && alvo && alvo.classList && alvo.classList.contains("clickable") && alvo.hasAttribute("onclick")) {
      e.preventDefault();
      alvo.click();
      return;
    }
    var modal = document.querySelector("#modal-root .modal");
    if (!modal) return;
    if (e.key === "Escape" && typeof closeModal === "function") {
      e.preventDefault();
      closeModal();
    } else if (e.key === "Tab") {
      var lista = focaveis(modal);
      if (!lista.length) return;
      var primeiro = lista[0], ultimo = lista[lista.length - 1];
      if (e.shiftKey && (document.activeElement === primeiro || document.activeElement === modal)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
      }
    }
  });

  /* 3. Rotas por hash (#items, #spells...): link direto e botão Voltar funcionam. */
  function viewDoHash() {
    var h = (location.hash || "").replace(/^#/, "");
    return VIEWS.indexOf(h) >= 0 ? h : null;
  }
  var trocarOriginal = switchView;
  switchView = function (view) {
    trocarOriginal(view);
    try {
      if (location.hash !== "#" + ACTIVE_VIEW) history.pushState(null, "", "#" + ACTIVE_VIEW);
    } catch (e) { /* file:// ou iframe sem history: ignora */ }
  };
  window.addEventListener("hashchange", function () {
    var v = viewDoHash();
    if (v && v !== ACTIVE_VIEW) trocarOriginal(v);
  });
  var inicial = viewDoHash();
  if (inicial) ACTIVE_VIEW = inicial;

  /* 4. Buscas: espera o usuário parar de digitar antes de refiltrar o catálogo. */
  function debounce(fn, ms) {
    var t;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, ms);
    };
  }
  ["itemSearch", "monsterSearch", "spellSearch"].forEach(function (nome) {
    if (typeof window[nome] === "function") window[nome] = debounce(window[nome], 150);
  });
})();
