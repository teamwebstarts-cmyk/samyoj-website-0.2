# Chrome stylesheets

## What "chrome" means here

The site header, nav, buttons, modal and shared Umso scaffolding. Three files
carried it, one per page:

| Page | Stylesheet |
|------|-----------|
| `index.html` | `samyoj-shared-chrome.css` |
| `features.html` | `samyoj-features-chrome.css` |
| `contact.html` | `samyoj-contact-chrome.css` |

## The problem

Those three files were 98% the same file:

| File | Top-level blocks | Leaf rules |
|------|------------------|-----------|
| `samyoj-shared-chrome.css` | 166 | 184 |
| `samyoj-features-chrome.css` | 166 | 184 |
| `samyoj-contact-chrome.css` | 177 | 195 |

164 selectors appeared in all three. They had already drifted in six places,
and one of those drifts was a bug: `samyoj-shared-chrome.css` had mojibake in
its button glyphs. The UTF-8 bytes for `⚠` and `✓` had been read through a
CP437 decoder at some point, so they were stored as `ΓÜá` and `Γ£ô`. The
homepage was rendering three junk characters where a warning sign belonged.

Editing shared chrome meant editing three files and remembering all three.

## Current layout

```
css/src/chrome/_base.css              shared blocks, in cascade order
css/src/chrome/_index.patch.json      (empty: index is the base)
css/src/chrome/_features.patch.json   2 replaces
css/src/chrome/_contact.patch.json    5 replaces, 11 appends
```

Build:

```bash
npm run build:chrome     # writes the three files into samyoj-homepage/
npm run verify:chrome    # proves they match HEAD block-for-block
```

## Why patches are positional, not selector-based

Both `@media (max-width: 700px)` and `.um-nav-drawerTrigger` appear twice in
each file. A selector-keyed patch would silently hit the wrong one. Position is
the only unambiguous key here, and it also preserves cascade order exactly.

Patch format:

```json
{
  "replace": { "0": { "prelude": "body", "body": "..." } },
  "append":  [ { "prelude": "...", "body": "..." } ]
}
```

`replace` swaps the base block at that 0-based index. `append` adds blocks after
the base, which is how contact gets its eleven extra header-bar rules.

## What actually differs

Only these, which is the whole point of the split:

| Block | index | features | contact |
|-------|-------|----------|---------|
| `body` `--wr-max` | 1530px | 1420px | 1420px |
| scroll-animation scope | `.umso-animated` | `main/section .umso-animated` | `main/section .umso-animated` |
| `.btn--success` background | green `#2f9e44` | green `#2f9e44` | brand `#4B2EEB` |
| `.umsoModal` padding | `clamp(20px,5vw,40px)` | same | fixed `40px` |
| header bar rules | absent | absent | 11 blocks appended |

The `--wr-max` difference is deliberate: the homepage runs a wider container.
The contact page overrides the success-button colour to brand purple and pins
modal padding, which looks like an older copy of the same rule that never got
the responsive update. Left as-is rather than "fixed" blind, since changing it
would alter the contact page visually.

## Verification

`npm run verify:chrome` reads the previous version from `git show HEAD:<file>`
and compares block by block: same prelude, same declarations modulo whitespace,
same order. Output:

```
index     ok    166 blocks identical, 2 intentional
features  ok    166 blocks identical
contact   ok    177 blocks identical
```

The 2 intentional differences are the glyph repairs, listed in `INTENTIONAL` in
`scripts/verify-chrome.mjs` with the reason. Anything not on that list fails the
check.

## Rules

1. Edit `css/src/chrome/_base.css` for anything shared by all three pages.
2. Edit the page's `_<page>.patch.json` for page-specific behaviour.
3. Never edit the generated files in `samyoj-homepage/`. The header says so.
4. Run `npm run verify:chrome` after changing the base or any patch.
5. If you add a difference that should survive review, add it to `INTENTIONAL`
   with a reason, or the verifier will fail.
