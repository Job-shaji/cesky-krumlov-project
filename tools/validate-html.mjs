import { readFileSync } from 'node:fs';

const files = ['index.html', 'attractions.html', 'products.html', 'visit.html', 'about.html'];

for (const f of files) {
  const html = readFileSync(f, 'utf8');
  const res = await fetch('https://validator.w3.org/nu/?out=json', {
    method: 'POST',
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
    body: html,
  });
  const json = await res.json();
  const errors = json.messages.filter((m) => m.type === 'error');
  const warnings = json.messages.filter((m) => m.type === 'info' && m.subType === 'warning');
  console.log(`\n=== ${f} === errors=${errors.length} warnings=${warnings.length}`);
  for (const e of errors) {
    console.log(`  [error] L${e.lastLine}: ${e.message}`);
  }
  for (const w of warnings) {
    console.log(`  [warn ] L${w.lastLine}: ${w.message}`);
  }
}
