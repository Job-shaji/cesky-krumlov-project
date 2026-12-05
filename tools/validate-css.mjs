import { readFileSync } from 'node:fs';

const files = ['css/style.css', 'css/fonts.css'];

for (const f of files) {
  const css = readFileSync(f, 'utf8');
  const form = new FormData();
  form.append('text', css);
  form.append('output', 'json');
  form.append('profile', 'css3svg');
  const res = await fetch('https://jigsaw.w3.org/css-validator/validator', { method: 'POST', body: form });
  const json = await res.json();
  const c = json.cssvalidation;
  console.log(`\n=== ${f} === valid=${c.validity} errors=${(c.errors || []).length} warnings=${(c.warnings || []).length}`);
  for (const e of (c.errors || [])) {
    console.log(`  [error] line ${e.line}: ${e.message}`);
  }
  const grouped = {};
  for (const w of (c.warnings || [])) {
    const key = (w.message || '').replace(/\s+/g, ' ').trim();
    grouped[key] = (grouped[key] || 0) + 1;
  }
  for (const [msg, n] of Object.entries(grouped)) {
    console.log(`  [warn x${n}] ${msg}`);
  }
}
