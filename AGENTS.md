# michigan-shippers-site, instructions for AI agents

<!-- BEGIN:cornish-house-rules -->
## This project

* Static pages plus serverless functions. **Netlify serves michiganshippers.com from `main`.** Vercel also deploys `main` (michigan-shippers.vercel.app) and hosts `/api/quote`, which Netlify passes through. Each production deploy costs account credits, so batch pushes.
* Do not hand edit the root `.html` files, `sitemap.xml` or `robots.txt`. They are written by `node tools/build.js` from `tools/pages/`, `tools/partials.js` (menu and footer), `tools/labels-data.js` and `catalog.js`. Run it, then commit what it writes. Bump `V` in `tools/partials.js` when any css or js changes.
* The quote form has two delivery paths and needs both (see `quote-form.js`). Success means Netlify's "submission has been received" page or JSON `{ok:true}`, never a bare 200. `.github/workflows/site-check.yml` checks both every six hours without storing or sending anything.
* `min_order` in `tools/labels-data.js` marks real foil lid rows, the only product with a minimum (5,000). Badges and notes come from it.
* The cart opens only for products the live Shopify catalog confirms.
* The company was founded in 1969. Never write 1959.
* The only contact email is customerservice@michiganshippers.com. Never bring back the old sales address.
* `/api/chat` expects messages shaped `{role, text}`. The shape `{role, content}` returns an "empty" error that looks like a model failure and is not one.
* Several local copies of this repo exist. Confirm yours is current before editing; an old copy once brought back wrong contact details.
* Labels and products sit on glass (`.glass` in `site.css`), never on a white card. Blur belongs only on the floating bars.
* Products must look real. Label pages use path traced renders of artwork we really printed (`tools/README-3d.md`), the caption says rendered, and the flat printed label sits beside them. The shop uses the makers' own photos only (`images/products/SOURCES.md`).
* Nothing moves by itself, except the press on the home page (`press.js`, 2026-12-27), which has a pause button and stays still for reduced motion. A product turns only when a visitor drags it or taps an arrow (`stage.js`), and arrows appear only when all 25 angles exist.
* `finder.js` searches every label from `label-index.js`, which the build writes. Phones navigate with the three places in `tools/partials.js`: Labels, Supplies, Get a Quote. Keep the menu this short.
* The quote form is three short steps over one real form. The `select` fields hold the truth and the picture buttons only set them, so it still works whole without JavaScript.
* The shop shows one aisle at a time (`#cat-...`). Search covers all of them. Label pages show five sizes, then Show all.
* Sign in is Shopify's own hosted page. Never collect a customer password on this site.
* The Shopify specialty ribbon has one variant, so an order cannot carry a color. Colors go through a quote link.

## House rules, every project

1. Look at the real result before saying it is done: open the page on a phone width and a desktop width, click the thing you changed, and read the live copy after it ships. Say plainly what you did not check.
2. No placeholder data where anyone can see it. No sample events, invented numbers, fake reviews or made up addresses. If something is not wired yet, show an honest empty state.
3. Use real photos, logos and product pages for anything the business owns or sells. Generated images are a fallback, never a stand in for a real item.
4. When asked to remove something or make it plain, delete it. Do not ship a softer version of the same thing.
5. A reference link, photo or video is a specification. Take it apart before the first draft.
6. Any scroll effect, 3D scene or map that stutters is a defect, however good it looks. Respect the reduced motion setting, and show content by default so a failed script never leaves a blank page.
7. No emojis, em dashes or en dashes in copy people read.
8. Never commit a credential, a contact list, customer data or a private business record. If one is already tracked, stop and report it.
9. Other people and other AIs work here at the same time. Pull first, commit only the lines you changed, never use a blanket add on a dirty checkout, and never force push the main branch.
10. When you are corrected, write the rule down in the same session, with the date, and mark what it replaces.

This repo is public. Keep internal plans, prices, people and unfinished deals out of files, commit messages and issues. Team members: the wider playbooks are in the private team knowledge repo.
<!-- END:cornish-house-rules -->
