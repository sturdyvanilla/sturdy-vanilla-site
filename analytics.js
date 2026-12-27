/* Sturdy Vanilla: visit counting, only with the visitor's agreement (UK PECR and UK GDPR).
   Nothing is requested from Google and no cookie is set until "Yes" is pressed.
   What this collects is described in privacy.html: change them together. */
(function () {
  'use strict';

  var GA_ID = '';                              /* the G-... measurement ID. Public, not a secret. Empty = everything off */
  var HOST = 'sturdyvanilla.com';              /* previews, local tests and the GitHub Pages copy are never counted */
  var KEY = 'sv-analytics-choice';
  var ASK_AGAIN_MS = 182 * 24 * 60 * 60 * 1000; /* six months */
  var COOKIE_SECONDS = 395 * 24 * 60 * 60;      /* 13 months */

  if (!GA_ID || location.hostname !== HOST) return;

  var started = false;
  var bar = null;
  var opener = null;

  function readChoice() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (c && (c.v === 'yes' || c.v === 'no') && Date.now() - c.t < ASK_AGAIN_MS) return c.v;
    } catch (e) { /* storage blocked or unreadable: treat as not answered */ }
    return null;
  }
  function saveChoice(v) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) { /* asked again next visit */ }
  }

  /* ---- Google Analytics ---- */
  function gtag() { window.dataLayer.push(arguments); }

  function start() {
    window['ga-disable-' + GA_ID] = false;
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', GA_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: COOKIE_SECONDS
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  function stop() {
    window['ga-disable-' + GA_ID] = true;      /* Google's own off switch, for the rest of this page view */
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga(_|$)/.test(name)) return;
      ['', '; domain=' + HOST, '; domain=.' + HOST].forEach(function (d) {
        document.cookie = name + '=; path=/; max-age=0' + d;
      });
    });
  }

  /* ---- click events. The Shop buttons are what the site is for. ---- */
  function placeOf(a) {
    if (a.closest('dialog')) return 'dialog';
    var section = a.closest('section[id]');
    return section ? section.id : 'page';
  }
  function track(e) {
    if (!started || readChoice() === 'no') return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var name = null, params = { link_place: placeOf(a), link_text: a.textContent.trim().slice(0, 100) };
    if (a.hostname === 'shop.tiktok.com') name = 'shop_click';
    else if (/(^|\.)tiktok\.com$/.test(a.hostname)) name = 'tiktok_profile_click';
    else if (a.protocol === 'mailto:') { name = 'contact_click'; params.method = 'email'; }
    else if (a.hostname === 'wa.me') { name = 'contact_click'; params.method = 'whatsapp'; }
    if (!name) return;
    params.transport_type = 'beacon';          /* survives leaving the page */
    gtag('event', name, params);
  }

  /* ---- the question ---- */
  function ask() {
    if (!bar) {
      bar = document.createElement('section');
      bar.className = 'consent';
      bar.setAttribute('aria-label', 'Cookie choices');
      bar.innerHTML =
        '<p>Can we count your visit? Google Analytics uses cookies to show us which pages and buttons get used. ' +
        'It stays off unless you say yes. <a href="privacy.html">Privacy</a></p>' +
        '<div class="consent__buttons">' +
        '<button type="button" data-answer="yes">Yes, that\'s fine</button>' +
        '<button type="button" data-answer="no">No, thanks</button></div>';
      bar.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-answer]');
        if (!b) return;
        var v = b.getAttribute('data-answer');
        saveChoice(v);
        if (v === 'yes') start(); else stop();
        bar.hidden = true;
        if (opener && opener.focus) opener.focus();
        opener = null;
      });
    }
    bar.hidden = false;
    document.body.appendChild(bar);
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('[data-consent-open]');
    if (!link) { track(e); return; }
    e.preventDefault();
    var dlg = link.closest('dialog');          /* an open dialog would cover the question */
    if (dlg && dlg.open) dlg.close();
    opener = dlg ? null : link;
    ask();
    bar.querySelector('button').focus();
  }, true);
  document.addEventListener('auxclick', track, true);   /* middle-click opens the Shop in a new tab */

  Array.prototype.forEach.call(document.querySelectorAll('[data-consent-only]'), function (el) { el.hidden = false; });

  var choice = readChoice();
  if (choice === 'yes') start();
  else if (choice === null) ask();
})();
