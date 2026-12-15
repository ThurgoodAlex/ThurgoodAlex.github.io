// Fetches your Goodreads "read" shelf and saves the most recently finished book to book.json.
// Runs in GitHub Actions (see .github/workflows/goodreads.yml). Needs Node 18+ for fetch.
// Usage: GOODREADS_USER_ID=12345678 node scripts/update-book.mjs
import { writeFile, readFile } from 'node:fs/promises';

const id = (process.env.GOODREADS_USER_ID || '').trim();
if (!/^\d+$/.test(id)) {
  console.error('Set GOODREADS_USER_ID to the number in your Goodreads profile URL, e.g. 12345678.');
  process.exit(1);
}

const url = `https://www.goodreads.com/review/list_rss/${id}?shelf=read`;
const res = await fetch(url, { headers: { 'User-Agent': 'thurgood-site-book-updater' } });
if (!res.ok) {
  console.error(`Goodreads answered ${res.status}. Is your profile public?`);
  process.exit(1);
}
const xml = await res.text();
const book = latestBook(xml);
if (!book) {
  console.error('No books found on the read shelf.');
  process.exit(1);
}

let old = '';
try { old = await readFile('book.json', 'utf8'); } catch {}
const next = JSON.stringify(book, null, 2) + '\n';
if (old === next) console.log('No change:', book.title);
else { await writeFile('book.json', next); console.log('Updated:', book.title, '-', book.author); }

// ---------- parsing ----------
export function field(item, tag) {
  const m = item.match(new RegExp(`<${tag}>(?:\\s*<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>\\s*)?</${tag}>`));
  return m ? decode(m[1].trim()) : '';
}
function decode(s) {
  return s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");
}
export function latestBook(xml) {
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  const books = items.map(item => {
    const raw = field(item, 'title');
    const m = raw.match(/^(.*?)\s*\(([^()#]+?),?\s*#(\d+(?:\.\d+)?)\)\s*$/);
    const readAt = Date.parse(field(item, 'user_read_at')) || 0;
    return {
      title: m ? m[1] : raw,
      series: m ? `${m[2].trim()}, book ${m[3]}` : '',
      author: field(item, 'author_name'),
      rating: Number(field(item, 'user_rating')) || 0,
      avg: Math.round((Number(field(item, 'average_rating')) || 0) * 100) / 100,
      readAt: readAt ? new Date(readAt).toISOString().slice(0, 10) : '',
      url: field(item, 'link').replace(/\?.*$/, ''),
      _t: readAt
    };
  }).filter(b => b.title);
  if (!books.length) return null;
  const best = books.reduce((a, b) => (b._t > a._t ? b : a), books[0]);
  delete best._t;
  return best;
}
