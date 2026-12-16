import { test } from 'node:test';
import assert from 'node:assert/strict';
import { relative, sep } from 'node:path';
import { commonChecks, read, root, size, walk } from './common.mjs';

commonChecks({ redirect: "location.replace(location.origin+'/#dictate')", parentTarget: 'location.origin' });

test('Inhalt: Ablauf, offline, Plattformen, Installation mit öffentlichem Repo', () => {
  const h = read('index.html');
  assert.match(h, /F9/);
  assert.match(h, /Parakeet/);
  assert.match(h, /sherpa-onnx/);
  assert.match(h, /X11/);
  assert.match(h, /Wayland/);
  assert.match(h, /Windows 10\/11/);
  assert.ok(h.includes('git clone https://github.com/luport-ai/dictate-app.git'));
  assert.ok(h.includes('./scripts/install.sh'));
  assert.ok(h.includes('scripts/install.ps1'));
  assert.ok(h.includes('https://github.com/luport-ai/dictate-app'));
  assert.ok(h.includes('docs/DATENSCHUTZ.md'));
  // download buttons: repo, Linux and Windows release assets (both languages)
  for (const f of ['dictate-linux.tar.gz', 'dictate-windows.zip']) {
    assert.equal(h.split(`https://github.com/luport-ai/dictate-app/releases/latest/download/${f}`).length - 1 >= 4, true, f);
  }
  assert.ok(h.includes('install.cmd'));
});

test('Pflichtangaben: winidi/MIT, LICENSE-Link, Modell-Namensnennung, kein "Brepper" als Name', () => {
  const h = read('index.html');
  assert.ok(h.includes('github.com/winidi/brepper-dictate'));
  assert.match(h, /MIT/);
  assert.ok(h.includes('https://github.com/luport-ai/dictate-app/blob/main/LICENSE'));
  assert.ok(h.includes('Sprachmodell (CC-BY-4.0)') && h.includes('Speech model (CC-BY-4.0)'));
  assert.ok(h.includes('Laufzeit: <a') && h.includes('(Apache-2.0)'));
  assert.ok(!h.includes('luport-ai/dictate/') && !h.includes('luport-ai/dictate.git') && !h.includes('luport-ai/dictate"'), 'Code-Repo heißt dictate-app');
  for (const s of ['primeline', 'NVIDIA', 'parakeet-tdt-0.6b-v3', 'k2-fsa/sherpa-onnx', 'CC-BY-4.0']) assert.ok(h.includes(s), s);
  const rest = h.replace(/github\.com\/winidi\/brepper-dictate/g, '');
  assert.ok(!/brepper/i.test(rest), 'Brepper nur in der Quell-URL');
});

test('Ehrlichkeit: keine Zusage "DSGVO-konform/zertifiziert", Illustration gekennzeichnet', () => {
  const h = read('index.html');
  assert.ok(!/DSGVO-(konform|zertifiziert)|GDPR[- ](compliant|certified)/i.test(h));
  assert.match(h, /Illustration/);
  assert.match(h, /keine Rechtsberatung/);
});

test('Bilder: nur icon.png (256 px), klein; die Illustration ist Inline-SVG', () => {
  const files = walk().filter((f) => /\.(png|jpe?g|webp|gif|mp4|svg)$/i.test(f)).map((f) => relative(root, f).split(sep).join('/')); // unabhängig vom Ordnernamen
  assert.deepEqual(files.sort(), ['media/icon.png']);
  assert.ok(size('media/icon.png') < 100 * 1024);
});

test('Kopf: Schlagwörter (meta-row) stehen über den Buttons', () => {
  const h = read('index.html');
  const head = h.slice(h.indexOf('<header'), h.indexOf('</header>'));
  assert.ok(head.includes('class="meta-row') && head.includes('class="dl-row'));
  assert.ok(head.indexOf('class="meta-row') < head.indexOf('class="dl-row'));
});
