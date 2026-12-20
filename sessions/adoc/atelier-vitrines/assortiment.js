/* Le décompte est recalculé à partir de la vitrine, y compris après un retour arrière. */
window.NCRAssortiment = function (catalog) {
  'use strict';
  const base = ['mug', 'sock', 'box'];
  const limit = 3, ceiling = 15;
  const product = item => item.kind === 'photo' ? item.purpose !== 'decor' : catalog[item.kind]?.length === 4;
  const extra = item => product(item) && !item.required;
  const extras = scene => scene.objs.filter(extra);
  const full = scene => extras(scene).length >= limit;
  const mandatory = (scene,kind) => scene.objs.find(item => item.kind === kind && item.required);
  const matches = item => item.name === catalog[item.kind][0] && item.price === catalog[item.kind][3];
  const validPrice = value => Number.isFinite(value) && value >= 0.01 && value <= ceiling &&
      Math.abs(Math.round(value * 100) - value * 100) < 1e-8;

  // Ne jamais compter un logo ou un décor importé comme un article à vendre.
  // Les anciennes photos n’avaient que l’état de l’étiquette pour préciser leur usage.
  function identify(scene) {
    for (const kind of base) {
      const items = scene.objs.filter(item => item.kind === kind);
      const primary = items.find(item => item.required) || items.find(matches) || items[0];
      for (const item of items) {
        if (item === primary) item.required = true;
        else delete item.required;
      }
    }
    return scene;
  }
  function parsePrice(text) {
    const input = text.trim().replace(',', '.');
    if (!/^(?:\d{1,2}(?:\.\d{1,2})?|\.\d{1,2})$/.test(input)) return null;
    const value = Number(input);
    return validPrice(value) ? value : null;
  }
  function needsRepair(item) {
    return !item || item.hidden || !item.label || !item.alpha || !matches(item);
  }
  function issue(scene) {
    for (const kind of base) {
      if (needsRepair(mandatory(scene, kind)))
        return 'Dans Produits, rétablissez « ' + catalog[kind][0] + ' » et son prix.';
    }
    const list = extras(scene);
    if (list.length > limit) return 'Gardez au maximum trois produits en plus. Retirez les autres dans Produits.';
    for (const item of list) {
      if (!item.name.trim() || !validPrice(item.price))
        return 'Dans Produits, corrigez le nom ou le prix de « ' + (item.name || 'Produit sans nom') + ' » (0,01 € à 15 €).';
      if (item.hidden || !item.label || !item.alpha)
        return 'Affichez « ' + item.name + ' » et son prix ou retirez ce produit.';
    }
    return '';
  }

  // Les trois socles d’origine restent accessibles. Les ajouts occupent une rangée
  // sous la bande du slogan. Aucun recalage automatique après un placement manuel.
  const byX = (a,b) => a.x - b.x;
  function fit(item, width) {
    const factor = width / Math.max(item.w, item.h);
    return {w:Math.max(22,Math.round(item.w*factor)), h:Math.max(14,Math.round(item.h*factor))};
  }
  function layout(scene) {
    const fixed = scene.objs.filter(item => item.required).sort(byX);
    const stands = scene.objs.filter(item => item.kind === 'plinth').sort(byX);
    const chosen = extras(scene).sort(byX);
    const slots = new Map();
    if (chosen.length > limit || fixed.length !== base.length) return slots;
    fixed.forEach((item, index) => {
      const middle = index === 1;
      const x = [270,600,930][index];
      const width = chosen.length ? 194 : middle ? 297 : 241;
      const top = chosen.length ? 713 : middle ? 593 : 667;
      const floor = middle ? 788 : 806;
      slots.set(item,{x,y:Math.round(top - .36*width),w:width,h:width});
      if (stands.length === base.length)
        slots.set(stands[index],{x,y:(top+floor)/2,w:middle?330:286,h:floor-top});
    });
    const xs = [[],[600],[418,782],[270,600,930]][chosen.length];
    chosen.forEach((item,index) => {
      const size = fit(item,152);
      slots.set(item,{x:xs[index],y:Math.round(472-size.h*.465),...size});
    });
    return slots;
  }
  function automatic(scene) {
    const slots = layout(scene);
    if (!slots.size || scene.objs.filter(o=>o.kind==='plinth').length !== 3) return false;
    for (const [item, coords] of slots) {
      if (item.locked || item.ang || item.tagX || item.tagY ||
          Object.keys(coords).some(key=>Math.abs(coords[key]-item[key])>.5)) return false;
    }
    return true;
  }
  function arrange(scene) {
    for (const [item, coords] of layout(scene)) {
      if (!item.locked) Object.assign(item, coords, {ang:0,tagX:0,tagY:0});
    }
  }
  function position(scene,item,point) {
    const occupied = extras(scene);
    const xs = [600,270,930,415,785];
    const x = xs.find(x=>occupied.every(o=>Math.abs(o.x-x)>170 || Math.abs(o.y-410)>145)) ?? 600;
    Object.assign(item,fit(item,152),{x,y:400});
    if (point) {
      item.x=Math.round(point.x);
      item.y=Math.round(point.y);
    }
  }
  return {base,limit,ceiling,product,extra,extras,full,mandatory,identify,validPrice,parsePrice,needsRepair,issue,automatic,arrange,position};
};
