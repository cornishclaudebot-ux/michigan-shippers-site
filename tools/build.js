/* Builds every page of michiganshippers.com. No dependencies.
     node tools/build.js
   Edit tools/pages/*.html, tools/partials.js, tools/labels-data.js or catalog.js, run this,
   then commit the pages it writes. Netlify serves the committed files as they are. */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { V, header, footer, ANALYTICS, esc } = require('./partials.js');

function load(file, key) {
  const box = { window: {} };
  new Function('window', fs.readFileSync(path.join(ROOT, file), 'utf8'))(box.window);
  if (!box.window[key]) throw new Error(file + ' did not set ' + key);
  return box.window[key];
}
const CATS = load('tools/labels-data.js', 'MSS_LABELS');
const CATALOG = load('catalog.js', 'MSS_CATALOG');
const ICONS = load('catalog.js', 'MSS_ICONS');
const ART = load('tools/product-art.js', 'MSS_ART');
const VARIANTS = load('shopify.js', 'MSS_SHOP').variants;
const SITE = 'https://michiganshippers.com';

/* Tile picture and one line for each label type. work = a real label we printed, always shown whole. */
const TILE = {
  'product-labels': { img: 'images/labels/fortinos.webp', work: 1, alt: "Fortino's label we printed", line: 'Jars, bottles, tins, boxes and pouches' },
  'food-beverage': { img: 'images/labels/toms-food-markets.webp', work: 1, alt: "Tom's Food Markets label we printed", line: 'Coffee, candy, sauces, deli and drinks' },
  'foil-lids': { img: 'images/customers/crazy-cups-raspberry.webp', work: 1, alt: 'Crazy Cups foil lid we printed', line: 'Single serve coffee, cocoa and tea pods' },
  'shipping-labels': { img: 'images/labels-stock/linerless-rolls-tile.webp', alt: 'Blank label rolls', line: 'Cartons, pallets, parcels and freezers' },
  'barcode-labels': { img: 'images/labels/videojet.webp', work: 1, alt: 'Videojet part number label we printed', line: 'UPC, case, rack, bin and part numbers' },
  'inventory-dots': { img: 'images/labels-stock/colored-film-stock-tile.webp', alt: 'Colored film label stock', line: 'Color dots, dates, status and numbers' },
  'warning-safety': { img: 'images/labels/attention-earth-ground.webp', work: 1, alt: 'Grounding attention label we printed', line: 'Hazard, electrical and equipment warnings' },
  'asset-serial': { img: 'images/labels/carlon-meter.webp', work: 1, alt: 'Carlon Meter serial plate we printed', line: 'Model plates, serial numbers and tags' },
};
CATS.forEach(c => { if (!TILE[c.id]) throw new Error('no tile for ' + c.id); });

const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
const CHEV = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
const facts = list => `<ul class="facts">${list.map(t => `<li>${CHECK}${t}</li>`).join('')}</ul>`;

const tiles = () => `<div class="types">
${CATS.map(c => { const t = TILE[c.id]; return `      <a class="type" href="labels-${c.id}.html"><span class="pic${t.work ? ' work' : ''}"><img src="${t.img}${V}" alt="${esc(t.alt)}" loading="lazy" decoding="async" /></span><span class="tx"><b>${esc(c.name)}</b><small>${esc(t.line)}</small></span></a>`; }).join('\n')}
    </div>`;

