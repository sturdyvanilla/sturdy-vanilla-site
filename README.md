# Sturdy Vanilla, the site

One scroll-driven page for Sturdy Vanilla, served by Cloudflare, plus the
privacy policy and terms that TikTok's developer audit requires and the
creator brief that creators are sent by link.

No third-party fonts. Google Analytics loads only after a visitor agrees, and only on
sturdyvanilla.com; until then the site sets no cookies and calls no third party. The typeface
(Fraunces, OFL) and the scroll engine are served from this repository.

Live at https://sturdyvanilla.com, hosted on Cloudflare Workers (static assets, no
server code). Cloudflare deploys every push to `main` and builds a preview for other
branches. `www` redirects to the main address. The GitHub Pages copy at
`sturdyvanilla.github.io/sturdy-vanilla-site/` stays up because its privacy and terms
addresses are registered with TikTok.

- `wrangler.jsonc`: the Cloudflare settings. `.assetsignore` lists the repository
  files that are never published.
- `_headers`, `_redirects`: caching and the old GitHub Pages paths. Cloudflare only.
- Test locally with `npx wrangler dev`.

- `index.html`, `site.css`, `site.js`: the page. Built with scroll-craft;
  `scrollcraft.js` and `scrollcraft.css` are the engine and are never edited here.
- `privacy.html`, `terms.html`: the small print. Registered with TikTok, so
  these URLs must keep resolving. The page opens them in a dialog.
- `creators.html`: the creator brief (noindex, handed out by link). The page opens it
  in the same dialog as the small print; the standalone URL still works.
- `analytics.js`, `consent.css`: the cookie question, Google Analytics and the click events
  (`tiktok_shop_click`, `tiktok_profile_click`, `email_click`, `whatsapp_click`). An empty `GA_ID` turns all of it
  off. If what it collects changes, change `privacy.html` too.
- `style.css`: the stylesheet for the small-print pages.
- `assets/`: fonts, images, the short clips. The estate photographs are Lulu Sturdy's
  (ndali.net), web-sized by `lab/src/site-images.py` in the build folder.
- `device-diag.html`: a phone diagnostic for the scrub clip (noindex).
