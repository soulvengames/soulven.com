#!/usr/bin/env node
/* ==========================================================================
   Soulven website build

   Reads   content/site.json   all texts, images and links (English + German)
           templates/*.html    the HTML structure of each page body
   Writes  the finished pages: English to the site root, German to /de/

   Usage:  node build.mjs            (needs Node.js 18 or newer, no packages)
           node build.mjs --check    builds in memory and reports problems only

   The generated *.html pages are what visitors and search engines receive.
   Do not edit them by hand: change content/site.json or a template instead
   and run this script again.
   ========================================================================== */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.SOULVEN_OUT || ROOT;
const CHECK_ONLY = process.argv.includes('--check');
const content = JSON.parse(readFileSync(join(ROOT, 'content/site.json'), 'utf8'));
const { site, links, images, mail, shared, pages } = content;
const LANGS = Object.keys(site.languages);
const problems = [];

/* --------------------------------------------------------------------------
   Technical page settings (layout, colours, scripts). Texts live in site.json.
   -------------------------------------------------------------------------- */
const PAGES = {
  home:       { path: 'index.html', layout: 'gateway', scripts: ['wireframe.js', 'ambient.js'] },
  industrial: { path: 'industrial/index.html', theme: 'industrial', branch: 'industrial', subnav: 'industrial', scripts: ['wireframe.js'] },
  games:      { path: 'games/index.html', theme: 'games', branch: 'games', subnav: 'games', socialDock: true, scripts: ['ambient.js'] },
  company:    { path: 'company/index.html', theme: 'industrial' },
  careers:    { path: 'careers/index.html', theme: 'industrial' },
  creators:   { path: 'creators.html', theme: 'games', branch: 'games', socialDock: true },
  join:       { path: 'join/index.html', theme: 'games', branch: 'games', socialDock: true, robots: 'noindex' },
  discord:    { path: 'discord.html', theme: 'games', branch: 'games', robots: 'noindex, nofollow', consentPrompt: false, quietQuest: true },
  privacy:    { path: 'privacy.html', theme: 'industrial', robots: 'noindex, nofollow', consentPrompt: false, quietQuest: true },
  terms:      { path: 'terms.html', theme: 'industrial', robots: 'noindex, nofollow', consentPrompt: false, quietQuest: true },
  imprint:    { path: 'imprint.html', theme: 'industrial', robots: 'noindex, nofollow', consentPrompt: false, quietQuest: true },
  notFound:   { path: '404.html', theme: 'games', robots: 'noindex', consentPrompt: false, absolutePaths: true, quietQuest: true },
};
/* Optional extras that can be switched off in content/site.json ("site.features"). */
const FEATURES = { quest: true, rememberBranch: true, ...(site.features ?? {}) };
const GERMAN_TIME_ZONES = ['Europe/Berlin', 'Europe/Busingen', 'Europe/Vienna', 'Europe/Zurich', 'Europe/Vaduz'];

/* --------------------------------------------------------------------------
   Small helpers
   -------------------------------------------------------------------------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => esc(s).replace(/"/g, '&quot;');
const pretty = (path) => path.replace(/index\.html$/, '');

/** Picks the language of a text. A plain string is the same in every language. */
function pick(value, lang) {
  if (value && typeof value === 'object' && !Array.isArray(value) && ('en' in value || 'de' in value)) {
    return value[lang] ?? value[site.defaultLanguage];
  }
  return value;
}
const lines = (value) => (Array.isArray(value) ? value.join('\n') : value);

function lookup(key, scope, where) {
  let node;
  let parts;
  if (key === '.') return scope;
  if (key.startsWith('.')) { node = scope; parts = key.slice(1).split('.'); }
  else { node = content; parts = key.split('.'); }
  for (const part of parts) {
    if (node === undefined || node === null) break;
    node = node[part];
  }
  if (node === undefined || node === null) problems.push(`Missing text "${key}" (${where})`);
  return node;
}

/* --------------------------------------------------------------------------
   One page in one language
   -------------------------------------------------------------------------- */
