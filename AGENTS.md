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
