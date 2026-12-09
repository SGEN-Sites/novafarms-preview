# Reforge record: novafarms-preview

- Source site: https://novafarms.com/
- Builds on: the existing build at https://sgen-sites.github.io/novafarms-com/ (repository SGEN-Sites/novafarms-com, untouched)
- Structure reference: The Farmacy Westwood (page types, navigation depth, local pages, motion; none of its text, images or branding)
- Preview: https://sgen-sites.github.io/novafarms-preview/
- Built: 2026-12-09. 119 pages, every one `noindex`.
- Gate: site-reforge's `sr-gate` was not run. The preview was built directly on the existing build rather than through the sr-* stages, so the gate has no stage files to read. The checks under "Checks run" were run instead.

Every publish is one commit in this repository. Nothing is force-pushed, so any version can be restored with `git revert`.

## Kept from the existing build

| Existing component | In this preview |
|---|---|
| All 99 pages, at the same addresses | Kept with their text: blog posts, nearby-community pages, store pages, pharmacy, loyalty and VIP sign-up, wholesale, reviews, privacy |
| Styles (tokens, site, home, pages) and script (store picker, mega menu behaviour, drawer, search) | Kept and loaded first; this preview's styles and script load after them |
| Store data: hours, phones, live menu links, deals, flyers, FAQs | Kept; the store pages are rebuilt around it |
| Homepage headline, Our Story, Our Brands, customer reviews | Kept. Our Story also has its own page now, at /about/ |
| Product-category objects, sky video, wall graphics | Kept |

## Added or rebuilt

**Shop**
- Shop mega menu: the chosen store (with a change button), that store's deals today, every category with its product object, quick picks (apparel, $5 and under, $20 and under, the full menu), the nine house brands, and links to the category guides. Every shopping link follows the chosen store's live menu.
- /shop/ and nine category pages (/shop/flower/ and the rest). Each has a short guide, marked draft, and a live-menu link for every store.

**Learn**
- /learn/ with two streams: Cannabis Education (26 articles) and Nova Farms Editorial (21 articles). Stream and topic filters, featured articles, and show more.
- /learn/education/, /learn/editorial/, /learn/glossary/ (36 terms, with a filter), /learn/faq/ and /learn/cannabis-laws/ (by state).
- An article template for each stream: contents list, reading progress, related articles, and glossary links in education articles. Every article keeps its /blog/ address.
- Editorial slots for Farm & Cultivation, Community Impact and Careers & Team, marked "Pending client approval".

**Visit Us**
- /locations/: the six stores by state, a map whose pins and store cards highlight together, and filters for state, open now, drive-thru, medical and nearest first.
- Store pages: today's deals and the store's menu by category, hours with live open status, directions and map, getting here and getting in (parking, accessibility, pickup, payment), flyers, FAQs, store photos, reviews, the store's nearby communities and the other stores.
- /visit-us/ hub and /visit-us/first-visit/ (both new). The 18 nearby-community pages keep their text and now lead with the route to their nearest store, that store's hours and deals, its FAQs and the other nearby towns. Each is tied to its nearest real store and carries that store's own details.

**Across the site**
- A store chip in the header, and a slim bar at the bottom of the screen that appears after the hero: Shop, Map or Directions, Call, and Rewards or Deals, all for the chosen store. On phones the bar also carries the store chooser; on desktop the header chip does that, so there is never a second chooser.
- Search over 117 pages, the age gate, breadcrumbs on every inner page, and an HTML sitemap at /sitemap/.
- Motion: headline reveals, section transitions, layered depth and parallax, card reveals. All of it is off for visitors who ask for reduced motion, and no content depends on it.
- Speed: the home hero preloads one image per device, so a phone fetches only the phone file. The Canva flyers on store pages load as the reader scrolls near them, not with the page. Nothing shifts while a page loads: on a first visit scrolling is locked from the first paint, so the scrollbar does not vanish when the age gate opens; the medium UI typeface is preloaded with the display and body faces, so the hero text does not rewrap; and from 600px up the hero's store strip gives each store a fixed column, so the live open or closed line cannot push the others along.

## SEO

