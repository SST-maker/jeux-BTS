(() => {
  'use strict';
  const year = Number(document.body.dataset.year);
  const access = window.NCR_ACCESS;
  const form = document.getElementById('access-form');
  const code = document.getElementById('code');
  const error = document.getElementById('access-error');
  const submit = form.querySelector('button');
  let opened = false;

  function authorized() {
    try {
      const session = JSON.parse(sessionStorage.getItem('ncr.class.access'));
      return session?.year === year && session.hash === access.hashes[year];
    } catch {
      return false;
    }
  }

  function openWorkshop() {
    if (opened) return;
    opened = true;
    document.body.classList.remove('locked');
    form.reset();
    window.NCRAtelierVitrines(year);
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (opened || submit.disabled) return;
    error.textContent = '';
    submit.disabled = true;
    try {
      const bytes = new TextEncoder().encode(access.salt + ':' + code.value);
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
      const hash = Array.from(digest, b => b.toString(16).padStart(2, '0')).join('');
      if (hash !== access.hashes[year]) {
        error.textContent = 'Ce code ne correspond pas à cette année.';
        code.focus();
        return;
      }
      try {
        sessionStorage.setItem('ncr.class.access', JSON.stringify({year, hash}));
      } catch {
        // Un navigateur sans stockage de session permet aussi une ouverture temporaire.
      }
    } catch {
      error.textContent = 'Vérification indisponible. Ouvre le catalogue en HTTPS ou dans un navigateur récent.';
      return;
    } finally {
      submit.disabled = false;
    }
    openWorkshop();
  });

  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    if (opened && !authorized()) location.reload();
    else if (authorized()) openWorkshop();
  });

  if (authorized()) openWorkshop();
  else code.focus();
})();