class Page {
  constructor(key, lang) {
    this.key = key;
    this.lang = lang;
    this.cfg = PAGES[key];
    this.folder = site.languages[lang].folder;
    this.outPath = this.folder + this.cfg.path;
    const depth = this.outPath.split('/').length - 1;
    this.root = this.cfg.absolutePaths ? '/' : '../'.repeat(depth);          // site root (assets, images)
    this.langRoot = this.root + this.folder;                                  // root of this language's pages
    const other = LANGS.find((l) => l !== lang);
    this.otherLangUrl = (this.root + site.languages[other].folder + pretty(this.cfg.path)) || './';
    this.where = `${key} / ${lang}`;
  }

  text(value) { return lines(pick(value, this.lang)); }

  /** page:careers#calls | link:steam.absinth | mail:pressInquiry | #anchor | https://... */
  href(ref) {
    if (ref.startsWith('#') || /^https?:/.test(ref)) return ref;
    const [kind, rest] = [ref.slice(0, ref.indexOf(':')), ref.slice(ref.indexOf(':') + 1)];
    if (kind === 'page') {
      const [name, anchor] = rest.split('#');
      if (!PAGES[name]) { problems.push(`Unknown page "${name}" (${this.where})`); return '#'; }
      const path = pretty(PAGES[name].path) || 'index.html';
      return this.langRoot + path + (anchor ? '#' + anchor : '');
    }
    if (kind === 'link') {
      const url = rest.split('.').reduce((n, p) => (n ? n[p] : undefined), links);
      if (typeof url !== 'string') { problems.push(`Unknown link "${rest}" (${this.where})`); return '#'; }
      return url;
    }
    if (kind === 'mail') {
      const tpl = mail.templates[rest];
      if (!tpl) { problems.push(`Unknown mail template "${rest}" (${this.where})`); return '#'; }
      let url = `mailto:${mail.address}?subject=${encodeURIComponent(this.text(tpl.subject))}`;
      if (tpl.body) url += `&body=${encodeURIComponent(this.text(tpl.body))}`;
      return url;
    }
    problems.push(`Unknown reference "${ref}" (${this.where})`);
    return '#';
  }
  isExternal(ref) { return ref.startsWith('link:') || /^https?:/.test(ref); }

  emailLink() {
    const [user, domain] = site.email.split('@');
    return `<a class="js-mail" data-u="${user}" data-d="${domain}" data-show href="${this.href('page:imprint')}">${esc(shared.emailButton.withoutJavaScript)}</a>`;
  }
  emailRevealButton() {
    const [user, domain] = site.email.split('@');
    return `<button class="reveal-mail" type="button" data-reveal-mail data-u="${user}" data-d="${domain}">${esc(this.text(shared.emailButton.show))}</button><span aria-live="polite"></span>`;
  }
  callSpan(key) {
    return `<span data-recruitment="${key}">${esc(this.text(shared.careers.callFallback[key] ?? ''))}</span>`;
  }

