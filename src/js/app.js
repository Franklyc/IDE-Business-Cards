(() => {
const $ = id => document.getElementById(id);
const FORMATS = { json: 'JSON', yaml: 'YAML', properties: 'Properties' };
const state = {
  fields: [['name', 'Frank'], ['title', 'ML Researcher'], ['email', 'your.email@example.com'], ['link', 'your-website.com']],
  format: 'json', theme: 'dracula', fontSize: 20, lineHeight: 1.5, filename: 'business_card', extension: true
};
try { Object.assign(state, JSON.parse(localStorage.getItem('ide-card'))); } catch {}
const keep = () => { try { localStorage.setItem('ide-card', JSON.stringify(state)); } catch {} };

/* The punctuation around a key and its value, per format */
const shape = {
  json: (last) => ['  "', '": ', '"', '"' + (last ? '' : ',')],
  yaml: () => ['', ': ', '', ''],
  properties: () => ['', '=', '', '']
};

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function grow(value, cls, placeholder, onInput) {
  const box = el('label', 'grow ' + cls), input = el('input');
  Object.assign(input, { value, placeholder, spellcheck: false, autocapitalize: 'off', autocomplete: 'off' });
  input.setAttribute('aria-label', placeholder);
  const size = () => box.dataset.v = input.value || placeholder;
  input.oninput = () => { size(); onInput(input.value); fit(); keep(); };
  size(); box.append(input);
  return box;
}
function row(...parts) { const r = el('div', 'row'); r.append(...parts.map(p => typeof p === 'string' ? el('span', '', p) : p)); return r; }

function draw() {
  const code = $('code'), json = state.format === 'json';
  const rows = [];
  if (json) rows.push(row('{'));
  state.fields.forEach((field, i) => {
    const [open, mid, quote, close] = shape[state.format](i === state.fields.length - 1);
    const key = grow(field[0], 'k', 'key', v => field[0] = v);
    const val = grow(field[1], 'v', 'value', v => field[1] = v);
    const colon = mid.startsWith('"') ? [el('span', 'k', '"'), mid.slice(1)] : [mid];
    const lead = open.trim() ? [open.replace('"', ''), el('span', 'k', '"')] : [open];
    const r = row(...lead, key, ...colon, el('span', 'v', quote), val, el('span', 'v', quote), close.replace('"', ''));
    r.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(i + 1); } });
    if (state.fields.length > 1) {
      const cut = el('button', 'cut', '×');
      cut.type = 'button'; cut.setAttribute('aria-label', `Remove ${field[0]}`);
      cut.onclick = () => { state.fields.splice(i, 1); draw(); };
      r.append(cut);
    }
    rows.push(r);
  });
  if (json) rows.push(row('}'));
  const more = el('div', 'row new'), plus = el('button');
  plus.type = 'button'; plus.setAttribute('aria-label', 'Add field');
  plus.onclick = () => add(state.fields.length);
  more.append(plus);
  rows.push(more);
  code.replaceChildren(...rows);
  fit(); keep();
}
function add(at) {
  state.fields.splice(at, 0, ['', '']);
  draw();
  $('code').querySelectorAll('.row:not(.new)')[at + (state.format === 'json' ? 1 : 0)].querySelector('input').focus();
}

/* What gets printed: only fields that have both a key and a value */
function lines() {
  const data = new Map();
  for (const [k, v] of state.fields) if (k.trim() && v.trim()) data.set(k.trim(), v.trim());
  const list = [...data];
  const out = list.map(([k, v], i) => {
    if (state.format === 'json') return [{ text: '  ' }, { text: JSON.stringify(k), role: 'key' }, { text: ': ' }, { text: JSON.stringify(v), role: 'string' }, ...(i < list.length - 1 ? [{ text: ',' }] : [])];
    return [{ text: k, role: 'key' }, { text: shape[state.format]()[1] }, { text: v, role: 'string' }];
  });
  return state.format === 'json' ? [[{ text: '{' }], ...out, [{ text: '}' }]] : out;
}

