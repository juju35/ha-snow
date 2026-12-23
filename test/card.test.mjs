// Card tests: the card file runs in a VM with minimal DOM stand-ins, then its rendered HTML is checked.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const ROOT = new URL('..', import.meta.url);
const SOURCE = readFileSync(new URL('custom_components/snow/frontend/snow-card.js', ROOT), 'utf8');
const MANIFEST = JSON.parse(readFileSync(new URL('custom_components/snow/manifest.json', ROOT), 'utf8'));

function load() {
  const registry = new Map();
  class HTMLElement {
    attachShadow() {
      this.shadowRoot = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
      return this.shadowRoot;
    }
    dispatchEvent() {}
  }
  const context = {
    HTMLElement,
    CustomEvent: class {},
    customElements: { define: (name, cls) => registry.set(name, cls), get: (name) => registry.get(name) },
    document: { addEventListener() {}, removeEventListener() {}, createElement: () => ({ addEventListener() {} }) },
    console: { info() {} },
    getComputedStyle: () => ({}),
    Intl,
    Date,
    setInterval: () => 0,
    clearInterval() {},
    CSS: { escape: (s) => s },
  };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(SOURCE, context);
  return { context, registry };
}

// The morning of the bulletin.
Date.now = () => Date.parse('2026-12-23T08:00:00Z');
const BULLETIN = {
  season: true,
  issued: '2026-12-22T16:00:00+01:00',
  valid_until: '2026-12-23T18:00:00+01:00',
  risk: 3,
  low: 2,
  high: 3,
  altitude: 2200,
  comment: 'Considerable high up.',
  slopes: ['N', 'NE'],
  skiers: 'Slabs easily triggered',
  natural: 'A few sluffs',
  next: { risk: 4, date: '2026-12-24', text: 'Rising', comment: '' },
  headline: 'Wind-blown snow',
  stability: 'Slabs on a weak layer',
  quality: 'Cold and light',
  snow: { north: 1300, south: 1700, levels: [[1500, 35, 10], [2000, 92, null]] },
  fresh: { altitude: 1800, days: [{ date: '2026-12-21', min: 0, max: 0 }, { date: '2026-12-22', min: 15, max: 20 }, { date: '2026-12-23', min: 30, max: 40 }] },
  wind: { speed: 85, direction: 'NW', altitude: 3000 },
  bottom: 500,
  top: 2900,
};

function hass(more = {}, { language = 'en', dark = false, state } = {}) {
  const attributes = more.season === false ? more : { ...BULLETIN, ...more };
  const states = { 'sensor.risk': { state: state ?? String(attributes.risk ?? 'unknown'), attributes: state ? {} : attributes }, 'sensor.fresh_snow': { state: '20', attributes: {} } };
  return {
    locale: { language },
    config: { time_zone: 'Europe/Paris' },
    themes: { darkMode: dark },
    devices: { d: { name: 'High Valley' } },
    entities: Object.fromEntries(Object.keys(states).map((id) => [id, { entity_id: id, platform: 'snow', translation_key: id.slice(7), device_id: 'd' }])),
    states,
  };
}

function render(h, { type = 'snow-card', config = {} } = {}) {
  const card = new (load().registry.get(type))();
  card.setConfig(config);
  card.hass = h;
  return card;
}
const html = (card) => card.shadowRoot.innerHTML.replace(/<style>[\s\S]*?<\/style>/, '');

test('version matches the manifest', () => {
  assert.ok(SOURCE.includes(`CARD_VERSION = '${MANIFEST.version}'`));
});

test('every language has every string, with the same placeholders', () => {
  const strings = vm.runInContext('STRINGS', load().context);
  const keys = Object.keys(strings.en).sort();
  for (const lang of ['fr', 'de', 'es', 'it', 'nl', 'pt', 'pt-BR', 'pl', 'sr', 'sr-Latn', 'ro', 'da', 'sv', 'bg', 'ru', 'uk', 'hu', 'sk', 'cs', 'sl', 'lv', 'el']) {
    assert.deepEqual(Object.keys(strings[lang]).sort(), keys, lang);
    for (const key of keys) {
      assert.ok(strings[lang][key].trim(), `${lang}.${key}`);
      assert.deepEqual((strings[lang][key].match(/\{\w+\}/g) || []).sort(), (strings.en[key].match(/\{\w+\}/g) || []).sort(), `${lang}.${key}`);
    }
  }
});

