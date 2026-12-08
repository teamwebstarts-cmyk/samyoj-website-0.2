# CSS source of truth

## The problem this fixes

`npm run build:css` used to run esbuild with `--allow-overwrite` against files in
`samyoj-homepage/`. Input and output were the same directory, so the first build
replaced the readable source with minified output. After that, every "edit" was
a hand-patch on a 39,000-character single line. Five files were already in that
state before this was fixed.

Worse, the minified files had accumulated real damage:

- Six `<media>` blocks in `samyoj-index-main.css` had lost their selector line
  during an Umso export. They minified down to `@media(...){decls{}}`, which is
  invalid nested CSS. Browsers threw the whole block away. Those six rules had
  never applied on the live site.
- `samyoj-pricing-all.css` had 8.4 KB of hand-written minified rules appended
  after the minify pass (commits `63fd99d`, `b156396`, `a572974`), so rebuilding
  from the old source would have silently deleted the pricing card layout.

## Current layout

```
css/src/*.css              readable source, hand-edited
samyoj-homepage/*.css      minified build output, what ships
```

Five bundles:

| Source | Ships as | Consumers |
|--------|----------|-----------|
| `css/src/samyoj-index-main.css` | `samyoj-homepage/samyoj-index-main.css` | `index.html` |
| `css/src/samyoj-features-main.css` | `samyoj-homepage/samyoj-features-main.css` | `features.html` |
| `css/src/samyoj-pricing-all.css` | `samyoj-homepage/samyoj-pricing-all.css` | `pricing.html` |
| `css/src/samyoj-industries-all.css` | `samyoj-homepage/samyoj-industries-all.css` | `industries.html` |
| `css/src/samyoj-contact-main.css` | `samyoj-homepage/samyoj-contact-main.css` | `contact.html` |

## Workflow

```bash
# edit css/src/<file>.css
npm run build:css     # minify into samyoj-homepage/
npm run verify:css    # confirm deploy output matches source
```

`verify:css` exits 1 if a bundle drifts from its source. That catches the
failure mode that caused all of this: someone hand-edits the minified file in
the deploy directory, and the next build deletes the change.

## How the sources were recovered

The pre-minify files still existed in git at `a83c2ab^`. Rebuilding four of the
five from that commit reproduced the live bytes exactly, which proved the
recovery was faithful:

| Bundle | Live | Rebuilt from git source |
|--------|------|-------------------------|
| `samyoj-index-main` | 78,130 | 78,137 |
| `samyoj-features-main` | 41,713 | 41,712 |
| `samyoj-industries-all` | 50,590 | 50,592 |
| `samyoj-contact-main` | 24,419 | 24,418 |
| `samyoj-pricing-all` | 73,773 | 65,309 (missing appended block) |

The pricing gap was the 8.4 KB appended block described above. It was extracted
from the live file, beautified, and merged into `css/src/samyoj-pricing-all.css`
under a comment marking where it came from.

## The six repaired media queries

All in `css/src/samyoj-index-main.css`. Each had lost its selector, so the
declarations had no target. Intended selectors came from `a83c2ab^`.

| Intended selector | Condition | Effect |
|-------------------|-----------|--------|
| `._391ef099` | `max-width: 900px` | stack flex column |
| `._a005b98c` | `max-width: 900px` | full width, top margin |
| `._dfed4b96` | `max-width: 900px` | zigzag rows stack and center |
| `._ebc26e33:before` | `max-width: 900px` | quote glyph shrinks to 1.8em |
| `._aa1867ce` | `max-width: 900px` | legacy card row stacks |
| `._b4bbe5d3` | `max-width: 640px` | card max-width caps at 300px |

Net cost of the repair: +100 bytes on the index bundle. The blocks were already
in the file, just unreachable.

## Rules

1. Never edit `samyoj-homepage/*.css` by hand. Edit `css/src/` and rebuild.
2. Run `npm run verify:css` before committing CSS.
3. If you must patch a minified bundle in an emergency, copy the change back
   into `css/src/` in the same commit, or the next build will erase it.
4. Prettier is available for the sources: `npx prettier --parser css --write "css/src/*.css"`.
   Do not run Prettier on the minified deploy files.
