// Builds the CATALOG grid from your Google Sheet (backup: credits.csv). You shouldn't need to edit this file.
//
// credits.csv columns used:
//   Title, Artist, Photo, Date, Date [FULL], Short Description (your roles), Song URL,
//   Exclusions (put 1 to hide a credit from the site)
// Order: rows with a Priority number first (1, 2, 3...), then the rest newest first by "Date [FULL]".
{
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Minimal CSV parser: handles quoted fields, commas and line breaks inside quotes.
  const parseCSV = text => {
    const rows = []; let row = [], field = "", q = false;
    text = text.replace(/^\uFEFF/, "");
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (c === '"') q = false;
        else field += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); rows.push(row); row = []; field = "";
      } else field += c;
    }
    if (field !== "" || row.length) { row.push(field); rows.push(row); }
    const head = rows.shift().map(h => h.trim());
    return rows.filter(r => r.some(v => v.trim())).map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? "").trim()])));
  };

  // Wix-hosted images get resized to a sensible size; local images are used as-is.
  // Local paths are URL-encoded so names with spaces or symbols still load.
  const src = url => /static\.wixstatic\.com\/media\/[^/]+$/.test(url)
    ? url + "/v1/fill/w_700,h_700,al_c,q_85/cover.jpg"
    : /^https?:/i.test(url) ? url : encodeURI(url);

  // Priority: any number (1 = first). Blank = no priority, sorted after all prioritized rows.
  const prio = c => { const n = parseFloat(c.Priority); return Number.isFinite(n) ? n : Infinity; };
  const hidden = v => /^(1|yes|true|x)$/i.test(v || "");

  const card = c => {
    const img = c.Photo
      ? `<img src="${esc(src(c.Photo))}" alt="${esc(c.Title)} cover art" loading="lazy" width="700" height="700" onerror="this.onerror=null;this.alt='';this.src='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEAAAAALAAAAAABAAEAAAIBRAA7'">`
      : `<div class="noimg" aria-hidden="true"></div>`;
    const art = c["Song URL"] ? `<a href="${esc(c["Song URL"])}" target="_blank" rel="noopener">${img}</a>` : img;
    return `<li class="card">
      ${art}
      <h3 class="artist">${esc(c.Artist)}</h3>
      <h3 class="title">${esc(c.Title)}</h3>
      <p>${esc(c.Date || (c["Date [FULL]"] || "").slice(0, 4))}</p>
      <p class="roles">${esc(c["Short Description"])}</p>
    </li>`;
  };

  // Live credits come from the published Google Sheet. The repo's credits.csv is the
  // backup (used if Google can't be reached) and supplies cover art for any row whose
  // Photo cell in the Sheet is blank (matched by Title).
  const SHEET_CSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRYoqlxxN7LXIf4eQWBiewL85r2iLG0UNj_s3TJagtEO5kGF4i7Qt8zYd8A7Rcr2Q-Nkoagq-SRjMsx/pub?output=csv";

  const get = url => fetch(url, { cache: "no-store" }).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(parseCSV);
  const key = t => (t || "").trim().toLowerCase();

  const list = document.getElementById("catalog");
  Promise.allSettled([get(SHEET_CSV), get("credits.csv")]).then(([sheet, local]) => {
    const backup = local.status === "fulfilled" ? local.value : [];
    const live = sheet.status === "fulfilled" && sheet.value.length ? sheet.value : null;
    const rows = live || backup;
    if (!rows.length) throw new Error("no data");

    const photos = new Map(backup.filter(c => c.Photo).map(c => [key(c.Title), c.Photo]));
    rows.forEach(c => { if (!c.Photo) c.Photo = photos.get(key(c.Title)) || ""; });

    const credits = rows
      .filter(c => c.Title && !hidden(c.Exclusions))
      .sort((a, b) => {
        // 1) Rows with a Priority number come first, lowest number first.
        const pa = prio(a), pb = prio(b);
        if (pa !== pb) return pa - pb;
        // 2) Then newest first by Date [FULL].
        return (b["Date [FULL]"] || b.Date || "").localeCompare(a["Date [FULL]"] || a.Date || "");
      });
    list.dataset.source = live ? "sheet" : "backup";
    list.innerHTML = credits.map(card).join("");
  }).catch(() => {
    list.outerHTML = `<p style="text-align:center">The catalog couldn't load. If you opened this file straight from your computer, preview it through a local web server instead (see README.txt).</p>`;
  });
}