/* ---------- quote form, one copy used on home and on the quote page ---------- */
const TYPES = CATS.map(c => [c.id, c.name]).concat([
  ['several', 'Several label types'], ['managed', 'Managed inventory program'], ['design', 'Label design help'], ['supplies', 'Printers, ribbons or supplies'],
]);
const FORM = `<form id="quoteForm" method="POST" enctype="multipart/form-data" action="/thanks.html">
        <input type="hidden" name="form-name" value="quote" />
        <input type="hidden" name="source" id="source" />
        <p hidden><label>Leave this empty: <input name="bot-field" tabindex="-1" autocomplete="off" /></label></p>
        <div class="qlist" id="qlist" hidden></div>
        <div class="two">
          <div><label for="name">Name</label><input id="name" name="name" type="text" autocomplete="name" required /></div>
          <div><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" required /></div>
          <div><label for="type">What do you need?</label>
            <select id="type" name="label_type" autocomplete="off">
              <option value="Not sure yet">Not sure yet, help me choose</option>
${TYPES.map(t => `              <option value="${esc(t[1])}" data-id="${t[0]}">${esc(t[1])}</option>`).join('\n')}
            </select></div>
          <div><label for="quantity">About how many?</label>
            <select id="quantity" name="quantity">
              <option>Not sure yet</option><option>Under 250</option><option>250 to 1,000</option><option>1,000 to 5,000</option><option>5,000 to 25,000</option><option>25,000 or more</option>
            </select></div>
        </div>
        <label for="msg">Tell us about it</label>
        <textarea id="msg" name="message" rows="4" placeholder="Size, what it goes on, anything we should know"></textarea>
        <label for="artwork">Artwork <span>(optional, up to 5 files)</span></label>
        <input id="artwork" name="attachment1" type="file" multiple accept=".ai,.eps,.pdf,.svg,.tif,.tiff,.png,.jpg,.jpeg" aria-describedby="artHint" />
        <p class="hint" id="artHint">AI, EPS, PDF or SVG print sharpest. High resolution PNG or TIFF also work. No artwork? Our design team can build it.</p>
        <details class="more" id="moreFields">
          <summary>Add phone, company or deadline${CHEV}</summary>
          <div class="two">
            <div><label for="phone">Phone</label><input id="phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" /></div>
            <div><label for="company">Company</label><input id="company" name="company" type="text" autocomplete="organization" /></div>
            <div><label for="deadline">Needed by</label>
              <select id="deadline" name="deadline"><option>Flexible</option><option>2 to 3 weeks</option><option>Rush (under 10 days)</option></select></div>
          </div>
        </details>
        <label class="tick"><input id="remember" type="checkbox" /> Remember my contact details on this device</label>
        <button class="btn btn-primary" type="submit">Send My Quote Request</button>
        <p class="form-note" id="formNote">Goes straight to our team in Spring Lake. No account needed.</p>
        <p class="form-note" id="rememberNote" hidden>We filled in the details you saved on this device. <button type="button" class="linkbtn" id="forgetMe">Clear them</button></p>
      </form>
      <!-- Registers the form with Netlify at deploy time. quote-form.js posts to it. Keep the fields in sync. -->
      <form name="quote" data-netlify="true" netlify-honeypot="bot-field" enctype="multipart/form-data" hidden aria-hidden="true">
        <input name="subject"><input name="name"><input name="email"><input name="phone"><input name="company">
        <input name="label_type"><input name="quantity"><input name="deadline"><textarea name="message"></textarea><input name="source"><input name="bot-field">
        <input type="file" name="attachment1"><input type="file" name="attachment2"><input type="file" name="attachment3"><input type="file" name="attachment4"><input type="file" name="attachment5">
      </form>`;
const CONTACT = `<aside class="reach">
        <h3>Rather talk to a person?</h3>
        <a href="tel:+16169356680"><small>Call</small>(616) 935-6680</a>
        <a href="tel:+18004424639"><small>Toll free</small>(800) 442-4639</a>
        <a href="mailto:customerservice@michiganshippers.com"><small>Email</small>customerservice@michiganshippers.com</a>
        <a href="https://maps.google.com/?q=17369+Taft+Rd%2C+Spring+Lake%2C+MI+49456" target="_blank" rel="noopener"><small>Visit or mail</small>17369 Taft Rd, Spring Lake, MI 49456</a>
        <p>Monday to Friday, 9:00 AM to 5:00 PM</p>
      </aside>`;

