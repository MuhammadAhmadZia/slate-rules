// Runs by itself on GitHub after every saved change. It checks the files and publishes them for the extension.
// If something is typed wrong it stops here: teachers keep the last good copy, and GitHub sends an email with the reason.
import fs from 'fs';
import { createHash } from 'crypto';
import { execFileSync } from 'child_process';

const out = process.argv[2] || '_site', wrong = [];
const read = (f) => fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '');
// a CSV file as rows; commas and line breaks inside quotes are kept
function table(file, need) {
  const rows = [[]]; let cell = '', quoted = false, line = 1; const at = [1], t = read(file).replace(/\r\n?/g, '\n');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === '\n') line++;
    if (quoted) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; } else if (c === '"') quoted = true; else if (c === ',') { rows.at(-1).push(cell.trim()); cell = ''; } else if (c === '\n') { rows.at(-1).push(cell.trim()); cell = ''; rows.push([]); at.push(line); } else cell += c;
  }
  rows.at(-1).push(cell.trim());
  if (quoted) wrong.push(file + ': a quote mark (") is opened but not closed.');
  const head = rows[0].map((x) => x.toLowerCase());
  for (const n of need) if (!head.includes(n.toLowerCase())) wrong.push(file + ', line 1: the column "' + n + '" is missing.');
  return rows.slice(1).map((r, i) => ({ line: at[i + 1], get: (n) => r[head.indexOf(n.toLowerCase())] || '', empty: r.every((x) => !x) })).filter((r) => !r.empty);
}

const own = ['teacher', 'counsel', 'tai', 'bc', 'obe', 'nom', ...'abcdefghij'], four = [1, 2, 3, 4], letters = [...'abcdefghij'];
const ITEMS = [...own.flatMap((x) => ['T_' + x, 'L_' + x]), 'T_plan', 'T_grading', 'L_samples', 'L_result', ...four.flatMap((n) => ['q', 's', 'm', 'g'].flatMap((x) => ['A' + n + '_' + x, 'Q' + n + '_' + x])),
  'LEC', 'MID_p', 'MID_s', 'MID_g', 'FIN_p', 'FIN_s', 'FIN_g', 'SAP', 'XLS', 'OUT', 'LT1_q', 'LT1_s', 'LT2_q', 'LT2_s'];
const NAMES = ['F_theory', 'F_lab', 'F_assignment', 'F_assignment_paper', 'F_lab_paper', 'F_quiz', 'F_quiz_paper', 'F_quiz_both', 'F_mid', 'F_mid_both', 'F_final', 'F_final_both'];
const WORDS = ['Subject name', 'Batch', 'Section', 'Assigned date', 'Due date', 'Held date', 'Lecture date', 'Time', 'Minutes', 'Number', 'Week', 'Best / Average / Worst'];
const noName = /^[TL]_(teacher|counsel|tai|bc|nom|plan|grading)$/;

