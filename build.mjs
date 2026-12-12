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
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.SOULVEN_OUT || ROOT;
const CHECK_ONLY = process.argv.includes('--check');
const content = JSON.parse(readFileSync(join(ROOT, 'content/site.json'), 'utf8'));
const { site, links, images, mail, shared, pages } = content;

/* Addresses are written as "name [at] domain" in site.json so that no file of the site holds a harvestable
   address. The build puts them together here; the pages never contain the full address either (see protectMail). */
const plainMail = (value) => String(value || '').replace(/\s*\[at\]\s*/i, '@').trim();
site.email = plainMail(site.email);
mail.address = plainMail(mail.address);
const LANGS = Object.keys(site.languages);
const problems = [];

/* --------------------------------------------------------------------------
   Technical page settings (layout, colours, scripts). Texts live in site.json.
   -------------------------------------------------------------------------- */
const PAGES = {
  home:           { path: 'index.html', theme: 'auto', scripts: ['wireframe.js', 'ambient.js'] },
  business:       { path: 'business/index.html', theme: 'light', branch: 'business', subnav: 'business', scripts: ['wireframe.js'] },
  consumer:       { path: 'consumer/index.html', theme: 'dark', branch: 'consumer', subnav: 'consumer', scripts: ['ambient.js'] },
  gameMyDearEmma: { path: 'consumer/my-dear-emma/index.html', theme: 'dark', branch: 'consumer', scripts: ['ambient.js'], preview: 'myDearEmmaWide' },
  careers:        { path: 'careers/index.html', theme: 'dark' },
  press:          { path: 'press/index.html', theme: 'dark' },
  blog:           { path: 'blog/index.html', theme: 'dark' },
  creators:       { path: 'creators.html', theme: 'dark', branch: 'consumer' },
  join:           { path: 'join/index.html', theme: 'dark', branch: 'consumer', robots: 'noindex' },
  discord:        { path: 'discord.html', theme: 'dark', branch: 'consumer', robots: 'noindex, nofollow', consentPrompt: false, quietQuest: true },
  privacy:        { path: 'privacy.html', theme: 'dark', robots: 'noindex, nofollow', consentPrompt: false, quietQuest: true },
  terms:          { path: 'terms.html', theme: 'dark', robots: 'noindex, nofollow', consentPrompt: false, quietQuest: true },
  imprint:        { path: 'imprint.html', theme: 'dark', robots: 'noindex, nofollow', consentPrompt: false, quietQuest: true },
  notFound:       { path: '404.html', theme: 'dark', robots: 'noindex', consentPrompt: false, absolutePaths: true, quietQuest: true },
};

/* Pages that are created from a list in site.json: one page per job and one per article. */
const both = (value, suffix) => Object.fromEntries(LANGS.map((l) => [l, (typeof value === 'string' ? value : value[l]) + suffix]));
pages.careers.roleList = Object.values(pages.careers.openRoles).filter((r) => r && r.slug);
for (const role of pages.careers.roleList) {
  role.page = `page:job-${role.slug}`;
  PAGES[`job-${role.slug}`] = { path: `careers/${role.slug}/index.html`, theme: 'dark', template: 'job', scope: role,
    meta: { title: both(role.title, ' – Soulven'), description: role.summary } };
}
/* One page per game in "pages.consumer.showcases.items" that has "slug" and "details" (template game.html).
   My Dear Emma keeps its own page (gameMyDearEmma); its entry names that page in "page". */
for (const game of pages.consumer.showcases.items) {
  if (!game.slug || !game.details) continue;
  game.page = `page:game-${game.slug}`;
  PAGES[`game-${game.slug}`] = { path: `consumer/${game.slug}/index.html`, theme: 'dark', branch: 'consumer', template: 'game', scope: game,
    scripts: ['ambient.js'], meta: game.details.meta,
    preview: game.details.backdrop ?? game.details.media?.images?.[0] ?? game.slides?.[0] };
}
for (const article of pages.blog.articles) {
  article.page = `page:article-${article.slug}`;
  PAGES[`article-${article.slug}`] = { path: `blog/${article.slug}/index.html`, theme: 'dark', template: 'article', scope: article,
    preview: article.image, ogType: 'article', published: article.isoDate,
    meta: { title: both(article.title, ' – Soulven Insights'), description: article.excerpt } };
}
for (const article of pages.blog.articles) {
  article.others = pages.blog.articles.filter((a) => a !== article).slice(0, 3)
    .map((a) => ({ title: a.title, excerpt: a.excerpt, category: a.category, date: a.date, page: a.page }));
}

