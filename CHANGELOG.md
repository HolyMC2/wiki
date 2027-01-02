# Changelog

Newest entry first. An entry says what changed and why, the lane, and any migration or rollback step.

## Premium micro-interactions, glassmorphism backdrops, and route progress bar (lane wiki-premium-ux)

- **Why:** align Wiki with Muelle's tactile interaction and polish system while keeping reka-ui's synchronous dialog unmount contract intact.
- **Change:** added `frontend/src/styles/premium.css`, `frontend/src/utils/premiumUx.js`, and `RouteProgressBar.vue` for spring button presses (`scale(0.96)`), validation head-shake, static blurred modal backdrops, staggered list entrances, dark-mode spotlight glows, slim top route progress bar, skeleton shimmer, and mobile switch haptics — all honoring `prefers-reduced-motion`. Migration: none. Rollback: revert.

## A public page opens without its stylesheet (lane wiki-sin-estilos)

- **Why:** the page read `tailwind.css` for its cache key, so an app without a build answered 500 on every public page, and four site tests failed for it.
- **Change:** it takes the key as the other assets do, empty when the file is not there. Migration: none. Rollback: revert.

## The search index file is not opened for every document saved (lane salida-corta)

- **Why:** Frappe's `on_update` hook asks each search class whether its index exists before it looks at the document's type. Each answer opened `wiki_search.db`, set four pragmas and ran two queries; a counter sale saves 16 documents and two classes answer (wiki's and wiki_press's), about 23 ms on the lab and 40 on production's hardware.
- **Change:** `WikiSQLiteSearch.index_exists` remembers a yes while the file has the same device, inode and time. A rebuild, a write or a deletion makes it look again; a no is never kept. `WikiPressSearch` inherits it.
- **Tests:** `test_index_exists_answers_as_frappe_does_and_opens_the_file_once`. Migration: none. Rollback: revert.

