/**
 * Mashallah Pulao Kabab — Page Renderer
 * Zero CDN. Data from window.__MPK_DATA__ (js/data.js).
 * Fallback to fetch() when served over HTTP (Netlify).
 */

(function () {
  'use strict';

  /* ─── Helpers ───────────────────────────────────────────── */
  const $ = (id) => document.getElementById(id);

  /** Escape a value for safe insertion into HTML attribute or text */
  const esc = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  let categoryMap = {};

  /* ─── Data loading ──────────────────────────────────────── */
  function loadData() {
    if (window.__MPK_DATA__) return Promise.resolve(window.__MPK_DATA__);
    return Promise.all([
      fetch('data/site.json').then((r) => r.json()),
      fetch('data/menu.json').then((r) => r.json()),
    ]).then(([site, menu]) => ({ site, menu }));
  }

  loadData()
    .then(({ site, menu }) => {
      categoryMap = Object.fromEntries(menu.categories.map((c) => [c.id, c.label]));
      renderMeta(site);
      renderJsonLd(site);
      renderHeader(site);
      renderHero(site);
      renderPopular(site, menu);
      renderMenu(site, menu);
      renderAbout(site);
      renderGallery(site);
      renderContact(site);
      renderFooter(site, menu);
      renderCtaBar(site);
      document.dispatchEvent(new CustomEvent('mpk:rendered'));
    })
    .catch((err) => console.error('[Renderer] data load failed:', err));

  /* ═══ 1 · Meta / SEO ════════════════════════════════════ */
  function renderMeta(site) {
    const s = site.seo;
    document.title = s.title;
    const canonical = s.canonical || window.location.href.split('?')[0];
    const pairs = [
      ['meta-description', 'content',  s.description],
      ['meta-keywords',    'content',  s.keywords],
      ['meta-canonical',   'href',     canonical],
      ['og-title',         'content',  s.title],
      ['og-description',   'content',  s.description],
      ['og-image',         'content',  s.ogImage],
      ['og-url',           'content',  canonical],
      ['og-locale',        'content',  s.locale || 'en_PK'],
      ['og-site-name',     'content',  site.brand.fullName],
      ['tw-title',         'content',  s.title],
      ['tw-description',   'content',  s.description],
      ['tw-image',         'content',  s.ogImage],
    ];
    pairs.forEach(([id, attr, val]) => {
      const el = $(id);
      if (el && val) el[attr] = val;
    });
  }

  /* ═══ 2 · JSON-LD ════════════════════════════════════════ */
  function renderJsonLd(site) {
    const c = site.contact;
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Restaurant',
      name: site.brand.fullName,
      description: site.seo.description,
      image: site.seo.ogImage,
      servesCuisine: 'Pakistani',
      priceRange: '$$',
      url: site.seo.canonical || window.location.href,
    };
    if (c.phone)        schema.telephone    = c.phone;
    if (c.address)      schema.address      = { '@type': 'PostalAddress', streetAddress: c.address };
    if (c.openingHours) schema.openingHours = c.openingHours;
    const node = $('json-ld');
    if (node) node.textContent = JSON.stringify(schema, null, 2);
  }

  /* ═══ 3 · Header ═════════════════════════════════════════ */
  function renderHeader(site) {
    const b = site.brand;
    const desktopLinks = site.nav
      .map((n) => `<li><a href="${esc(n.href)}" class="nav-link">${esc(n.label)}</a></li>`)
      .join('');
    const mobileLinks = site.nav
      .map((n) => `<li><a href="${esc(n.href)}" class="mobile-nav-link">${esc(n.label)}</a></li>`)
      .join('');

    $('site-header').innerHTML = `
      <div class="max-w-site mx-auto px-5 md:px-8 flex items-center justify-between h-16 md:h-[72px]">

        <a href="#hero"
           class="flex items-center gap-3 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
           aria-label="${esc(b.fullName)} — home">
          <span class="text-[28px] leading-none select-none" aria-hidden="true">${esc(b.emoji)}</span>
          <div class="flex flex-col leading-tight">
            <span class="font-display text-[18px] font-bold text-white tracking-wide">${esc(b.name)}</span>
            <span class="text-[10px] font-medium text-white/80 uppercase tracking-[0.08em]">${esc(b.subName)}</span>
          </div>
        </a>

        <!-- Desktop nav -->
        <nav class="hidden md:block" aria-label="Main navigation">
          <ul class="flex items-center gap-0.5" role="list">${desktopLinks}</ul>
        </nav>

        <!-- Hamburger (mobile only) -->
        <button class="hamburger" id="hamburger"
          aria-label="Open navigation menu"
          aria-expanded="false"
          aria-controls="mobile-nav">
          <span class="hamburger-line"></span>
          <span class="hamburger-line"></span>
          <span class="hamburger-line"></span>
        </button>

      </div>

      <!-- Mobile drawer -->
      <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation" aria-hidden="true">
        <ul class="flex flex-col px-5 pb-4 pt-1" role="list">${mobileLinks}</ul>
      </nav>
    `;
  }

  /* ═══ 4 · Hero ═══════════════════════════════════════════ */
  function renderHero(site) {
    const h = site.hero;
    const badgeLines = esc(h.badge).replace(/\n/g, '<br />');

    $('hero').innerHTML = `
      <div class="max-w-site mx-auto px-5 md:px-8 py-14 md:py-24
                  grid md:grid-cols-2 items-center gap-10 md:gap-16">

        <!-- Text side -->
        <div>
          <span class="eyebrow-pill">${esc(h.eyebrow)}</span>
          <h1 id="hero-heading"
              class="mt-4 mb-5 font-display font-bold leading-[1.15]
                     text-[2.1rem] sm:text-[2.6rem] md:text-[3.2rem]">
            ${esc(h.headline)}
          </h1>
          <p class="text-[17px] text-muted leading-relaxed mb-8 max-w-[46ch]">${esc(h.body)}</p>
          <div class="flex flex-col sm:flex-row gap-3">
            <a href="${esc(h.primaryCta.href)}" class="btn btn-primary text-center">
              ${esc(h.primaryCta.label)}
            </a>
            <a href="${esc(h.secondaryCta.href)}" class="btn btn-outline text-center">
              ${esc(h.secondaryCta.label)}
            </a>
          </div>
        </div>

        <!-- Image side — fixed aspect ratio prevents distortion at all widths -->
        <div class="relative rounded-xl overflow-hidden shadow-xl">
          <div class="aspect-[4/3] w-full bg-offwhite overflow-hidden">
            <img src="${esc(h.image)}" alt="${esc(h.imageAlt)}"
                 class="w-full h-full object-cover object-center
                        transition-transform duration-700 hover:scale-[1.03]"
                 width="800" height="600" loading="eager" />
          </div>
          <div class="hero-badge" aria-hidden="true">
            <span class="hero-badge-text">${badgeLines}</span>
          </div>
        </div>

      </div>
    `;
  }

  /* ═══ 5 · Popular ════════════════════════════════════════ */
  function renderPopular(site, menu) {
    const s = site.sections.popular;
    const cards = menu.items
      .filter((i) => i.popular)
      .map((item) => dishCard(item, menu, false))
      .join('');

    $('popular').innerHTML = `
      <div class="max-w-site mx-auto px-5 md:px-8">
        ${sectionHeader(s, 'popular-heading')}
        <ul class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6" role="list">
          ${cards}
        </ul>
      </div>
    `;
  }

  /* ─── Shared dish card ───────────────────────────────────
     compact = true  → no description text (used in full menu grid)
     compact = false → shows description (used in Popular)
  ─────────────────────────────────────────────────────────── */
  function dishCard(item, menu, compact, extraClasses) {
    const catLabel = categoryMap[item.category] || item.category;
    const price    = priceHtml(item, menu);
    const extra    = extraClasses || '';

    // Image block — aspect-ratio wrapper so desktop never distorts
    const imgBlock = item.image
      ? `<img src="${esc(item.image)}" alt="${esc(item.name)}"
             class="w-full h-full object-cover object-center
                    transition-transform duration-500 group-hover:scale-105"
             width="400" height="300" loading="lazy" />`
      : `<div class="w-full h-full flex items-center justify-center
                     text-5xl bg-tinted select-none" aria-hidden="true">
           ${esc(item.emoji || '🍽️')}
         </div>`;

    return `
      <li class="card group ${extra}" data-category="${esc(item.category)}">
        <!-- Fixed 4:3 image area — prevents any squishing on desktop -->
        <div class="aspect-[4/3] w-full overflow-hidden bg-offwhite">
          ${imgBlock}
        </div>
        <div class="p-3 md:p-4">
          <span class="block text-[10px] font-bold uppercase tracking-widest
                       text-red-brand mb-1.5">${esc(catLabel)}</span>
          <h3 class="font-display font-semibold text-[15px] leading-snug
                     ${compact ? '' : 'mb-1.5'}">${esc(item.name)}</h3>
          ${!compact
            ? `<p class="text-[13px] text-muted leading-relaxed mt-1">${esc(item.description)}</p>`
            : ''}
          ${price}
        </div>
      </li>
    `;
  }

  function priceHtml(item, menu) {
    if (!menu.showPrices || item.price == null) return '';
    return `<span class="block mt-2 text-[15px] font-bold text-red-brand">
              ${esc(menu.currencySymbol)}${esc(String(item.price))}
            </span>`;
  }

  /* ═══ 6 · Full menu ══════════════════════════════════════ */
  function renderMenu(site, menu) {
    const s = site.sections.menu;

    const allTab = `<button class="menu-tab menu-tab--active" role="tab"
      aria-selected="true" data-category="all" id="tab-all"
      aria-controls="menu-items">All</button>`;

    const catTabs = menu.categories
      .map((c) => `<button class="menu-tab" role="tab" aria-selected="false"
        data-category="${esc(c.id)}" id="tab-${esc(c.id)}"
        aria-controls="menu-items">${esc(c.label)}</button>`)
      .join('');

    // Each item gets data-category directly on the <li> via dishCard's extra classes arg
    const items = menu.items
      .map((item) => dishCard(item, menu, true))
      .join('');

    $('menu').innerHTML = `
      <div class="max-w-site mx-auto px-5 md:px-8">
        ${sectionHeader(s, 'menu-heading')}

        <!-- Tabs — scrollable on mobile, centered on desktop -->
        <div class="relative mb-8 md:mb-10">
          <div id="menu-tabs"
               class="menu-tabs-row flex gap-2 overflow-x-auto pb-1
                      md:flex-wrap md:justify-center
                      [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
               role="tablist" aria-label="Menu categories">
            ${allTab}${catTabs}
          </div>
        </div>

        <ul id="menu-items"
            class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5"
            role="list">
          ${items}
        </ul>
      </div>
    `;
  }

  /* ═══ 7 · About ══════════════════════════════════════════ */
  function renderAbout(site) {
    const s = site.sections.about;
    const features = s.features
      .map((f) => `
        <li class="flex items-center gap-3 text-[15px] font-medium">
          <span class="text-xl shrink-0" aria-hidden="true">${esc(f.icon)}</span>
          <span>${esc(f.text)}</span>
        </li>`)
      .join('');

    $('about').innerHTML = `
      <div class="max-w-site mx-auto px-5 md:px-8
                  grid md:grid-cols-2 items-center gap-10 md:gap-16">

        <!-- Image — aspect-ratio locked -->
        <div class="rounded-xl overflow-hidden shadow-xl">
          <div class="aspect-[4/3] w-full overflow-hidden bg-offwhite">
            <img src="${esc(s.image)}" alt="${esc(s.imageAlt)}"
                 class="w-full h-full object-cover object-center"
                 width="560" height="420" loading="lazy" />
          </div>
        </div>

        <div class="text-center md:text-left">
          <span class="eyebrow-pill">${esc(s.eyebrow)}</span>
          <h2 id="about-heading"
              class="mt-4 mb-5 font-display font-bold
                     text-[1.9rem] md:text-[2.4rem] leading-tight">
            ${esc(s.title)}
          </h2>
          <p class="text-muted leading-loose mb-8">${esc(s.body)}</p>
          <ul class="flex flex-col gap-3 max-w-sm mx-auto md:mx-0 text-left"
              role="list" aria-label="Restaurant highlights">
            ${features}
          </ul>
        </div>

      </div>
    `;
  }

  /* ═══ 8 · Gallery ════════════════════════════════════════ */
  function renderGallery(site) {
    const s = site.sections.gallery;

    // Build items — wide items span 2 cols on sm+, all single col on xs
    const items = site.gallery
      .map((g) => `
        <li class="gallery-item rounded-lg overflow-hidden shadow-sm
                   transition-all duration-200 hover:shadow-md hover:scale-[1.015]
                   ${g.wide ? 'sm:col-span-2' : ''}">
          <img src="${esc(g.src)}" alt="${esc(g.alt)}" loading="lazy"
               class="w-full h-full object-cover object-center block" />
        </li>`)
      .join('');

    $('gallery').innerHTML = `
      <div class="max-w-site mx-auto px-5 md:px-8">
        ${sectionHeader(s, 'gallery-heading')}
        <ul class="gallery-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"
            role="list">
          ${items}
        </ul>
      </div>
    `;
  }

  /* ═══ 9 · Contact ════════════════════════════════════════ */
  function renderContact(site) {
    const s = site.sections.contact;
    const c = site.contact;

    // Phone card
    const phoneVal = c.phone
      ? `<a href="tel:${esc(c.phone)}"
            class="font-medium text-red-brand underline underline-offset-2 hover:text-red-dark">
           ${esc(c.phone)}</a>`
      : placeholder('Phone number coming soon');

    // WhatsApp card — prominent green button when number exists
    const waVal = c.whatsapp
      ? `<a href="https://wa.me/${esc(c.whatsapp.replace(/\D/g, ''))}"
            target="_blank" rel="noopener"
            class="inline-flex items-center gap-2 mt-1 px-4 py-2 rounded
                   bg-[#25D366] text-white text-sm font-semibold
                   hover:bg-[#1ebe5d] transition-colors duration-200">
           ${waIcon()} Chat on WhatsApp
         </a>`
      : placeholder('WhatsApp number coming soon');

    // Address card
    const addrVal = c.address
      ? (c.mapsLink
          ? `<a href="${esc(c.mapsLink)}" target="_blank" rel="noopener"
                class="font-medium text-red-brand underline underline-offset-2 hover:text-red-dark">
               ${esc(c.address)}</a>`
          : esc(c.address))
      : placeholder('Restaurant address coming soon');

    // Hours card
    const hoursVal = c.openingHours
      ? `<span>${esc(c.openingHours).replace(/\n/g, '<br />')}</span>`
      : placeholder('Opening hours coming soon');

    // Map
    const mapHtml = c.mapsEmbedUrl
      ? `<iframe src="${esc(c.mapsEmbedUrl)}"
           class="w-full min-h-[360px] rounded-xl border-0 block"
           allowfullscreen loading="lazy"
           title="Mashallah Pulao Kabab on Google Maps"></iframe>`
      : `<div class="map-placeholder">
           <span class="text-5xl opacity-40" aria-hidden="true">🗺️</span>
           <p class="font-medium">Google Maps location will appear here</p>
           <p class="text-xs opacity-70 mt-1">
             Set <code class="bg-border/60 px-1.5 py-0.5 rounded">mapsEmbedUrl</code>
             in <code class="bg-border/60 px-1.5 py-0.5 rounded">data/site.json</code>
           </p>
         </div>`;

    $('contact').innerHTML = `
      <div class="max-w-site mx-auto px-5 md:px-8">
        ${sectionHeader(s, 'contact-heading')}
        <div class="grid md:grid-cols-2 gap-8 md:gap-12 items-start">

          <div class="flex flex-col gap-4">
            ${infoCard('📞', 'Phone',          phoneVal)}
            ${infoCard('💬', 'WhatsApp',       waVal)}
            ${infoCard('📍', 'Address',        addrVal)}
            ${infoCard('🕐', 'Opening Hours',  hoursVal)}
          </div>

          <div>${mapHtml}</div>
        </div>
      </div>
    `;
  }

  function infoCard(icon, label, valueHtml) {
    return `
      <div class="contact-card">
        <span class="text-2xl shrink-0 leading-none mt-0.5" aria-hidden="true">${icon}</span>
        <div>
          <p class="text-[11px] font-bold uppercase tracking-widest text-red-brand mb-1">${label}</p>
          <div class="text-[15px] text-text">${valueHtml}</div>
        </div>
      </div>`;
  }

  function placeholder(text) {
    return `<span class="text-muted italic text-sm">${text}</span>`;
  }

  function waIcon() {
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.136.561 4.14 1.535 5.874L.057 23.9a.5.5 0 0 0 .605.605
        l6.098-1.465A11.954 11.954 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818
        a9.818 9.818 0 0 1-5.016-1.374l-.36-.214-3.727.896.914-3.638-.234-.374A9.818 9.818 0 1 1 12 21.818z"/>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15
        -.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475
        -.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52
        .149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207
        -.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372
        -.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2
        5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719
        2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
    </svg>`;
  }

  /* ═══ 10 · Footer ════════════════════════════════════════ */
  function renderFooter(site, menu) {
    const b   = site.brand;
    const year = new Date().getFullYear();

    const navLinks = site.nav
      .map((n) => `<li><a href="${esc(n.href)}" class="footer-link">${esc(n.label)}</a></li>`)
      .join('');
    const catList = menu.categories
      .map((c) => `<li class="text-sm" style="color:rgba(255,255,255,0.72)">${esc(c.label)}</li>`)
      .join('');

    $('site-footer').innerHTML = `
      <div class="max-w-site mx-auto px-5 md:px-8
                  grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr]
                  gap-8 py-12 md:py-16">

        <!-- Brand -->
        <div class="flex items-start gap-3">
          <span class="text-3xl shrink-0 leading-none" aria-hidden="true">${esc(b.emoji)}</span>
          <div>
            <p class="font-display text-lg font-bold text-white mb-1">${esc(b.fullName)}</p>
            <p class="text-sm" style="color:rgba(255,255,255,0.72)">${esc(b.tagline)}</p>
          </div>
        </div>

        <!-- Quick links -->
        <nav aria-label="Footer navigation">
          <p class="footer-col-label">Quick Links</p>
          <ul class="flex flex-col gap-2 mt-3" role="list">${navLinks}</ul>
        </nav>

        <!-- Menu categories -->
        <div>
          <p class="footer-col-label">Menu</p>
          <ul class="flex flex-col gap-2 mt-3" role="list">${catList}</ul>
        </div>

      </div>

      <div class="border-t border-white/10 py-5">
        <p class="text-center text-[13px]" style="color:rgba(255,255,255,0.55)">
          &copy; ${year} ${esc(b.fullName)}. All rights reserved.
        </p>
      </div>
    `;
  }

  /* ═══ 11 · Sticky CTA bar ════════════════════════════════
     Always shows "Menu" button.
     Adds Call / WhatsApp only when numbers are set in site.json.
  ════════════════════════════════════════════════════════════ */
  function renderCtaBar(site) {
    const c   = site.contact;
    const cfg = site.ctaBar;
    if (!cfg || !cfg.enabled) return;

    const menuBtn = `
      <a href="${esc(cfg.menuHref || '#menu')}" class="cta-bar-btn cta-bar-btn--menu">
        <span aria-hidden="true">🍽</span> Menu
      </a>`;

    const phoneBtn = c.phone
      ? `<a href="tel:${esc(c.phone)}" class="cta-bar-btn cta-bar-btn--phone">
           ${phoneIcon()} Call
         </a>`
      : '';

    const waBtn = c.whatsapp
      ? `<a href="https://wa.me/${esc(c.whatsapp.replace(/\D/g, ''))}"
            class="cta-bar-btn cta-bar-btn--whatsapp"
            target="_blank" rel="noopener">
           ${waIcon()} WhatsApp
         </a>`
      : '';

    const bar = $('cta-bar');
    bar.className = 'cta-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Quick actions');
    bar.innerHTML = menuBtn + phoneBtn + waBtn;
  }

  function phoneIcon() {
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="2.2"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07
        A19.5 19.5 0 0 1 4.69 13.1a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.59
        2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09
        9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573
        2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>`;
  }

  /* ═══ Shared: section header ════════════════════════════ */
  function sectionHeader(s, headingId) {
    return `
      <div class="text-center mb-10 md:mb-12">
        <span class="eyebrow-pill">${esc(s.eyebrow)}</span>
        <h2 id="${headingId}"
            class="mt-4 mb-3 font-display font-bold
                   text-[1.9rem] md:text-[2.4rem] leading-tight">
          ${esc(s.title)}
        </h2>
        <p class="text-muted text-[16px] max-w-[52ch] mx-auto">${esc(s.subtitle)}</p>
      </div>
    `;
  }

})();
