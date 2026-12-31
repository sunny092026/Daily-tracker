# 2027 Glass OS — Free Phone ↔ Laptop Sync & PWA Setup (5 Minutes)

Everything here is **100% free**, private to **your own Google account**, and works offline on **Android, iPhone, Windows, and Mac**.

## Step 1 — Set Up Your Private Google Sheet Backend (2 min)
1. Open [sheets.google.com](https://sheets.google.com) and create a new blank spreadsheet named **`2027 Glass OS`**.
2. Click **Extensions → Apps Script**.
3. Delete the placeholder `myFunction()` code and paste everything from **`google-apps-script.gs`**.
4. Change line 16:
   ```js
   const SYNC_KEY = 'CHANGE-ME-TO-YOUR-SECRET-KEY-2027';
   ```
   to your own secret passphrase (remember it — you'll enter the exact same key inside the app!).
5. Click **Deploy → New deployment** → gear icon → **Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone` *(safe because every GET/POST requires your `SYNC_KEY`!)*
6. Click **Deploy** → authorize your Google account (*Advanced → Go to project (unsafe)* if shown — it's your own script!) → copy the **Web app URL** ending in `/exec`.

> **Bonus:** Whenever the app syncs, your Google Sheet automatically updates two clean tabs you can read anytime on your phone: **`Daily Finance`** and **`2027 Scorecard`**!

## Step 2 — Host the PWA Free for Phone & Laptop (2 min)
*Pick either one:*
- **Fastest (Netlify Drop):** Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drag the entire **`2027-glass-os-pwa`** folder onto the page. You instantly get a private `https://...netlify.app` URL!
- **Or GitHub Pages:** Push the folder to a GitHub repo and enable **Settings → Pages → Deploy from branch (`main`)**.

## Step 3 — Connect Cloud Sync on Laptop & Phone (1 min)
1. Open your new `https://...` URL on your **laptop** (Chrome/Edge).
2. Tap **System** in the bottom dock → **Google Sheets Cloud Sync**.
3. Paste your **Web App URL** (`/exec`) + your **Secret Sync Key**.
4. Turn **Auto-Sync** ON and click **Push Now** (uploads your current plan & creates the tabs in your Google Sheet!).
5. Open the **same `https://...` URL** on your **phone**:
   - **Android (Chrome):** Menu `⋮` → **Install app / Add to Home screen**
   - **iPhone (Safari):** Share → **Add to Home Screen**
6. On your phone, go to **System → Google Sheets Cloud Sync**, paste the same URL + Sync Key, and click **Pull from Sheet**.

Done! Now every habit, time block, `₹` tea/food/EMI expense, debt payment, and scorecard win stays synced between your phone and laptop automatically — and works offline too!