test('both cards are offered in the card picker, with a preview', () => {
  const { context } = load();
  assert.deepEqual(JSON.parse(JSON.stringify(context.customCards.map((card) => [card.type, card.preview]))), [['snow-card', true], ['snow-mini-card', true]]);
});

test('charter: no filled button', () => {
  const styles = vm.runInContext('STYLES', load().context);
  for (const [, selector, body] of styles.matchAll(/([^{}]*\.bt[^{}]*)\{([^}]*)\}/g)) if (!/:hover/.test(selector)) assert.doesNotMatch(body, /background(-color)?:(?!\s*(none|transparent))/, selector);
});

test('no entity yet, a title of your own, night with a dark theme or forced', () => {
  assert.match(html(render({ states: {}, entities: {} })), /class="hint"/);
  assert.match(html(render(hass(), { config: { title: '<b>Mine</b>' } })), /&lt;b&gt;Mine/);
  assert.match(html(render(hass({}, { dark: true }))), /class="banner [^"]*night/);
  assert.doesNotMatch(html(render(hass({}, { dark: true }), { config: { illustration_theme: 'day' } })), /class="banner [^"]*night/);
});

test('mini card: zoomed it is the full card, folded again by a click elsewhere', () => {
  const card = render(hass(), { type: 'snow-mini-card' });
  assert.doesNotMatch(html(card), /class="(?:bod|list)"/);
  card._zoomed = true;
  card._show({});
  assert.match(html(card), /class="(?:bod|list)"/);
  card._onOutside({ composedPath: () => [] });
  assert.doesNotMatch(html(card), /class="(?:bod|list)"/);
});

test('another entity of the home does not redraw the card, one of its own does', () => {
  const first = hass();
  const card = render(first);
  card._sig = 'kept';
  card.hass = { ...first, states: { ...first.states, 'light.kitchen': { state: 'on', attributes: {} } } };
  assert.equal(card._sig, 'kept');
  const id = Object.keys(first.states)[0];
  card.hass = { ...first, states: { ...first.states, [id]: { ...first.states[id] } } };
  assert.notEqual(card._sig, 'kept');
});

test('the editor names every field, and keeps the YAML minimal', () => {
  const { context, registry } = load();
  const strings = vm.runInContext('STRINGS', context);
  const editor = new (registry.get('snow-card-editor'))();
  let form;
  context.document.createElement = () => (form = { listeners: {}, addEventListener(type, handler) { this.listeners[type] = handler; } });
  editor.appendChild = () => {};
  let sent;
  context.CustomEvent = class { constructor(_type, init) { sent = init.detail.config; } };
  editor.setConfig({ type: 'custom:snow-card' });
  editor.hass = hass();
  const names = (schema) => schema.flatMap((field) => (field.schema ? names(field.schema) : [field.name]));
  for (const name of names(form.schema)) assert.ok(strings.en[`ed_${name}`], name);
  form.listeners['value-changed']({ detail: { value: { ...form.data, title: '' } } });
  assert.deepEqual(JSON.parse(JSON.stringify(sent)), { type: 'custom:snow-card' });
});

test('the mountain: both risks, the limit, the snow at each level', () => {
  const h = html(render(hass()));
  assert.match(h, /banner wa f-snow/);
  assert.match(h, /High Valley.*Risk 3 of 5.*Avalanche bulletin: Tue.*4:00/s);
  assert.match(h, /aria-label="Considerable risk above 2,200 m, 2 below"/);
  assert.match(h, /1,500 m.*N 35 · S 10 cm.*2,000 m.*N 92 · S – cm/s);
  assert.match(h, /aria-label="Dangerous slopes: N, NE"/);
  assert.match(h, /Wind-blown snow.*Slabs easily triggered.*Thursday: 4.*\+20 cm in 24 h/s);
});

