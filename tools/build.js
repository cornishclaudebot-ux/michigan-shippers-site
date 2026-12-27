/* Builds every page of michiganshippers.com. No dependencies.
     node tools/build.js
   Edit tools/pages/*.html, tools/partials.js, tools/labels-data.js or catalog.js, run this,
   then commit the pages it writes. Netlify serves the committed files as they are. */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { V, header, tabs, footer, ANALYTICS, esc } = require('./partials.js');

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

const { MODELS, SHELF } = require('./models.js');
/* One line for each label type. The picture is the first model in tools/models.js. */
/* the short name under a picture, answering "what are you labeling?" */
const NICK = { 'product-labels': 'Products', 'food-beverage': 'Food & Drinks', 'foil-lids': 'Coffee Pod Lids', 'shipping-labels': 'Boxes & Shipping', 'barcode-labels': 'Barcodes', 'inventory-dots': 'Inventory', 'warning-safety': 'Warnings & Safety', 'asset-serial': 'Equipment' };
CATS.forEach(c => { if (!NICK[c.id] || !MODELS[c.id]) throw new Error('no tile for ' + c.id); });
const still = m => m.pic;

/* the product picture. stage.js lets a visitor turn it; without scripts the still stays */
function stage(list, o) {
  const data = list.map(m => { const { id, ...rest } = m;
    // A missing angle must not break the still or offer a turn that cannot finish.
    if (rest.turn && !Array.from({ length: 25 }, (_, i) =>
        path.join(ROOT, rest.turn, String(i).padStart(2, '0') + '.webp')
      ).every(f => fs.existsSync(f) && fs.statSync(f).size > 0)) delete rest.turn;
    if (rest.turn) { rest.still = rest.pic; rest.pic = rest.turn + '12.webp'; } // same framing as the angles, so nothing jumps
    return rest; });
  const first = `<img src="${data[0].pic}${V}" alt="${esc(list[0].cap)}" width="760" height="760" decoding="async"${o.eager ? ' fetchpriority="high"' : ''} />`;
  const ARROW = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  return `<div class="stage ${o.cls}" data-stage="${esc(JSON.stringify(data))}" data-v="${V}">
      <div class="st-view">${first}</div>
      <div class="st-bar"><p class="st-cap" role="status">${esc(list[0].cap)}</p><div class="st-turn" hidden><button type="button" data-turn="-1" aria-label="Turn left">${ARROW('<path d="M15 5l-7 7 7 7"/>')}</button><button type="button" data-turn="0" aria-label="Face front">${ARROW('<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/>')}</button><button type="button" data-turn="1" aria-label="Turn right">${ARROW('<path d="M9 5l7 7-7 7"/>')}</button></div></div>
${list.length > 1 ? `      <div class="st-pics">${list.map((m, i) => `<button type="button" data-pick aria-pressed="${!i}" aria-label="${esc(m.cap)}"><img src="${still(m)}${V}" alt="" width="64" height="64" loading="lazy" decoding="async" /></button>`).join('')}</div>` : ''}
    </div>`;
}

const CHEV = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

const tiles = () => `<div class="types">
${CATS.map(c => { const m = MODELS[c.id][0]; return `      <a class="type glass" href="labels-${c.id}.html"><span class="pic"><img src="${still(m)}${V}" alt="${esc(m.cap)}" width="760" height="760" loading="lazy" decoding="async" /></span><span class="tx"><b>${esc(NICK[c.id])}</b></span></a>`; }).join('\n')}
    </div>`;

/* real labels, each on its own piece of glass. w = share of the square it sits in */
const WORK = [['crazy-cups-coconut', 'Crazy Cups', 1], ['lake-lodge', 'Green Mountain', 1], ['fortinos-red', "Fortino's", 0, 88], ['toms-food-markets', "Tom's Food Markets", 0, 100], ['carlon-meter', 'Carlon Meter', 1], ['videojet', 'Videojet', 0, 98]];
const work = () => `<div class="work">
${WORK.map(([f, n, round, w]) => `      <figure><span class="cell"><span class="hold glass${round ? ' round' : ''}"${w ? ` style="width:${w}%"` : ''}><img src="images/cut/${f}.webp${V}" alt="${esc(n)} label we printed" loading="lazy" decoding="async" /></span></span><figcaption>${esc(n)}</figcaption></figure>`).join('\n')}
    </div>`;