// ---- the list
const items = {};
if (!wrong.length) for (const r of table('slate-list.csv', ['Needed now', 'Item', 'Official name', 'Also accepted', 'Week', 'Hidden from students', 'Code'])) {
  const code = r.get('Code'), word = r.get('Needed now').toLowerCase(), name = r.get('Official name'), also = r.get('Also accepted').split('|').map((x) => x.trim()).filter(Boolean), where = 'slate-list.csv, line ' + r.line + ' (' + (r.get('Item') || code || 'empty') + '): ';
  if (!ITEMS.includes(code) && !NAMES.includes(code)) { wrong.push(where + 'the code "' + code + '" is not known. Please do not change the last column.'); continue; }
  if (items[code]) wrong.push(where + 'the code ' + code + ' is there twice.');
  if (NAMES.includes(code) ? word !== 'name' : word !== 'yes' && word !== 'no') wrong.push(where + 'the first word must be ' + (NAMES.includes(code) ? '"name"' : 'yes or no') + ', not "' + word + '".');
  if (!name && !noName.test(code)) wrong.push(where + 'the official name is empty.');
  for (const p of [name, ...also]) {
    for (const m of p.matchAll(/\[([^\]]*)\]/g)) if (!WORDS.includes(m[1].trim())) wrong.push(where + '[' + m[1] + '] is not known. Use one of: ' + WORDS.map((w) => '[' + w + ']').join(', ') + '.');
    if ((p.match(/\[/g) || []).length !== (p.match(/\]/g) || []).length) wrong.push(where + 'a square bracket is not closed in "' + p + '".');
    if (p.length > 200) wrong.push(where + 'a name is longer than 200 letters.');
  }
  items[code] = { needed: word === 'yes', title: (r.get('Item') || code).slice(0, 80), name, also, week: r.get('Week'), hidden: r.get('Hidden from students').toLowerCase() === 'yes' };
}
if (!wrong.length) for (const code of [...ITEMS, ...NAMES]) if (!items[code]) wrong.push('slate-list.csv: the line with the code ' + code + ' is missing. Write "no" in place of deleting a line.');
if (!wrong.length && !Object.values(items).some((x) => x.needed)) wrong.push('slate-list.csv: every item says no.');

// ---- notifications
const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
const notices = table('notifications.csv', ['Date', 'Title', 'Message', 'Link', 'Last day']).map((r) => {
  const n = { date: r.get('Date'), title: r.get('Title'), text: r.get('Message'), link: r.get('Link'), until: r.get('Last day') }, where = 'notifications.csv, line ' + r.line + ': ';
  if (!isDay(n.date)) wrong.push(where + 'write the date like 2027-01-15.');
  if (n.until && !isDay(n.until)) wrong.push(where + 'write the last day like 2027-01-31, or leave it empty.');
  if (!n.title || n.title.length > 80) wrong.push(where + 'a title of up to 80 letters is needed.');
  if (!n.text || n.text.length > 600) wrong.push(where + 'a message of up to 600 letters is needed.');
  if (n.link && !/^https:\/\/[^\s"'<>]+$/.test(n.link)) wrong.push(where + 'the link must start with https://');
  return { id: createHash('sha256').update([n.date, n.title, n.text].join('|')).digest('hex').slice(0, 12), ...n };
});

// ---- the other files
const json = {};
for (const f of ['rules.json', 'rules-test.json', 'banners.json', 'settings.json']) try { json[f] = JSON.parse(read(f)); } catch (e) { wrong.push(f + ' has a typing mistake: ' + e.message); }
const s = json['settings.json'];
if (s) {
  if (!/^\d+\.\d+\.\d+$/.test(s.latest_version || '')) wrong.push('settings.json: "latest_version" must look like 1.0.0');
  if (!/^https:\/\/(muhammadahmadzia\.github\.io|github\.com\/MuhammadAhmadZia)\//.test(s.download || '')) wrong.push('settings.json: "download" must be a page of MuhammadAhmadZia on GitHub.');
  if (!['on', 'off'].includes(s.records)) wrong.push('settings.json: "records" must be "on" or "off".');
}
if (wrong.length) { for (const w of wrong) console.log('::error::' + w); process.exit(1); }

const updated = execFileSync('git', ['log', '-1', '--format=%cI', '--', 'slate-list.csv'], { encoding: 'utf8' }).trim() || new Date().toISOString();
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + '/list.json', JSON.stringify({ format: 2, updated, items }, null, 1));
fs.writeFileSync(out + '/notifications.json', JSON.stringify({ format: 1, notices }, null, 1));
for (const f of fs.readdirSync('.')) if (!f.startsWith('.') && f !== out && f !== 'list.json' && f !== 'notifications.json') fs.cpSync(f, out + '/' + f, { recursive: true });
console.log(Object.values(items).filter((x) => x.needed).length + ' of ' + ITEMS.length + ' items are needed now, ' + notices.length + ' notifications. The list was last changed on ' + updated);