/* ---------- questions, one list for the page and for search engines ---------- */
const FAQ = [
  ['How fast is your turnaround?', 'Most orders ship in 10 days or less, for first runs and large production orders alike. On a tight deadline, tell us your date and we will do our best to help.'],
  ['Is there a minimum order?', 'Only on foil lids, which start at 5,000 lids. Everything else has no minimum, so first runs and small batches are welcome.'],
  ['What files should I send?', 'Vector files are best: AI, EPS, PDF or SVG stay crisp at any size. High resolution PNG or TIFF also work. No artwork yet? Our in house design team will build it for you.'],
  ['Do I see a proof before you print?', 'Yes. We send a proof for your approval before anything goes to press.'],
  ['Can I get samples?', 'Yes, samples are free. Email customerservice@michiganshippers.com and tell us what you would like to see.'],
  ['What can you print on?', 'Paper and film label stocks in a range of finishes, plus metal and foil, including Keurig compatible coffee pod lids and durable tin labels.'],
  ['Where do you ship?', 'Across the entire United States, from our shop in Spring Lake, Michigan.'],
  ['Can you hold inventory for me?', "Yes. With our managed inventory program you keep a day's or a week's supply on hand and we print the rest as you need it."],
];
const FAQ_HTML = FAQ.map(q => `      <details class="faq-item"><summary>${esc(q[0])}</summary><div class="faq-a">${esc(q[1])}</div></details>`).join('\n');
const FAQ_LD = `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) }, null, 1)}\n</script>`;

/* ---------- shop, stamped as real HTML so it shows without scripts ---------- */
/* No price is printed here. Pages start as quote only and store.js adds live prices and Add to Cart. */
const buyable = it => it.price > 0 && !!VARIANTS[it.id];
const shopHtml = () => CATALOG.map(c => `  <section class="shop-cat" id="cat-${c.id}" data-cat>
    <div class="cat-head"><h2>${esc(c.name)}</h2><p>${esc(c.blurb)}</p></div>
    <div class="prod-grid">
${c.items.map(it => {
    const buy = buyable(it);
    const pic = it.img ? `<img src="${it.img}${V}" alt="${esc(it.name)}" loading="lazy" decoding="async" />` : (ART[it.id] ? `<div class="pic-art">${ART[it.id]}</div>` : ICONS[c.id]);
    const type = it.id === 'cu-managed' ? 'managed' : it.id === 'cu-lids' ? 'foil-lids' : c.id === 'custom' ? '' : 'supplies';
    const href = 'quote.html?' + (type ? 'type=' + type + '&amp;' : '') + 'item=' + encodeURIComponent(it.name);
    const price = buy ? '<div class="price q" data-price>Quoted to you</div>' : '<div class="price q">Quoted to you</div>';
    const act = `${buy ? `<button class="add" type="button" data-add="${it.id}" hidden disabled aria-label="Add ${esc(it.name)} to cart">Add to Cart</button>` : ''}<a class="add quote" href="${href}"${buy ? ' data-ask' : ''} aria-label="Get a quote for ${esc(it.name)}">Get a Quote</a>`;
    return `      <article class="prod-card" data-item data-find="${esc((it.name + ' ' + it.sub + ' ' + it.tag + ' ' + c.name).toLowerCase())}"><div class="pic${it.img ? '' : ' draw'}">${pic}</div><div class="body"><h3 class="nm">${esc(it.name)}</h3><p class="sub">${esc(it.sub)}</p><div class="row">${price}${act}</div></div></article>`;
  }).join('\n')}
    </div>
  </section>`).join('\n');

/* ---------- page shell ---------- */
function page(o) {
  const url = SITE + '/' + (o.file === 'index.html' ? '' : o.file);
  const quoteHref = o.quoteHref || 'quote.html';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}" />
