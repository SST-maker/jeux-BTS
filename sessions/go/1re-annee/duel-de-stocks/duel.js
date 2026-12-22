'use strict';

(() => {
  const main = document.getElementById('main');
  const notice = document.getElementById('notice');

  function firstYear() {
    try {
      const session = JSON.parse(sessionStorage.getItem('ncr.class.access'));
      return session?.year === 1 && session.hash && session.hash === window.NCR_ACCESS?.hashes?.[1];
    } catch {
      return false;
    }
  }

  function openSession() {
    if (!firstYear()) {
      main.replaceChildren(notice);
      return;
    }
    if (document.getElementById('duel')) return;

    // Le jeu garde son propre document, ses raccourcis et sa sauvegarde.
    const frame = document.createElement('iframe');
    frame.id = 'duel';
    frame.title = 'Duel de stocks · Spéciale Noël';
    frame.allowFullscreen = true;
    frame.src = './NCR_GO_1A_Duel_de_stocks.html';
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
