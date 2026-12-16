# How a new blog post is added

1. Copy any post in `blog/` (for example `blog/2026-12-16-winter-selling-tips.html`) to `blog/YYYY-MM-DD-short-slug.html`.
2. Change the `<title>`, the meta description, the eyebrow (category), the `<h1>`, the intro line, the date in "By Nicholas Smutz · Month D, YYYY", and the article body. Keep the header, the call-to-action section and the footer as they are.
3. Cite a source for every piece of data (prices, rates, percentages, sales counts, dates, hours, rankings). Link the source right where the figure appears, for example `(<a href="...">Freddie Mac</a>)`, and also list every source with its date in a `<div class="sources">` block at the end of the post. No figure goes in without a source. Keep these inline citations when editing a post, and leave out any figure you can't cite.
4. In `blog/index.html`, add a card directly below the line `<!-- NEW POSTS GO DIRECTLY BELOW THIS LINE, NEWEST FIRST -->`. Use one of these categories in both `class="card cat-…"` and `data-cat="…"`: `market`, `tips`, `guide`, `events`.
5. In the home page `index.html`, in the "LATEST 3 POSTS" block, add the new post first (class `post market|tips|guide|events`) and remove the oldest so only three remain.
6. Every post gets 2 to 4 photos that match its topic. Use only freely licensed photos from Unsplash, Pexels or Wikimedia Commons (CC0, CC BY or CC BY-SA), and never a photo of a real listing or person without permission.
   - Save each photo in `blog/img/` as a JPG about 1200px wide (short name, like `img/asbury-boardwalk.jpg`).
   - Put the lead photo right after `<article>`, and the others between sections, in this form:
     `<figure class="photo"><img src="img/NAME.jpg" alt="What the photo shows"><figcaption>Photo by NAME on Pexels (Pexels License)</figcaption></figure>`
   - For Wikimedia Commons, the credit names the author, links the file page and names and links the license (for example CC BY 4.0).
   - Use the lead photo as the card picture too: `<img class="thumb" src="img/NAME.jpg" alt="">` right after `<div class="band"></div>` in `blog/index.html`, and `<img class="thumb" src="blog/img/NAME.jpg" alt="">` right after `<i></i>` on the home page card.

Write in Nick's first-person voice, in plain words. Check every fact, figure, business, event date and hours at its source on the day of writing, and never invent one.
