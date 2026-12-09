# Nova Farms: website framework preview

A working framework for the next novafarms.com. It keeps the Nova Farms brand exactly as it is (logos, type, colours, photography and messaging) and builds on the existing build at https://sgen-sites.github.io/novafarms-com/, which is untouched. What is new is the content architecture, the navigation, the local and SEO structure, and the motion. The structure follows The Farmacy Westwood (structure only: none of its text, images or branding).

**Preview:** https://sgen-sites.github.io/novafarms-preview/ (119 pages, every page is `noindex`)

| Start here | Link |
|---|---|
| Home (open **Shop**, **Learn** and **Visit Us** in the header for the mega menus) | https://sgen-sites.github.io/novafarms-preview/ |
| Shop by category | https://sgen-sites.github.io/novafarms-preview/shop/ |
| Learn, with its two streams | https://sgen-sites.github.io/novafarms-preview/learn/ |
| A Cannabis Education article | https://sgen-sites.github.io/novafarms-preview/blog/what-consumption-method-is-best-for-me/ |
| A Nova Farms Editorial article | https://sgen-sites.github.io/novafarms-preview/blog/nova-farms-holiday-guide-thanksgiving-deals-hours/ |
| All six stores, with the map | https://sgen-sites.github.io/novafarms-preview/locations/ |
| A store page | https://sgen-sites.github.io/novafarms-preview/locations/attleboro-ma/ |
| A nearby-community page | https://sgen-sites.github.io/novafarms-preview/visit-us/recreational-cannabis-dispensary-near-lawrence-ma/ |
| First visit guide | https://sgen-sites.github.io/novafarms-preview/visit-us/first-visit/ |
| Our Story | https://sgen-sites.github.io/novafarms-preview/about/ |
| Our Brands | https://sgen-sites.github.io/novafarms-preview/brands/ |

## What is live and what is a demo

- **Shopping:** every Shop button and category link opens that store's live menu on novafarms.com. The preview itself takes no orders and shows no prices or stock.
- **Store choice:** pick a store once, in the header, the Shop menu or the bar at the bottom of a phone screen. The preview remembers it in your browser, and the menus, deals, directions and call button follow it.
- **Deals:** the store deals are the ones on the live store pages, as carried over in the existing build. They do not update by themselves in the preview.
- **Maps and flyers:** store maps are Google Maps embeds and the deal flyers are Nova Farms' own Canva embeds.
- **Labels:** content still waiting for Nova Farms is marked "Pending client approval" or "Pending confirmation". New general education (the category guides, the glossary, the first visit guide and the state rules summary) is marked "Draft · pending review" until it has had a factual, medical and regulatory review.

## Content

- Every page of the live site's sitemap (98) and of the existing build (99) keeps its address, so no redirects are needed. 20 pages are new. `URL-MAP.csv` lists all 119.
- Text comes from the live site, the existing build and the official brand package. Nothing about the company, its farms, staff, products, prices or deals was invented.
- Photos are Nova Farms' own. The depth layers (the farmer in the home hero, the gulls) are cut from official photos, and one official wall-art photo was cut from its background with fal's BiRefNet. The product-category objects, sky video and wall graphics come from the existing build. No new scenes were generated.

## Technology

Static pages with no framework and no third-party scripts. The only outside content is the Google Maps and Canva embeds and the links to the live store menus. All text and links are in the HTML, so every page reads and can be crawled without script (checked with script turned off). The script opens the header menus and adds the store memory, filters and motion; motion stays off for visitors who ask for reduced motion. Fonts are the brand's Helvetica Neue LT Std Extended and Gill Sans, served from this repository as in the existing build.

`REFORGE.md` records what changed, what was kept, the checks that were run and the items to confirm with Nova Farms.