test('the number of each risk is always drawn, whatever the altitudes', () => {
  for (const altitude of [600, 1300, 1500, 2200, 2700, 2900])
    for (const north of [null, 500, 1300, 2100, 2800]) {
      const drawn = html(render(hass({ altitude, snow: { ...BULLETIN.snow, north } }))).match(/<svg role="img" aria-label="Consid.*?<\/svg>/s)[0];
      assert.match(drawn, /text-anchor="middle" fill="#1d1d1d">3</, `${altitude} ${north}`);
      if (north === null || north < altitude) assert.match(drawn, /fill="#1d1d1d">2</, `${altitude} ${north}`);
      assert.doesNotMatch(drawn, /NaN|undefined/);
    }
});

test('fresh snow: the least and the most, the forecast lighter', () => {
  const h = html(render(hass()));
  assert.match(h, /fill-opacity="1"\/><text[^>]*>15–20<.*fill-opacity="0\.45"\/><text[^>]*>30–40</s);
  assert.match(h, /at 1,800 m/);
});

test('one risk for the whole mountain, a risk that is not given', () => {
  assert.match(html(render(hass({ risk: 1, low: 1, high: null, altitude: null }))), /banner ok.*aria-label="Low risk"/s);
  const h = html(render(hass({ risk: null, low: null, high: null, altitude: null, next: {} })));
  assert.match(h, /banner na.*Risk \? of 5/s);
});

test('a risk that rises during the day is drawn at its highest', () => {
  const h = html(render(hass({ low: 2, low_later: 3, high: null, altitude: null })));
  assert.match(h, /fill="#1d1d1d">2→3</);
  assert.match(h, /<g clip-path="url\(#mtn\)"><rect y="0\.0"[^>]*fill="#ff9a1f"/);
  assert.match(html(render(hass({ low: 1, low_later: 2, high: 2, high_later: 3 }))), /risk above 2,200 m, 1→2 below"/);
  // Higher below than above in the afternoon: not said to be above.
  assert.match(html(render(hass({ low: 1, low_later: 3, high: 2 }))), /aria-label="Considerable risk"/);
});

test('an expired or missing bulletin shows no risk', () => {
  for (const more of [{ valid_until: '2026-12-23T08:59:00+01:00' }, { season: true, current: false, risk: null, valid_until: null }]) {
    const card = render(hass(more));
    card._act('open', 'bulletin');
    assert.match(html(card), /banner na".*No current bulletin.*href="https:\/\/meteofrance/s);
    assert.doesNotMatch(html(card), /class="mt"|Risk 3|Off season/);
    assert.doesNotMatch(html(render(hass(more), { type: 'snow-mini-card' })), /class="mi/);
  }
});

test('high and very high are red', () => {
  assert.match(html(render(hass({ risk: 4, high: 4 }))), /banner al/);
  assert.match(html(render(hass({ risk: 5, high: 5 }))), /banner al/);
});

test('a higher risk below the limit is not said to be above it', () => {
  assert.match(html(render(hass({ risk: 3, low: 3, high: 2 }))), /aria-label="Considerable risk"/);
});

test('the bulletin, and back', () => {
  const card = render(hass());
  card._act('open', 'bulletin');
  assert.match(html(card), /class="on"[^>]*>3<.*Triggered by a skier.*Slabs easily.*Natural avalanches.*Slabs on a weak layer.*Cold and light.*Wind at 3,000 m.*NW, up to 85 km\/h.*1,300 m.*1,700 m.*Thursday: 4.*Rising.*valid until Wednesday.*href="https:\/\/meteofrance\.com\/meteo-montagne"/s);
  card._act('back');
  assert.doesNotMatch(html(card), /Natural avalanches/);
});

test('the compass speaks the language', () => {
  assert.match(html(render(hass({ slopes: ['SW'] }, { language: 'fr' }))), /Pentes dangereuses: SO/);
  assert.match(html(render(hass({ slopes: ['NE'] }, { language: 'de' }))), /: NO"/);
});

test('out of season, and unavailable', () => {
  const h = html(render(hass({ season: false, message: 'See you in November' })));
  assert.match(h, /banner na.*Off season.*No avalanche bulletin.*See you in November/s);
  assert.doesNotMatch(h, /class="mt"/);
  assert.match(html(render(hass({}, { state: 'unavailable' }))), /No bulletin yet/);
});

test('texts of the bulletin are not trusted', () => {
  const card = render(hass({ headline: '<img src=x>', quality: '<script>' }));
  assert.doesNotMatch(html(card), /<img src=x/);
  card._act('open', 'bulletin');
  assert.doesNotMatch(html(card), /<script>/);
});

test('mini card: the risk and where, nothing out of season', () => {
  const type = 'snow-mini-card';
  assert.match(html(render(hass(), { type })), /class="mi".*>3<.*Considerable risk above 2,200 m.*\+20 cm/s);
  assert.doesNotMatch(html(render(hass({ season: false }), { type })), /class="mi/);
});