${o.noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`}
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Michigan Shippers Supply" />
<meta property="og:title" content="${esc(o.title)}" />
<meta property="og:description" content="${esc(o.desc)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}/images/social-share.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="628" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="theme-color" content="#0e1620" />
<link rel="icon" type="image/png" sizes="128x128" href="${o.abs ? '/' : ''}images/favicon-128.png" />
<link rel="apple-touch-icon" href="${o.abs ? '/' : ''}images/favicon-128.png" />
${o.abs ? '<base href="/" />\n' : ''}<script>document.documentElement.className='js';</script>
<link rel="stylesheet" href="site.css${V}" />
${o.css ? `<link rel="stylesheet" href="${o.css}${V}" />\n` : ''}${o.head || ''}
<script type="speculationrules">
{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/api/*"}}]},"eagerness":"moderate"}]}
</script>
${ANALYTICS}
</head>
<body${o.body ? ' class="' + o.body + '"' : ''}>
${header(CATS, o.on || '', quoteHref)}
<main id="main">
${o.main}
</main>
${footer(CATS, quoteHref)}
<script defer src="site.js${V}"></script>
${(o.js || []).map(j => `<script defer src="${j}${V}"></script>`).join('\n')}
<script defer src="chat.js${V}"></script>
</body>
</html>
`;
}

/* ---------- label category pages ---------- */
function attrs(c, v, s) {
  return `data-list data-cat="${esc(c.id)}" data-catname="${esc(c.name)}" data-label="${esc(v.label)}" data-size="${esc(v.size)}" data-format="${esc(v.format)}" data-material="${esc(v.material)}" data-adhesive="${esc(v.adhesive)}"${s ? ` data-sub="${esc(s.label)}" data-subaxis="${esc(v.sub_axis || 'Option')}"` : ''}${v.min_order ? ` data-min="${v.min_order}"` : ''}`;
}
const plural = (w, n) => n === 1 ? w : /(sh|ch|s|x)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's';
const num = n => n.toLocaleString('en-US');

function spec(c, v, i) {
  const n = (v.subs || []).length, id = `opt-${i}`;
  return `      <li class="spec">
        <div class="sp-main">
          <h3>${esc(v.label)}${v.min_order ? `<span class="min">${num(v.min_order)} minimum</span>` : ''}</h3>
          <p>${esc(v.typical_use)}</p>
        </div>
        <dl><div><dt>Size</dt><dd>${esc(v.size)}</dd></div><div><dt>Material</dt><dd>${esc(v.material)}</dd></div><div><dt>Adhesive</dt><dd>${esc(v.adhesive)}</dd></div><div><dt>Format</dt><dd>${esc(v.format)}</dd></div></dl>
        <div class="sp-act">
          <button class="qadd" type="button" aria-pressed="false" ${attrs(c, v)}>Add to Quote</button>
${n ? `          <button class="opt" type="button" data-expand aria-expanded="false" aria-controls="${id}">${n} ${esc(plural((v.sub_axis || 'option').toLowerCase(), n))}<span class="picked" data-picked hidden></span>${CHEV}</button>` : ''}
        </div>
${n ? `        <div class="opts" id="${id}" hidden>
          <p>${esc(v.sub_axis || 'Options')}: pick any</p>
          <div>${v.subs.map(s => `<button class="qsub" type="button" aria-pressed="false" ${attrs(c, v, s)}>${esc(s.label)}<small>${esc(s.detail)}</small></button>`).join('')}</div>
        </div>` : ''}
      </li>`;
}

