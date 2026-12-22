JAKE SZWARCEWICZ — WEBSITE

FILES
  index.html    Music page
  hair.html     Hair page
  credits.csv   Backup copy of your credits + existing cover art
  catalog.js    Reads your Google Sheet and builds the grid (no need to edit)
  style.css     Fonts, colors, layout

ADDING OR EDITING A CREDIT
  Your credits come live from your Google Sheet ("Music Credits"). Edit the Sheet
  and the site updates on its own (Google can take ~5 minutes to publish changes).
    Title, Artist, Date (year), Date [FULL] (YYYY-MM-DD, controls the order),
    Short Description (your roles), Song URL (or blank),
    Exclusions: put 1 to hide a credit.
    Priority: put 1, 2, 3... to pin credits to the top in that order.
      Leave blank for everything else (sorted newest first by Date [FULL]).
    Photo: type the cover's location as TEXT, e.g. images/my-song.jpg (a file
    uploaded to the "images" folder on GitHub) or a full image web address.
    Pictures pasted into cells don't come through. If Photo is blank, the site
    uses the cover it already has for that title (from credits.csv).

  credits.csv in this folder is a backup copy: it's used if Google can't be
  reached, and it holds the existing cover art for each title.

PREVIEWING ON YOUR COMPUTER
  The catalog loads credits.csv, which browsers block when you double-click
  index.html. To preview, open Terminal in this folder and run:
      python3 -m http.server
  then go to http://localhost:8000 in your browser.
  Once the site is on a real host (Netlify, Cloudflare Pages, etc.) it just works.