/* Old addresses that lead to the new pages. "anchors" translates old section names on the
   same page; "elsewhere" sends an old section to a page of its own. */
const REDIRECTS = [
  { from: 'consulting/index.html', to: 'business', elsewhere: { '#careers': 'careers' } },
  { from: 'worlds/index.html', to: 'consumer', elsewhere: { '#press': 'press' } },
  { from: 'worlds/my-dear-emma/index.html', to: 'gameMyDearEmma' },
  { from: 'industrial/index.html', to: 'business', anchors: { '#approach': '#engagement' }, elsewhere: { '#careers': 'careers' } },
  { from: 'games/index.html', to: 'consumer', anchors: { '#games': '#showcases' }, elsewhere: { '#press': 'press' } },
  { from: 'company/index.html', to: 'home', anchor: '#manifesto', anchors: { '#contact': '#manifesto' } },
];

/* Links to these hosts stay inside the website: our own addresses and Microsoft Forms, which the
   creator page embeds. Every other http(s) link counts as external (see Page.externalLinks). */
const OWN_HOSTS = [new URL(site.baseUrl).hostname.replace(/^www\./, '')];
const FORM_HOSTS = ['forms.cloud.microsoft', 'forms.office.com', 'forms.microsoft.com'];

/* Optional extras that can be switched off in content/site.json ("site.features"). */
const FEATURES = { quest: true, rememberBranch: false, ...(site.features ?? {}) };
const GERMAN_TIME_ZONES = ['Europe/Berlin', 'Europe/Busingen', 'Europe/Vienna', 'Europe/Zurich', 'Europe/Vaduz'];

/* --------------------------------------------------------------------------
   Small helpers
   -------------------------------------------------------------------------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => esc(s).replace(/"/g, '&quot;');
const pretty = (path) => path.replace(/index\.html$/, '');

/** A Lucide icon from assets/icons as inline SVG (drawn in the current text colour). */
const iconCache = {};
function icon(name, where) {
  if (iconCache[name] === undefined) {
    const file = join(ROOT, 'assets/icons', name + '.svg');
    if (!existsSync(file)) { problems.push(`Unknown icon "${name}" (${where})`); iconCache[name] = ''; }
    else {
      /* Only the shapes are taken from the file; the <svg> element is written here, so comments,
         editor data or other metadata in an icon file never end up in the pages. */
      const shapes = readFileSync(file, 'utf8').match(/<(path|circle|rect|line|polyline|polygon|ellipse)\b[^>]*\/>/g) ?? [];
      if (!shapes.length) problems.push(`Icon "${name}" has no shapes (${where})`);
      /* "icon--name" and pathLength="1" let the stylesheet animate single icons (business area). */
      iconCache[name] = `<svg class="icon icon--${name}" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" `
        + 'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'
        + shapes.map((shape) => shape.replace(/\s+/g, ' ').replace(' />', ' pathLength="1"/>')).join('') + '</svg>';
    }
  }
  return iconCache[name];
}

/** Width and height of a JPEG or PNG file, read from its first bytes (no packages needed).
    Returns null for anything else, for example an AVIF or WebP file that was only renamed to .jpg. */
function imageSize(file) {
  const data = readFileSync(file);
  if (data.length > 24 && data.readUInt32BE(0) === 0x89504e47) return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
  if (data.length > 4 && data[0] === 0xff && data[1] === 0xd8) {
    let at = 2;
    while (at + 9 < data.length) {
      if (data[at] !== 0xff) { at += 1; continue; }
      const marker = data[at + 1];
      if (marker === 0xff) { at += 1; continue; }
      if ((marker >= 0xd0 && marker <= 0xd9) || marker === 0x01) { at += 2; continue; }
      const size = data.readUInt16BE(at + 2);
      /* the "start of frame" blocks carry the picture size */
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { width: data.readUInt16BE(at + 7), height: data.readUInt16BE(at + 5) };
      }
      at += 2 + size;
    }
  }
  return null;
}

