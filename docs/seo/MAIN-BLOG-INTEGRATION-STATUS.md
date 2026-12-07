# Main Blog Integration Status

Branch: `seo/openseo-blog-batch-01`  
PR: #15  
Updated: 7 December 2026

## Current status

The Batch 02 industry posts, SVG files, sitemap entries and collection page are present in the branch. The main `/blog` page still needs a guarded local integration because the GitHub connector returns the large `blog.html` file truncated, and blind overwrites risk losing the latest `main` fixes.

## Safety decision

Do **not** manually overwrite `samyoj-homepage/blog.html` from an older branch copy. Latest `main` includes important fixes:

- Batch 01 cards already added to the blog index.
- Batch 01 pricing corrected from ₹899 to ₹799.
- AI-credit wording corrected.
- Batch 01 article chrome aligned with the site header/nav/footer.
- ItemList rebuilt to 45 cards.
- Mobile overflow and chatbot sorter fixes.

## Integration script added

A safe, idempotent script has been added:

```bash
python3 tools/seo/integrate_batch02_blog_index.py
```

Run it from the repository root after the branch is synced with latest `main`.

The script:

1. Links `samyoj-blog-integrated.css?v=3` in `blog.html`.
2. Adds the `Industry workflow guides` block before the main blog layout.
3. Adds the five Batch 02 SVG cards:
   - Real estate
   - Education
   - Clinics
   - Recruitment
   - Travel
4. Links `samyoj-blog-integrated.js?v=3` before `</body>`.
5. Adds five ItemList entries after the existing 45 entries.
6. Validates that Batch 01 links are preserved.
7. Validates that stale `₹899` and `200 AI credits` strings are not present in the final blog page.

## Required local execution

```bash
git checkout seo/openseo-blog-batch-01
git fetch origin main
git checkout origin/main -- samyoj-homepage/blog.html
python3 tools/seo/integrate_batch02_blog_index.py
git diff -- samyoj-homepage/blog.html samyoj-homepage/samyoj-blog-integrated.css
git add samyoj-homepage/blog.html samyoj-homepage/samyoj-blog-integrated.css
git commit -m "feat(blog): integrate Batch 02 industry guides into main index"
git push origin seo/openseo-blog-batch-01
```

## QA after integration

- `/blog` shows Batch 01 cards plus the new Industry workflow guides block.
- `/blog` ItemList count is 50 or higher.
- All five Batch 02 cards use clean canonical links, not `.html` links.
- Search/filter controls work with keyboard and mouse.
- JavaScript disabled: all five cards remain visible.
- No duplicate `id="industry-workflow-guides"`.
- No `₹899` or `200 AI credits` on `/blog`.
- Vercel preview passes.
- Manual mobile check at 360px, 390px, 768px and desktop.

## Merge rule

Do not merge PR #15 until this script has been run and the resulting `blog.html` diff has been reviewed.