  /** Text with the light formatting described in site.json ("_about"). */
  inline(value) {
    let s = esc(this.text(value) ?? '');
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, ref) => {
      const extra = this.isExternal(ref) ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${escAttr(this.href(ref))}"${extra}>${label}</a>`;
    });
    s = s.replace(/\*\*(.+?)\*\*/gs, '<strong>$1</strong>');
    s = s.replace(/==(.+?)==/gs, '<span class="accent-red">$1</span>');
    s = s.replace(/\{email:reveal\}/g, () => this.emailRevealButton());
    s = s.replace(/\{email\}/g, () => this.emailLink());
    s = s.replace(/\{call:([\w-]+)\}/g, (_, key) => this.callSpan(key));
    s = s.replace(/\{today\}/g, '<span id="pp-last-updated" data-today></span>');
    return s.replace(/\n/g, '<br>\n');
  }
  plain(value) {
    const v = pick(value, this.lang);
    return escAttr(Array.isArray(v) ? v.join('|') : v ?? '');
  }

  image(key, extra = '') {
    const img = images[key];
    if (!img) { problems.push(`Unknown image "${key}" (${this.where})`); return ''; }
    return `<img src="${this.root}${img.file}" width="${img.width}" height="${img.height}" alt="${this.plain(img.alt ?? '')}"${extra}>`;
  }

  /** Long-form content: legal texts and job details. */
  document(doc, headingTag) {
    const sub = headingTag === 'h2' ? 'h3' : 'h4';
    const block = (b) => {
      if (b.paragraph !== undefined) return `<p>${this.inline(b.paragraph)}</p>`;
      if (b.note !== undefined) return `<p class="planning-note">${this.inline(b.note)}</p>`;
      if (b.applicationCallBox) return `<p class="modal-call-note">${this.inline(shared.careers.applicationCallBox)}</p>`;
      if (b.subheading !== undefined) return `<${sub}>${this.inline(b.subheading)}</${sub}>`;
      if (b.address !== undefined) return `<address>${this.inline(b.address)}</address>`;
      if (b.list !== undefined) {
        const cls = b.style === 'rules' ? ' class="rules-list"' : '';
        return `<ul${cls}>\n${b.list.map((i) => `<li>${this.inline(i)}</li>`).join('\n')}\n</ul>`;
      }
      if (b.table !== undefined) {
        const head = b.table.columns.map((c) => `<th>${this.inline(c)}</th>`).join('');
        const rows = b.table.rows.map((r) => `<tr>${r.map((c) => `<td>${this.inline(c)}</td>`).join('')}</tr>`).join('\n');
        return `<div class="table-scroll">\n<table>\n<thead><tr>${head}</tr></thead>\n<tbody>\n${rows}\n</tbody>\n</table>\n</div>`;
      }
      problems.push(`Unknown content block ${JSON.stringify(Object.keys(b))} (${this.where})`);
      return '';
    };
    const out = [];
    if (doc.title !== undefined) out.push(`<h1>${this.inline(doc.title)}</h1>`);
    if (doc.subtitle !== undefined) out.push(`<p class="muted">${this.inline(doc.subtitle)}</p>`);
    (doc.intro ?? []).forEach((b) => out.push(block(b)));
    for (const section of doc.sections ?? []) {
      out.push(`\n<${headingTag}>${this.inline(section.heading)}</${headingTag}>`);
      section.content.forEach((b) => out.push(block(b)));
    }
    return out.join('\n');
  }

  /** Fills a template: {{t key}} {{a key}} {{href ref}} {{image key}} {{#each key}}...{{/each}} ... */
  render(template, scope) {
    let out = '';
    let rest = template;
    for (;;) {
      const start = rest.indexOf('{{#each ');
      if (start === -1) break;
      const headEnd = rest.indexOf('}}', start);
      const key = rest.slice(start + 8, headEnd).trim();
      let depth = 1;
      let pos = headEnd + 2;
      let bodyEnd = -1;
      while (depth > 0) {
        const nextOpen = rest.indexOf('{{#each ', pos);
        const nextClose = rest.indexOf('{{/each}}', pos);
        if (nextClose === -1) throw new Error(`Template ${this.key}: {{#each ${key}}} is never closed`);
        if (nextOpen !== -1 && nextOpen < nextClose) { depth += 1; pos = nextOpen + 8; }
        else { depth -= 1; bodyEnd = nextClose; pos = nextClose + 9; }
      }
      const body = rest.slice(headEnd + 2, bodyEnd);
      const list = lookup(key, scope, this.where) ?? [];
      out += this.tags(rest.slice(0, start), scope) + list.map((entry) => this.render(body, entry)).join('');
      rest = rest.slice(bodyEnd + 9);
    }
    return out + this.tags(rest, scope);
  }

  tags(template, scope) {
    return template.replace(/\{\{(\w+)\s*([^}]*)\}\}/g, (whole, name, arg) => {
      arg = arg.trim();
      switch (name) {
        case 't': return this.inline(lookup(arg, scope, this.where));
        case 'a': return this.plain(lookup(arg, scope, this.where));
        case 'first': return esc((pick(lookup(arg, scope, this.where), this.lang) ?? [''])[0]);
        case 'href': return escAttr(this.href(arg));
        case 'image': { const [key, extra] = arg.split('|'); return this.image(key.trim(), extra ? ' ' + extra.trim() : ''); }
        case 'imageUrl': return images[arg] ? this.root + images[arg].file : (problems.push(`Unknown image "${arg}" (${this.where})`), '');
        case 'email': return this.emailLink();
        case 'callFallback': return esc(this.text(shared.careers.callFallback[arg] ?? ''));
        case 'document': { const [key, tag] = arg.split(/\s+/); return this.document(lookup(key, scope, this.where) ?? {}, tag || 'h2'); }
        default: problems.push(`Unknown template tag ${whole} (${this.where})`); return whole;
      }
    });
  }

  /* ---- page frame -------------------------------------------------------- */
  uiTexts() {
    const d = shared.dynamicTexts;
    const c = shared.consentBanner;
    const after = pages.creators.afterLaunch;
    const t = (v) => this.text(v);
    const q = shared.quest;
    const quest = !FEATURES.quest || !q ? undefined : {
      icon: images.questIcon ? this.root + images.questIcon.file : undefined,
      name: t(q.name), invitation: t(q.invitation.text), start: t(q.invitation.start), dismiss: t(q.invitation.dismiss),
      show: t(q.panel.show), hide: t(q.panel.hide), progress: t(q.panel.progress), levelLabel: t(q.panel.levelLabel),
      levels: q.panel.levels.map(t), missionComplete: t(q.panel.missionComplete), restart: t(q.panel.restart), end: t(q.panel.end),
      missions: Object.fromEntries(Object.entries(q.missions).map(([id, m]) => [id, { title: t(m.title), hint: t(m.hint) }])),
      complete: { title: t(q.complete.title), text: t(q.complete.text), button: t(q.complete.button.label), href: this.href(q.complete.button.to) },
      ghostLabel: t(q.hiddenGhostLabel),
    };
    return {
      quest,
      consentLabel: t(c.label), consentText: t(c.text) + ' ', privacy: t(c.privacyLink), decline: t(c.decline), accept: t(c.accept),
      months: pick(d.monthsShort, this.lang), fullMonths: pick(d.months, this.lang), daySuffix: t(d.dayOfMonthSuffix),
      released: t(d.releaseStatus.released), inDev: t(d.releaseStatus.inDevelopment),
      copied: t(d.linkCopied), formTitle: t(d.creatorFormTitle), formUrl: links.creatorProgram.applicationForm,
      creator: {
        eyebrow: this.inline(after.eyebrow), title: this.inline(after.title), lead: this.inline(after.lead), copy: this.inline(after.text),
        label: this.inline(after.card.label), cardTitle: this.inline(after.card.title), cardCopy: this.inline(after.card.text), link: this.inline(after.card.button),
      },
    };
  }

  head(extra = '') {
    const meta = pages[this.key].meta;
    const title = esc(this.text(meta.title));
    const desc = escAttr(this.text(meta.description));
    const { robots } = this.cfg;
    const urlOf = (lang) => site.baseUrl + site.languages[lang].folder + pretty(this.cfg.path);
    let seo = '';
    if (robots) seo += `<meta name="robots" content="${robots}">\n`;
    else {
      seo += `<link rel="canonical" href="${urlOf(this.lang)}">\n`;
      for (const l of LANGS) seo += `<link rel="alternate" hreflang="${l}" href="${urlOf(l)}">\n`;
      seo += `<link rel="alternate" hreflang="x-default" href="${urlOf(site.defaultLanguage)}">\n`;
    }
    /* Link previews (Teams, LinkedIn, WhatsApp, Slack ...) on every page except the error page. */
    if (this.key !== 'notFound') {
      const preview = images.socialPreview;
      seo += `<meta property="og:type" content="website">\n<meta property="og:site_name" content="${site.name}">\n`;
      seo += `<meta property="og:locale" content="${this.lang === 'de' ? 'de_DE' : 'en_US'}">\n`;
      seo += `<meta property="og:title" content="${escAttr(this.text(meta.title))}">\n<meta property="og:description" content="${desc}">\n`;
      seo += `<meta property="og:url" content="${urlOf(this.lang)}">\n<meta property="og:image" content="${site.baseUrl}${preview.file}">\n`;
      if (preview.width && preview.height) seo += `<meta property="og:image:width" content="${preview.width}">\n<meta property="og:image:height" content="${preview.height}">\n`;
      if (preview.alt) seo += `<meta property="og:image:alt" content="${escAttr(this.text(preview.alt))}">\n`;
      seo += `<meta name="twitter:card" content="summary_large_image">\n`;
    }
    const detect = this.lang === site.defaultLanguage && this.key !== 'notFound' ? languageDetection(this.otherLangUrl) : '';
    const ui = JSON.stringify(this.uiTexts()).replace(/</g, '\\u003c');
    const structured = this.key === 'home' ? `<script type="application/ld+json">${JSON.stringify(this.structuredData()).replace(/</g, '\\u003c')}</script>\n` : '';
    return `<!DOCTYPE html>
<html lang="${this.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${extra}${detect}<meta name="description" content="${desc}">
<meta name="author" content="${site.company}">
${seo}<link rel="icon" href="${this.root}${images.favicon.file}" type="image/x-icon">
<link rel="apple-touch-icon" href="${this.root}${images.appleTouchIcon.file}">
<link rel="preload" href="${this.root}assets/fonts/hanken-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${this.root}css/font-awesome.min.css">
<link rel="stylesheet" href="${this.root}assets/css/soulven.css">
${CONSENT_DEFAULT}
<script type="application/json" id="soulven-ui">${ui}</script>
${structured}</head>
`;
  }

  /** Facts about the company in the format search engines read (schema.org). Start page only. */
  structuredData() {
    const home = site.baseUrl + this.folder;
    const social = Object.values(links.social);
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': site.baseUrl + '#organization',
          name: site.name,
          legalName: site.company,
          url: site.baseUrl,
          logo: site.baseUrl + images.searchLogo.file,
          email: site.email,
          address: {
            '@type': 'PostalAddress',
            streetAddress: site.address.street,
            postalCode: site.address.postalCode,
            addressLocality: site.address.city,
            addressCountry: site.address.countryCode,
          },
          sameAs: [...social, links.discordInvite],
        },
        {
          '@type': 'WebSite',
          '@id': home + '#website',
          url: home,
          name: site.name,
          description: this.text(pages.home.meta.description),
          inLanguage: this.lang,
          publisher: { '@id': site.baseUrl + '#organization' },
        },
      ],
    };
  }

  languageSwitch() {
    const link = (l) => {
      const current = l === this.lang;
      const info = site.languages[l];
      return `<a href="${current ? '#' : this.otherLangUrl}" lang="${l}" hreflang="${l}" data-set-lang="${l}"${current ? ' aria-current="true"' : ''} title="${info.name}">${info.label}</a>`;
    };
    return `<div class="lang-switch" role="group" aria-label="${escAttr(this.text(shared.languageSwitch.label))}">${LANGS.map(link).join('')}</div>`;
  }

  navLink(item) {
    const ext = this.isExternal(item.to) ? ' target="_blank" rel="noopener"' : '';
    const current = item.to === 'page:' + this.key ? ' aria-current="page"' : '';
    return `<a href="${escAttr(this.href(item.to))}"${ext}${current}>${esc(this.text(item.label))}</a>`;
  }

  logo() { return this.image('logo'); }

  /**
   * Two levels of navigation:
   *   top bar  = the whole site (logo, Industrial/Games, Company, Careers, language)
   *   sub bar  = sections of the page you are on (only on the Industrial and Games pages)
   */
  header() {
    const h = shared.header;
    let items = shared.navigation.site.items.map((i) => `<li>${this.navLink(i)}</li>\n`).join('');
    items += `<li class="nav-lang">${this.languageSwitch()}</li>\n`;
    const cur = (b) => (this.cfg.branch === b ? ' aria-current="true"' : '') + (FEATURES.rememberBranch ? ` data-set-branch="${b}"` : '');
    return `<a class="skip-link" href="#main">${esc(this.text(shared.skipLink))}</a>
<header class="site-header">
<div class="wrap site-header__bar">
<a class="site-logo" href="${this.href(this.logoTarget())}" aria-label="${this.logoLabel()}">${this.logo()}</a>
<div class="branch-switch" role="group" aria-label="${this.plain(h.branchSwitchLabel)}">
<a href="${this.href('page:industrial')}"${cur('industrial')}>${esc(this.text(h.branches.industrial))}</a><a href="${this.href('page:games')}"${cur('games')}>${esc(this.text(h.branches.games))}</a>
</div>
<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="${this.plain(h.menuButton)}"><i class="fa fa-bars" aria-hidden="true"></i></button>
<nav class="site-nav" id="site-nav" aria-label="${this.plain(h.navigationLabel)}">
<ul>
${items}</ul>
</nav>
</div>
</header>
${this.subnav()}`;
  }

  /** Inside Industrial or Games the logo leads to that area's main page, elsewhere to the start page. */
  logoTarget() {
    return this.cfg.branch ? `page:${this.cfg.branch}` : 'page:home';
  }

  logoLabel() {
    const h = shared.header;
    return this.plain(this.cfg.branch ? h.logoLabelInBranch[this.cfg.branch] : h.logoLabel);
  }

  subnav() {
    if (!this.cfg.subnav) return '';
    const all = shared.navigation.onThisPage;
    const nav = all[this.cfg.subnav];
    const label = this.text(all.label);
    const links = nav.items.map((i) => `<li>${this.navLink(i)}</li>`).join('\n');
    let side = (nav.otherPages ?? []).map((i) => this.navLink(i).replace('<a ', '<a class="subnav__page" ')).join('\n');
    if (nav.button) side += (side ? '\n' : '') + this.navLink(nav.button).replace('<a ', '<a class="subnav__cta" ');
    return `<nav class="subnav" aria-label="${escAttr(label)}: ${escAttr(this.text(nav.title))}">
<div class="wrap subnav__bar">
<span class="subnav__label" aria-hidden="true">${esc(label)}</span>
<ul class="subnav__links">
${links}
</ul>
${side ? `<div class="subnav__side">\n${side}\n</div>\n` : ''}</div>
</nav>
`;
  }

  legalLinks(leaveOut = []) {
    const legal = shared.footer.legal;
    return legal.links.filter((i) => !leaveOut.includes(i.to)).map((i) => `<li>${this.navLink(i)}</li>`).join('\n')
      + `\n<li><button type="button" class="link-button" data-consent-settings>${esc(this.text(legal.cookieSettings))}</button></li>`;
  }

  footer() {
    const f = shared.footer;
    const column = (c) => `<div>\n<h2>${esc(this.text(c.title))}</h2>\n<ul>\n${c.links.map((i) => `<li>${this.navLink(i)}</li>`).join('\n')}\n</ul>\n</div>`;
    return `<footer class="site-footer">
<div class="wrap site-footer__grid">
<div>
<a class="site-footer__logo" href="${this.href(this.logoTarget())}" aria-label="${this.logoLabel()}">${this.logo()}</a>
<address>${this.inline(f.address)}</address>
</div>
${f.columns.map(column).join('\n')}
<div>
<h2>${esc(this.text(f.legal.title))}</h2>
<ul>
${this.legalLinks()}
</ul>
</div>
</div>
<div class="wrap site-footer__bottom">
<p>${esc(this.text(f.copyright))} <span data-year>${new Date().getFullYear()}</span></p>
<p>${esc(this.text(f.location))}</p>
</div>
</footer>
`;
  }

  socialDock() {
    const s = shared.social;
    let out = `<a class="is-primary" target="_blank" rel="noopener" href="${links.discordInvite}" aria-label="${this.plain(s.discordLabel)}"><i class="fa fa-comments" aria-hidden="true"></i></a>`;
    out += `<a href="${escAttr(this.href('mail:generalContact'))}" aria-label="${this.plain(s.emailLabel)}"><i class="fa fa-envelope" aria-hidden="true"></i></a>`;
    for (const [key, net] of Object.entries(s.networks)) {
      const name = this.text(net.name);
      const icon = net.icon ? `<i class="fa ${net.icon}" aria-hidden="true"></i>` : `<span aria-hidden="true">${esc(name[0])}</span>`;
      out += `<a target="_blank" rel="noopener" href="${links.social[key]}" aria-label="${this.plain(s.followLabel)} ${escAttr(name)}">${icon}</a>`;
    }
    return `<div class="social-dock" aria-label="${this.plain(s.label)}">${out}</div>\n`;
  }

  scripts() {
    const list = ['soulven.js', ...(this.cfg.scripts ?? [])];
    if (FEATURES.quest) list.push('quest.js');
    return list.map((s) => `<script src="${this.root}assets/js/${s}" defer></script>\n`).join('');
  }

  /** Attributes on <body> that the stylesheet and the scripts read. */
  bodyAttributes() {
    const { cfg } = this;
    let out = ` data-theme="${cfg.theme ?? 'industrial'}" data-page="${this.key}"`;
    if (cfg.branch) out += ` data-branch="${cfg.branch}"`;
    if (cfg.quietQuest) out += ' data-quest="quiet"';
    if (cfg.consentPrompt === false) out += ' data-consent-prompt="off"';
    return out + ` data-root="${this.root}" data-lang-root="${this.langRoot}"`;
  }

  build() {
    const body = this.render(TEMPLATES[this.key], null);
    if (this.cfg.layout === 'gateway') return this.gateway(body);
    const extra = this.key === 'notFound' && this.lang === site.defaultLanguage ? NOT_FOUND_REDIRECT : '';
    return this.head(extra)
      + `<body${this.cfg.subnav ? ' class="has-subnav"' : ''}${this.bodyAttributes()}>\n`
      + this.header()
      + (this.cfg.socialDock ? this.socialDock() : '')
      + `<main id="main">\n${body}</main>\n`
      + this.footer()
      + this.scripts()
      + '</body>\n</html>\n';
  }

  gateway(body) {
    const nav = shared.navigation.home;
    const f = shared.footer;
    const remembered = FEATURES.rememberBranch ? branchRedirect(this) : '';
    if (FEATURES.rememberBranch) body = body.replace(/<a class="door door--(industrial|games)"/g, '<a class="door door--$1" data-set-branch="$1"');
    return this.head(LEGACY_ANCHORS + remembered)
      + `<body class="gateway-body"${this.bodyAttributes()}>
<a class="skip-link" href="#main">${esc(this.text(shared.skipLink))}</a>
<header class="gateway-top">
<a class="site-logo" href="${this.href('page:home')}" aria-label="${site.name}">${this.logo()}</a>
<nav aria-label="${this.plain(nav.label)}">
<ul>
${nav.items.map((i) => `<li>${this.navLink(i)}</li>`).join('\n')}
<li class="nav-lang">${this.languageSwitch()}</li>
</ul>
</nav>
</header>
<main id="main" class="gateway">
${body}</main>
<footer class="gateway-foot">
<div class="wrap">
<p>${esc(this.text(f.copyright))} <span data-year>${new Date().getFullYear()}</span>, ${esc(this.text(f.homeLocation))}</p>
<ul>
${this.legalLinks(['page:discord'])}
</ul>
</div>
</footer>
${this.scripts()}</body>
</html>
`;
  }
}

