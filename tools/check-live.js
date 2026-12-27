/* Live health check, run by .github/workflows/site-check.yml. Stores nothing, emails no one. */
const SITE = process.argv[2] || 'https://michiganshippers.com';
const get = async (url, opt) => { const r = await fetch(SITE + url, { signal: AbortSignal.timeout(25000), ...opt }); return { s: r.status, b: await r.text() }; };
const post = (url, body) => get(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const must = (ok, why) => { if (!ok) throw new Error(why); };
const page = (url, text) => [url, async () => { const r = await get(url); must(r.s === 200, 'status ' + r.s); must(r.b.includes(text), 'expected text missing'); }];

const CHECKS = [
  page('/', 'images/press/wide.webp'), page('/quote.html', 'id="quoteForm"'), page('/labels.html', 'labels-foil-lids'),
  page('/labels-foil-lids.html', 'data-list'), page('/store.html', 'data-add'), page('/account.html', 'myshopify.com/account'),
  page('/thanks.html', 'id="sentPage"'), page('/quote-form.js', 'submission has been received'), page('/sitemap.xml', '<urlset'),
  ['quote form, main path', async () => {
    const f = new FormData(); f.append('form-name', 'quote'); f.append('bot-field', 'site check');
    const r = await get('/', { method: 'POST', body: f });
    must(r.s === 200 && /submission has been received/i.test(r.b), 'not confirmed, status ' + r.s);
  }],
  ['quote form, backup path', async () => { const r = await post('/api/quote', {}); must(r.s === 400 && /name_and_valid_email_required/.test(r.b), 'status ' + r.s); }],
  ['shop catalog', async () => { const d = JSON.parse((await post('/api/shop', { op: 'catalog' })).b); must(d.configured && Object.keys(d.variants || {}).length > 20, 'catalog did not load'); }],
];
(async () => {
  const res = await Promise.all(CHECKS.map(async ([n, f]) => {
    for (let i = 0; ; i++) { try { await f(); return [n]; } catch (e) { if (i === 2) return [n, e.message]; await new Promise(r => setTimeout(r, 8000)); } }
  }));
  res.forEach(r => console.log((r[1] ? 'FAIL ' : 'ok   ') + r[0] + (r[1] ? ': ' + r[1] : '')));
  process.exit(res.some(r => r[1]) ? 1 : 0);
})();
