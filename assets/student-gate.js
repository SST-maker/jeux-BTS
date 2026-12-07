(function () {
  'use strict';

  const gates = new WeakMap();
  let removeActiveGuard = null;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(action, label, primary = false) {
    const node = element('button', primary ? 'student-btn student-btn-primary' : 'student-btn', label);
    node.type = 'button';
    node.dataset.student = action;
    return node;
  }

  function closeVault(vault) {
    if (vault) Promise.resolve(vault.close()).catch(() => {});
  }

  function show({host, year, title, gameId, legacyKey, onReady}) {
    gates.get(host)?.();
    const panel = element('section', 'student-gate');
    panel.id = 'student-gate';
    panel.setAttribute('aria-labelledby', 'student-gate-heading');
    const subject = element('p', 'student-gate-subject',
      [Number(year) === 1 ? 'BTS · 1re année' : 'BTS · 2e année', title].filter(Boolean).join(' / '));
    const heading = element('h1', 'student-gate-heading', 'Ma partie');
    heading.id = 'student-gate-heading';
    heading.tabIndex = -1;
    const lead = element('p', 'student-gate-lead');
    const actions = element('div', 'student-actions');
    const hint = element('p', 'student-gate-help', 'Sur un ordinateur partagé, ouvre ton propre profil de navigateur avant de jouer.');
    const status = element('p', 'student-gate-status');
    status.setAttribute('role', 'status');
    panel.append(subject, heading, lead, actions, hint, status);
    host.replaceChildren(panel);

    let exists = false;
    let generation = 0;
    let disposed = false;

    function current(token) {
      return !disposed && generation === token && panel.parentNode === host && panel.isConnected;
    }

    function busy(message) {
      panel.setAttribute('aria-busy', 'true');
      actions.querySelectorAll('button').forEach(item => { item.disabled = true; });
      status.textContent = message;
    }

    function reset() {
      panel.removeAttribute('aria-busy');
      actions.replaceChildren();
      status.textContent = '';
    }

    function choices() {
      reset();
      heading.textContent = 'Ma partie';
      lead.textContent = 'La progression de ce jeu reste dans ce navigateur.';
      hint.hidden = false;
      if (exists) {
        actions.append(button('resume', 'Reprendre ma partie', true), button('new', 'Recommencer'));
      } else {
        actions.append(button('new', 'Commencer ma partie', true));
      }
    }

    function confirmRestart() {
      reset();
      heading.textContent = 'Recommencer ce jeu ?';
      lead.textContent = 'Ta progression et tes réponses seront remplacées pour ce jeu sur ce navigateur. Tes autres jeux resteront disponibles.';
      hint.hidden = true;
      actions.append(button('back', 'Garder ma partie', true), button('confirm', 'Recommencer ce jeu'));
      heading.focus();
    }

    function fail(error) {
      reset();
      heading.textContent = 'Ouvrir ma partie';
      lead.textContent = error?.code === 'CONFLICT'
        ? 'Cette partie est ouverte ou a changé dans un autre onglet. Ferme l’autre onglet puis réessaie.'
        : 'La sauvegarde est inaccessible. Vérifie que le stockage du site est autorisé dans ce navigateur puis réessaie.';
      actions.append(button('retry', 'Réessayer', true));
      if (error?.code === 'DAMAGED') {
        exists = true;
        lead.textContent = 'Cette sauvegarde est illisible. Tu peux réessayer ou recommencer ce jeu.';
        actions.append(button('new', 'Recommencer'));
      }
      if (error?.code === 'STORAGE_UNAVAILABLE' && window.NCRBrowserProgress?.temporary) {
        lead.textContent = 'Ce navigateur ne peut pas enregistrer ta progression. Tu peux jouer pour cette séance et télécharger ton bilan avant de quitter.';
        actions.append(button('temporary', 'Jouer sans sauvegarde'));
      }
      hint.hidden = false;
      heading.focus();
    }

    async function refresh() {
      const token = ++generation;
      reset();
      heading.textContent = 'Ma partie';
      lead.textContent = 'La progression de ce jeu reste dans ce navigateur.';
      hint.hidden = false;
      busy('Vérification de la sauvegarde…');
      try {
        const found = await window.NCRBrowserProgress.exists(year, gameId, legacyKey);
        if (!current(token)) return;
        exists = found;
        choices();
      } catch (error) { if (current(token)) fail(error); }
    }

    async function start(mode) {
      const token = ++generation;
      busy('Ouverture de la partie…');
      let vault;
      try {
        const storage = window.NCRBrowserProgress;
        if (mode === 'new') {
          const found = await storage.exists(year, gameId, legacyKey);
          if (!current(token)) return;
          if (found) {
            exists = true;
            choices();
            status.textContent = 'Une partie de ce jeu vient d’être enregistrée dans ce navigateur.';
            actions.querySelector('[data-student="resume"]').focus();
            return;
          }
        }
        vault = mode === 'temporary' ? await storage.temporary(gameId)
          : await storage.open(year, gameId, legacyKey, {fresh:mode === 'confirm', emptyOnly:mode === 'new'});
        if (!current(token)) { closeVault(vault); return; }
        cleanup();
        const opening = element('p', 'student-gate-loading', 'Ouverture de la partie…');
        opening.setAttribute('role', 'status');
        host.replaceChildren(opening);
        try {
          await onReady(vault);
        } catch (error) {
          closeVault(vault);
          if (opening.parentNode === host) {
            show({host, year, title, gameId, legacyKey, onReady});
            const notice = host.querySelector('.student-gate-help');
            if (notice) notice.textContent = 'Impossible de lire la partie. Vérifie la sauvegarde de ce navigateur puis réessaie.';
          }
        }
      } catch (error) { if (current(token)) fail(error); }
    }

    function leave() {
      ++generation;
      choices();
    }

    function restore(event) { if (event.persisted && !disposed) refresh(); }

    function cleanup() {
      if (disposed) return;
      disposed = true;
      ++generation;
      observer.disconnect();
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('pageshow', restore);
      panel.remove();
      if (gates.get(host) === cleanup) gates.delete(host);
    }

    panel.addEventListener('click', event => {
      const control = event.target.closest('[data-student]');
      if (!control || control.disabled || disposed || panel.hasAttribute('aria-busy')) return;
      switch (control.dataset.student) {
        case 'new': if (exists) confirmRestart(); else start('new'); break;
        case 'resume':
        case 'temporary':
        case 'confirm': start(control.dataset.student); break;
        case 'back': choices(); actions.querySelector('[data-student="new"]').focus(); break;
        case 'retry': refresh(); break;
      }
    });
    const observer = new MutationObserver(() => {
      if (!panel.isConnected || panel.parentNode !== host) cleanup();
    });
    observer.observe(host, {childList:true});
    if (host.parentNode) observer.observe(host.parentNode, {childList:true});
    window.addEventListener('pagehide', leave);
    window.addEventListener('pageshow', restore);
    gates.set(host, cleanup);
    refresh();
    heading.focus();
    return cleanup;
  }

  function guard({onLock, temporary = false}) {
    removeActiveGuard?.();
    const banner = element('div', 'student-session-tools');
    const row = element('div', 'student-session-row');
    const quit = button('quit', 'Quitter ma partie');
    if (temporary) {
      const warning = element('span', 'student-session-warning', 'Partie sans sauvegarde · Télécharge ton bilan avant de quitter.');
      warning.setAttribute('role', 'status');
      row.append(warning);
    }
    row.append(quit);
    banner.append(row);
    const main = document.querySelector('main');
    if (main) main.before(banner); else document.body.prepend(banner);
    let active = true;
    function cleanup() {
      if (!active) return;
      active = false;
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('pageshow', restore);
      banner.remove();
      if (removeActiveGuard === cleanup) removeActiveGuard = null;
    }
    function lock(reason) {
      if (!active) return;
      cleanup();
      onLock(reason);
    }
    function leave() { lock('pagehide'); }
    function restore(event) { if (event.persisted) lock('history'); }
    quit.addEventListener('click', () => lock('quit'));
    window.addEventListener('pagehide', leave);
    window.addEventListener('pageshow', restore);
    removeActiveGuard = cleanup;
    return cleanup;
  }

  window.NCRStudentGate = Object.freeze({show, guard});
})();
