'use strict';

(() => {
  const main = document.getElementById('main');
  const notice = document.getElementById('notice');

  function secondYear() {
    try {
      const session = JSON.parse(sessionStorage.getItem('ncr.class.access'));
      return session?.year === 2 && session.hash && session.hash === window.NCR_ACCESS?.hashes?.[2];
    } catch {
      return false;
    }
  }

  function openSession() {
    if (!secondYear()) {
      main.replaceChildren(notice);
      return;
    }
    if (document.getElementById('vendredi')) return;

    // Le jeu garde son propre document, ses raccourcis et sa sauvegarde.
    const frame = document.createElement('iframe');
    frame.id = 'vendredi';
    frame.title = 'Le client qui paie vendredi · Spéciale Noël';
    frame.allowFullscreen = true;
    frame.src = './NCR_GO_2A_Le_client_du_vendredi.html';
    frame.addEventListener('load', () => {
      if (location.protocol !== 'file:' && !frame.contentDocument?.getElementById('stage')) {
        notice.textContent = 'Le jeu n’a pas pu être chargé. Retourne aux séances et réessaie.';
        main.replaceChildren(notice);
      }
    }, { once: true });
    main.replaceChildren(frame);
  }

  openSession();
  window.addEventListener('pageshow', event => {
    if (event.persisted) openSession();
  });
})();
