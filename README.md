# alexthurgood site

One-page personal site. No build step: GitHub Pages serves `index.html` as is.

## Files

- `index.html` — the whole site
- `resume.pdf` — add your résumé here; the download buttons link to it
- `book.json` — the "Just finished" book on the cover (updated automatically)
- `scripts/update-book.mjs` — reads your Goodreads "read" shelf and writes `book.json`
- `.github/workflows/goodreads.yml` — runs that script once a day

## Put it on GitHub Pages

1. Create a repo (for a site at `thurgoodalex.github.io`, name the repo exactly that).
2. Upload everything in this folder, including the hidden `.github` folder, plus your `resume.pdf`.
3. In the repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`.
4. For your own domain later: add it under **Settings → Pages → Custom domain** and point your DNS at GitHub.

## Connect Goodreads

1. Make sure your Goodreads profile is public.
2. Find your user ID: it's the number in your profile URL, e.g. `goodreads.com/user/show/12345678-alex` → `12345678`.
3. In the repo: **Settings → Secrets and variables → Actions → Variables → New repository variable**.
   Name: `GOODREADS_USER_ID`, value: your number.
4. Go to the **Actions** tab, pick **Update latest book from Goodreads**, and click **Run workflow** to test it.

From then on it checks once a day. When you mark a book as read on Goodreads, the cover updates by the next morning, with your star rating if you gave one. If Goodreads is ever unreachable, the site keeps showing the last book it saved.

## Postcards

Add postcards to the Notes board by editing the `POSTCARDS` list near the bottom of `index.html`. Photos go in a `photos/` folder.

## "Currently" line

The line on the cover rotates through the `CURRENTLY` list in `index.html`. Add, remove or reorder lines there.
`{book}` fills in the latest book, and lines marked `winter` only show December through March.

## Live feed

The scrolling strip under the cover pulls live items when the page loads, and again every 10 minutes while it stays open:
your newest public commit on GitHub (from api.github.com), the current Salt Lake City weather (from open-meteo.com),
how long Champion Schools has been live, and the newest postcard (the last entry in `POSTCARDS`).
If GitHub or the weather service doesn't answer, it shows fallback items instead. Change the GitHub user
or the city at the top of the "live feed" block in `index.html`.
