// Builds the CATALOG grid from credits.csv. You shouldn't need to edit this file.
//
// credits.csv columns used:
//   Title, Artist, Photo, Date, Date [FULL], Short Description (your roles), Song URL,
//   Exclusions (put 1 to hide a credit from the site)
// Credits are shown newest first, sorted by "Date [FULL]" (YYYY-MM-DD).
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
  const src = url => /static\.wixstatic\.com\/media\/[^/]+$/.test(url)
    ? url + "/v1/fill/w_700,h_700,al_c,q_85/cover.jpg"
    : url;

  const hidden = v => /^(1|yes|true|x)$/i.test(v || "");

  const card = c => {
    const img = c.Photo
      ? `<img src="${esc(src(c.Photo))}" alt="${esc(c.Title)} cover art" loading="lazy" width="700" height="700">`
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

  const list = document.getElementById("catalog");
  fetch("credits.csv")
    .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(text => {
      const credits = parseCSV(text)
        .filter(c => c.Title && !hidden(c.Exclusions))
        .sort((a, b) => (b["Date [FULL]"] || b.Date || "").localeCompare(a["Date [FULL]"] || a.Date || ""));
      list.innerHTML = credits.map(card).join("");
    })
    .catch(() => {
      list.outerHTML = `<p style="text-align:center">The catalog couldn't load. If you opened this file straight from your computer, preview it through a local web server instead (see README.txt).</p>`;
    });
}
