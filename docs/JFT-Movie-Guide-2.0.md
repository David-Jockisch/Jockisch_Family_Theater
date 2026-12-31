# JFT Movie Guide • Editorial Standard 2.0

A guide answers two independent questions. What can this disc show us about our theater? What would a Christian family want to know before watching? Keep the score strictly technical. Describe the release honestly, in short, specific, spoiler-light prose. Use the 2.0 Top Gun: Maverick guide as the field example. Preserve older reviews.

## Scope and evidence

Start with owned physical UHD movies in library/movies/movie-library.js. Match id, year, edition, cut and region. Check the disc release against credible sources. Use the catalog for current ownership even when an auto-generated starter is stale. Hold ambiguous formats, alternate cuts and unresolved mismatches. Exclude wishlists, series, digital copies and other formats.

Read at least two independent technical sources for the disc, including a detailed UHD review, and two family or classification sources including a detailed parental guide. Prefer studio specs, disc specialists and independent reviewers. Check important claims in context. Record the public HTTPS links and what each supports under editorial.sources. Write in your own words. Never imply a personal screening or measurement. Exclude unsupported optional details. Hold a title if material facts conflict or the core assessment lacks evidence.

## Full review

Use a single module.exports assignment to a JSON object with no executable expressions. Follow the pilot's field names.

1. info mirrors current catalog metadata including exact id and edition. Keep the movie's age rating here.
2. rating contains numeric score to one decimal, classification, a distinctive one-sentence tagline and four to six concise why points. Explain meaningful weaknesses when present.
3. theater includes overview, picture, hdr, audio, bass, dialogue and dynamicRange. Cover textures, processing, color, contrast, shadow detail, channel movement, voices and impact when supported. Respect original mixes and deliberate grain. Name the actual track. Describe SDR or a lack of height audio honestly. Omit replayValue and demoValue for new guides.
4. biblicalDiscernment includes note stating independence from the score, overview, violence, language, sexualContent, nudity, substances, lgbtInfluence, spiritualThemes, biblicalVirtues and familySuitability. Describe what appears, frequency and context without graphic detail. Distinguish portrayal from endorsement. Describe relationships neutrally. Do not infer identity or treat identity as a severity. Distinguish documented absence from missing information. Give a practical age-sensitive takeaway. Use severity keyed by the exact visible labels Violence, Language, Sexual Content, Nudity and Substances. Use brief descriptions of intensity or frequency.
5. ownership covers bestEdition, why, master, formats and upgradeValue. Verify framing, native finish versus upscale, HDR and original-language audio for the correct release. Explain where an upgrade matters.
6. demo contains three to six distinct scenes with title, category array and a specific description of what to watch or hear. Add timestamp, end, duration and chapter only where supported for this cut. Use HH:MM:SS, mark approximate cues with approximate true and include a recognizable cue if times are unavailable. Never infer exact timestamps from runtime.
7. finalThoughts gives one useful takeaway without repeating the introduction.
8. editorial includes version "2.0" and sources as label and url pairs. Keep private information out of public files.

## Scoring for new reviews

Assess the whole disc against JFT benchmarks such as 1917, Dune: Part Two and Interstellar. Consider picture fidelity, HDR or tonal range, soundstage, dialogue, dynamics, bass integration, consistency and demo usefulness together. A quiet film can excel. Avoid automatic penalties for format, age or artistic intent. Exclude plot, popularity, personal enjoyment, moral content and replay value. Never average outside star ratings. Use one holistic score.

| Score | Classification |
| --- | --- |
| 9.7–10.0 | Reference Presentation |
| 9.3–9.6 | Showcase Presentation |
| 9.0–9.2 | Outstanding Presentation |
| 8.0–8.9 | Excellent Presentation |
| 7.0–7.9 | Very Good Presentation |
| 6.0–6.9 | Good Presentation |
| 5.0–5.9 | Fair Presentation |
| 0.0–4.9 | Limited Presentation |

Reserve reference status for sustained excellence supported by multiple sources. Explain the choice through specific observations. Leave legacy scores and classifications intact.

## Publication

Only create a missing library/ratings/movies/<id>.js or replace a verified metadata-only JFT starter. Inspect the entire file first. Preserve partial writing and completed reviews. Check the id, edition, sources, field types, score band and syntax. Test the new guide against the current collection renderer and check for missing or malformed text. Recheck the branch before committing. Use a non-forced update and inspect the resulting diff. Hold doubtful reviews for David with a precise reason. Never publish placeholders or unverified claims. Confirm deployed content independently of the commit when possible.