const FIND = `<form class="label-find" role="search" hidden><label for="labelFind">Search every label</label><input id="labelFind" type="search" autocomplete="off" placeholder="Try candle jars, 4x6 or UPC" aria-controls="labelResults" /><div id="labelResults" class="label-results" aria-live="polite" hidden></div></form>`;

/* ---------- quote form, one copy used on home and on the quote page ---------- */
const TYPES = CATS.map(c => [c.id, c.name]).concat([
  ['several', 'Several label types'], ['managed', 'Managed inventory program'], ['design', 'Label design help'], ['supplies', 'Printers, ribbons or supplies'],
]);
const QTY = ['Not sure yet', 'Under 250', '250 to 1,000', '1,000 to 5,000', '5,000 to 25,000', '25,000 or more'];
const FORM = `<form id="quoteForm" class="glass" method="POST" enctype="multipart/form-data" action="/thanks.html">
        <input type="hidden" name="form-name" value="quote" />
        <input type="hidden" name="source" id="source" />
        <p hidden><label>Leave this empty: <input name="bot-field" tabindex="-1" autocomplete="off" /></label></p>
        <div class="qs-head" id="qsHead" hidden><button type="button" class="linkbtn" id="qsBack">Back</button><span id="qsCount" role="status"></span></div>
        <div class="qs" data-step="1">
          <h2 tabindex="-1">What do you need?</h2>
          <div class="pick-tiles">
${CATS.map(c => `            <button type="button" data-set="type" data-v="${c.id}"><img src="${still(MODELS[c.id][0])}${V}" alt="" width="760" height="760" decoding="async" /><b>${esc(NICK[c.id])}</b></button>`).join('\n')}
          </div>
          <div class="pick-row"><button type="button" data-set="type" data-v="">Not sure yet</button><button type="button" data-set="type" data-v="several">Several kinds</button><button type="button" data-set="type" data-v="supplies">Printers or supplies</button></div>
          <div class="plain"><label for="type">What do you need?</label>
            <select id="type" name="label_type" autocomplete="off">
              <option value="Not sure yet">Not sure yet, help me choose</option>
${TYPES.map(t => `              <option value="${esc(t[1])}" data-id="${t[0]}">${esc(t[1])}</option>`).join('\n')}
            </select></div>
        </div>
        <div class="qs" data-step="2">
          <h2 tabindex="-1">Tell us about it</h2>
          <p class="hint" id="qsFor"></p>
          <div class="qlist" id="qlist" hidden></div>
          <p class="lab" id="qtyLab">About how many?</p>
          <div class="pick-row" role="group" aria-labelledby="qtyLab">${QTY.map(q => `<button type="button" data-set="quantity" data-v="${q}">${q}</button>`).join('')}</div>
          <div class="plain"><label for="quantity">About how many?</label><select id="quantity" name="quantity">${QTY.map(q => `<option>${q}</option>`).join('')}</select></div>
          <label for="msg">Size, and what it goes on</label>
          <textarea id="msg" name="message" rows="3" placeholder="Anything helps, even if it is just an idea"></textarea>
          <label for="artwork">Artwork <span>(optional, up to 5 files, 7 MB in all)</span></label>
          <input id="artwork" name="attachment1" type="file" multiple accept=".ai,.eps,.pdf,.svg,.tif,.tiff,.png,.jpg,.jpeg" aria-describedby="artHint" />
          <button class="linkbtn" id="artClear" type="button" hidden>Remove artwork</button>
          <p class="hint" id="artHint">No artwork? Our design team can build it.</p>
          <button class="btn btn-primary qs-next" id="qsNext" type="button">Next</button>
        </div>
        <div class="qs" data-step="3">
          <h2 tabindex="-1">Where do we send your quote?</h2>
          <label for="name">Name</label><input id="name" name="name" type="text" autocomplete="name" required />
          <label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" required />
          <label for="phone">Phone <span>(optional)</span></label><input id="phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" />
          <details class="more" id="moreFields">
            <summary>Add company or deadline${CHEV}</summary>
            <div class="two">
              <div><label for="company">Company</label><input id="company" name="company" type="text" autocomplete="organization" /></div>
              <div><label for="deadline">Needed by</label>
                <select id="deadline" name="deadline"><option>Flexible</option><option>2 to 3 weeks</option><option>Rush (under 10 days)</option></select></div>
            </div>
          </details>
          <label class="tick"><input id="remember" type="checkbox" /> Remember me on this device</label>
          <button class="btn btn-primary" type="submit">Send My Quote Request</button>
        </div>
        <p class="form-note" id="formNote">Free, and no account needed.</p>
        <p class="form-note" id="rememberNote" hidden>We filled in the details you saved on this device. <button type="button" class="linkbtn" id="forgetMe">Clear them</button></p>
      </form>
      <!-- Registers the form with Netlify at deploy time. quote-form.js posts to it. Keep the fields in sync. -->
      <form name="quote" data-netlify="true" netlify-honeypot="bot-field" enctype="multipart/form-data" hidden aria-hidden="true">
        <input name="subject"><input name="name"><input name="email"><input name="phone"><input name="company">
        <input name="label_type"><input name="quantity"><input name="deadline"><textarea name="message"></textarea><input name="source"><input name="bot-field">
        <input type="file" name="attachment1"><input type="file" name="attachment2"><input type="file" name="attachment3"><input type="file" name="attachment4"><input type="file" name="attachment5">
      </form>`;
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

