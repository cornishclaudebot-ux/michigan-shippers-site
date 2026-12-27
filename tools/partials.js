/* Shared menu, footer and head for every page. Edit here, then run: node tools/build.js
   The build stamps them into every page, so no page can drift. */
const V = '?v=20261233';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* on = which menu entry is current: home | labels | store | account | quote | '' */
function header(on, quoteHref) {
  const cur = k => (on === k ? ' aria-current="page"' : '');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="nav" id="nav">
  <div class="nav-inner">
    <a class="brand" href="index.html" aria-label="Michigan Shippers Supply home"><img src="images/logo-horizontal-light.webp${V}" alt="Michigan Shippers Supply" /></a>
    <a class="nav-call" href="tel:+16169356680" aria-label="Call (616) 935-6680"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg><span>(616) 935-6680</span></a>
    <a class="nav-cart" href="store.html#cart" data-cart-open hidden aria-label="Open cart"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg><span class="cart-badge">0</span></a>
    <nav class="links" id="navLinks" aria-label="Main">
      <a href="labels.html"${cur('labels')}>Labels</a>
      <a href="store.html"${cur('store')}>Supplies</a>
      <a href="account.html"${cur('account')}>Orders</a>
      <a class="btn btn-primary" href="${quoteHref}">Get a Quote</a>
    </nav>
  </div>
</header>`;
}

/* Phones and tablets: the whole site in three places, always under the thumb. Plain links, so it needs no script. */
const ICON = {
  labels: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.6 3H20a1 1 0 0 1 1 1v7.4a2 2 0 0 1-.6 1.4l-8 8a2 2 0 0 1-2.8 0l-6.4-6.4a2 2 0 0 1 0-2.8l8-8a2 2 0 0 1 1.4-.6z"/><circle cx="16.5" cy="7.5" r="1.3"/></svg>', store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l1 13H4z"/><path d="M9 11V7a3 3 0 0 1 6 0v4"/></svg>', quote: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
};
function tabs(on, quoteHref) {
  return `<nav class="tabs bar" aria-label="Quick menu">${[['labels', 'labels.html', 'Labels'], ['store', 'store.html', 'Supplies'], ['quote', quoteHref, 'Get a Quote']].map(([k, h, t]) => `<a href="${h}" class="tab-${k}"${on === k ? ' aria-current="page"' : ''}>${ICON[k]}<span>${t}</span></a>`).join('')}</nav>`;
}

function footer() {
  return `<footer>
  <div class="wrap">
    <div class="col foot-brand">
      <img src="images/logo-vertical-light.webp${V}" alt="Michigan Shippers Supply" loading="lazy" decoding="async" />
      <p>Family owned custom label printing in Spring Lake, Michigan since 1969. Shipping across the entire United States.</p>
    </div>
    <div class="col">
      <h4>Find it</h4>
      <a href="labels.html">Labels</a>
      <a href="store.html">Supplies</a>
      <a href="account.html">Your Orders</a>
      <a href="labels.html#faq">Questions &amp; Answers</a>
      <a href="privacy.html">Privacy</a>
    </div>
    <div class="col">
      <h4>Contact</h4>
      <a href="tel:+16169356680">(616) 935-6680</a>
      <a href="tel:+18004424639">Toll free (800) 442-4639</a>
      <a href="mailto:customerservice@michiganshippers.com">customerservice@<wbr>michiganshippers.com</a>
      <a href="https://maps.google.com/?q=17369+Taft+Rd%2C+Spring+Lake%2C+MI+49456" target="_blank" rel="noopener">17369 Taft Rd<br>Spring Lake, MI 49456</a>
      <p>Monday to Friday, 9:00 AM to 5:00 PM</p>
    </div>
    <div class="legal">&copy; 1969 to 2026 Michigan Shippers Supply, Inc. All rights reserved.</div>
  </div>
</footer>`;
}

const ANALYTICS = '<script async src="https://site-stats-dartyforlife.vercel.app/script.js" data-website-id="b9dceac7-76d3-4a54-8c4f-c17c00554771" data-domains="michiganshippers.com,www.michiganshippers.com"></script>';

module.exports = { V, header, tabs, footer, ANALYTICS, esc };
