/* ==========================================================================
   Soulven GmbH – shared site script (no dependencies, no third-party requests)
   Sections:
     1. Consent (Google Consent Mode + Tag Manager, loaded only after opt-in)
     2. Navigation, year, e-mail links
     3. Tabs and dialogs
     4. Careers: quarterly application calls
     5. Worlds: release status, Steam UTM (join page)
     6. Creator program: countdown, click-to-load form, copy link
     7. Language switch (EN/DE)
     8. Carousels (Insights, Selected Work) and the project inquiry form
     9. Business area: animated icons
   Texts created by this script are not written here: they come from
   content/site.json (see "var T" below).
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LANG = (doc.documentElement.getAttribute('lang') || 'en').toLowerCase().indexOf('de') === 0 ? 'de' : 'en';

  /* Every text this script inserts comes from content/site.json. The build
     embeds the texts for the page language as JSON in <script id="soulven-ui">. */
  var T = {};
  try { T = JSON.parse(doc.getElementById('soulven-ui').textContent); } catch (e) { /* no UI texts on this page */ }
  T.creator = T.creator || {};

  /* ------------------------------------------------------------------------
     1. Consent
     - The consent default ("denied") is set inline in each page <head>.
     - Google Tag Manager is only requested after the visitor clicks "Accept".
     - The choice (granted / denied) is stored in localStorage under
       "cookie_consent" so the visitor is not asked again on every page.
     - "Cookie settings" in the footer re-opens the banner; declining there
       withdraws consent and reloads the page so already loaded tags stop.
     ------------------------------------------------------------------------ */
  var GTM_ID = 'GTM-WWQHNJD9';
  var CONSENT_KEY = 'cookie_consent';
  var gtmLoaded = false;

  function gtag() { (window.dataLayer = window.dataLayer || []).push(arguments); }

  function readConsent() {
    try { return window.localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
  }
  function writeConsent(value) {
    try { window.localStorage.setItem(CONSENT_KEY, value); } catch (e) { /* storage unavailable */ }
  }
  function updateConsentMode(state) {
    gtag('consent', 'update', {
      ad_storage: state,
      ad_user_data: state,
      ad_personalization: state,
      analytics_storage: state
    });
  }
  function loadGTM() {
    if (gtmLoaded) return;
    gtmLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s = doc.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GTM_ID);
    doc.head.appendChild(s);
  }

  /* Entries of the Soulven Quest that may outlast the browser tab only with consent (see quest.js).
     Accepting copies what the tab already holds; declining removes the lasting copies at once. */
  var LASTING = ['soulven_yobi', 'soulven_quest_hello'];
  function keepLasting(keep) {
    LASTING.forEach(function (key) {
      try {
        if (!keep) { window.localStorage.removeItem(key); return; }
        var value = window.sessionStorage.getItem(key);
        if (value !== null) window.localStorage.setItem(key, value);
      } catch (e) { /* storage unavailable */ }
    });
  }

  var banner = null;
  function buildBanner() {
    if (banner) return banner;
    var privacyHref = (doc.body.getAttribute('data-lang-root') || doc.body.getAttribute('data-root') || '') + 'privacy.html';
    banner = doc.createElement('div');
    banner.className = 'consent';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', T.consentLabel);
    /* A card in the lower left corner. Both buttons have the same size; Accept is filled, Decline outlined. */
    banner.innerHTML =
      '<span class="consent__icon" aria-hidden="true">' + (T.consentIcon || '') + '</span>' +
      '<div class="consent__body">' +
        '<p class="consent__title">' + T.consentTitle + '</p>' +
        '<p class="consent__text">' + T.consentText + '<a href="' + privacyHref + '">' + T.privacy + '</a>.</p>' +
      '</div>' +
      '<div class="consent__actions">' +
        '<button type="button" class="consent__accept">' + T.accept + '</button>' +
        '<button type="button" class="consent__decline">' + T.decline + '</button>' +
      '</div>';
    doc.body.appendChild(banner);

    $('.consent__accept', banner).addEventListener('click', function () {
      writeConsent('granted');
      keepLasting(true);
      updateConsentMode('granted');
      loadGTM();
      hideBanner();
    });
    $('.consent__decline', banner).addEventListener('click', function () {
      var hadConsent = readConsent() === 'granted';
      writeConsent('denied');
      keepLasting(false);
      updateConsentMode('denied');
      hideBanner();
      if (hadConsent || gtmLoaded) window.location.reload();
    });
    return banner;
  }
  function showBanner() {
    buildBanner().hidden = false;
    padFooter();
  }
  function hideBanner() {
    if (banner) banner.hidden = true;
    padFooter();
  }
  /* On wide screens the card floats in the lower left corner and covers nothing important. On
     phones it spans the width: there the end of the page and the quest button make room for it. */
  function padFooter() {
    var footer = $('.site-footer');
    var visible = banner && !banner.hidden;
    var narrow = window.innerWidth <= 760;
    var height = visible && narrow ? Math.ceil(banner.getBoundingClientRect().height) + 24 : 0;
    if (footer) footer.style.paddingBottom = height ? height + 'px' : '';
    doc.documentElement.style.setProperty('--consent-h', height + 'px');
  }
  window.addEventListener('resize', padFooter);

  function initConsent() {
    var stored = readConsent();
    if (stored === 'granted') {
      updateConsentMode('granted');
      loadGTM();
    } else if (stored !== 'denied' && doc.body.getAttribute('data-consent-prompt') !== 'off') {
      showBanner();
    }
    $all('[data-consent-settings]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        showBanner();
        var first = $('.consent__decline', banner);
        if (first) first.focus();
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Navigation, year, e-mail links
     ------------------------------------------------------------------------ */
  function initNav() {
    var toggle = $('.nav-toggle');
    var nav = $('.site-nav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* Sub-navigation ("On this page"): marks the section that is currently being
     read and tells other scripts which sections have been seen. */
  function initSubnav() {
    var bar = $('.subnav__links');
    if (!bar || !('IntersectionObserver' in window)) return;
    var links = $all('a[href^="#"]', bar);
    var seen = window.SoulvenSeenSections = [];
    var byId = {};
    var sections = [];
    links.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var el = doc.getElementById(id);
      if (el) { byId[id] = a; sections.push(el); }
    });
    function markSeen(id) {
      if (seen.indexOf(id) !== -1) return;
      seen.push(id);
      doc.dispatchEvent(new CustomEvent('soulven:section-seen', { detail: { id: id } }));
    }
    function setCurrent(id) {
      links.forEach(function (a) {
        if (a === byId[id]) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
      var a = id && byId[id];
      if (a && bar.scrollWidth > bar.clientWidth) {            /* keep the active link in view on narrow screens */
        var target = a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2;
        if (bar.scrollTo) bar.scrollTo({ left: target, behavior: 'smooth' }); else bar.scrollLeft = target;
      }
    }
    var inView = {};
    var current = '';
    /* A section counts as "being read" while it crosses a line a little above the middle of the window. */
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        inView[e.target.id] = e.isIntersecting;
        if (e.isIntersecting) markSeen(e.target.id);
      });
      var now = '';
      sections.forEach(function (el) { if (inView[el.id]) now = el.id; });
      if (now !== current) { current = now; setCurrent(now); }
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (el) { observer.observe(el); });
  }

  /* Only with site.features.rememberBranch: remembers the area the visitor chose (Worlds or
     Consulting), so that the start page can lead straight there next time. */
  function initBranchMemory() {
    if (!T.rememberBranch) {                        /* switched off: an entry from earlier visits is removed */
      try { window.localStorage.removeItem('soulven_branch'); } catch (e) {}
      return;
    }
    $all('[data-set-branch]').forEach(function (link) {
      link.addEventListener('click', function () {
        try { window.localStorage.setItem('soulven_branch', link.getAttribute('data-set-branch')); } catch (e) {}
      });
    });
  }

  function initYear() {
    $all('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
    $all('[data-today]').forEach(function (el) { el.textContent = new Date().toISOString().slice(0, 10); });
  }

  /* E-mail addresses are assembled in the browser to reduce address harvesting.
     <a class="js-mail" data-u="hello" data-d="soulven.com" data-subject="..." data-body="...">
     Buttons with a prepared e-mail come from the build as <a data-mail data-u data-d data-q="subject=...">;
     until this runs they lead to the imprint. */
  function initMail() {
    $all('a.js-mail, a[data-mail]').forEach(function (a) {
      var addr = a.getAttribute('data-u') + '@' + a.getAttribute('data-d');
      var q = [];
      if (a.getAttribute('data-subject')) q.push('subject=' + encodeURIComponent(a.getAttribute('data-subject')));
      if (a.getAttribute('data-body')) q.push('body=' + encodeURIComponent(a.getAttribute('data-body')));
      /* data-q: subject and body as the build prepared them (already encoded) */
      var ready = a.getAttribute('data-q');
      a.href = 'mailto:' + addr + (ready ? '?' + ready : (q.length ? '?' + q.join('&') : ''));
      if (a.hasAttribute('data-show')) a.textContent = addr;
    });
    $all('[data-reveal-mail]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var slot = btn.nextElementSibling;
        if (!slot || slot.querySelector('a')) return;
        var addr = btn.getAttribute('data-u') + '@' + btn.getAttribute('data-d');
        var a = doc.createElement('a');
        a.href = 'mailto:' + addr;
        a.rel = 'nofollow noopener';
        a.textContent = addr;
        slot.appendChild(a);
        btn.hidden = true;
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Tabs and dialogs
     ------------------------------------------------------------------------ */
  function initTabs() {
    $all('[data-tabs]').forEach(function (root) {
      var tabs = $all('[role="tab"]', root);
      function select(tab, focus) {
        tabs.forEach(function (t) {
          var active = t === tab;
          t.setAttribute('aria-selected', active ? 'true' : 'false');
          t.tabIndex = active ? 0 : -1;
          var panel = doc.getElementById(t.getAttribute('aria-controls'));
          if (panel) panel.hidden = !active;
        });
        if (focus) tab.focus();
      }
      tabs.forEach(function (tab, i) {
        tab.addEventListener('click', function () { select(tab, false); });
        tab.addEventListener('keydown', function (e) {
          var next = null;
          if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
          if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
          if (e.key === 'Home') next = tabs[0];
          if (e.key === 'End') next = tabs[tabs.length - 1];
          if (next) { e.preventDefault(); select(next, true); }
        });
      });
      $all('[data-tab-target]').forEach(function (link) {
        link.addEventListener('click', function () {
          var target = doc.getElementById(link.getAttribute('data-tab-target'));
          if (!target) return;
          select(target, false);
          root.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        });
      });
      /* Deep link: /careers/#calls opens the application-calls tab */
      var hash = window.location.hash.replace('#', '');
      if (hash) {
        var byHash = tabs.filter(function (t) { return t.getAttribute('data-hash') === hash; })[0];
        if (byHash) select(byHash, false);
      }
    });
  }

  function initDialogs() {
    $all('[data-dialog-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dlg = doc.getElementById(btn.getAttribute('data-dialog-open'));
        if (!dlg) return;
        if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
        dlg.scrollTop = 0;
      });
    });
    $all('dialog').forEach(function (dlg) {
      $all('[data-dialog-close]', dlg).forEach(function (btn) {
        btn.addEventListener('click', function () { dlg.close(); });
      });
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    });
  }

  /* ------------------------------------------------------------------------
     4. Careers: quarterly application calls (Europe/Berlin calendar)
     ------------------------------------------------------------------------ */
  function initRecruitment() {
    if (!$('[data-recruitment]')) return;
    var months = T.months;
    var fullMonths = T.fullMonths;
    var day = function (d) { return d + (T.daySuffix || ''); };

    function berlinYearMonth() {
      try {
        var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', year: 'numeric', month: 'numeric' }).formatToParts(new Date());
        var y, m;
        parts.forEach(function (p) { if (p.type === 'year') y = Number(p.value); if (p.type === 'month') m = Number(p.value) - 1; });
        return { year: y, month: m };
      } catch (e) {
        var d = new Date();
        return { year: d.getFullYear(), month: d.getMonth() };
      }
    }
    function lastDay(year, monthIndex) { return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate(); }

    function calculateCall() {
      var now = berlinYearMonth();
      var quarter = Math.floor(now.month / 3);
      var first = quarter * 3;
      var last = first + 2;
      var nextQuarter = (quarter + 1) % 4;
      var nextYear = now.year + (quarter === 3 ? 1 : 0);
      var nextFirst = nextQuarter * 3;
      var nextLast = nextFirst + 2;
      var responseMonthIndex = (last + 1) % 12;
      var responseYear = now.year + (last === 11 ? 1 : 0);
      var deadlineDay = lastDay(now.year, last);
      return {
        'current-label': 'Q' + (quarter + 1) + ' ' + now.year,
        'current-range': 'Q' + (quarter + 1) + ' ' + now.year + ': ' + day(1) + ' ' + months[first] + ' – ' + day(deadlineDay) + ' ' + months[last] + ' ' + now.year,
        'review-month': fullMonths[responseMonthIndex] + ' ' + responseYear,
        'next-label': 'Q' + (nextQuarter + 1) + ' ' + nextYear,
        'next-range': 'Q' + (nextQuarter + 1) + ' ' + nextYear + ': ' + day(1) + ' ' + months[nextFirst] + ' – ' + day(lastDay(nextYear, nextLast)) + ' ' + months[nextLast] + ' ' + nextYear,
        'deadline': day(deadlineDay) + ' ' + months[last] + ' ' + now.year
      };
    }
    function update() {
      var call = calculateCall();
      $all('[data-recruitment]').forEach(function (el) {
        var key = el.getAttribute('data-recruitment');
        if (Object.prototype.hasOwnProperty.call(call, key)) el.textContent = call[key];
      });
    }
    update();
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) update(); });
    window.setInterval(update, 60 * 60 * 1000);
  }

  /* ------------------------------------------------------------------------
     5. Worlds
     ------------------------------------------------------------------------ */
  function initReleaseStatus() {
    var el = doc.getElementById('mde-release-status');
    if (!el) return;
    /* 7 June 2026, 23:00 Europe/Berlin (CEST) */
    var switchTime = new Date('2026-06-07T23:00:00+02:00').getTime();
    function update() { el.textContent = Date.now() >= switchTime ? T.released : T.inDev; }
    update();
    window.setInterval(update, 60000);
  }

  /* Join page: attach campaign parameters to the Steam wishlist link */
  function initSteamUtm() {
    var link = $('a[data-steam-utm]');
    if (!link) return;
    var href = link.getAttribute('href');
    if (/[?&]utm_source=/i.test(href)) return;
    var qs = window.location.search.toLowerCase();
    var hash = window.location.hash.toLowerCase();
    var utm;
    if (qs.indexOf('?utm_source=reddit') !== -1) utm = 'utm_source=reddit&utm_medium=cpc&utm_campaign=website-join-reddit';
    else if (hash.indexOf('#meta') !== -1) utm = 'utm_source=meta&utm_medium=cpc&utm_campaign=website-join-meta';
    else if (hash.indexOf('#google') !== -1) utm = 'utm_source=google&utm_medium=cpc&utm_campaign=website-join-google';
    else if (hash.indexOf('#tiktok') !== -1) utm = 'utm_source=tiktok&utm_medium=cpc&utm_campaign=website-join-tiktok';
    else utm = 'utm_source=website&utm_medium=button&utm_campaign=mde_joinpage';
    link.setAttribute('href', href + (href.indexOf('?') !== -1 ? '&' : '?') + utm);
  }

  /* ------------------------------------------------------------------------
     6. Creator program
     ------------------------------------------------------------------------ */
  function initCreators() {
    var section = doc.getElementById('creator-countdown');
    if (!section) return;
    var launchDate = new Date('2026-06-07T23:00:00+02:00').getTime();
    var FORM_URL = T.formUrl;
    var ids = ['days', 'hours', 'minutes', 'seconds'];
    var els = {};
    ids.forEach(function (id) { els[id] = doc.getElementById('countdown-' + id); });
    var lockedEl = doc.getElementById('registration-locked');
    var openEl = doc.getElementById('registration-open');
    var frameEl = $('.form-frame');
    var timer = null;
    var opened = false;

    function pad(v) { return String(v).padStart(2, '0'); }
    function setText(id, html) { var el = doc.getElementById(id); if (el) el.innerHTML = html; }

    function resizeForm() {
      var iframe = frameEl && $('iframe', frameEl);
      if (!iframe) return;
      var w = window.innerWidth || doc.documentElement.clientWidth;
      var h = window.innerHeight || doc.documentElement.clientHeight;
      var target;
      if (w < 576) target = Math.max(1650, Math.round(h * 1.95));
      else if (w < 992) target = Math.max(1450, Math.round(h * 1.75));
      else target = Math.max(1180, Math.round(h * 1.45));
      iframe.style.height = target + 'px';
    }

    function openRegistration() {
      if (opened) return;
      opened = true;
      if (timer) window.clearInterval(timer);
      section.hidden = true;
      if (lockedEl) lockedEl.hidden = true;
      if (openEl) openEl.hidden = false;
      var card = doc.getElementById('creator-highlight-card');
      if (card) card.classList.add('is-live');
      var c = T.creator;
      setText('creator-hero-eyebrow', c.eyebrow);
      setText('creator-hero-title', c.title);
      setText('creator-hero-lead', c.lead);
      setText('creator-hero-copy', c.copy);
      setText('creator-card-label', c.label);
      setText('creator-card-title', c.cardTitle);
      setText('creator-card-copy', c.cardCopy);
      setText('creator-card-link', c.link + ' <svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>');
    }

    function tick() {
      var distance = launchDate - Date.now();
      if (distance <= 0) { openRegistration(); return; }
      els.days.textContent = pad(Math.floor(distance / 86400000));
      els.hours.textContent = pad(Math.floor((distance % 86400000) / 3600000));
      els.minutes.textContent = pad(Math.floor((distance % 3600000) / 60000));
      els.seconds.textContent = pad(Math.floor((distance % 60000) / 1000));
    }
    tick();
    if (!opened) timer = window.setInterval(tick, 1000);

    /* The Microsoft Forms iframe is only requested after an explicit click,
       so no data is sent to Microsoft just by visiting the page. */
    var loadBtn = doc.getElementById('creator-form-load');
    if (loadBtn && frameEl) {
      loadBtn.addEventListener('click', function () {
        if ($('iframe', frameEl)) return;
        var iframe = doc.createElement('iframe');
        iframe.id = 'creator-application-iframe';
        iframe.title = T.formTitle;
        iframe.src = FORM_URL + '?embed=true';
        iframe.setAttribute('allowfullscreen', '');
        frameEl.appendChild(iframe);
        frameEl.hidden = false;
        var gate = doc.getElementById('creator-form-gate');
        if (gate) gate.hidden = true;
        resizeForm();
      });
      var t;
      window.addEventListener('resize', function () { window.clearTimeout(t); t = window.setTimeout(resizeForm, 150); });
      window.addEventListener('orientationchange', function () { window.setTimeout(resizeForm, 350); });
    }

    var copyBtn = doc.getElementById('creator-copy-link');
    if (copyBtn) {
      var original = copyBtn.textContent;
      var url = copyBtn.getAttribute('data-copy-url');
      var copied = function () {
        copyBtn.textContent = T.copied;
        window.setTimeout(function () { copyBtn.textContent = original; }, 2200);
      };
      var fallback = function () {
        var ta = doc.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        doc.body.appendChild(ta);
        ta.select();
        try { doc.execCommand('copy'); copied(); } finally { doc.body.removeChild(ta); }
      };
      copyBtn.addEventListener('click', function () {
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(copied).catch(fallback);
        else fallback();
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Language switch
     The choice is stored (localStorage "soulven_lang") only when the visitor
     clicks EN or DE. Without a stored choice, English pages forward German
     browsers and German-speaking time zones to /de/ (inline script in <head>).
     ------------------------------------------------------------------------ */
  function initLangSwitch() {
    $all('[data-set-lang]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var target = link.getAttribute('data-set-lang');
        try { window.localStorage.setItem('soulven_lang', target); } catch (err) { /* storage unavailable */ }
        if (target === LANG) { e.preventDefault(); return; }
        var href = link.getAttribute('href');
        if (window.location.hash && href.indexOf('#') === -1) link.setAttribute('href', href + window.location.hash);
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Carousels and the project inquiry form
     ------------------------------------------------------------------------ */
  /* <div class="carousel-nav" data-carousel-nav="track-id"> with two buttons (data-dir="-1" / "1")
     moves the row with that id by one card. The row itself can always be swiped or scrolled. */
  function initCarousels() {
    $all('[data-carousel-nav]').forEach(function (nav) {
      var track = doc.getElementById(nav.getAttribute('data-carousel-nav'));
      if (!track) return;
      var buttons = $all('button[data-dir]', nav);
      function step() {
        var first = track.firstElementChild;
        if (!first) return track.clientWidth;
        var gap = parseFloat(window.getComputedStyle(track).columnGap) || 0;
        return first.getBoundingClientRect().width + gap;
      }
      function update() {
        var max = track.scrollWidth - track.clientWidth - 2;
        nav.hidden = max <= 0;                                   /* nothing to scroll: no arrows */
        buttons.forEach(function (b) {
          b.disabled = Number(b.getAttribute('data-dir')) < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max;
        });
      }
      buttons.forEach(function (b) {
        b.addEventListener('click', function () {
          track.scrollBy({ left: Number(b.getAttribute('data-dir')) * step(), behavior: reduceMotion ? 'auto' : 'smooth' });
        });
      });
      var timer = 0;
      track.addEventListener('scroll', function () { window.clearTimeout(timer); timer = window.setTimeout(update, 80); }, { passive: true });
      window.addEventListener('resize', update);
      update();
    });
  }

  /* Slideshows: pictures that change by themselves, with dots on the picture.
       <div class="slideshow" data-slideshow data-slideshow-interval="5000" [data-slideshow-group="name"]>
         <div|a class="slideshow__slides"><img class="is-active" data-slides='[{src,w,h,alt}, …]'></div|a>
       </div>
     The page only contains the first picture; the others are fetched one step ahead. Slideshows
     with the same group take turns (first, second, third, first …) instead of changing all at once.
     A slideshow waits while the pointer rests on it, while it has keyboard focus, while it is out
     of view and after "pause". With "reduce motion" it starts paused.
     Optional video on the first picture: data-video="<YouTube id>" (and data-video-title) on the
     slideshow. Shortly before the slideshow scrolls into view, the first picture fades into the
     video, which plays without sound; when the slideshow leaves the view, or another picture is
     chosen, the video pauses and the picture is shown again. While the video plays, the pictures
     do not change by themselves. data-video-sound="off" keeps a video silent, with no sound button.
     The video is loaded from youtube-nocookie.com only after the
     visitor has accepted cookies, and never with "reduce motion"; otherwise the picture stays. */
  function initSlideshows() {
    var S = T.slides || {};
    var groups = [];
    var byName = {};
    function label(text, n, total) { return String(text || '').replace('{n}', n).replace('{total}', total); }

    $all('[data-slideshow]').forEach(function (root) {
      var holder = $('.slideshow__slides', root);
      var first = holder && $('img', holder);
      if (!first) return;
      var more = [];
      try { more = JSON.parse(first.getAttribute('data-slides') || '[]'); } catch (e) { more = []; }
      if (!more.length) return;                                   /* a single picture needs no slideshow */

      var total = more.length + 1, current = 0, wanted = 0;
      var pictures = [first];
      var show = { paused: reduceMotion, hover: false, focus: false, visible: false };

      function picture(i) {
        if (!pictures[i]) {
          var d = more[i - 1], img = doc.createElement('img');
          img.alt = d.alt || ''; img.width = d.w; img.height = d.h; img.decoding = 'async';
          img.src = d.src;
          holder.appendChild(img);
          pictures[i] = img;
        }
        return pictures[i];
      }
      function go(i) {
        i = (i % total + total) % total;
        wanted = i;
        if (i === current) return;
        var img = picture(i);
        function apply() {
          if (wanted !== i || current === i) return;
          var old = pictures[current];
          pictures.forEach(function (el) { if (el) el.classList.remove('is-leaving'); });
          old.classList.remove('is-active'); old.classList.add('is-leaving');
          img.classList.add('is-active');
          window.setTimeout(function () { old.classList.remove('is-leaving'); }, 900);
          current = i;
          dots.forEach(function (dot, k) { if (k === i) dot.setAttribute('aria-current', 'true'); else dot.removeAttribute('aria-current'); });
          picture((i + 1) % total);                               /* fetch the next one ahead */
          if (show.onChange) show.onChange();
        }
        if (img.complete && img.naturalWidth) apply();
        else img.addEventListener('load', apply, { once: true });
      }
      show.next = function () { go(current + 1); };

      /* dots and pause button */
      var nav = doc.createElement('div');
      nav.className = 'slideshow__nav';
      nav.setAttribute('role', 'group');
      nav.setAttribute('aria-label', S.nav || '');
      var dots = [];
      for (var k = 0; k < total; k++) (function (index) {
        var dot = doc.createElement('button');
        dot.type = 'button'; dot.className = 'slideshow__dot';
        dot.setAttribute('aria-label', label(S.slide, index + 1, total));
        if (index === 0) dot.setAttribute('aria-current', 'true');
        dot.addEventListener('click', function () { go(index); restart(show.group); });
        nav.appendChild(dot); dots.push(dot);
      })(k);
      var toggle = doc.createElement('button');
      toggle.type = 'button'; toggle.className = 'slideshow__toggle';
      function paint() {
        toggle.innerHTML = show.paused ? (S.playIcon || '') : (S.pauseIcon || '');
        toggle.setAttribute('aria-label', show.paused ? (S.play || '') : (S.pause || ''));
        root.classList.toggle('is-paused', show.paused);
      }
      toggle.addEventListener('click', function () { show.paused = !show.paused; paint(); restart(show.group); });
      nav.appendChild(toggle);
      paint();
      root.appendChild(nav);
      root.classList.add('has-slides');

      root.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') show.hover = true; });
      root.addEventListener('pointerleave', function () { show.hover = false; });
      root.addEventListener('focusin', function () { show.focus = true; });
      root.addEventListener('focusout', function () { show.focus = false; });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          show.visible = entries[0].isIntersecting;
          if (show.visible) picture(1);                           /* have the second picture ready */
        }, { threshold: 0.35 }).observe(root);
      } else { show.visible = true; picture(1); }

      var name = root.getAttribute('data-slideshow-group');
      var group = name ? byName[name] : null;
      if (!group) {
        group = { members: [], turn: 0, timer: 0, interval: Math.max(2500, parseInt(root.getAttribute('data-slideshow-interval'), 10) || 5000) };
        groups.push(group);
        if (name) byName[name] = group;
      }
      show.group = group;
      group.members.push(show);
      root.slideshow = { show: show, nav: nav, current: function () { return current; } };
    });

    /* Videos: also on a slideshow with a single picture or a drawn cover (no dots there) */
    if (!reduceMotion && 'IntersectionObserver' in window) {
      $all('[data-slideshow][data-video]').forEach(function (root) {
        var id = root.getAttribute('data-video');
        if (!id) return;
        var s = root.slideshow || { show: {}, nav: null, current: function () { return 0; } };
        initVideo(root, s.show, s.nav, id, s.current);
      });
    }

    function initVideo(root, show, nav, videoId, currentIndex) {
      var ORIGIN = 'https://www.youtube-nocookie.com';
      var layer = null, frame = null, ready = false, near = false, muted = true;
      var soundAllowed = root.getAttribute('data-video-sound') !== 'off' && !!nav;   /* "off": always silent */

      function send(func, args) {
        if (frame && frame.contentWindow) frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), ORIGIN);
      }
      function wanted() { return near && currentIndex() === 0 && !doc.hidden && readConsent() === 'granted'; }

      var sound = doc.createElement('button');
      sound.type = 'button'; sound.className = 'slideshow__toggle slideshow__sound'; sound.hidden = true;
      function paintSound() {
        if (!soundAllowed) return;
        sound.innerHTML = muted ? (S.soundOffIcon || '') : (S.soundOnIcon || '');
        sound.setAttribute('aria-label', muted ? (S.soundOn || '') : (S.soundOff || ''));
        sound.setAttribute('aria-pressed', muted ? 'false' : 'true');
      }
      sound.addEventListener('click', function () {
        if (!soundAllowed) return;
        muted = !muted; send(muted ? 'mute' : 'unMute'); paintSound();
      });
      paintSound();
      if (soundAllowed) nav.appendChild(sound);

      function build() {
        layer = doc.createElement('div');
        layer.className = 'slideshow__video';
        frame = doc.createElement('iframe');
        frame.src = ORIGIN + '/embed/' + encodeURIComponent(videoId) +
          '?enablejsapi=1&mute=1&controls=0&disablekb=1&fs=0&iv_load_policy=3&cc_load_policy=0&modestbranding=1&playsinline=1&rel=0' +
          '&loop=1&playlist=' + encodeURIComponent(videoId) + '&origin=' + encodeURIComponent(window.location.origin);
        frame.title = root.getAttribute('data-video-title') || '';
        frame.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
        frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        frame.setAttribute('tabindex', '-1');
        frame.addEventListener('load', function () {
          frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: videoId }), ORIGIN);
        });
        layer.appendChild(frame);
        var holder = $('.slideshow__slides', root);
        root.insertBefore(layer, nav || (holder ? holder.nextSibling : null));
      }
      window.addEventListener('message', function (e) {
        if (!frame || e.source !== frame.contentWindow || e.origin !== ORIGIN) return;
        var data; try { data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (err) { return; }
        if (!data) return;
        if (!ready) { ready = true; update(); }
        var state = data.info && typeof data.info.playerState === 'number' ? data.info.playerState : null;
        if (state !== null) root.classList.toggle('is-video-playing', state === 1 && wanted());
        if (state === 1) { send('unloadModule', ['captions']); send('unloadModule', ['cc']); }   /* captions load with playback */
      });

      function update() {
        var want = wanted();
        show.video = want;                                        /* the pictures wait while the video plays */
        sound.hidden = !want || !soundAllowed;
        if (!want) root.classList.remove('is-video-playing');
        if (want && !layer) build();
        if (!ready) return;
        if (want) {
          send(muted || !soundAllowed ? 'mute' : 'unMute');
          send('unloadModule', ['captions']);                      /* no subtitles over the picture */
          send('unloadModule', ['cc']);
          send('playVideo');
        } else send('pauseVideo');
      }
      show.onChange = update;

      /* "shortly before": the area counts as reached a little before it enters the window */
      new IntersectionObserver(function (entries) {
        near = entries[0].isIntersecting;
        update();
      }, { rootMargin: '15% 0px 15% 0px', threshold: 0 }).observe(root);
      doc.addEventListener('visibilitychange', update);
      /* cookies accepted on this page: the banner does not reload it */
      doc.addEventListener('click', function (e) {
        if (e.target && e.target.closest && e.target.closest('.consent__accept')) window.setTimeout(update, 0);
      });
    }

    function tick(group) {
      if (doc.hidden) return;
      var n = group.members.length;
      for (var k = 0; k < n; k++) {
        var at = (group.turn + k) % n, m = group.members[at];
        if (m.paused || m.hover || m.focus || !m.visible || m.video) continue;
        m.next();
        group.turn = (at + 1) % n;
        return;
      }
    }
    function restart(group) {
      window.clearInterval(group.timer);
      group.timer = window.setInterval(function () { tick(group); }, group.interval);
    }
    groups.forEach(restart);
  }

  /* The project inquiry form sends nothing to a server. On "submit" it writes the entries into
     a prepared e-mail and opens the visitor's own mail program; the visitor sends it there. */
  function initQuoteForm() {
    $all('form[data-quote-form]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var addr = form.getAttribute('data-u') + '@' + form.getAttribute('data-d');
        var lines = [];
        $all('label', form).forEach(function (label) {
          var field = $('input, select, textarea', label);
          var name = $('span', label);
          var value = field ? String(field.value || '').trim() : '';
          if (!name || !value) return;
          lines.push(name.textContent.trim() + ':' + (field.tagName === 'TEXTAREA' ? '\n' : ' ') + value);
        });
        var link = doc.createElement('a');
        link.href = 'mailto:' + addr +
          '?subject=' + encodeURIComponent(form.getAttribute('data-subject') || '') +
          '&body=' + encodeURIComponent(lines.join('\n'));
        link.hidden = true;
        form.appendChild(link);
        link.click();
        form.removeChild(link);
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Business area: the icons of the service cards and the two collaboration sketches
        play a short animation when their card comes into view and again when the pointer
        enters the card. The motion itself is in the stylesheet (".is-live"). Skipped with
        "prefers-reduced-motion".
     ------------------------------------------------------------------------ */
  function initIconMotion() {
    if (reduceMotion) return;
    /* service icons move for as long as their card is in view (and rest while it is not) */
    var services = $all('.service');
    if (services.length && 'IntersectionObserver' in window) {
      var inView = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { e.target.classList.toggle('is-live', e.isIntersecting); });
      }, { threshold: 0.25 });
      services.forEach(function (card) { inView.observe(card); });
    } else services.forEach(function (card) { card.classList.add('is-live'); });

    /* the two collaboration sketches play once when they come into view and again on hover */
    var models = $all('.model');
    function play(card) {
      card.classList.remove('is-live');
      void card.offsetWidth;                       /* restart the animation */
      card.classList.add('is-live');
    }
    if ('IntersectionObserver' in window) {
      var seen = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          play(e.target);
          seen.unobserve(e.target);
        });
      }, { threshold: 0.6 });
      models.forEach(function (card) { seen.observe(card); });
    }
    models.forEach(function (card) {
      card.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') play(card); });
    });
  }

  /* Offer switch in the business hero: two texts (consulting, complete projects) take turns.
       <div class="offer" data-offer data-offer-interval="8000">
         <div class="offer__tabs" role="tablist" hidden><button class="offer__tab" role="tab" aria-controls="…">…</button>…</div>
         <div class="offer__panels"><p class="offer__panel" id="…">…</p>…</div>
       </div>
     Without this script both texts simply stand below each other. The bar under the active tab
     shows how long its text stays; when it has run out, the next text comes. The change waits
     while the pointer or the keyboard focus is on the block, and with "reduce motion" the texts
     only change on a click. */
  function initOffers() {
    $all('[data-offer]').forEach(function (root) {
      var tabs = $all('.offer__tab', root), list = $('.offer__tabs', root);
      var panels = tabs.map(function (tab) { return doc.getElementById(tab.getAttribute('aria-controls')); });
      if (tabs.length < 2 || panels.indexOf(null) !== -1) return;
      /* optional: one headline per tab (business hero) */
      var titles = $all('.offer__title', root);
      if (titles.length !== tabs.length) titles = [];
      var current = -1;
      root.style.setProperty('--offer-ms', (Math.max(4000, parseInt(root.getAttribute('data-offer-interval'), 10) || 8000)) + 'ms');
      function show(i, focus) {
        i = (i % tabs.length + tabs.length) % tabs.length;
        tabs.forEach(function (tab, k) {
          var on = k === i;
          tab.setAttribute('aria-selected', on ? 'true' : 'false');
          tab.tabIndex = on ? 0 : -1;
          panels[k].classList.toggle('is-active', on);
          panels[k].setAttribute('aria-hidden', on ? 'false' : 'true');
          if (titles.length) { titles[k].classList.toggle('is-active', on); titles[k].setAttribute('aria-hidden', on ? 'false' : 'true'); }
          if (on && k === current) {                      /* restart the bar of the same tab */
            tab.classList.remove('is-running'); void tab.offsetWidth;
          }
          tab.classList.toggle('is-running', on);
        });
        current = i;
        if (focus) tabs[i].focus();
      }
      panels.forEach(function (panel, k) { panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', tabs[k].id); });
      tabs.forEach(function (tab, k) {
        tab.addEventListener('click', function () { show(k); });
        tab.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(k + 1, true); }
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(k - 1, true); }
        });
        /* the bar under the tab is a CSS animation; when it ends, the next text is due */
        tab.addEventListener('animationend', function (e) { if (e.animationName === 'offer-progress' && k === current) show(k + 1); });
      });
      function pause(on) { root.classList.toggle('is-paused', on); }
      root.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') pause(true); });
      root.addEventListener('pointerleave', function () { if (!root.contains(doc.activeElement)) pause(false); });
      root.addEventListener('focusin', function () { pause(true); });
      root.addEventListener('focusout', function () { pause(false); });
      if (reduceMotion) root.classList.add('is-static');
      list.hidden = false;
      root.classList.add('is-ready');
      show(0);
    });
  }

  function init() {
    initLangSwitch();
    initConsent();
    initNav();
    initSubnav();
    initBranchMemory();
    initYear();
    initMail();
    initTabs();
    initDialogs();
    initRecruitment();
    initReleaseStatus();
    initSteamUtm();
    initCreators();
    initCarousels();
    initSlideshows();
    initOffers();
    initQuoteForm();
    initIconMotion();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