/** The pictures of a folder (JPEG and PNG, sorted by file name) with their sizes. A folder that does
    not exist yet simply has no pictures. */
const folderCache = {};
function picturesIn(folder, where) {
  if (folderCache[folder]) return folderCache[folder];
  const dir = join(ROOT, folder);
  const list = [];
  if (existsSync(dir)) {
    const names = readdirSync(dir).filter((n) => /\.(jpe?g|png)$/i.test(n)).sort((x, y) => x.localeCompare(y, 'en', { numeric: true }));
    for (const name of names) {
      const size = imageSize(join(dir, name));
      if (!size) { problems.push(`"${folder}/${name}" is not a real JPEG or PNG file (${where})`); continue; }
      list.push({ file: `${folder.replace(/\/+$/, '')}/${name}`, ...size });
    }
  }
  return (folderCache[folder] = list);
}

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
      /* folders are linked without "index.html"; the start page of the folder we are in is "./" */
      const path = (this.langRoot + pretty(PAGES[name].path)) || './';
      return path + (anchor ? '#' + anchor : '');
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

  /* mailto links leave the build without the address: the link points to the imprint and carries the parts,
     assets/js/soulven.js (initMail) builds the real mailto link in the browser. */
  protectMail(html) {
    const [user, domain] = site.email.split('@');
    return html.replace(/<a\b([^>]*?)\shref="mailto:([^"?]*)(?:\?([^"]*))?"([^>]*)>/g, (all, before, address, query, after) => {
      if (address !== site.email) { problems.push(`Unprotected e-mail address "${address}" (${this.where})`); return all; }
      return `<a${before} href="${this.href('page:imprint')}" data-mail data-u="${user}" data-d="${domain}"${query ? ` data-q="${query}"` : ''}${after}>`;
    });
  }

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
    return this.externalLinks(s.replace(/\n/g, '<br>\n'));
  }

  /** Every link that leaves soulven.com opens in a new tab and is marked: a small icon after its text
      and a hint for screen readers. Microsoft Forms (the creator application) belong to our own pages
      and stay as they are written. Links that are already marked are left alone. */
  externalLinks(html) {
    const hintText = this.text(shared.externalLink.hint);
    const mark = icon('external-link', 'external links').replace('class="icon ', 'class="icon ext-mark ');
    return html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g, (whole, attrs, inner) => {
      const href = attrs.match(/\bhref="(https?:\/\/[^"]+)"/);
      if (!href || /\bdata-ext\b/.test(attrs)) return whole;
      let host;
      try { host = new URL(href[1].replace(/&amp;/g, '&')).hostname.toLowerCase(); } catch { return whole; }
      const within = (list) => list.some((h) => host === h || host.endsWith('.' + h));
      if (within(OWN_HOSTS) || within(FORM_HOSTS)) return whole;
      let a = attrs.replace(/\s+target="[^"]*"/, '').replace(/\s+rel="[^"]*"/, '');
      a = a.replace(/\baria-label="([^"]*)"/, (_, label) => `aria-label="${label} (${escAttr(hintText)})"`);
      const visible = /icon--external-link/.test(inner) ? '' : mark;
      return `<a${a} target="_blank" rel="noopener" data-ext>${inner}${visible}<span class="sr-only"> (${esc(hintText)})</span></a>`;
    });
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

  /** The pictures of a slideshow: "slides" (names from "images") followed by every picture found in
      "slidesFolder". The first picture is written into the page; the others are listed in data-slides
      and only loaded by the script shortly before they are shown. */
  slides(spec) {
    const name = this.text(spec.name ?? spec.title ?? '');
    const list = [];
    for (const key of spec.slides ?? []) {
      const img = images[key];
      if (!img) { problems.push(`Unknown image "${key}" (${this.where})`); continue; }
      const size = img.width && img.height ? img : imageSize(join(ROOT, img.file));
      if (!size) { problems.push(`Image "${key}" needs "width" and "height" (${this.where})`); continue; }
      list.push({ src: this.root + img.file, w: size.width, h: size.height, alt: this.text(img.alt ?? '') });
    }
    if (spec.slidesFolder) {
      const label = this.text(shared.slideshow.screenshotAlt);
      picturesIn(spec.slidesFolder, this.where).forEach((p, i) => {
        list.push({ src: this.root + p.file, w: p.width, h: p.height, alt: label.replace('{name}', name).replace('{n}', i + 1) });
      });
    }
    /* no picture yet: a drawn cover with the name, until pictures are put into the folder */
    if (!list.length) return `<span class="game-cover" aria-hidden="true"><span>${esc(name)}</span></span>`;
    const [first, ...rest] = list;
    const more = rest.length ? ` data-slides="${escAttr(JSON.stringify(rest))}"` : '';
    return `<img class="is-active" src="${first.src}" width="${first.w}" height="${first.h}" alt="${escAttr(first.alt)}" loading="lazy"${more}>`;
  }

  /** Pictures of a game page: "details.media.images" (names from "images") followed by every picture in
      the game's "slidesFolder". Nothing when there are none yet. */
  gallery(game) {
    const figures = [];
    for (const key of game.details?.media?.images ?? []) figures.push(`<figure data-tilt="2">${this.image(key, ' loading="lazy"')}</figure>`);
    if (game.slidesFolder) {
      const label = this.text(shared.slideshow.screenshotAlt);
      const name = this.text(game.name ?? '');
      picturesIn(game.slidesFolder, this.where).forEach((p, i) => {
        const alt = label.replace('{name}', name).replace('{n}', i + 1);
        figures.push(`<figure data-tilt="2"><img src="${this.root}${p.file}" width="${p.width}" height="${p.height}" alt="${escAttr(alt)}" loading="lazy"></figure>`);
      });
    }
    return figures.length ? `<div class="media-grid">\n${figures.join('\n')}\n</div>` : '';
  }

  /** The darkened background picture of a page hero; nothing without a picture. */
  backdrop(key) {
    if (!key) return '';
    if (!images[key]) { problems.push(`Unknown image "${key}" (${this.where})`); return ''; }
    return `<span class="backdrop" aria-hidden="true" style="background-image: url('${this.root}${images[key].file}')"></span>`;
  }

  /** Attributes for a video over the first picture of a slideshow ("video": { "youtubeId", "title" });
      nothing when the entry has no video. The script (initSlideshows) plays it only after consent. */
  videoAttrs(spec) {
    const v = spec.video;
    if (!v) return '';
    if (!/^[A-Za-z0-9_-]{11}$/.test(v.youtubeId ?? '')) { problems.push(`Video needs a valid "youtubeId" (${this.where})`); return ''; }
    const title = this.text(v.title ?? spec.name ?? spec.title ?? '');
    return ` data-video="${v.youtubeId}" data-video-title="${escAttr(title)}"`;
  }

  /** The platforms a game is available for, as a short list with an icon each ("shared.platforms.items"). */
  platforms(keys) {
    const p = shared.platforms;
    const items = (keys ?? []).map((key) => {
      const item = p.items[key];
      if (!item) { problems.push(`Unknown platform "${key}" (${this.where})`); return ''; }
      return `<li>${icon(item.icon, this.where)}${esc(this.text(item.label))}</li>`;
    }).join('');
    return items ? `<ul class="platforms" aria-label="${this.plain(p.label)}">${items}</ul>` : '';
  }

  /** The cover of an article card: its photo ("image" in the article) or, without one, the drawn cover.
      "imageFocus" (left, right, top, bottom) says which part stays visible when the photo is cropped to 16:9. */
  articleCover(article) {
    const badge = `<span class="badge">${this.inline(article.category)}</span>`;
    const img = article.image && images[article.image];
    if (article.image && !img) problems.push(`Unknown image "${article.image}" (${this.where})`);
    if (!img) return `<span class="article-card__cover" aria-hidden="true">${badge}</span>`;
    const focus = article.imageFocus ? ` article-card__cover--${article.imageFocus}` : '';
    return `<span class="article-card__cover article-card__cover--photo${focus}" aria-hidden="true">`
      + `<img src="${this.root}${img.file}" width="${img.width}" height="${img.height}" alt="" loading="lazy">${badge}</span>`;
  }

  /** The photo at the top of an article page, uncropped. Nothing without a photo. */
  articleFigure(article) {
    if (!article.image || !images[article.image]) return '';
    const img = images[article.image];
    const portrait = img.height > img.width ? ' article-figure--portrait' : '';
    return `<figure class="article-figure${portrait}">${this.image(article.image)}</figure>\n`;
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
        case 'mailAttrs': { const [user, domain] = site.email.split('@'); return `data-u="${user}" data-d="${domain}"`; }
        case 'icon': return icon(arg, this.where);
        case 'iconOf': return icon(lookup(arg, scope, this.where), this.where);
        case 'hrefOf': return escAttr(this.href(lookup(arg, scope, this.where) ?? '#'));
        case 'ext': return this.isExternal(lookup(arg, scope, this.where) ?? '') ? ' target="_blank" rel="noopener"' : '';
        case 'setBranch': return FEATURES.rememberBranch ? ` data-set-branch="${arg}"` : '';
        case 'slides': return this.slides(lookup(arg, scope, this.where) ?? {});
        case 'platforms': return this.platforms(lookup(arg, scope, this.where));
        case 'video': return this.videoAttrs(lookup(arg, scope, this.where) ?? {});
        case 'gallery': return this.gallery(lookup(arg, scope, this.where) ?? {});
        case 'backdrop': return this.backdrop((lookup(arg, scope, this.where) ?? {}).backdrop);   /* {{backdrop .details}} */
        case 'funding': return this.funding((lookup(arg, scope, this.where) ?? {}).funding);
        case 'articleCover': return this.articleCover(scope);
        case 'articleFigure': return this.articleFigure(scope);
        case 'imageOf': { const [key, extra] = arg.split('|'); return this.image(lookup(key.trim(), scope, this.where), extra ? ' ' + extra.trim() : ''); }
        case 'include': return this.render(partial(arg), scope);
        case 'socialLinks': return this.socialLinks();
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
      show: t(q.panel.show), hide: t(q.panel.hide), minimize: t(q.panel.minimize), progress: t(q.panel.progress), levelLabel: t(q.panel.levelLabel),
      levels: q.panel.levels.map(t), missionComplete: t(q.panel.missionComplete), restart: t(q.panel.restart), end: t(q.panel.end),
      missions: Object.fromEntries(Object.entries(q.missions).map(([id, m]) => [id, { title: t(m.title), hint: t(m.hint) }])),
      complete: { title: t(q.complete.title), text: t(q.complete.text), button: t(q.complete.button.label), href: this.href(q.complete.button.to) },
      ghostLabel: t(q.hiddenGhostLabel),
      greetings: q.greeting ? [t(q.greeting.first), t(q.greeting.second)] : undefined,
      /* Yobi (reward after the last mission): only the facts of the area this page belongs to are embedded */
      yobi: !q.yobi ? undefined : {
        unlocked: t(q.yobi.unlocked),
        intro: t(q.yobi.intro[this.cfg.branch] ?? q.yobi.intro.other),
        farewell: q.yobi.farewell[this.cfg.branch] ? t(q.yobi.farewell[this.cfg.branch]) : undefined,
        mute: t(q.yobi.mute), unmute: t(q.yobi.unmute), hint: t(q.yobi.hint), hide: t(q.yobi.hide), source: t(q.yobi.source),
        facts: (q.yobi.facts[this.cfg.branch] ?? []).map((f) => ({ id: f.id, text: t(f.text), source: f.source, at: f.at })),
      },
    };
    return {
      quest,
      slides: { nav: t(shared.slideshow.navLabel), slide: t(shared.slideshow.slide), pause: t(shared.slideshow.pause), play: t(shared.slideshow.play),
        pauseIcon: icon('pause', 'slideshow'), playIcon: icon('play', 'slideshow'),
        soundOn: t(shared.slideshow.soundOn), soundOff: t(shared.slideshow.soundOff),
        soundOnIcon: icon('volume-2', 'slideshow'), soundOffIcon: icon('volume-x', 'slideshow') },
      rememberBranch: FEATURES.rememberBranch || undefined,
      consentLabel: t(c.label), consentTitle: t(c.title), consentIcon: icon('cookie', 'cookie banner'), consentText: t(c.text) + ' ', privacy: t(c.privacyLink), decline: t(c.decline), accept: t(c.accept),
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
    const meta = this.cfg.meta ?? pages[this.key].meta;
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
    /* Link previews (Teams, LinkedIn, WhatsApp, Slack ...) on every page except the error page.
       Pages with a picture of their own (blog articles, game pages: "preview" in PAGES) show that picture;
       all others show "images.socialPreview". */
    if (this.key !== 'notFound') {
      let preview = images.socialPreview;
      const own = this.cfg.preview;
      if (own && !images[own]) problems.push(`Unknown preview image "${own}" (${this.where})`);
      else if (own) {
        const img = images[own];
        const size = img.width && img.height ? img : imageSize(join(ROOT, img.file));
        preview = { ...img, width: size?.width, height: size?.height };
      }
      seo += `<meta property="og:type" content="${this.cfg.ogType ?? 'website'}">\n<meta property="og:site_name" content="${site.name}">\n`;
      if (this.cfg.published) seo += `<meta property="article:published_time" content="${escAttr(this.cfg.published)}">\n`;
      seo += `<meta property="og:locale" content="${this.lang === 'de' ? 'de_DE' : 'en_US'}">\n`;
      seo += `<meta property="og:title" content="${escAttr(this.text(meta.title))}">\n<meta property="og:description" content="${desc}">\n`;
      seo += `<meta property="og:url" content="${urlOf(this.lang)}">\n<meta property="og:image" content="${site.baseUrl}${encodeURI(preview.file)}">\n`;
      if (preview.width && preview.height) seo += `<meta property="og:image:width" content="${preview.width}">\n<meta property="og:image:height" content="${preview.height}">\n`;
      if (preview.alt) seo += `<meta property="og:image:alt" content="${escAttr(this.text(preview.alt))}">\n`;
      seo += `<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:image" content="${site.baseUrl}${encodeURI(preview.file)}">\n`;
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
${seo}<link rel="icon" href="${this.root}${images.favicon.file}" sizes="48x48">
<link rel="icon" href="${this.root}${images.faviconPng.file}" type="image/png" sizes="32x32">
<link rel="icon" href="${this.root}${images.faviconLarge.file}" type="image/png" sizes="96x96">
<link rel="apple-touch-icon" href="${this.root}${images.appleTouchIcon.file}">
<link rel="manifest" href="${this.root}${images.webManifest.file}">
<link rel="preload" href="${this.root}assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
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

  /** The logo: the Soulven wordmark with the ghost. The stylesheet shows the white file on dark
      pages and the dark file on light pages (images/soulven-logo-white.png, soulven-logo-dark.png). */
  logo() {
    return '<span class="site-logo__mark" aria-hidden="true"></span>';
  }

  /**
   * Two levels of navigation:
   *   top bar  = the whole site (logo, business/private customers, language). A button from "shared.header.bookMeeting"
   *              ({label, to}) appears in the business area if that entry exists; it is currently not set.
   *   sub bar  = sections of the page you are on (only on the two area pages)
   */
  header() {
    const h = shared.header;
    const cur = (b) => (this.cfg.branch === b ? ' aria-current="true"' : '') + (FEATURES.rememberBranch ? ` data-set-branch="${b}"` : '');
    const meeting = h.bookMeeting;
    return `<a class="skip-link" href="#main">${esc(this.text(shared.skipLink))}</a>
<header class="site-header">
<div class="wrap site-header__bar">
<a class="site-logo" href="${this.href(this.logoTarget())}" aria-label="${this.logoLabel()}">${this.logo()}</a>
${this.key === 'home' ? '' : `<div class="branch-switch" role="group" aria-label="${this.plain(h.branchSwitchLabel)}">
<a href="${this.href('page:business')}"${cur('business')}>${esc(this.text(h.branches.business))}</a><a href="${this.href('page:consumer')}"${cur('consumer')}>${esc(this.text(h.branches.consumer))}</a>
</div>
`}<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="${this.plain(h.menuButton)}">${icon('menu', this.where)}</button>
<nav class="site-nav" id="site-nav" aria-label="${this.plain(h.navigationLabel)}">
<ul>
${h.links.map((l) => `<li class="nav-link">${this.navLink(l)}</li>`).join('\n')}
<li class="nav-lang">${this.languageSwitch()}</li>
${meeting && this.cfg.branch === 'business' ? `<li><a class="btn btn--primary btn--small" href="${escAttr(this.href(meeting.to))}">${esc(this.text(meeting.label))}</a></li>\n` : ''}</ul>
</nav>
</div>
</header>
${this.subnav()}`;
  }

  /** Inside one of the two areas the logo leads to that area's main page, elsewhere to the start page. */
  /* The logo leads to the start page from everywhere, also from inside the two areas. */
  logoTarget() {
    return 'page:home';
  }

  logoLabel() {
    return this.plain(shared.header.logoLabel);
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
<ul class="subnav__links">
${links}
</ul>
${side ? `<div class="subnav__side">\n${side}\n</div>\n` : ''}</div>
</nav>
`;
  }

  legalLinks() {
    const legal = shared.footer.legal;
    return legal.links.map((i) => `<li>${this.navLink(i)}</li>`).join('\n')
      + `\n<li><button type="button" class="link-button" data-consent-settings>${esc(this.text(legal.cookieSettings))}</button></li>`;
  }

  /** Links to our social channels (plain links, nothing is embedded). */
  socialLinks() {
    const s = shared.social;
    return Object.entries(s.networks).map(([key, net]) => {
      const name = this.text(net.name);
      return `<li><a target="_blank" rel="noopener" href="${links.social[key]}" aria-label="${this.plain(s.followLabel)} ${escAttr(name)}">${esc(name)}</a></li>`;
    }).join('\n');
  }

  /** The line "Member of game" with the association's logo. "showOn" in the content file names where it
      appears: page keys (home) and areas (business, consumer). */
  /* Funding notice for a game: the funder's logo, unchanged, on a white plate, with an optional line above it.
     The notices are listed in shared.funding; a game names one in its optional field "funding".
     Template: {{funding .}} inside a list of games, {{funding pages.x.info}} elsewhere. */
  funding(key) {
    if (!key) return '';
    const f = (shared.funding ?? {})[key];
    if (!f) { problems.push(`Unknown funding notice "${key}" (${this.where})`); return ''; }
    const text = f.text ? `<p class="funding__text">${esc(this.text(f.text))}</p>` : '';
    return `<div class="funding${f.padded ? ' funding--padded' : ''}">${text}${this.image(f.image, ' loading="lazy"')}</div>`;
  }
  membership() {
    const m = shared.footer.membership;
    if (!m || !(m.showOn ?? []).some((where) => where === this.key || where === this.cfg.branch)) return '';
    return `\n<a class="footer-member" href="${escAttr(this.href(m.to))}" target="_blank" rel="noopener">${this.image(m.image, ' loading="lazy"')}<span>${esc(this.text(m.text))}</span></a>`;
  }

  footer() {
    const f = shared.footer;
    const column = (c) => `<div>\n<h2>${esc(this.text(c.title))}</h2>\n<ul>\n${c.links.map((i) => `<li>${this.navLink(i)}</li>`).join('\n')}\n</ul>\n</div>`;
    return `<footer class="site-footer">
<div class="wrap site-footer__grid">
<div class="site-footer__brand">
<a class="site-logo" href="${this.href(this.logoTarget())}" aria-label="${this.logoLabel()}">${this.logo()}</a>
<p>${this.inline(f.tagline)}</p>
<ul class="site-footer__social" aria-label="${this.plain(f.socialLabel)}">
${this.socialLinks()}
</ul>${this.membership()}
</div>
${f.columns.map(column).join('\n')}
<div>
<h2>${esc(this.text(f.contact.title))}</h2>
<p>${this.emailLink()}</p>
<address>${this.inline(f.contact.address)}</address>
<ul class="site-footer__legal">
${this.legalLinks()}
</ul>
</div>
</div>
<div class="wrap site-footer__bottom">
<p>${esc(this.text(f.copyright))} <span data-year>${new Date().getFullYear()}</span>. ${esc(this.text(f.rights))}</p>
<p>${esc(this.text(f.madeIn))}</p>
</div>
</footer>
`;
  }

  scripts() {
    const list = ['soulven.js', ...(this.cfg.scripts ?? [])];
    if (FEATURES.quest) list.push('quest.js');
    return list.map((s) => `<script src="${this.root}assets/js/${s}" defer></script>\n`).join('');
  }

  /** Attributes on <body> that the stylesheet and the scripts read. */
  bodyAttributes() {
    const { cfg } = this;
    let out = ` data-theme="${cfg.theme ?? 'dark'}" data-page="${this.key}"`;
    if (cfg.branch) out += ` data-branch="${cfg.branch}"`;
    if (cfg.quietQuest) out += ' data-quest="quiet"';
    if (cfg.consentPrompt === false) out += ' data-consent-prompt="off"';
    return out + ` data-root="${this.root}" data-lang-root="${this.langRoot}"`;
  }

  build() {
    const body = this.render(TEMPLATES[this.cfg.template ?? this.key], this.cfg.scope ?? null);
    let extra = '';
    if (this.key === 'notFound' && this.lang === site.defaultLanguage) extra = NOT_FOUND_REDIRECT;
    if (this.key === 'home') extra = LEGACY_ANCHORS + (FEATURES.rememberBranch ? branchRedirect(this) : '');
    return this.head(extra)
      + `<body${this.cfg.subnav ? ' class="has-subnav"' : ''}${this.bodyAttributes()}>\n`
      + this.protectMail(this.externalLinks(this.header()
      + `<main id="main">\n${body}</main>\n`
      + this.footer()))
      + this.scripts()
      + '</body>\n</html>\n';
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
      if (/[?&]choose(=|&|$)/.test(window.location.search) || window.location.hash) return;
      /* Only visitors who arrive from outside are forwarded. Links inside the website still open the start page. */
      if (document.referrer && document.referrer.indexOf(window.location.origin + '/') === 0) return;
      var branch = window.localStorage.getItem('soulven_branch');
      var targets = { business: '${target('business')}', consumer: '${target('consumer')}' };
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
      '#showcases': 'consumer/#showcases', '#games': 'consumer/#showcases', '#community': 'consumer/#community',
      '#careers': 'careers/', '#press': 'press/', '#contact': 'business/#contact'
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
const TEMPLATES = {};
for (const key of Object.keys(PAGES)) {
  const name = PAGES[key].template ?? key;
  if (!TEMPLATES[name]) TEMPLATES[name] = readFileSync(join(ROOT, 'templates', name + '.html'), 'utf8');
}
const PARTIALS = {};
function partial(name) {
  if (!PARTIALS[name]) PARTIALS[name] = readFileSync(join(ROOT, 'templates/partials', name + '.html'), 'utf8');
  return PARTIALS[name];
}

/* A small page at an old address that sends visitors (and search engines) to the new one. */
function redirectPage(r, lang) {
  const folder = site.languages[lang].folder;
  const url = (key) => '/' + folder + pretty(PAGES[key].path);
  const target = url(r.to);
  const elsewhere = Object.fromEntries(Object.entries(r.elsewhere ?? {}).map(([hash, key]) => [hash, url(key)]));
  const canonical = site.baseUrl + folder + pretty(PAGES[r.to].path);
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>${esc(site.name)}</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${canonical}">
<script>
  (function () {
    var anchors = ${JSON.stringify(r.anchors ?? {})};
    var elsewhere = ${JSON.stringify(elsewhere)};
    var hash = window.location.hash;
    window.location.replace(elsewhere[hash] || ${JSON.stringify(target)} + (anchors[hash] || hash || ${JSON.stringify(r.anchor ?? '')}));
  })();
</script>
<meta http-equiv="refresh" content="0; url=${target}${r.anchor ?? ''}">
</head>
<body>
<p><a href="${target}${r.anchor ?? ''}">${esc(site.name)}</a></p>
</body>
</html>
`;
}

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
const pageCount = built.length;
for (const r of REDIRECTS) for (const lang of LANGS) built.push([site.languages[lang].folder + r.from, redirectPage(r, lang)]);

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
  console.log(`${CHECK_ONLY ? 'Checked' : 'Built'} ${pageCount} pages and ${built.length - pageCount} redirects (${LANGS.join(', ')}) from content/site.json. No problems found.`);
}