/* --------------------------------------------------------------------------
   Inline scripts that must run before the page is shown
   -------------------------------------------------------------------------- */
const CONSENT_DEFAULT = `<script>
  /* Google Consent Mode: everything optional is denied until the visitor accepts. */
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('consent', 'default', {
    'ad_storage': 'denied',
    'ad_user_data': 'denied',
    'ad_personalization': 'denied',
    'analytics_storage': 'denied',
    'functionality_storage': 'granted'
  });
</script>`;

/* German visitors are forwarded from an English page to its German counterpart.
   Decision order: stored choice (set only by clicking EN/DE) > browser language > time zone.
   Everything runs in the browser; no location service and no network request is involved. */
/* Sets the variable "german": the visitor chose German, or has not chosen and uses a German browser or time zone. */
const GERMAN_CHECK = `var stored = null;
      try { stored = window.localStorage.getItem('soulven_lang'); } catch (e) {}
      var german = stored === 'de';
      if (!stored) {
        var lang = (navigator.language || '').toLowerCase();
        var zone = '';
        try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
        german = lang.indexOf('de') === 0 || ${JSON.stringify(GERMAN_TIME_ZONES).replace(/"/g, "'")}.indexOf(zone) !== -1;
      }`;

function languageDetection(germanUrl) {
  return `<script>
  (function () {
    try {
      ${GERMAN_CHECK}
      if (german) window.location.replace('${germanUrl}' + window.location.search + window.location.hash);
    } catch (e) {}
  })();
</script>
`;
}

