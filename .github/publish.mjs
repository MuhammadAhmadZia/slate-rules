// Runs by itself on GitHub after every saved change. It reads needed-now.csv, checks it, and writes needed-now.json for the extension.
// If something is typed wrong it stops here: teachers keep the last good list, and GitHub sends an email with the reason.
import fs from 'fs';
import { execFileSync } from 'child_process';

const out = process.argv[2] || '_site';
const letters = 'a b c d e f g h i j'.split(' '), four = [1, 2, 3, 4], own = ['teacher', 'counsel', 'tai', 'bc', 'obe', 'nom', ...letters];
const CODES = [...own.flatMap((x) => ['T_' + x, 'L_' + x]), ...four.flatMap((n) => ['q', 's', 'm', 'g'].flatMap((x) => ['A' + n + '_' + x, 'Q' + n + '_' + x])),
  'LEC', 'MID_p', 'MID_s', 'MID_g', 'FIN_p', 'FIN_s', 'FIN_g', 'SAP', 'XLS', 'OUT', 'LT1_q', 'LT1_s', 'LT2_q', 'LT2_s'];
const wrong = [], cells = (line) => [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map((m) => m[1].replace(/^"|"$/g, '').replace(/""/g, '"').trim());

const lines = fs.readFileSync('needed-now.csv', 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/), head = cells(lines[0]).map((x) => x.toLowerCase());
const at = Object.fromEntries(['needed now', 'item', 'code'].map((k) => [k, head.indexOf(k)]));
for (const [k, i] of Object.entries(at)) if (i < 0) wrong.push('Line 1: the column "' + k + '" is missing.');
const items = {};
if (!wrong.length) lines.slice(1).forEach((line, i) => {
  if (!line.replace(/,/g, '').trim()) return;
  const c = cells(line), code = c[at.code] || '', word = (c[at['needed now']] || '').toLowerCase(), where = 'Line ' + (i + 2) + ' (' + (c[at.item] || code || 'empty') + '): ';
  if (!CODES.includes(code)) wrong.push(where + 'the code "' + code + '" is not known. Please do not change the last column.');
  else if (items[code]) wrong.push(where + 'the code ' + code + ' is there twice.');
  else if (word !== 'yes' && word !== 'no') wrong.push(where + 'write yes or no, not "' + word + '".');
  else items[code] = { needed: word === 'yes', title: (c[at.item] || code).slice(0, 80) };
});
if (!wrong.length) for (const code of CODES) if (!items[code]) wrong.push('The line with the code ' + code + ' is missing. Write "no" in place of deleting a line.');
if (!wrong.length && !Object.values(items).some((x) => x.needed)) wrong.push('Every item says no.');
for (const f of ['rules.json', 'rules-test.json', 'banners.json']) try { JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { wrong.push(f + ' has a typing mistake: ' + e.message); }
if (wrong.length) { for (const w of wrong) console.log('::error::' + w); process.exit(1); }

const updated = execFileSync('git', ['log', '-1', '--format=%cI', '--', 'needed-now.csv'], { encoding: 'utf8' }).trim();
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + '/needed-now.json', JSON.stringify({ format: 1, updated, items }, null, 1));
for (const f of fs.readdirSync('.')) if (!f.startsWith('.') && f !== out && f !== 'needed-now.json') fs.cpSync(f, out + '/' + f, { recursive: true });
console.log(Object.values(items).filter((x) => x.needed).length + ' of ' + CODES.length + ' items are needed now. Last change: ' + updated);
