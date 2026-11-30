/**
 * Mashallah Pulao Kabab — Interaction layer
 * ──────────────────────────────────────────
 * Listens for the 'mpk:rendered' event fired by renderer.js,
 * then wires up all interactive behaviour.
 *
 * 1. Hamburger / mobile nav toggle + keyboard / outside-click close
 * 2. Menu category tab filtering  (data-category on <li>)
 * 3. Scroll-spy → active nav link highlight
 * 4. Back-to-top button
 * 5. Header shadow on scroll
 */

(function () {
  'use strict';

  /* renderer fires this event once the DOM is fully built */
  document.addEventListener('mpk:rendered', boot);

  /* safety fallback: if data.js is inlined, renderer may finish
     before this script even parses — DOMContentLoaded is too late */
  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('hamburger')) boot();
  });

  let booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    initHamburger();
    initMenuTabs();
    initScrollSpy();
    initBackToTop();
    initHeaderShadow();
  }

  /* ═══ 1 · Hamburger / mobile nav ══════════════════════════ */
  function initHamburger() {
    const btn = document.getElementById('hamburger');
    const nav = document.getElementById('mobile-nav');
    if (!btn || !nav) return;

    btn.addEventListener('click', () => toggle(btn, nav));

    /* tap any link inside the drawer → close */
    nav.addEventListener('click', (e) => {
      if (e.target.closest('.mobile-nav-link')) close(btn, nav);
    });

    /* click outside */
    document.addEventListener('click', (e) => {
      if (nav.classList.contains('is-open') &&
          !nav.contains(e.target) &&
          !btn.contains(e.target)) {
        close(btn, nav);
      }
    });

    /* Escape key */
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        close(btn, nav);
        btn.focus();
      }
    });
  }

  function toggle(btn, nav) {
    const open = btn.classList.toggle('is-open');
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    nav.setAttribute('aria-hidden',   String(!open));
  }

  function close(btn, nav) {
    btn.classList.remove('is-open');
    nav.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    nav.setAttribute('aria-hidden',   'true');
  }

  /* ═══ 2 · Menu category tabs ═══════════════════════════════
     Tabs live inside #menu-tabs (role=tablist).
     Each menu item <li> has data-category set by renderer.
  ════════════════════════════════════════════════════════════ */
  function initMenuTabs() {
    /* The tablist div may be named 'menu-tabs' (id) or found by role */
    const tablist = document.getElementById('menu-tabs')
                 || document.querySelector('[role="tablist"]');
    if (!tablist) return;

    tablist.addEventListener('click', (e) => {
      const tab = e.target.closest('.menu-tab');
      if (!tab) return;

      /* update active state */
      tablist.querySelectorAll('.menu-tab').forEach((t) => {
        t.classList.remove('menu-tab--active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('menu-tab--active');
      tab.setAttribute('aria-selected', 'true');

      /* filter items */
      const cat = tab.dataset.category;
      document.querySelectorAll('#menu-items .menu-item').forEach((item) => {
        const show = cat === 'all' || item.dataset.category === cat;
        item.classList.toggle('hidden', !show);
      });
    });

    /* arrow-key navigation between tabs */
    tablist.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const tabs = Array.from(tablist.querySelectorAll('.menu-tab'));
      const idx  = tabs.indexOf(document.activeElement);
      if (idx === -1) return;
      e.preventDefault();
      const next = e.key === 'ArrowRight'
        ? (idx + 1) % tabs.length
        : (idx - 1 + tabs.length) % tabs.length;
      tabs[next].focus();
      tabs[next].click();
    });
  }

  /* ═══ 3 · Scroll-spy ════════════════════════════════════════
     Highlights the nav link matching the section in view.
  ════════════════════════════════════════════════════════════ */
  function initScrollSpy() {
    const sections = Array.from(document.querySelectorAll('#main-content [id]'));
    const links    = Array.from(document.querySelectorAll('.nav-link'));
    if (!sections.length || !links.length) return;

    /* read header height from the actual rendered element */
    const header   = document.getElementById('site-header');
    const headerH  = header ? header.getBoundingClientRect().height : 72;

    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          link.classList.toggle(
            'active',
            link.getAttribute('href') === '#' + entry.target.id
          );
        });
      });
    }, {
      rootMargin: `-${Math.round(headerH)}px 0px -55% 0px`,
      threshold:  0,
    });

    sections.forEach((s) => obs.observe(s));
  }

  /* ═══ 4 · Back to top ═══════════════════════════════════════ */
  function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;
    const show = () => btn.classList.toggle('visible', window.scrollY > 400);
    window.addEventListener('scroll', show, { passive: true });
    show();
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ═══ 5 · Header shadow on scroll ══════════════════════════ */
  function initHeaderShadow() {
    const hdr = document.getElementById('site-header');
    if (!hdr) return;
    const upd = () => hdr.classList.toggle('scrolled', window.scrollY > 8);
    window.addEventListener('scroll', upd, { passive: true });
    upd();
  }

})();