function category(c) {
  const lids = c.variants.filter(v => v.min_order), t = TILE[c.id];
  const min = lids.length ? num(lids[0].min_order) : '';
  const minFact = !lids.length ? 'No minimum' : lids.length > 1 ? `Foil lids from ${min}, no minimum on the rest` : `Foil pod lids from ${min}, no minimum on the rest`;
  const file = `labels-${c.id}.html`;
  const desc = `${c.seo} from Michigan Shippers Supply in Spring Lake, Michigan. ${c.variants.length} common specs, printed to order. Most orders ship in 10 days or less across the United States.`;
  const ld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ['Labels', '/labels.html'], [c.name, '/' + file]].map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b[0], item: SITE + b[1] })) })}</script>`;
  return page({
    file, title: `${c.seo} | Michigan Shippers Supply`, desc, on: 'labels', quoteHref: `quote.html?type=${c.id}`, head: ld, js: ['quote-list.js'],
    main: `  <section class="cat-top wrap">
    <div>
      <nav class="crumbs" aria-label="Breadcrumb"><a href="labels.html">All labels</a> / <span>${esc(c.name)}</span></nav>
      <h1>${esc(c.name)}</h1>
      <p class="lead">Pick the closest spec and add it to your quote. Every size, material and finish can change, because we print to order.</p>
      ${facts([minFact, 'Proof before we print', 'Most orders ship in 10 days or less'])}
    </div>
    <span class="pic${t.work ? ' work' : ''}"><img src="${t.img}${V}" alt="${esc(t.alt)}" decoding="async" /></span>
  </section>
  <section class="wrap specs" aria-label="Common specs">
    <ul>
${c.variants.map((v, i) => spec(c, v, i)).join('\n')}
    </ul>
    <div class="custom">
      <div><h2>Need something else?</h2><p>Tell us the size and what it goes on. Our design team will work it out with you.</p></div>
      <a class="btn btn-ghost" href="quote.html?type=${c.id}">Describe What You Need</a>
    </div>
    <nav class="others" aria-label="Other label types">${CATS.filter(x => x !== c).map(x => `<a href="labels-${x.id}.html">${esc(x.name)}</a>`).join('')}</nav>
  </section>`,
  });
}

/* ---------- write everything ---------- */
const src = f => fs.readFileSync(path.join(__dirname, 'pages', f), 'utf8');
const SLOTS = { TILES: tiles, FORM: () => FORM, CONTACT: () => CONTACT, FAQ: () => FAQ_HTML, SHOP: shopHtml, V: () => V,
  CHIPS: () => CATALOG.map(c => `<a href="#cat-${c.id}">${esc(c.name.replace('Thermal-Transfer ', '').replace(' & Printheads', '').replace('Paint ', '').replace(' Orders & Services', '').replace('Label ', '').replace('UV Varnish & ', '').replace('Rollers & ', '').replace(' & Coding', '').replace(' & Scanning', ''))}</a>`).join(''),
  FACTS: () => facts(['No minimum, except foil lids', 'Proof before we print', 'Most orders ship in 10 days or less']) };
const fill = s => s.replace(/\{\{([A-Z]+)\}\}/g, (m, k) => { if (!SLOTS[k]) throw new Error('unknown slot ' + m); return SLOTS[k](); });

const LD_BUSINESS = `<script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': SITE + '/#business', name: 'Michigan Shippers Supply', description: 'Family owned custom label printing in Spring Lake, Michigan, with an in house design team and flexographic and digital presses.', url: SITE + '/', telephone: '+1-616-935-6680', email: 'customerservice@michiganshippers.com', foundingDate: '1969', image: SITE + '/images/social-share.jpg', logo: SITE + '/images/logo-horizontal.png', openingHours: 'Mo-Fr 09:00-17:00', address: { '@type': 'PostalAddress', streetAddress: '17369 Taft Rd', addressLocality: 'Spring Lake', addressRegion: 'MI', postalCode: '49456', addressCountry: 'US' } }, null, 1)}
</script>`;

const PAGES = [
  { file: 'index.html', title: 'Michigan Shippers Supply | Custom Labels and Foil Lids, Spring Lake MI', desc: 'Custom labels designed and printed in Spring Lake, Michigan by a family business since 1969. Product, food, shipping, barcode and safety labels, plus Keurig compatible foil lids. Free quotes, shipping across the United States.', head: LD_BUSINESS, js: ['quote-list.js', 'quote-form.js'], quoteHref: '#contact', body: 'home' },
  { file: 'quote.html', title: 'Get a Free Label Quote | Michigan Shippers Supply', desc: 'Request a free custom label quote. Send your artwork or just the idea, and our team in Spring Lake, Michigan will help with the rest.', js: ['quote-list.js', 'quote-form.js'], quoteHref: '#contact' },
  { file: 'labels.html', title: 'Custom Label Types | Michigan Shippers Supply', desc: 'Compare the eight kinds of custom label we print: product, food and beverage, foil lids, shipping, barcode, inventory, warning and asset labels. No minimum except foil lids.', on: 'labels', head: FAQ_LD, js: ['quote-list.js'] },
  { file: 'store.html', title: 'Shop Label Printers, Ribbons and Supplies | Michigan Shippers Supply', desc: 'Shop thermal printers, ribbons, paint markers, applicators, coatings, barcode scanners and label software. Shipping across the United States.', on: 'store', css: 'store.css', js: ['catalog.js', 'shopify.js', 'store.js'] },
  { file: 'account.html', title: 'Orders and Sign In | Michigan Shippers Supply', desc: 'Sign in to see your supply orders and carrier tracking.', on: 'account', css: 'store.css', js: ['catalog.js', 'shopify.js', 'store.js'] },
  { file: 'thanks.html', title: 'Request Received | Michigan Shippers Supply', desc: 'Your quote request is with our team.', noindex: 1 },
  { file: 'privacy.html', title: 'Privacy | Michigan Shippers Supply', desc: 'What this website collects, and what it does not.' },
  { file: '404.html', title: 'Page Not Found | Michigan Shippers Supply', desc: 'That page is not here.', noindex: 1, abs: 1 },
];
const out = {};
PAGES.forEach(p => { out[p.file] = page(Object.assign({}, p, { main: fill(src(p.file)).trimEnd() })); });
CATS.forEach(c => { out[`labels-${c.id}.html`] = category(c); });
out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.filter(p => !p.noindex && p.file !== 'account.html').map(p => p.file === 'index.html' ? '' : p.file).concat(CATS.map(c => `labels-${c.id}.html`)).map(f => `  <url><loc>${SITE}/${f}</loc></url>`).join('\n')}\n</urlset>\n`;
out['robots.txt'] = `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`;

