# Maven — Feedback Experience · Setup

Three files:

| File | What it is |
|------|------------|
| `index.html` | The survey webpage (the whole app — open it in any browser). |
| `Code.gs` | The Google Apps Script that writes responses into your Sheet. |
| `SETUP.md` | This guide. |

---

## 1. Try it right now (no backend)

Double-click `index.html`. The complete 8-stage flow works immediately — name+phone identity, age→portfolio routing, randomised pieces, autosave/resume, the hidden timer, required fields, review/edit, and one-submission-per-phone. In this mode data is saved **only in the browser** (localStorage). Nothing reaches you centrally yet — do step 2 for that.

---

## 2. Connect your Google Sheet (where the data lands)

1. Go to **sheets.google.com → blank sheet**. Name it e.g. *Maven Feedback*.
2. **Extensions → Apps Script**. Delete the placeholder code.
3. Paste the entire contents of **`Code.gs`** and click **Save**.
4. **Deploy → New deployment** → gear icon → **Web app**.
   - **Execute as:** Me
   - **Who has access:** Anyone
   - Click **Deploy**, authorise when prompted (it's your own script).
5. Copy the **Web app URL** (ends in `/exec`).
6. Open `index.html`, find this near the top of the `<script>`:

   ```js
   const CONFIG = {
     ENDPOINT_URL: "",   // <-- paste your /exec URL here
   ```

   Paste the URL between the quotes. Save.

That's it. From now on every completed submission writes one row **per (respondent × piece)** into a **Responses** tab (created automatically with all the data-dictionary headers from Section 7). The script also enforces **one submission per phone** server-side and powers cross-device resume.

---

## 3. The Sheet tabs (Section 8)

- **Responses** — created automatically; raw rows, one per (respondent × piece).
- **Pieces** — add this yourself: a master list of piece number → real image links. (Right now images are auto-generated placeholders; see step 4.)
- **Dashboard** — add this yourself with formulas/pivot tables over Responses to watch: % "Stop everything", most-common fair-price band, top occasions, % "already own / everywhere", and the one-liners. Segment by `ageBand` and `occupation`.

---

## 4. Swapping in real piece photos

Right now pieces are generated as clean SVG placeholders so the flow works end-to-end. To use the real piece-numbered image set, edit `buildPieces()` in `index.html` (or replace it) so each piece's `imgA` (product-on-white) and `imgB` (on-model) point to your real image URLs, e.g.:

```js
{ pieceId:101, pieceName:"Halo Ring 101", portfolio:"P1",
  imgA:"https://.../101_white.jpg", imgB:"https://.../101_model.jpg" }
```

Keep 9 pieces per portfolio (P1–P10) so each paired band shows 18 ("Piece x of 18"). Adjust `CONFIG.PIECES_PER_PORTFOLIO` if your counts differ.

---

## 5. Hosting / distribution

`index.html` is a single self-contained file. To get one public link (WhatsApp / Instagram / in-pack QR), host it anywhere static: **Netlify Drop** (drag the file in), **GitHub Pages**, **Cloudflare Pages**, or Google Sites. Then share that URL.

**Pilot first** (2–3 people through one band's pair), watch completion/drop-off, then push publicly — exactly as Section 9 recommends.

---

## What's implemented vs. the spec

✓ 8 stages, copy verbatim (Sections 3–5) · ✓ Brand palette & component states (Section 2) · ✓ Mobile-first · ✓ Age→paired-portfolio routing · ✓ Per-piece card: 2 images + 5 questions + compulsory one-liner · ✓ Randomised piece order (phone-seeded so resume is stable) · ✓ Optional multi-select shuffle · ✓ Phone-keyed autosave + resume (local + server) · ✓ Hidden active-only timer (pauses on idle/tab-hidden, stops at submit) · ✓ All required fields enforced · ✓ One submission per phone · ✓ Review/edit before submit · ✓ Full data dictionary (Section 7) pushed to the Sheet · ✓ Consent note at phone field.
