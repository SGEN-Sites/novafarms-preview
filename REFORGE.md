# Reforge record: novafarms-preview

- Source site: https://novafarms.com/
- Builds on: the existing build at https://sgen-sites.github.io/novafarms-com/ (repository SGEN-Sites/novafarms-com, untouched)
- Structure reference: The Farmacy Westwood (page types, navigation depth, local pages, motion; none of its text, images or branding)
- Preview: https://sgen-sites.github.io/novafarms-preview/
- Built: 2026-12-09. 119 pages, every one `noindex`.
- Gate: site-reforge's `sr-gate` was not run. The preview was built directly on the existing build rather than through the sr-* stages, so the gate has no stage files to read. The checks under "Checks run" were run instead.

Every publish is one commit in this repository. Nothing is force-pushed, so any version can be restored with `git revert`.

## Revision 3 (2026-12-10): the brand card pass

The whole preview was brought onto the Nova Farms brand card and the owner's revision notes.

**Brand**
- Type from the brand card: Helvetica Neue LT Extended 93 Black for display lines, 73 Bold Extended for headlines and eyebrows (tracked .3em), 53 Extended for supporting lines, Helvetica Neue 75 Bold for buttons, and Helvetica for body text (1.5 line height, .025em tracking). More space under every headline.
- Colour: navy #132B45 and lime #A1D33E, with the darker field green as the only lime used for text on light grounds. No white text on lime.
- Buttons are hard-edged rectangles everywhere; each primary and ghost pair shares one height.
- Textures from the brand kit (tone-on-tone waves and stripes) as section grounds, plus the kit's farm photography.
- Motion, "Rows & Waves": crop-row stripe wipes on images, horizon headline rises, slow drifting grounds, gentle tilt and glare on cards. All of it is off for visitors who ask for reduced motion.

**Changes asked for**
- The floating gulls (home hero, Our Story) and the peeking farmer are gone.
- Shop by Category: the cartoon sunrise arch is gone. Each category has a large product stage over a blurred farm photo or a brand texture, revealed with a crop-row wipe. Hover and focus still switch it; phones get a two-column grid.
- Edibles shows the Hashables jar (Electric Grape, from hashables.com) everywhere a category appears. Beverages shows a plain, unbranded can.
- Mega menus rebuilt: square category tiles in a five by two grid ("Concentrates" fits), the chosen store and its deals, a night-sky map in Visit Us.
- The header stays pinned while scrolling, on desktop and phones.
- The quick bar has equal padding on both sides, appears on every page after the hero (short pages too) and hides over the footer.
- Store picker: a night-sky map of the Northeast that leans with the pointer; hovering or focusing a store lights its pin and state; stores grouped by state with live open status; "Use my location" sorts nearest first. On phones it is a full-screen sheet.
- Phone drawer rebuilt: the store chip, nine category tiles, then Learn, Visit Us, Rewards and About as one-open-at-a-time sections, with Shop now and Find a store pinned at the bottom.
- Learn: bigger image-led cards with modest corners and whole covers (titles baked into cover images are no longer cropped); the editorial topics panel is no longer boxy; phone cards are full width.
- /shop/: the hero's blank space is gone. A ring of the nine category objects turns slowly and can be dragged.
- Our Brands: a new hero, no circle logos in the brand rows.
- Our Story (home and /about/): the long capitals paragraph is now a Title Case subhead and sentence-case text, with more space.
- New homepage FAQ: eight questions with Nova Farms' existing answers, as an accessible accordion, with FAQPage structured data.
- Phones: article cards, category rows and deal rows were redone for small screens.
- Headlines never break a word across lines: a long word such as "Massachusetts" sets the headline size at narrow and very wide screens.

**Corrections**
- Zonked is spelled Zzzonked, as on the brand card.
- New Britain's store photo was a campaign graphic; it now shows the store.
- Every result on /search/ linked to a missing page; results now open the right page.

## Revision 3, round 2 (2026-12-10): the owner's follow-ups

