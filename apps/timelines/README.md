# JFT Timelines — Star Wars
Static app; no Node server, API, login, Firebase or database. Deploy the **contents of dist** to `apps/timelines/` in the JFT repository. The standalone Sites deployment uses the same files.

## Data and expansion
- `franchises/registry.js`: list of franchise descriptors and dataset paths.
- `franchises/star-wars/data.js`: franchise metadata, eras, original stable entry IDs, dates, releases, lore, media type, season counts, continuity, platform, essentials and artwork path.
- `timeline-model.js`: reusable ordering, grouping and exact normalized title/year library matching.
- `app.js`: shared timeline and list UI; `jft-adapter.js` reads JFT movie classic script and game ES modules only when hosted at `apps/timelines/`. It never writes to the libraries.
- Add a dataset and registry descriptor for another franchise, give it its own storage key, era IDs, entry IDs, anchor, and essential sequence. Add its files to the SW cache list. Use its own cover path. Optional aliases must match the JFT title and first release year to avoid confusing remakes/sequels.
- This version keeps the existing Star Wars localStorage key and v1 import/export format. Export on the old Site and import into JFT when moving between origins; browser storage does not cross domains.
- Manual format/digital selections are independent of read-only JFT ownership badges. Digital services are suggested markers, not verified subscriptions or live availability. Some imported game editions have ambiguous or different release years and may require explicit aliases in the dataset.
- Lore and its links are hidden by default. Disabling the filter restores the original lore and wiki search. The full catalog and era ordering remain curated rather than strict episode-level interleaving; anthology entries span eras.
- Essential mode is a curated starter route, not a canon-completeness list. Release order uses first release year (ties preserve existing sequence).
- All original artwork, credit manifests, metadata and entry IDs are preserved. No artwork was re-created.