/* Type is only ever scaled down, and only when the card would cut it off */
const pen = document.createElement('canvas').getContext('2d');
let scale = 1;
function fit() {
  pen.font = '500 100px "JetBrains Mono", Menlo, Consolas, monospace';
  const all = lines();
  const wide = Math.max(1, ...all.map(l => pen.measureText(l.map(p => p.text).join('')).width / 100)) * state.fontSize;
  const count = state.fields.length + (state.format === 'json' ? 2 : 0);
  const tall = count * state.fontSize * state.lineHeight;
  scale = Math.min(1, (500 - 47 - 26) / wide, (500 / 1.75 - 68 - 24) / tall);
  $('card').style.setProperty('--fit', scale);
  const spare = 500 / 1.75 - 68 - 12 - tall * scale;
  const more = $('code').querySelector('.new');
  if (more) more.style.visibility = spare < state.fontSize * scale * .9 ? 'hidden' : '';
}

function name() {
  $('filename-box').dataset.v = $('filename').value || 'business_card';
  $('extension').textContent = '.' + state.format;
  $('extension').setAttribute('aria-pressed', state.extension);
}
const title = () => (state.filename.trim() || 'business_card') + (state.extension ? '.' + state.format : '');

function ink() {
  const t = THEMES[state.theme];
  for (const k in t) document.body.style.setProperty('--' + k, t[k]);
  document.querySelector('meta[name=theme-color]').content = t.sheet;
  for (const b of $('themes').children) b.setAttribute('aria-checked', b.dataset.theme === state.theme);
  for (const b of $('formats').children) b.setAttribute('aria-checked', b.dataset.format === state.format);
  $('card').style.setProperty('--fs', state.fontSize);
  $('card').style.setProperty('--lh', state.lineHeight);
  $('fs-out').textContent = state.fontSize; $('lh-out').textContent = state.lineHeight.toFixed(1);
}

for (const id in THEMES) {
  const t = THEMES[id], b = el('button');
  b.type = 'button'; b.dataset.theme = id; b.title = t.label;
  b.setAttribute('role', 'radio'); b.setAttribute('aria-label', t.label);
  for (const c of [t.window, t.key, t.string, t.sheet]) { const i = el('i'); i.style.background = c; b.append(i); }
  b.onclick = () => { state.theme = id; ink(); keep(); };
  $('themes').append(b);
}
for (const id in FORMATS) {
  const b = el('button', '', FORMATS[id]);
  b.type = 'button'; b.dataset.format = id; b.setAttribute('role', 'radio');
  b.onclick = () => { state.format = id; ink(); name(); draw(); };
  $('formats').append(b);
}
$('toolbar').innerHTML = TOOL_ICONS.map(d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`).join('');
$('filename').value = state.filename;
$('filename').placeholder = 'business_card';
$('filename').oninput = e => { state.filename = e.target.value; name(); keep(); };
$('extension').onclick = () => { state.extension = !state.extension; name(); keep(); };
$('font-size').value = state.fontSize; $('line-height').value = state.lineHeight;
$('font-size').style.setProperty('--n', 16); $('line-height').style.setProperty('--n', 20);
$('font-size').oninput = e => { state.fontSize = +e.target.value; ink(); fit(); keep(); };
$('line-height').oninput = e => { state.lineHeight = +e.target.value; ink(); fit(); keep(); };

/* The card leans toward the pointer */
if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
  addEventListener('pointermove', e => {
    if ($('card').contains(document.activeElement)) return lean(0, 0);
    lean(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5);
  });
  document.addEventListener('focusin', () => lean(0, 0));
}
function lean(x, y) {
  const s = $('card').style;
  s.setProperty('--ry', x * 9 + 'deg'); s.setProperty('--rx', y * -9 + 'deg');
  s.setProperty('--sx', x * -26); s.setProperty('--sy', y * -10);
}

$('export').onclick = async () => {
  $('export').disabled = true;
  try {
    const blob = await renderCard({ lines: lines(), theme: THEMES[state.theme], title: title(), fontSize: state.fontSize * scale, lineHeight: state.lineHeight });
    const url = URL.createObjectURL(blob);
    const img = $('proof').querySelector('img');
    if (img.src) URL.revokeObjectURL(img.src);
    img.src = url;
    $('proof').showModal();
    const a = el('a'); a.href = url; a.download = 'dev-card.png'; a.click();
  } finally { $('export').disabled = false; }
};
$('proof').onclick = () => $('proof').close();

// iOS zooms the page when a field under 16px takes focus; this stops that and leaves pinching alone
if (/iP(hone|ad|od)/.test(navigator.userAgent)) document.querySelector('meta[name=viewport]').content += ', maximum-scale=1';

ink(); name(); draw();
document.fonts.ready.then(fit);
})();