- Home "Find us near you": the owner preferred the earlier flat night map, so it stays (a short-lived 3D tilted version was removed the same day). A day and night time scrubber (drag the sun and moon, pick a weekday, or press Now) shows which stores are open at that hour, from each store's own hours. Each store is a tile with its photo, the town in large type, one open or opening chip, a small Rec or Rec & Med tag, the address on one line, Store info, and menu and call buttons. A lit pin now rises above its neighbours so no store name is ever under another star, and pins near the map's edge (Woodbury) put their label inside the map, here and in the Visit Us menu and store picker.
- Learn "Myth or fact?": 8 cards on /learn/ and 4 more on /learn/education/. Tap Myth or Fact and the card turns to show whether you were right, a short explanation and a link to the Nova Farms article it comes from; a score and Try again sit above. Every statement and explanation is taken from Nova Farms' own articles (each source sentence checked word for word); the myths article's medical claims were left out on purpose.
- Phone hero: the glowing, turning starburst from the desktop hero sits centred in the empty sky above the words, sized to the space (hidden on short phones where there is no empty sky).
- Learn topic headers on phones: the text sits left, the topic name is the largest line, the underline has room under it, the description is smaller, and the icon and progress ring sit on the right.
- Creed band: its lines light one by one as the reader scrolls.
- Store picker: photo tiles in two columns with the town in large type, a state badge, one open status chip and the street on one small line; the chosen store is a navy tile marked Your store. MA, CT, NJ and ME buttons spotlight a state on the list and the map. Hovering a tile lights its pin and a dashed route; clicking a pin finds its tile. Phones get one column with the map behind a Map button.
- Store pages (all six, the New Britain pharmacy and the nearby pages): a navy visit panel with today's status and hours, the week behind a toggle, and Directions, Call and Email; "Getting here" as tap-to-open tiles; care plans as large percentage tiles whose conditions open on tap, with a savings calculator where the store's own copy gives the percentages; long chapters show their first paragraph with the rest behind Read more (still in the page for search engines); nearby places as numbered cards with Show all.
- Learn: covers cropped so the words baked into them fall outside the card; covers that are only words show a Nova Farms photo for the topic with the topic icon instead, here and in the hub's Start here panel. Titles show the short part in sentence case (the full title stays in the page, the article and search results). Each shelf opens with a topic band and a progress ring; Cannabis Etiquette 101 is one five-part series. Readers can tick articles off as read (kept in this browser only). Phones swipe each shelf.
- Overlays on screens with visible scrollbars: the scrollbar now stays while the picker, search or drawer is open and the page behind is held still, so there is no strip at the right edge at any scroll position.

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
- All 4,906 images have alt text, width and height.
- 42 pages keep live titles longer than 65 characters or live descriptions outside 50 to 170 characters, word for word (37 as on the existing build, 4 with only a dash changed, and Our Story). The preview does not rewrite them; that belongs to the SEO work on the production site.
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
9. The web licence for the brand card's typefaces: Helvetica Neue LT Extended (93, 73, 53), Helvetica Neue 75 and Helvetica. The preview serves them from the brand card files.
12. The Beverages category image is a generated, unbranded can, because no Nova Farms beverage product photo was supplied. Swap it for a real product photo when there is one.
10. On the state-scale maps, the Dracut and Attleboro pins sit a little north and south of their true positions so the three Massachusetts pins do not overlap. Directions use the exact addresses.
11. 38 live page titles run past the roughly 60 characters search results show. They are kept word for word to protect rankings; shortening them is Nova Farms' call.
13. Join our rewards (/joinloyalty/): the sign-up form is a design preview and is not connected. At launch it needs connecting to Nova Farms' loyalty platform (Alpine IQ). Until then, a valid submit sends nothing and stores nothing, and points the visitor to the chosen store's existing sign-up link. Also to confirm: the URL of the loyalty program's terms (none was found in the sources, so the consent box links to the Privacy Policy), and whether there is a birthday reward or any figure (points per dollar, discounts) to show. None appears in the sources, so the page names none.

## Checks run (2026-12-10)

- Build: no long dashes, `noindex` on every page, one H1 per page.
- Links: 37,948 local links, images and srcset entries across 120 HTML files, and 436 in-page links. None broken. URL map: every live sitemap address and every address of the existing build is in the build.
- SEO: the counts above (titles, descriptions, headings, structured data that parses, image alt and size).
- Browser: all 119 pages loaded at 390px with no script errors and no failed requests. At 1440px the same, except three Learn cover images that the browser stopped fetching when it moved on to the next page; the files exist and load.
- Safari engine (WebKit): home, Shop, Edibles, Editorial, an article, Our Brands, Locations and a store page at 390px and 1440px: the brand fonts load, nothing runs past the screen edge, no word breaks, no script errors.
- Click-through, 37 checks at 1440px and 390px, all passing: the five mega menus; the store-first Shop flow (a category, then the store picker, then that store's live menu); choosing a store is remembered and carries to the quick bar and the menus; deal tabs; Learn stream, topic and show more; the glossary filter; the directory filter and map; search; article contents and progress; the phone drawer.
- Headings: no word breaks inside a word in any H1 or H2 on the article, category and store pages checked, from 360px to 2560px. A heading with one very long word steps down in size instead.
- Quick bar: hidden at the top of the page, shown once the reader is well into it, and gone before the footer.
- Overlays: with the store picker open in Chrome with visible scrollbars, the scrollbar stays in place, the page behind does not move under the wheel, Page Down or the scrollbar, and it scrolls again once the picker closes (round 2).
- Layout: no text cut off at 390px and 1440px on 12 key pages (the brand marquee scrolls past the edge on purpose).
- Review: an independent review of every item in this revision and of 120 rules carried over from earlier client previews; its failures were fixed and rechecked. Still open after it: a few long store and article chapters show one or two screens of text only on a phone, and the store photos were not checked one by one for third-party posters.
- Live preview (commit 42c5361, https://sgen-sites.github.io/novafarms-preview/): the 37 click-through checks pass; all 119 pages load at 390px with no script errors; the 404 page answers unknown addresses; the removed gull and farmer images are gone.
- Speed (Lighthouse 12, live preview): phone 89 to 92, desktop 96 to 98, accessibility 100 and best practices 100 on home, Edibles, the Woodbury store page and an article; no layout shift on any of them.
- Round 2 (live commits 67a81b8 and 6ba83d4): build checks pass; no broken local links; SEO flags only the 42 live titles and descriptions noted above; the 37 click-through checks pass locally and live; all 119 pages load at 390px live with no script errors (the only failed requests were two Learn covers the browser stopped fetching when it moved on, and one GitHub Pages 503 on a brand photo that answers 200 on three retries); nothing cut off on the home, Learn, article, store, pharmacy, visit hub and rewards pages at 360, 390, 768 and 1440 (the visit hub route cards overlapped at 768 and were fixed in 6ba83d4).
- Credentials: none in this repository. The publish step refuses to copy any file that contains one.
