// Petites vérifications communes : tout ce qui arrive au service est relu champ par champ.
const NOM = /^\p{L}[\p{L}\p{M}' ’-]{0,39}$/u;

export const exiger = ok => { if (!ok) throw new TypeError('demande invalide'); };
export const texte = (v, forme) => { exiger(typeof v === 'string' && forme.test(v)); return v; };
export const nom = v => texte(v, NOM);
export const rang = (v, max) => { exiger(Number.isInteger(v) && v >= 0 && v <= max); return v; };
export const parmi = (v, l) => { exiger(l.includes(v)); return v; };
export const liste = (v, max, f) => { exiger(Array.isArray(v) && v.length <= max); return v.map(f); };