- 119 unique titles and 119 unique descriptions. Pages carried over keep the live site's titles and descriptions word for word, with two exceptions: a long dash becomes a colon or comma (5 titles and 7 descriptions; this build carries no long dashes), and the Philadelphia nearby page, which shared its description with the Pennsylvania-border page, now has its own, taken from its opening paragraph.
- One H1 per page, and headings run in order. Live articles that skipped levels (an H4 straight after the H1) were re-levelled; they look the same.
- Each canonical points to the same address on novafarms.com.
- Structured data on every page: Organization, WebSite with search, and breadcrumbs, plus Store (LocalBusiness) with hours and address on store pages, FAQPage, BlogPosting, DefinedTermSet for the glossary, Brand, and CollectionPage and ItemList where they apply.
- /sitemap.xml is an index over four sitemaps (pages, shop, learn, locations: 118 addresses). robots.txt blocks crawling of the preview, and its comments hold the production version.
- All 3,052 images have alt text, width and height.
- Redirects: none needed. Every address of the live site and of the existing build is kept (`URL-MAP.csv`). The store menus (novafarms.com/stores/... and /shop/[store]/categories/...) stay on the live store platform.

## Corrections to carried-over content

- The Lawrence, MA nearby page showed the Woodbury, NJ store photo. It now shows Dracut, its nearest store.
- In-article "FIND STORE" links pointed at #shop, which no page has. They now open the store picker, or the locations directory when script is off.

## To confirm with Nova Farms

1. Five or six stores: the task card says five; the live site and the existing build list six (Attleboro, Dracut, Framingham, New Britain, Woodbury, Greenville). All six are kept.
2. Todd's editorial topic list and approved story copy, for the Farm & Cultivation, Community Impact and Careers & Team slots.
3. Puff for Purpose: current program details and impact numbers. The page uses the brand overview's text (page 8).
4. Maine purchase limits and rules, for /learn/cannabis-laws/.
5. Store details: parking is confirmed for Dracut and New Britain only, accessibility for none of the six, payment methods for Woodbury only. The rest are marked "Pending confirmation".
6. Review of the draft education: nine category guides, the 36-term glossary, the first visit guide and the state rules summary.
7. The live store menus refuse automated checks (HTTP 403), so their links were checked by address, not by opening them.
8. Google Maps and the Canva flyers load from those services. The flyers load only as the reader scrolls near them, because Canva's player is heavy and sets third-party cookies.
9. The web licence for Helvetica Neue LT Std Extended and Gill Sans.
10. On the state-scale maps, the Dracut and Attleboro pins sit a little north and south of their true positions so the three Massachusetts pins do not overlap. Directions use the exact addresses.
11. 38 live page titles run past the roughly 60 characters search results show. They are kept word for word to protect rankings; shortening them is Nova Farms' call.

## Checks run (2026-12-09)

- Build: no long dashes, `noindex` on every page, one H1 per page.
- Links: 29,854 local links, images and srcset entries across 120 HTML files, and 295 in-page links. None broken.
- SEO: the counts above (titles, descriptions, headings, structured data that parses, image alt and size).
- Browser: on the live preview, all 119 pages loaded with no script errors (checked before the loading changes above; the one missing file it found, the home hero video, was fixed). After the loading changes, the home, Learn and locations pages, and the home page on a phone, show no script errors on the live preview.
- Script off: home, Learn, locations, a store page, an article, a category page and Our Story show all their text, and a store page's flyer still shows.
- Click-through on the live preview, 35 checks at 1440px and 390px, all passing: the five mega menus open and close; choosing a store is remembered and carries to the quick bar and the Shop menu links; deal tabs; Learn stream, topic and show more; the glossary filter; the directory state filter and map and card sync; search; article contents and progress; the phone drawer.
- Loading: on the home page, in Chrome with visible scrollbars, nothing shifts on a first visit (age gate open) or a return visit, at 1350px and at 412px. A phone fetches only the phone hero image, and store-page flyers load only as the reader nears them.
- Age gate: a first visit is locked behind the gate and unlocks on "yes"; a return visit has no gate; if the site script fails to load, the page still scrolls.
- Layout: no text cut off at 360, 390, 768, 1024 or 1440px on the pages checked (the brand marquee scrolls past the edge on purpose).
- Credentials: none in this repository. The publish step refuses to copy any file that contains one.
