# Danial HM Website — V4 Maintenance

Production: https://danialhm864.github.io/danial-hm/

## Single source of editorial facts

- `data/site.json`: artist identity, verified official links, PayPal and visual palette.
- `data/releases.json`: releases, release dates, cover filenames, credits and platform URLs. `featuredSlug` selects which release is excluded from the archive and featured separately.
- `data/press.json`: press coverage, only published/verified articles.

## Release workflow

1. Place the original square cover in `assets/`, retaining its natural dimensions. If optimizing for web, use high-quality JPEG with no cropping or resizing, and verify visual quality. Never substitute a different cover.
2. Add a new release object to `data/releases.json` with upload, pre-order, release date, UPC, ISRC, artwork and confirmed URLs. Set `featuredSlug` if it is the featured release. Do not invent streaming URLs. Use HyperFollow when individual platform URLs are not available.
3. Create a permanent `releases/<slug>.html` page using `releases/no-grave-for-the-wind.html` as a reference. Use the actual title and unique canonical, description, Open Graph, Twitter and JSON-LD metadata. Date-sensitive labels and CTA should use `data-release-status="<slug>"` and `data-release-cta="<slug>"` and have sensible static fallback text.
4. Update the featured section on Home, Music, EPK, Media Kit and the media credit. Maintain the static archive fallback in Music and its ItemList so indexing and no-JavaScript browsers work. Catalog JS renders the archive from JSON automatically; do not delete the static fallback.
5. Update `sitemap.xml` with the canonical URL and real modification dates. Also update page-level `dateModified` metadata for changed pages.
6. Run `python3 tools/validate_site.py` from the repository root, and inspect desktop and mobile layouts before merging.

### No Grave for the Wind

- Upload: 23 December 2026; pre-order: 31 December 2026; scheduled release: 8 January 2027.
- Status and HyperFollow button text change automatically by Vienna calendar date. HyperFollow remains the only confirmed smart link; replace or supplement it with confirmed direct platform URLs when available. The runtime does not verify whether those services have published the track.

## Visual system

Gray/graphite provides the canvas; violet (\#ae8aef / \#d1baff) is the artist signature; warm yellow (\#f4d45b) identifies primary actions. Keep artwork true to the original. CSS tokens live in style.css and v3.css (V4 overrides at the end). Change the cache version query on styles/scripts after future design changes.

## Press and support

Add coverage in `data/press.json` and the relevant HTML archive/release pages; update structured data only with confirmed published features. Support is present in static primary and footer navigation, including release pages. PayPal: https://paypal.me/DanialHabibMoghaddam. Keep the link verified as belonging to the artist.

## Search Console and deployment

Production sitemap: https://danialhm864.github.io/danial-hm/sitemap.xml

Use the URL-prefix property https://danialhm864.github.io/danial-hm/ and submit the full sitemap URL or its relative path `sitemap.xml` there. Confirm actual HTTP 200, XML content and correct canonical paths after deployment; do not repeatedly delete/re-add an entry just to refresh it. The project-path robots.txt references the sitemap, but search engines fetch the robots file at the origin root (https://danialhm864.github.io/robots.txt); a project-level file alone does not establish a root-level robots policy. Keep the Google verification file intact. The website cannot change Search Console's private status; verify there independently.

Check every page, consent controls, responsive navigation and all assets. Do not index 404, verification files, or previews. Only load optional analytics after consent. Use a pull request and preserve prior production history.