/* ---------- checks, so a bad page never gets written ---------- */
const files = new Set(Object.keys(out).concat(fs.readdirSync(ROOT)));
Object.entries(out).forEach(([f, h]) => {
  if (!f.endsWith('.html')) return;
  const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dup = ids.find((x, i) => ids.indexOf(x) !== i);
  if (dup) throw new Error(`${f}: repeated id ${dup}`);
  for (const m of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u = m[1].replace(/&amp;/g, '&');
    if (/^(https?:|tel:|mailto:|\/$)/.test(u)) continue;
    const [p, hash] = u.split('#'), name = p.split('?')[0].replace(/^\//, '') || f;
    if (!files.has(name) && !fs.existsSync(path.join(ROOT, name))) throw new Error(`${f}: broken link ${u}`);
    if (hash && hash !== 'cart' && out[name] && !out[name].includes(`id="${hash}"`)) throw new Error(`${f}: no #${hash} in ${name}`);
  }
  if (/[\u2013\u2014]|[\u{1F300}-\u{1FAFF}\u2705\u2605]/u.test(h)) throw new Error(`${f}: dash or emoji in copy: ` + h.match(/.{30}([\u2013\u2014]|[\u{1F300}-\u{1FAFF}\u2705\u2605]).{10}/u));
  if (/1959|sales@/.test(h)) throw new Error(`${f}: retired fact`);
});
Object.entries(out).forEach(([f, h]) => fs.writeFileSync(path.join(ROOT, f), h));
console.log(`wrote ${Object.keys(out).length} files, ${CATS.length} label types, ${CATALOG.reduce((n, c) => n + c.items.length, 0)} products`);