/* what the shop search looks at. Category titles cover several kinds of item, so name the real one. */
const terms = (c, it) => [it.name, it.sub, it.tag, c.id === 'printers' ? (it.id.startsWith('printhead') ? 'printhead' : 'label printers') : c.id === 'markers' ? (it.id.startsWith('pm-') ? 'paint markers' : 'coding') : c.name].join(' ').toLowerCase();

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
    const price = buy ? '<div class="price q" data-price>Priced by quote</div>' : '<div class="price q">Priced by quote</div>';
    const act = `${buy ? `<button class="add" type="button" data-add="${it.id}" hidden disabled aria-label="Add ${esc(it.name)} to cart">Add to Cart</button>` : ''}<a class="add quote" href="${href}"${buy ? ' data-ask' : ''} aria-label="Get a quote for ${esc(it.name)}">Get a Quote</a>`;
    return `      <article class="prod-card glass" data-item data-find="${esc(terms(c, it))}">${it.img ? `<button class="pic" type="button" data-view="${it.id}" data-pics="${esc(JSON.stringify([it.img, ...(it.more || [])]))}" aria-label="Look closer at ${esc(it.name)}">${pic}${it.more ? `<span class="n">${it.more.length + 1} photos</span>` : ''}</button>` : `<div class="pic draw">${pic}</div>`}<div class="body"><h3 class="nm">${esc(it.name)}</h3><p class="sub">${esc(it.sub)}</p><div class="row">${price}${act}</div></div></article>`;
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
<link rel="apple-touch-icon" href="${o.abs ? '/' : ''}images/touch-icon-180.png" />
${o.abs ? '<base href="/" />\n' : ''}<script>document.documentElement.className='js';</script>
<link rel="stylesheet" href="site.css${V}" />
${o.css ? `<link rel="stylesheet" href="${o.css}${V}" />\n` : ''}${o.head || ''}
<script type="speculationrules">
{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/api/*"}}]},"eagerness":"moderate"}]}
</script>
${ANALYTICS}
</head>
<body${o.body ? ' class="' + o.body + '"' : ''}>
${header(o.on || '', quoteHref)}
<main id="main">
${o.main}
</main>
${footer()}
${tabs(o.on || '', quoteHref)}
<script defer src="site.js${V}"></script>
${(o.js || []).map(j => `<script defer src="${j}${V}"${j === 'quote-form.js' ? ` onerror="document.documentElement.className=''"` : ''}></script>`).join('\n')}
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

const specId = v => 'spec-' + v.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');

function spec(c, v, i) {
  const n = (v.subs || []).length, id = `opt-${i}`;
  return `      <li class="spec" id="${specId(v)}" tabindex="-1">
        <div class="sp-main">
          <h3>${esc(v.label)}${v.min_order ? `<span class="min">${num(v.min_order)} minimum</span>` : ''}</h3>
          <p>${esc(v.size)}</p>
        </div>
        <div class="sp-act">
          <button class="opt" type="button" data-expand aria-expanded="false" aria-controls="${id}" aria-label="${n ? `${n} ${esc(plural((v.sub_axis || 'option').toLowerCase(), n))}` : 'Details'}, ${esc(v.label)}">${n ? `${n} ${esc(plural((v.sub_axis || 'option').toLowerCase(), n))}` : 'Details'}<span class="picked" data-picked hidden></span>${CHEV}</button>
          <button class="qadd" type="button" aria-pressed="false" ${attrs(c, v)}>Add to Quote</button>
        </div>
        <div class="opts" id="${id}" hidden>
          <p>${esc(v.typical_use)}</p>
          <dl><div><dt>Material</dt><dd>${esc(v.material)}</dd></div><div><dt>Adhesive</dt><dd>${esc(v.adhesive)}</dd></div><div><dt>Format</dt><dd>${esc(v.format)}</dd></div></dl>
${n ? `          <div class="subs">${v.subs.map(s => `<button class="qsub" type="button" aria-pressed="false" ${attrs(c, v, s)}>${esc(s.label)}<small>${esc(s.detail)}</small></button>`).join('')}</div>` : ''}
        </div>
      </li>`;
}

function category(c) {
  if (c.variants.length < 6) throw new Error(c.id + ': too few specs for the Show all list');
  const lids = c.variants.filter(v => v.min_order);
  const min = lids.length ? num(lids[0].min_order) : '';
  const minFact = !lids.length ? 'No minimum' : lids.length > 1 ? `Foil lids from ${min}, no minimum on the rest` : `Foil pod lids from ${min}, no minimum on the rest`;
  const file = `labels-${c.id}.html`;
  const desc = `${c.seo} from Michigan Shippers Supply in Spring Lake, Michigan. ${c.variants.length} common specs, printed to order. Most orders ship in 10 days or less across the United States.`;
  const ld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ['Labels', '/labels.html'], [c.name, '/' + file]].map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b[0], item: SITE + b[1] })) })}</script>`;
  return page({
    file, title: `${c.seo} | Michigan Shippers Supply`, desc, on: 'labels', quoteHref: `quote.html?type=${c.id}`, head: ld, js: ['quote-list.js', 'stage.js'],
    main: `  <section class="cat-top wrap">
    <div>
      <nav class="crumbs" aria-label="Breadcrumb"><a href="labels.html">All labels</a> / <span>${esc(c.name)}</span></nav>
      <h1>${esc(c.name)}</h1>
      <p class="lead">${minFact}. You approve a proof before we print, and most orders ship in 10 days or less.</p>
      <a class="btn btn-primary" href="quote.html?type=${c.id}">Get a Free Quote</a>
    </div>
    ${stage(MODELS[c.id], { cls: 'glass', eager: 1 })}
  </section>
  <section class="wrap specs" id="specs">
    <h2>Common sizes</h2>
    <p class="after">Add any that fit. Every size, material and finish can change.</p>
    <ul class="glass">
${c.variants.slice(0, 5).map((v, i) => spec(c, v, i)).join('\n')}
    </ul>
    <details class="rest" id="rest"><summary class="btn btn-ghost">Show all ${c.variants.length} sizes and styles</summary>
    <ul class="glass">
${c.variants.slice(5).map((v, i) => spec(c, v, i + 5)).join('\n')}
    </ul></details>
    <p class="after"><a href="labels.html">See all label types</a></p>
  </section>`,
  });
}

/* ---------- write everything ---------- */
const src = f => fs.readFileSync(path.join(__dirname, 'pages', f), 'utf8');
const SHORT = { printers: 'Printers', ribbons: 'Ribbons', markers: 'Markers', applicators: 'Applicators', coatings: 'Coatings', barcodes: 'Scanners', software: 'Software', custom: 'Custom' };
const SLOTS = { TILES: tiles, WORK: work, FIND: () => FIND, SHELF: () => `<img class="shelf" src="${still(SHELF)}${V}" alt="${esc(SHELF.cap)}" width="760" height="760" loading="lazy" decoding="async" />`, FORM: () => FORM, FAQ: () => FAQ_HTML, SHOP: shopHtml, V: () => V,
  CHIPS: () => CATALOG.map(c => { const p = c.items.find(x => x.img); return `<a href="#cat-${c.id}"><span>${p ? `<img src="${p.img}${V}" alt="" decoding="async" />` : ICONS[c.id]}</span>${SHORT[c.id]}</a>`; }).join(''), };
const fill = s => s.replace(/\{\{([A-Z]+)\}\}/g, (m, k) => { if (!SLOTS[k]) throw new Error('unknown slot ' + m); return SLOTS[k](); });

const LD_BUSINESS = `<script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': SITE + '/#business', name: 'Michigan Shippers Supply', description: 'Family owned custom label printing in Spring Lake, Michigan, with an in house design team and flexographic and digital presses.', url: SITE + '/', telephone: '+1-616-935-6680', email: 'customerservice@michiganshippers.com', foundingDate: '1969', image: SITE + '/images/social-share.jpg', logo: SITE + '/images/logo-horizontal.png', openingHours: 'Mo-Fr 09:00-17:00', address: { '@type': 'PostalAddress', streetAddress: '17369 Taft Rd', addressLocality: 'Spring Lake', addressRegion: 'MI', postalCode: '49456', addressCountry: 'US' } }, null, 1)}
</script>`;

const PAGES = [
  { file: 'index.html', title: 'Michigan Shippers Supply | Custom Labels and Foil Lids, Spring Lake MI', desc: 'Custom labels designed and printed in Spring Lake, Michigan by a family business since 1969. Product, food, shipping, barcode and safety labels, plus Keurig compatible foil lids. Free quotes, shipping across the United States.', on: 'home', head: LD_BUSINESS, js: ['press.js'], body: 'home' },
  { file: 'quote.html', title: 'Get a Free Label Quote | Michigan Shippers Supply', desc: 'Request a free custom label quote. Send your artwork or just the idea, and our team in Spring Lake, Michigan will help with the rest.', on: 'quote', js: ['quote-list.js', 'quote-form.js'], quoteHref: '#contact' },
  { file: 'labels.html', title: 'Custom Label Types | Michigan Shippers Supply', desc: 'Compare the eight kinds of custom label we print: product, food and beverage, foil lids, shipping, barcode, inventory, warning and asset labels. No minimum except foil lids.', on: 'labels', head: FAQ_LD, js: ['quote-list.js', 'finder.js'] },
  { file: 'store.html', title: 'Shop Label Printers, Ribbons and Supplies | Michigan Shippers Supply', desc: 'Shop thermal printers, ribbons, paint markers, applicators, coatings, barcode scanners and label software. Shipping across the United States.', on: 'store', css: 'store.css', js: ['catalog.js', 'shopify.js', 'finder.js', 'store.js'] },
  { file: 'account.html', title: 'Your Orders | Michigan Shippers Supply', desc: 'Sign in to see your supply orders and carrier tracking.', on: 'account', css: 'store.css' },
  { file: 'thanks.html', title: 'Request Received | Michigan Shippers Supply', desc: 'Your quote request is with our team.', noindex: 1 },
  { file: 'privacy.html', title: 'Privacy | Michigan Shippers Supply', desc: 'What this website collects, and what it does not.' },
  { file: '404.html', title: 'Page Not Found | Michigan Shippers Supply', desc: 'That page is not here.', noindex: 1, abs: 1 },
];
/* what finder.js searches: the label catalog, never a price or stock */
const out = { 'label-index.js': 'window.MSS_FIND=' + JSON.stringify(CATS.flatMap(c => c.variants.map(v => [v.label, c.name, `labels-${c.id}.html#${specId(v)}`, [v.typical_use, v.size, v.format, v.material, v.adhesive, ...v.subs.map(x => x.label + ' ' + x.detail)].join(' ').toLowerCase().replace(/\s+/g, ' '), v.min_order ? 1 : 0]))) + ';\n' };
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
