# TechShield Solutions – E-Commerce Website

IT310-001 E-Commerce Technology capstone project (NJIT, Fall 2026).
Group: Yousef Alshahed, Finn O’Donnell, Shrvan Patel, Konrad Sikorski, Christopher Torres.

TechShield Solutions sells remote, one-on-one device security services (antivirus setup,
password safety, parental controls, scam awareness and more) to older adults and families.

## How the site meets the capstone requirements

| Requirement | Where it is |
|---|---|
| Fully operational site | Static HTML/CSS/JS, hosted free on NJIT `public_html` (or GitHub Pages) |
| Database of products and customer info | Supabase (PostgreSQL): `services`, `customers`, `orders`, `order_items` tables (`supabase/schema.sql`) |
| Shopping cart | `cart.html` (add, change quantity, remove, running total) |
| Search feature | Header search + `services.html` (keyword search with category filter) |
| Credit card processing | PayPal Checkout (PayPal account **or** debit/credit card), sandbox mode, `cart.html` |
| Terms of Use / legal | `terms.html`, `policies.html` (privacy, refunds, cookies, accessibility) |
| About Us | `about.html` |
| Customer accounts + 2FA (from our charter/privacy policy) | `account.html`: sign up, sign in, two-step verification, "My appointments" |

### Security design
- Prices are computed **in the database** (`quote_order`, `place_order`), not trusted from the browser,
  and the amount PayPal captured must match the order total before the order is saved.
- Row Level Security: the public key can only read active services. Customer and order tables
  can't be read or written directly by visitors.
- Card numbers never touch our site: PayPal handles them.
- Passwords: at least 10 characters with mixed case and a number; optional TOTP two-step verification.
- Accessibility: scanned with axe-core against WCAG 2.1 A/AA rules, with 0 violations on every page.

## Folder layout
```
index.html  services.html  service.html  cart.html  account.html
about.html  tips.html  terms.html  policies.html
css/styles.css         all styling
js/config.js           <- the ONLY file you edit to connect Supabase/PayPal
js/seed.js             service catalog (names, prices, descriptions)
js/app.js              shared code: database, cart, search, header/footer
vendor/supabase.js     Supabase client library (bundled, no CDN needed)
supabase/schema.sql    database tables, security rules, order functions
supabase/seed.sql      inserts the services (generated from js/seed.js)
img/                   photos (Pexels, free license) and logo
```

## 1. Database (Supabase, free) – already connected
The live database is project `techshield-solutions` (ref `orajshnsceuqndganfxp`, US East) in the
"TechShield Solutions" organization, and `js/config.js` already points to it. Email confirmation is
off so sign-ups work instantly during demos. Note: free Supabase projects pause after about a week
with no visits. If the site says it can't load services, open the Supabase dashboard and click
**Restore project**.

To set up a fresh copy from scratch instead:
1. Create a project at supabase.com (Free plan).
2. Open **SQL Editor → New query**, paste all of `supabase/schema.sql`, click **Run**.
3. New query again, paste `supabase/seed.sql`, click **Run**.
4. **Project Settings → API**: copy the **Project URL** and the **anon public** key into `js/config.js`.
5. **Authentication → URL Configuration**: set **Site URL** to the live site address.

To see orders: **Table Editor → orders**, or run `select * from order_report;` in the SQL Editor.

## 2. PayPal sandbox (free)
The site works with PayPal's public test client ID (`test`). To see payments in your own
sandbox dashboard:
1. Log in at developer.paypal.com → **Apps & Credentials** → **Sandbox** → **Create App**.
2. Copy the **Client ID** into `paypalClientId` in `js/config.js`. Never use the secret.
3. Pay with the sandbox *personal* account listed under **Testing Tools → Sandbox Accounts**,
   or choose "Debit or Credit Card" and use a test card from **Testing Tools → Card Generator**.

## 3. Publish on NJIT public_html (free)
Your site will be at `https://web.njit.edu/~YOUR_UCID/techshield/`.

1. Connect to the NJIT VPN if you are off campus.
2. Open an SFTP client (WinSCP, FileZilla, or VS Code with the "SFTP" extension) and connect to
   `afsaccess4.njit.edu` (port 22) with your UCID and password.
3. Open the `public_html` folder in your home directory (create it if it doesn't exist).
4. Create a folder `techshield` inside it and upload **everything in this repository** into it.
5. Visit `https://web.njit.edu/~YOUR_UCID/techshield/`.

If the page doesn't load, check with NJIT IST (ist.njit.edu) that personal web pages are
enabled for your account and which server to upload to.

**Backup option (also free):** GitHub Pages. In the repo, go to **Settings → Pages**, set Source to
"Deploy from a branch", choose the `main` branch and the root folder, and save. The site appears at
`https://<github-username>.github.io/techshield-solutions/`.

## Run it locally
Open a terminal in this folder and run `python -m http.server 8000`, then open http://localhost:8000.
If `js/config.js` is left blank, the site runs in **demo mode**: services come from `js/seed.js`
and test orders are saved only in your browser.

## Changing services or prices
Edit `js/seed.js`, then run `node tools/make-seed.js` to regenerate `supabase/seed.sql`, and run that
file again in the Supabase SQL Editor.

## Credits
Photos: Pexels (free to use under the Pexels license). Font: Atkinson Hyperlegible (Braille Institute,
SIL Open Font License), chosen for readability by low-vision users.