/* Start page only. Visitors who have already chosen Industrial or Games (by clicking one of the
   two halves, or the Industrial/Games switch in the header) are taken straight to that area.
   The choice is kept in localStorage under "soulven_branch". Opening the start page with
   "?choose" (soulven.com/?choose) always shows the choice again. */
function branchRedirect(page) {
  const english = page.lang === site.defaultLanguage;
  const target = (b) => page.href(`page:${b}`);
  const prefix = english ? `(german ? '${page.otherLangUrl}' : '') + ` : '';
  return `<script>
  (function () {
    try {
      if (/[?&]choose(=|&|$)/.test(window.location.search)) return;
      var branch = window.localStorage.getItem('soulven_branch');
      var targets = { industrial: '${target('industrial')}', games: '${target('games')}' };
      if (!targets.hasOwnProperty(branch)) return;
      ${english ? GERMAN_CHECK : ''}
      window.location.replace(${prefix}targets[branch]);
    } catch (e) {}
  })();
</script>
`;
}

const LEGACY_ANCHORS = `<script>
  /* Old single-page anchors keep working: forward them to the new pages. */
  (function () {
    var map = {
      '#showcases': 'games/#featured', '#games': 'games/#games', '#community': 'games/#community',
      '#about': 'company/', '#careers': 'careers/', '#contact': 'company/#contact'
    };
    var target = map[window.location.hash];
    if (target) window.location.replace(target);
  })();
</script>
`;

