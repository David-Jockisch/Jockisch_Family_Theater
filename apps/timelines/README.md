# JFT Archives — Star Wars

Read-only franchise companion. This build contains 111 preserved entries, original art and lore, curated media relationships, four browsing modes (secondary modes and filters behind Options), a connected vertical timeline with compact title cards, and individual linkable title pages. It does not track viewing, playing, notes, personal progress, or manually editable ownership. No server, Firebase, login or database is used. Old progress data is neither accessed nor deleted.

## Integration and expansion
- Serve the contents of `dist` at `apps/timelines/` in JFT. The folder name is retained for compatibility with the earlier feature branch.
- `franchises/registry.js` lists available franchises, their hero artwork and dataset paths. Only Star Wars is registered. Add a descriptor and franchise dataset to extend the archive; use distinct entry IDs within each franchise.
- `franchises/star-wars/data.js` holds the original catalog, continuity descriptors, eras, art paths, optional title aliases, related media and reference links. A relationship is `{from,to,type,note,source?}`. Relationship types include sequel, adaptation, spin-off, tie-in, overlap, alternate, expansion, collection and related. The engine shows inverse labels automatically; each pair is a curated connection, not an automatic assertion based on shared era.
- `timeline-model.js` orders, groups and matches entries. Story chronology is approximate and follows curated catalog order; release order uses initial release year. Continuities separate canon, Legends, adaptations and non-canon titles. For another franchise, supply appropriate continuity IDs and order entries by story where applicable.
- `archive-ui.js` renders the franchise landing, archive and title pages. Deep links use `?franchise=star-wars#title/g-fo`. A title without explicit links shows a same-era browse section, not invented prerequisites.
- `jft-adapter.js` reads the classic movie library and game ES modules at their existing relative paths. Ownership is matched by normalized title/aliases and original release year; a remaster or alternate title may require a dataset alias. It does not modify the library. Standalone Sites has no local JFT library access; it displays an explanatory notice.
- Add new franchise scripts and art files to the service worker cache list in `sw.js`. Update the cache version when publishing.
- External reference links can contain spoilers; game platform and release metadata is preserved rather than exhaustively re-researched.
