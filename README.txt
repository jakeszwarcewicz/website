JAKE SZWARCEWICZ — WEBSITE

FILES
  index.html    Music page
  hair.html     Hair page
  credits.csv   Your music credits (feeds the CATALOG on the Music page)
  catalog.js    Reads credits.csv and builds the grid (no need to edit)
  style.css     Fonts, colors, layout

ADDING OR EDITING A CREDIT
  1. Open credits.csv in Google Sheets, Excel or Numbers.
  2. Add a row anywhere. Fill in:
       Title, Artist, Date (year), Date [FULL] (YYYY-MM-DD, controls the order),
       Short Description (your roles, e.g. "Recording, Mixing, Mastering"),
       Song URL (Spotify / YouTube / SoundCloud link, or leave blank),
       Photo (cover art: e.g. images/my-song.jpg for a file you put in an
       "images" folder, or a full web address).
  3. To hide a credit without deleting it, put 1 in the Exclusions column.
  4. Save/export as CSV with the same file name (credits.csv) and keep the
     column names in the first row exactly as they are.
  The site sorts newest first by Date [FULL] on its own.

PREVIEWING ON YOUR COMPUTER
  The catalog loads credits.csv, which browsers block when you double-click
  index.html. To preview, open Terminal in this folder and run:
      python3 -m http.server
  then go to http://localhost:8000 in your browser.
  Once the site is on a real host (Netlify, Cloudflare Pages, etc.) it just works.
