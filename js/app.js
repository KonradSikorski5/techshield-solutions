/* TechShield Solutions – shared site code: data layer, cart, search, layout. */
(function () {
  "use strict";
  const CFG = window.TECHSHIELD_CONFIG || {};
  const TS = (window.TS = {});

  /* ---------------- helpers ---------------- */
  TS.money = cents => (cents / 100).toLocaleString("en-US", { style: "currency", currency: CFG.currency || "USD" });
  TS.priceLabel = s => TS.money(s.price_cents) + (s.billing === "monthly" ? " / month" : "");
  TS.esc = str => String(str ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  };
  TS.store = store;

  /* ---------------- icons (inline SVG, decorative) ---------------- */
  const P = {
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/><path d="M12 15v2"/>',
    family: '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 21v-2a5 5 0 0110 0v2M13.5 21v-1.5a3.5 3.5 0 017 0V21"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    alert: '<path d="M12 3l10 18H2L12 3z"/><path d="M12 10v5M12 18v.5"/>',
    wifi: '<path d="M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0"/><circle cx="12" cy="19.5" r="1"/>',
    cloud: '<path d="M7 18a5 5 0 01-.7-9.95A6 6 0 0118 9a4.5 4.5 0 01-1 9H7z"/><path d="M12 11v5M9.5 13.5L12 11l2.5 2.5"/>',
    device: '<rect x="3" y="4" width="13" height="10" rx="1.5"/><path d="M1 17h17"/><rect x="18" y="8" width="5" height="11" rx="1"/>',
    heart: '<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0112 7a4.5 4.5 0 018 2.5C20 15.4 12 20 12 20z"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h11.5l2-8H6.2"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A17 17 0 013 5a2 2 0 012-2z"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>'
  };
  TS.icon = (name, cls) =>
    `<svg class="icon ${cls || ""}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[name] || P.shield}</svg>`;

  /* ---------------- data layer ---------------- */
  const live = !!(CFG.supabaseUrl && CFG.supabaseAnonKey && window.supabase);
  const sb = live ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey) : null;
  const seed = () => (window.TS_SEED_SERVICES || []).map(s => ({ ...s }));

  TS.supabase = sb;
  TS.db = {
    mode: live ? "live" : "demo",
    _cache: null,
    async listServices() {
      if (this._cache) return this._cache;
      if (!live) return (this._cache = seed());
      const { data, error } = await sb.from("services")
        .select("slug,name,category,icon,short_desc,description,keywords,price_cents,billing,duration_min")
        .eq("active", true).order("id");
      if (error) throw new Error("Could not load services: " + error.message);
      return (this._cache = data);
    },
    async getService(slug) {
      return (await this.listServices()).find(s => s.slug === slug) || null;
    },
    async quote(items) {
      if (!live) {
        const all = await this.listServices();
        return { total_cents: items.reduce((t, i) => {
          const s = all.find(x => x.slug === i.slug);
          return t + (s ? s.price_cents * (s.billing === "monthly" ? 1 : i.qty) : 0);
        }, 0) };
      }
      const { data, error } = await sb.rpc("quote_order", { p_items: items });
      if (error) throw new Error(error.message);
      return data;
    },
    async placeOrder(o) {
      if (!live) {
        const q = await this.quote(o.items);
        const order = { ...o, order_number: "TS-DEMO" + Math.random().toString(36).slice(2, 7).toUpperCase(),
                        total_cents: q.total_cents, created_at: new Date().toISOString() };
        const all = store.get("ts_demo_orders", []); all.push(order); store.set("ts_demo_orders", all);
        return order;
      }
      const { data, error } = await sb.rpc("place_order", {
        p_first_name: o.first_name, p_last_name: o.last_name, p_email: o.email, p_items: o.items,
        p_appointment_date: o.appointment_date, p_appointment_time: o.appointment_time,
        p_session_type: o.session_type, p_device_notes: o.device_notes,
        p_paypal_order_id: o.paypal_order_id, p_paid_cents: o.paid_cents
      });
      if (error) throw new Error(error.message);
      return data;
    }
  };

  /* ---------------- cart (stored in this browser) ---------------- */
  const listeners = [];
  TS.cart = {
    items() { return store.get("ts_cart", []); },
    save(items) { store.set("ts_cart", items); listeners.forEach(f => f(items)); updateCartBadge(); },
    count() { return this.items().reduce((n, i) => n + i.qty, 0); },
    add(slug, monthly) {
      const items = this.items(); const f = items.find(i => i.slug === slug);
      if (f) { if (!monthly) f.qty = Math.min(10, f.qty + 1); } else items.push({ slug, qty: 1 });
      this.save(items);
    },
    setQty(slug, qty) { this.save(this.items().map(i => i.slug === slug ? { ...i, qty: Math.max(1, Math.min(10, qty)) } : i)); },
    remove(slug) { this.save(this.items().filter(i => i.slug !== slug)); },
    clear() { this.save([]); },
    onChange(f) { listeners.push(f); }
  };

  /* ---------------- search ---------------- */
  TS.search = function (services, query, category) {
    const terms = String(query || "").toLowerCase().split(/[^a-z0-9-]+/).filter(t => t.length > 1);
    return services
      .filter(s => !category || s.category === category)
      .map(s => {
        if (!terms.length) return { s, score: 1 };
        const name = s.name.toLowerCase();
        const hay = [s.name, s.category, s.short_desc, s.description, s.keywords].join(" ").toLowerCase();
        let score = 0;
        for (const t of terms) {
          const stem = t.replace(/(es|s)$/, "");
          if (!hay.includes(stem)) return { s, score: 0 };
          score += name.includes(stem) ? 3 : s.keywords.toLowerCase().includes(stem) ? 2 : 1;
        }
        return { s, score };
      })
      .filter(r => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(r => r.s);
  };

  /* ---------------- shared layout ---------------- */
  const NAV = [
    ["services.html", "Services"], ["services.html?category=Subscription%20Plans", "Care Plans"],
    ["tips.html", "Scam Alerts &amp; Tips"], ["about.html", "About Us"]
  ];
  function header() {
    const here = location.pathname.split("/").pop() || "index.html";
    const cur = h => here === h ? ' aria-current="page"' : "";
    const links = NAV.map(([href, label]) => `<li><a href="${href}"${cur(href)}>${label}</a></li>`).join("");
    return `
    <a class="skip-link" href="#main">Skip to main content</a>
    <div class="topbar">
      <div class="wrap topbar-row">
        <p>Remote tech &amp; security help for homes and families · Mon–Sat, 9 AM–6 PM ET</p>
        <a href="tel:+19083316712">${TS.icon("phone")} (908) 331-6712</a>
      </div>
    </div>
    <header class="site-header">
      <div class="wrap header-row">
        <a class="brand" href="index.html" aria-label="TechShield Solutions home">
          ${TS.icon("shield", "brand-mark")}<span>TechShield<small>Solutions</small></span>
        </a>
        <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav">${TS.icon("menu")}<span class="visually-hidden">Menu</span></button>
        <nav id="site-nav" class="site-nav" aria-label="Main">
          <ul class="nav-links">${links}</ul>
          <form class="header-search" role="search" action="services.html" method="get">
            <label for="site-search" class="visually-hidden">Search services</label>
            <input id="site-search" name="q" type="search" placeholder="Search services" autocomplete="off">
            <button type="submit" aria-label="Search">${TS.icon("search")}</button>
          </form>
          <ul class="nav-actions">
            <li><a href="account.html"${cur("account.html")} class="icon-link">${TS.icon("lock")}<span>Account</span></a></li>
            <li><a class="icon-link cart-link" href="cart.html"${cur("cart.html")}>${TS.icon("cart")}<span>Cart</span> <span class="cart-count" aria-live="polite">0</span><span class="visually-hidden"> items</span></a></li>
            <li><a class="btn btn-primary btn-sm" href="services.html">Book a session</a></li>
          </ul>
        </nav>
      </div>
    </header>`;
  }
  function footer() {
    return `
    <footer class="site-footer">
      <div class="wrap footer-grid">
        <div>
          <p class="brand footer-brand">${TS.icon("shield", "brand-mark")}<span>TechShield <em>Solutions</em></span></p>
          <p>Patient, one-on-one help keeping your devices and family safe online.</p>
          <p class="pay-note">${TS.icon("lock")} Secure checkout by PayPal. We never store card numbers.</p>
        </div>
        <div>
          <h2>Contact</h2>
          <address>
            TechShield Solutions<br>323 Dr. Martin Luther King Jr. Blvd<br>Newark, NJ 07102<br>
            <a href="mailto:fo75@njit.edu">fo75@njit.edu</a><br>
            <a href="tel:+19083316712">(908) 331-6712</a>
          </address>
        </div>
        <div>
          <h2>Policies</h2>
          <ul class="plain">
            <li><a href="terms.html">Terms of Service</a></li>
            <li><a href="policies.html#privacy">Privacy Policy</a></li>
            <li><a href="policies.html#refunds">Refund &amp; Cancellation</a></li>
            <li><a href="policies.html#cookies">Cookie Policy</a></li>
            <li><a href="policies.html#accessibility">Accessibility Statement</a></li>
            <li><button type="button" class="linklike" data-cookie-settings>Cookie settings</button></li>
          </ul>
        </div>
      </div>
      <div class="wrap footer-bottom">
        <p>&copy; 2026 TechShield Solutions. An NJIT IT310 e-commerce project. Payments run in PayPal sandbox (test) mode.</p>
        ${TS.db.mode === "demo" ? '<p class="demo-flag">Demo mode: database not connected (see README).</p>' : ""}
      </div>
    </footer>`;
  }
  function updateCartBadge() {
    document.querySelectorAll(".cart-count").forEach(el => (el.textContent = TS.cart.count()));
  }

  /* ---------------- cookie consent ---------------- */
  function cookieBanner(force) {
    if (!force && store.get("ts_cookie_choice", null)) return;
    if (document.querySelector(".cookie-banner")) return;
    const el = document.createElement("section");
    el.className = "cookie-banner";
    el.setAttribute("aria-label", "Cookie preferences");
    el.innerHTML = `
      <p>We use cookies to keep the site working and to remember your cart and preferences.
         We never use cookies to collect payment information. <a href="policies.html#cookies">Read our Cookie Policy</a>.</p>
      <div class="cookie-actions">
        <button type="button" class="btn btn-primary" data-choice="accepted">Accept</button>
        <button type="button" class="btn btn-ghost" data-choice="declined">Decline</button>
      </div>`;
    el.addEventListener("click", e => {
      const c = e.target.closest("[data-choice]"); if (!c) return;
      store.set("ts_cookie_choice", { choice: c.dataset.choice, at: new Date().toISOString() });
      el.remove();
    });
    document.body.appendChild(el);
    if (force) el.querySelector("button").focus();
  }

  /* ---------------- service card ---------------- */
  TS.card = s => `
    <article class="svc">
      <h3><a href="service.html?id=${encodeURIComponent(s.slug)}">${TS.esc(s.name)}</a></h3>
      <p>${TS.esc(s.short_desc)}</p>
      <p class="svc-meta">${TS.icon("calendar")} ${s.duration_min} min${s.billing === "monthly" ? " monthly checkup" : " session"} · Remote</p>
      <div class="svc-foot">
        <p class="price">${TS.priceLabel(s)}</p>
        <button type="button" class="btn btn-ghost btn-sm" data-add="${TS.esc(s.slug)}" data-monthly="${s.billing === "monthly"}">
          Add to cart<span class="visually-hidden">: ${TS.esc(s.name)}</span></button>
      </div>
    </article>`;

  /* announce messages to screen readers + show a toast */
  TS.announce = function (msg) {
    let live = document.getElementById("ts-live");
    if (!live) { live = document.createElement("div"); live.id = "ts-live"; live.className = "toast"; live.setAttribute("role", "status"); document.body.appendChild(live); }
    live.textContent = msg; live.classList.add("show");
    clearTimeout(live._t); live._t = setTimeout(() => live.classList.remove("show"), 2600);
  };

  document.addEventListener("click", async e => {
    const add = e.target.closest("[data-add]");
    if (add) {
      TS.cart.add(add.dataset.add, add.dataset.monthly === "true");
      const s = await TS.db.getService(add.dataset.add);
      TS.announce((s ? s.name : "Service") + " added to your cart.");
    }
    if (e.target.closest("[data-cookie-settings]")) cookieBanner(true);
  });

  document.addEventListener("DOMContentLoaded", () => {
    document.body.insertAdjacentHTML("afterbegin", header());
    document.body.insertAdjacentHTML("beforeend", footer());
    updateCartBadge();
    const q = new URLSearchParams(location.search).get("q");
    if (q) document.getElementById("site-search").value = q;
    const toggle = document.querySelector(".nav-toggle");
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      document.getElementById("site-nav").classList.toggle("open", !open);
    });
    cookieBanner(false);
  });
})();