/* /404.html is served for every missing URL. German paths or a German preference show /de/404.html. */
const NOT_FOUND_REDIRECT = `<script>
  (function () {
    try {
      var stored = null;
      try { stored = window.localStorage.getItem('soulven_lang'); } catch (e) {}
      var german = window.location.pathname.indexOf('/de/') === 0 && stored !== 'en';
      if (!german && !stored) {
        var lang = (navigator.language || '').toLowerCase();
        var zone = '';
        try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
        german = lang.indexOf('de') === 0 || ${JSON.stringify(GERMAN_TIME_ZONES).replace(/"/g, "'")}.indexOf(zone) !== -1;
      }
      if (stored === 'de') german = true;
      if (german && window.location.pathname !== '/de/404.html') window.location.replace('/de/404.html');
    } catch (e) {}
  })();
</script>
`;

/* --------------------------------------------------------------------------
   Run
   -------------------------------------------------------------------------- */
const TEMPLATES = Object.fromEntries(Object.keys(PAGES).map((key) => [key, readFileSync(join(ROOT, 'templates', key + '.html'), 'utf8')]));

/* Every text pair should exist in every language. */
(function checkLanguages(node, path) {
  if (!node || typeof node !== 'object') return;
  if (!Array.isArray(node) && ('en' in node || 'de' in node)) {
    for (const l of LANGS) if (node[l] === undefined) problems.push(`Missing ${l.toUpperCase()} text at ${path}`);
    return;
  }
  for (const [k, v] of Object.entries(node)) checkLanguages(v, path ? `${path}.${k}` : k);
})(content, '');

