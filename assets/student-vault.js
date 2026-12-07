/* One local save per browser, year and activity. */
(function (host) {
  'use strict';
  const prefix = 'ncr.missions.browser.v1.';
  const messages = {
    STORAGE_UNAVAILABLE: 'Ce navigateur ne peut pas enregistrer la progression.',
    CONFLICT: 'Une autre fenêtre a modifié cette partie. Rouvre le jeu pour retrouver la version enregistrée.',
    CLOSED: 'Cette partie est fermée.',
    DAMAGED: 'Cette sauvegarde est illisible. Tu peux recommencer depuis le choix de la partie.',
    INVALID_DATA: 'Les données de cette partie sont invalides.'
  };

  function failure(code) { return Object.assign(new Error(messages[code]), {code}); }
  function validGame(id) { return typeof id === 'string' && /^[a-zA-Z0-9_-]{1,120}$/.test(id); }
  function locationFor(year, id, legacyKey) {
    if (!validGame(id) || !['1', '2'].includes(String(year))) throw failure('INVALID_DATA');
    const expected = (/^go[12]$/.test(id) ? 'ncr.go.missions.' : 'ncr.missions.session.') + id;
    if (legacyKey != null && legacyKey !== expected) throw failure('INVALID_DATA');
    const previousYear = id.match(/^go([12])$/)?.[1] || id.match(/^[a-z]+-([12])-/)?.[1];
    return {key:prefix + year + '.' + id, legacy:previousYear === String(year) ? legacyKey : null};
  }
  function disk(operation) {
    try { return operation(host.localStorage); }
    catch { throw failure('STORAGE_UNAVAILABLE'); }
  }
  function checkStorage() {
    const probe = prefix + 'test.' + Math.random().toString(36).slice(2);
    disk(storage => { storage.setItem(probe, '1'); storage.removeItem(probe); });
  }
  function parse(text) {
    let object;
    try { object = JSON.parse(text); } catch { throw failure('DAMAGED'); }
    if (!object || typeof object !== 'object' || Array.isArray(object)) throw failure('DAMAGED');
    return object;
  }
  function dataFrom(text) {
    const record = parse(text);
    if (record.v !== 1 || typeof record.rev !== 'string' || !Object.hasOwn(record, 'data') ||
        (record.data !== null && (typeof record.data !== 'object' || Array.isArray(record.data)))) throw failure('DAMAGED');
    return record.data;
  }
  function encode(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw failure('INVALID_DATA');
    try {
      const text = JSON.stringify(data);
      parse(text);
      return text;
    } catch { throw failure('INVALID_DATA'); }
  }
  function withLock(key, callback) {
    const locks = host.navigator?.locks;
    return locks ? locks.request(key, callback) : callback();
  }
  function current(slot) { return disk(storage => storage.getItem(slot.key)); }
  function legacy(slot) { return slot.legacy ? disk(storage => storage.getItem(slot.legacy)) : null; }

  let sequence = 0;
  function unique() {
    return Date.now().toString(36) + '-' + (++sequence).toString(36) + '-' + Math.random().toString(36).slice(2);
  }
  function record(rev, text) {
    return '{"v":1,"rev":' + JSON.stringify(rev) + ',"data":' + text + '}';
  }
  function revision(raw) { return raw === null ? null : parse(raw).rev; }
  function put(key, text) { disk(storage => storage.setItem(key, text)); }
  function erase(key) { disk(storage => storage.removeItem(key)); }
  function markers(slot) {
    const prefix = slot.key + '/pending/';
    return disk(storage => {
      const keys = [];
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key?.startsWith(prefix)) keys.push(key);
      }
      return keys.sort();
    });
  }

  // A tab may disappear before its asynchronous Web Lock runs. Its synchronous
  // checkpoint is eligible only on the same starting revision or its own earlier commit.
  function recover(slot, apply) {
    const saved = current(slot), rev = revision(saved);
    let next = null;
    for (const key of markers(slot)) {
      const text = disk(storage => storage.getItem(key));
      if (text === null) continue;
      const entry = parse(text), suffix = key.slice((slot.key + '/pending/').length);
      const [writer, sequence] = suffix.split('/');
      const candidate = entry.head, writerPrefix = writer + '/';
      if (!candidate || typeof candidate.rev !== 'string' || !candidate.rev.startsWith(writerPrefix)) throw failure('DAMAGED');
      const sameWriter = rev?.startsWith(writerPrefix);
      const newer = sameWriter && Number(candidate.rev.slice(writerPrefix.length)) > Number(rev.slice(writerPrefix.length));
      if (entry.base === rev || newer) {
        const serial = Number(candidate.rev.slice(writerPrefix.length));
        if (!next || (next.writer === writer && serial > next.serial)) {
          next = {raw:JSON.stringify(candidate), key, writer, serial, immutable:Boolean(sequence)};
          dataFrom(next.raw);
        }
      } else if (apply && (!sameWriter || sequence)) {
        // A newer or competing commit has superseded this immutable checkpoint.
        erase(key);
      }
    }
    if (apply && next) {
      put(slot.key, next.raw);
      if (next.immutable) erase(next.key);
    }
    return next ? next.raw : saved;
  }

  function handle(id, slot, initial, initialData) {
    const writer = unique(), markerPrefix = slot ? slot.key + '/pending/' + writer + '/' : null;
    let expected = initial, data = initialData, staged = null, serial = 0;
    let closed = false, count = 0, lastError = null, tail = Promise.resolve();
    function check(gameId) {
      if (closed) throw failure('CLOSED');
      if (gameId !== id) throw failure('INVALID_DATA');
    }
    function checkRevision() {
      if (!slot) return;
      const actual = current(slot);
      if (actual === expected) return;
      // A reopened tab may already have promoted this writer's checkpoint.
      if (staged && revision(actual)?.startsWith(writer + '/')) {
        expected = actual;
        if (actual === staged.raw) {
          data = staged.text;
          erase(staged.key);
          staged = null;
        }
        return;
      }
      throw failure('CONFLICT');
    }
    function persist() {
      checkRevision();
      if (!staged) return;
      put(slot.key, staged.raw);
      expected = staged.raw;
      data = staged.text;
      erase(staged.key);
      staged = null;
    }
    function commit(text) {
      let rejected;
      if (slot) {
        try {
          checkRevision();
          const raw = record(writer + '/' + ++serial, text);
          const key = markerPrefix + serial;
          const checkpoint = '{"base":' + JSON.stringify(revision(expected)) + ',"head":' + raw + '}';
          put(key, checkpoint);
          const old = staged;
          staged = {raw, key, text};
          if (old) erase(old.key);
        } catch (error) { rejected = error; }
      }
      count++;
      const result = tail.then(() => {
        if (rejected) throw rejected;
        if (slot) return withLock(slot.key, persist);
        data = text;
      });
      tail = result.then(() => { count--; lastError = null; }, error => { count--; lastError = error; });
      return result;
    }
    async function flush() { await tail; if (lastError) throw lastError; }
    return Object.freeze({
      temporary:!slot,
      get pending() { return count > 0; },
      async read(gameId) {
        check(gameId);
        await tail;
        check(gameId);
        checkRevision();
        return data === 'null' ? null : parse(data);
      },
      async write(gameId, snapshot) { check(gameId); return commit(encode(snapshot)); },
      async remove(gameId) { check(gameId); return commit('null'); },
      flush,
      close() { closed = true; return flush(); }
    });
  }

  async function exists(year, id, legacyKey) {
    const slot = locationFor(year, id, legacyKey);
    checkStorage();
    try {
      const saved = recover(slot, false);
      return saved === null ? legacy(slot) !== null : dataFrom(saved) !== null;
    } catch (error) {
      if (error.code === 'DAMAGED') return true; // Offer a confirmed restart.
      throw error;
    }
  }
  async function open(year, id, legacyKey, {fresh = false, emptyOnly = false} = {}) {
    const slot = locationFor(year, id, legacyKey);
    checkStorage();
    return withLock(slot.key, () => {
      let saved;
      if (fresh) {
        const prior = markers(slot);
        saved = record(unique(), 'null');
        put(slot.key, saved);
        for (const key of prior) erase(key);
      } else saved = recover(slot, true);
      const old = saved === null ? legacy(slot) : null;
      const data = saved !== null ? dataFrom(saved) : old !== null ? parse(old) : null;
      if (emptyOnly && data !== null) throw failure('CONFLICT');
      return handle(id, slot, saved, JSON.stringify(data));
    });
  }
  function temporary(id) {
    if (!validGame(id)) throw failure('INVALID_DATA');
    return handle(id, null, null, 'null');
  }
  host.NCRBrowserProgress = Object.freeze({exists, open, temporary});
})(window);
