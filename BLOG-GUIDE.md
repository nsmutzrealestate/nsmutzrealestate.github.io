# How a new blog post is added

1. Copy any post in `blog/` (for example `blog/2026-12-16-winter-selling-tips.html`) to `blog/YYYY-MM-DD-short-slug.html`.
2. Change the `<title>`, the meta description, the eyebrow (category), the `<h1>`, the intro line, the date in "By Nicholas Smutz · Month D, YYYY", and the article body. Keep the header, the call-to-action section and the footer as they are.
3. End posts that cite facts with a `<div class="sources">` block linking each source.
4. In `blog/index.html`, add a card directly below the line `<!-- NEW POSTS GO DIRECTLY BELOW THIS LINE, NEWEST FIRST -->`. Use one of these categories in both `class="card cat-…"` and `data-cat="…"`: `market`, `tips`, `guide`, `events`.
5. In the home page `index.html`, in the "LATEST 3 POSTS" block, add the new post first (class `post market|tips|guide|events`) and remove the oldest so only three remain.
6. No photos are needed: each card gets a colored stripe for its category.

Write in Nick's first-person voice, in plain words. Check every fact, figure, business, event date and hours at its source on the day of writing, and never invent one.