/* sitemap.xml lists every page search engines may show, with its English and German address.
   Pages marked "noindex" above (legal texts, Discord rules, join, 404) are left out. */
function sitemap() {
  const urlOf = (key, lang) => site.baseUrl + site.languages[lang].folder + pretty(PAGES[key].path);
  const entries = [];
  for (const key of Object.keys(PAGES)) {
    if (PAGES[key].robots) continue;
    for (const lang of LANGS) {
      const alternates = LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${urlOf(key, l)}"/>`).join('\n');
      entries.push(`  <url>\n    <loc>${urlOf(key, lang)}</loc>\n${alternates}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${urlOf(key, site.defaultLanguage)}"/>\n  </url>`);
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`;
}

/* robots.txt: everything may be crawled except the build sources, and it points to the sitemap. */
const ROBOTS = `User-agent: *
Allow: /
Disallow: /templates/
Disallow: /content/

Sitemap: ${site.baseUrl}sitemap.xml
`;

const built = [];
for (const key of Object.keys(PAGES)) {
  for (const lang of LANGS) {
    const page = new Page(key, lang);
    built.push([page.outPath, page.build()]);
  }
}

if (problems.length) {
  console.error(`\n${new Set(problems).size} problem(s) found. No pages were written:`);
  [...new Set(problems)].forEach((p) => console.error('  - ' + p));
  process.exitCode = 1;
} else {
  if (!CHECK_ONLY) {
    for (const [path, html] of built) {
      const file = join(OUT, path);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, html);
    }
    writeFileSync(join(OUT, 'sitemap.xml'), sitemap());
    writeFileSync(join(OUT, 'robots.txt'), ROBOTS);
  }
  console.log(`${CHECK_ONLY ? 'Checked' : 'Built'} ${built.length} pages (${LANGS.join(', ')}) from content/site.json. No problems found.`);
}
