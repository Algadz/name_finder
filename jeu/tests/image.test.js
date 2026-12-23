import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adresseJeu, placer } from '../image.js';

test('l’adresse affichée suit le site, sans réglage ni invitation', () => {
  assert.equal(adresseJeu('https://algadz.github.io/name_finder/?lang=en#duo=abc&famille=Martin'), 'algadz.github.io/name_finder');
  assert.equal(adresseJeu('https://exemple.fr/index.html'), 'exemple.fr');
});

test('de 1 à 5 prénoms, les étiquettes tiennent sans se toucher', () => {
  for (let n = 1; n <= 5; n++) {
    const l = placer(n);
    assert.ok(l[0].y - l[0].haut / 2 >= 330 && l.at(-1).y + l.at(-1).haut / 2 <= 1160, `${n}`);
    for (let z = 1; z < n; z++) assert.ok(l[z].y - l[z - 1].y > l[z].haut * 1.1, `${n}`);
  }
});
