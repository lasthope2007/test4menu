import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource-variable/manrope';
import '@fontsource-variable/vazirmatn';
import './styles.css';

import site from './content/site.json';
import categoriesData from './content/categories.json';
import productsData from './content/products.json';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

document.documentElement.classList.add('js');

const BASE = import.meta.env.BASE_URL || '/';
const $ = (id) => document.getElementById(id);

/** Normalise a content image path, whichever way the CMS stored it. */
function imageUrl(path) {
  if (!path) return '';
  const value = String(path).trim();
  if (/^(https?:)?\/\//i.test(value) || value.startsWith('data:')) return value;
  let clean = value.replace(/^\.?\//, '');
  const baseClean = BASE.replace(/^\/|\/$/g, '');
  if (baseClean && clean.startsWith(`${baseClean}/`)) clean = clean.slice(baseClean.length + 1);
  if (clean.startsWith('images/')) return `${BASE}${clean}`;
  return `${BASE}images/${clean}`;
}

function setText(id, value) {
  const node = $(id);
  if (node && value !== undefined && value !== null) node.textContent = value;
}

function setAttr(id, name, value) {
  const node = $(id);
  if (node && value) node.setAttribute(name, value);
}

function priceLabel(price) {
  const amount = Number(price);
  if (!Number.isFinite(amount)) return '';
  const formatted = amount.toFixed(2);
  const currency = (site.currency || '').trim();
  return currency ? `${currency} ${formatted}` : formatted;
}

function create(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const year = new Date().getFullYear();

/* ------------------------------------------------------------------ */
/*  Content normalisation                                              */
/* ------------------------------------------------------------------ */

const categories = [...(categoriesData.categories || [])]
  .filter((category) => category && category.id)
  .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

const visibleCategories = categories.filter((category) => category.visible !== false);
const visibleIds = new Set(visibleCategories.map((category) => category.id));

const products = [...(productsData.products || [])]
  .filter((product) => product && product.id && visibleIds.has(product.category))
  .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

/* ------------------------------------------------------------------ */
/*  Language & direction (Persian / RTL friendly)                      */
/* ------------------------------------------------------------------ */

document.documentElement.lang = site.language || 'en';
document.documentElement.dir = site.direction === 'rtl' ? 'rtl' : 'ltr';

/* ------------------------------------------------------------------ */
/*  Head metadata                                                      */
/* ------------------------------------------------------------------ */

if (site.name) {
  const title = `${site.name} — ${site.tagline || 'Rooftop Café'}`;
  document.title = title;
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', title);
}
if (site.description) {
  document.querySelector('meta[name="description"]')?.setAttribute('content', site.description);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', site.description);
  document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', site.description);
}

/* ------------------------------------------------------------------ */
/*  Brand                                                              */
/* ------------------------------------------------------------------ */

function renderBrand() {
  const logos = document.querySelectorAll('.brand');
  logos.forEach((brand) => {
    if (!site.logo) return;
    brand.classList.add('brand--image');
    brand.innerHTML = '';
    const img = create('img', 'brand__logo');
    img.src = imageUrl(site.logo);
    img.alt = site.name || 'Logo';
    img.width = 160;
    img.height = 40;
    brand.append(img);
  });
}

/* ------------------------------------------------------------------ */
/*  Hero + highlights                                                  */
/* ------------------------------------------------------------------ */

function renderHero() {
  const hero = site.hero || {};
  setText('hero-eyebrow', hero.eyebrow);
  setText('hero-title-main', hero.title);
  setText('hero-title-accent', hero.titleAccent);
  setText('hero-text', hero.text);
  setText('hero-hours', hero.hoursNote);
  setText('hero-cta', hero.ctaLabel);
  setAttr('hero-cta', 'href', hero.ctaTarget || '#menu');
  setText('hero-secondary', hero.secondaryLabel);
  setAttr('hero-secondary', 'href', hero.secondaryTarget || '#visit');

  const heroImage = $('hero-image');
  if (heroImage) {
    if (hero.image) heroImage.src = imageUrl(hero.image);
    heroImage.alt = hero.imageAlt || `The ${site.name || 'rooftop café'} terrace at golden hour`;
  }

  setText('mobile-phone', site.phone);
  setAttr('mobile-phone', 'href', `tel:${site.phoneLink || site.phone || ''}`.replace(/\s+/g, ''));
  setAttr('mobile-instagram', 'href', site.instagram);
  const mobileTag = document.querySelector('.mobile-nav__tagline');
  if (mobileTag) mobileTag.textContent = site.tagline || '';

  const list = $('highlights-list');
  if (list) {
    list.innerHTML = '';
    (site.highlights || []).forEach((item) => list.append(create('li', '', item)));
  }
}

/* ------------------------------------------------------------------ */
/*  Story                                                              */
/* ------------------------------------------------------------------ */

function renderStory() {
  const intro = site.intro || {};
  setText('story-eyebrow', intro.eyebrow);
  setText('story-title', intro.title);
  setText('story-lead', intro.lead);
  setText('story-text', intro.text);
  setText('story-signature', intro.signature);

  const main = $('story-image-main');
  if (main && intro.imageMain) main.src = imageUrl(intro.imageMain);
  if (main && intro.imageAlt) main.alt = intro.imageAlt;
  const detail = $('story-image-detail');
  if (detail && intro.imageDetail) detail.src = imageUrl(intro.imageDetail);
  if (detail && intro.imageDetailAlt) detail.alt = intro.imageDetailAlt;

  const stats = $('story-stats');
  if (stats) {
    stats.innerHTML = '';
    (intro.stats || []).forEach((stat) => {
      const wrap = create('div', 'stat');
      wrap.append(create('dd', 'stat__value', stat.value), create('dt', 'stat__label', stat.label));
      stats.append(wrap);
    });
  }
}

/* ------------------------------------------------------------------ */
/*  Menu                                                               */
/* ------------------------------------------------------------------ */

const state = { activeCategory: 'all' };

function renderProductCard(product) {
  const available = product.available !== false;
  const card = create('article', `product${available ? '' : ' is-unavailable'}`);
  card.dataset.id = product.id;
  if (!available) card.dataset.unavailable = 'true';

  const media = create('div', 'product__media');
  const img = create('img', 'product__img');
  img.src = imageUrl(product.image);
  img.alt = '';
  img.width = 800;
  img.height = 600;
  img.loading = 'lazy';
  img.decoding = 'async';
  media.append(img);

  if (product.badge) media.append(create('span', 'product__badge', product.badge));
  if (!available) {
    const veil = create('span', 'product__veil');
    veil.append(create('span', 'product__veil-label', site.menu?.unavailableLabel || 'Unavailable today'));
    media.append(veil);
  }

  const body = create('div', 'product__body');
  const head = create('div', 'product__head');
  head.append(
    create('h4', 'product__name', product.name),
    create('span', 'product__dots'),
    create('p', 'product__price', priceLabel(product.price)),
  );
  body.append(head);
  if (product.description) body.append(create('p', 'product__desc', product.description));
  if (!available) body.append(create('p', 'product__status', site.menu?.unavailableLabel || 'Unavailable today'));

  card.append(media, body);
  return card;
}

function renderMenu() {
  const menu = site.menu || {};
  setText('menu-eyebrow', menu.eyebrow);
  setText('menu-title', menu.title);
  setText('menu-note', menu.note);

  const tabs = $('menu-tabs');
  const groups = $('menu-groups');
  if (!tabs || !groups) return;
  tabs.innerHTML = '';
  groups.innerHTML = '';

  // "All" tab
  const allTab = create('button', 'menu-tab is-active', menu.allLabel || 'All');
  allTab.type = 'button';
  allTab.dataset.category = 'all';
  allTab.setAttribute('aria-pressed', 'true');
  tabs.append(allTab);

  visibleCategories.forEach((category) => {
    const tab = create('button', 'menu-tab', category.name);
    tab.type = 'button';
    tab.dataset.category = category.id;
    tab.setAttribute('aria-pressed', 'false');
    tabs.append(tab);
  });

  let totalShown = 0;
  visibleCategories.forEach((category, index) => {
    const items = products.filter((product) => product.category === category.id);
    if (!items.length) return;

    const group = create('section', 'menu-group');
    group.dataset.category = category.id;
    group.setAttribute('aria-labelledby', `cat-${category.id}`);

    const header = create('header', 'menu-group__head');
    header.append(create('span', 'menu-group__index', String(index + 1).padStart(2, '0')));
    const titleWrap = create('div', 'menu-group__titles');
    const title = create('h3', 'menu-group__title', category.name);
    title.id = `cat-${category.id}`;
    titleWrap.append(title);
    if (category.tagline) titleWrap.append(create('p', 'menu-group__tagline', category.tagline));
    header.append(titleWrap, create('span', 'menu-group__count', `${items.length} ${items.length === 1 ? 'item' : 'items'}`));
    group.append(header);

    const grid = create('div', 'product-grid');
    items.forEach((product) => grid.append(renderProductCard(product)));
    group.append(grid);
    groups.append(group);
    totalShown += items.length;
  });

  tabs.addEventListener('click', (event) => {
    const button = event.target.closest('.menu-tab');
    if (!button) return;
    applyCategoryFilter(button.dataset.category, { scroll: true, updateHash: true });
  });

  // Deep link support: #menu/<category-id>
  const match = window.location.hash.match(/^#menu\/([\w-]+)$/);
  const initial = match && visibleIds.has(match[1]) ? match[1] : 'all';
  applyCategoryFilter(initial, { scroll: false, updateHash: false });
  if (initial === 'all') updateCount(totalShown);
}

function updateCount(count, categoryName) {
  const node = $('menu-count');
  if (!node) return;
  if (categoryName) {
    node.textContent = `${count} ${count === 1 ? 'item' : 'items'} · ${categoryName}`;
  } else {
    node.textContent = `${count} ${count === 1 ? 'item' : 'items'} · ${visibleCategories.length} categories`;
  }
}

function applyCategoryFilter(categoryId, { scroll = false, updateHash = false } = {}) {
  const active = categoryId && visibleIds.has(categoryId) ? categoryId : 'all';
  state.activeCategory = active;

  document.querySelectorAll('.menu-tab').forEach((tab) => {
    const isActive = tab.dataset.category === active;
    tab.classList.toggle('is-active', isActive);
    tab.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  let shown = 0;
  document.querySelectorAll('.menu-group').forEach((group) => {
    const match = active === 'all' || group.dataset.category === active;
    group.hidden = !match;
    if (match) shown += group.querySelectorAll('.product').length;
  });

  const cat = visibleCategories.find((item) => item.id === active);
  updateCount(shown, cat ? cat.name : null);

  const empty = $('menu-empty');
  if (empty) {
    empty.hidden = shown > 0;
    empty.textContent = site.menu?.emptyLabel || 'No items are available right now.';
  }

  if (updateHash) {
    const base = window.location.pathname + window.location.search;
    const next = active === 'all' ? base : `${base}#menu/${active}`;
    window.history.replaceState(null, '', next);
  }

  if (scroll) {
    const bar = $('menu-bar');
    if (bar) {
      const header = $('site-header');
      const offset = (header ? header.offsetHeight : 64) + bar.offsetHeight + 12;
      const top = bar.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  }
}

/* ------------------------------------------------------------------ */
/*  Signature selection                                                */
/* ------------------------------------------------------------------ */

function renderSignature() {
  const signature = site.signature || {};
  setText('signature-eyebrow', signature.eyebrow);
  setText('signature-title', signature.title);
  setText('signature-text', signature.text);

  const grid = $('signature-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const featured = products.filter((product) => product.featured === true);
  featured.slice(0, 7).forEach((product, index) => {
    const available = product.available !== false;
    const item = create('article', `feature${index === 0 ? ' feature--lead' : ''}${available ? '' : ' is-unavailable'}`);
    item.dataset.id = product.id;

    const media = create('figure', 'feature__media');
    const img = create('img', 'feature__img');
    img.src = imageUrl(product.image);
    img.alt = product.name;
    img.width = 800;
    img.height = 600;
    img.loading = 'lazy';
    img.decoding = 'async';
    media.append(img);
    if (!available) {
      const veil = create('span', 'product__veil');
      veil.append(create('span', 'product__veil-label', site.menu?.unavailableLabel || 'Unavailable today'));
      media.append(veil);
    }

    const body = create('div', 'feature__body');
    const meta = create('p', 'feature__meta');
    meta.append(create('span', 'feature__index', `Signature ${String(index + 1).padStart(2, '0')}`));
    if (product.badge) meta.append(create('span', 'feature__badge', product.badge));
    body.append(meta, create('h3', 'feature__name', product.name));
    if (product.description) body.append(create('p', 'feature__desc', product.description));

    const foot = create('div', 'feature__foot');
    foot.append(create('p', 'feature__price', priceLabel(product.price)));
    if (!available) foot.append(create('p', 'feature__status', site.menu?.unavailableLabel || 'Unavailable today'));
    body.append(foot);

    item.append(media, body);
    grid.append(item);
  });
}

/* ------------------------------------------------------------------ */
/*  Rooftop experience                                                 */
/* ------------------------------------------------------------------ */

function renderExperience() {
  const exp = site.experience || {};
  setText('rooftop-eyebrow', exp.eyebrow);
  setText('rooftop-title', exp.title);
  setText('rooftop-text', exp.text);
  setText('rooftop-wide-caption', exp.wideCaption);

  const map = [
    ['rooftop-image-main', exp.imageMain, exp.imageMainAlt],
    ['rooftop-image-secondary', exp.imageSecondary, exp.imageSecondaryAlt],
    ['rooftop-image-tall', exp.imageTall, exp.imageTallAlt],
    ['rooftop-image-wide', exp.imageWide, exp.imageWideAlt],
  ];
  map.forEach(([id, src, alt]) => {
    const img = $(id);
    if (!img) return;
    if (src) img.src = imageUrl(src);
    if (alt) img.alt = alt;
  });

  const features = $('rooftop-features');
  if (features) {
    features.innerHTML = '';
    (exp.features || []).forEach((feature) => features.append(create('li', '', feature)));
  }

  const cta = $('rooftop-cta');
  if (cta) {
    if (exp.ctaLabel) cta.textContent = exp.ctaLabel;
    if (site.instagram) cta.href = site.instagram;
  }
}

/* ------------------------------------------------------------------ */
/*  Visit                                                              */
/* ------------------------------------------------------------------ */

function renderVisit() {
  const visit = site.visit || {};
  setText('visit-eyebrow', visit.eyebrow);
  setText('visit-title', visit.title);
  setText('visit-note', visit.note);
  setText('visit-address-label', visit.addressLabel);
  setText('visit-phone-label', visit.phoneLabel);
  setText('visit-hours-label', visit.hoursLabel);
  setText('visit-hours-note', visit.hoursNote);
  setText('visit-address', site.address);
  setText('visit-phone', site.phone);
  setText('visit-handle', site.instagramHandle);
  setText('visit-map', visit.mapLabel);
  setText('visit-call', visit.callLabel);
  setText('visit-instagram', visit.instagramLabel);

  const tel = `tel:${(site.phoneLink || site.phone || '').replace(/[\s()-]/g, '')}`;
  setAttr('visit-phone', 'href', tel);
  setAttr('visit-call', 'href', tel);
  setAttr('visit-map', 'href', site.mapUrl);
  setAttr('visit-instagram', 'href', site.instagram);

  const hours = $('visit-hours');
  if (hours) {
    hours.innerHTML = '';
    (site.openingHours || []).forEach((row) => {
      const wrap = create('div', 'hours-row');
      wrap.append(create('dt', 'hours-row__days', row.days), create('dd', 'hours-row__time', row.hours));
      hours.append(wrap);
    });
  }
}

/* ------------------------------------------------------------------ */
/*  Footer                                                             */
/* ------------------------------------------------------------------ */

function renderFooter() {
  const footer = site.footer || {};
  const nameNode = $('footer-name');
  if (nameNode) {
    nameNode.innerHTML = '';
    const words = (site.name || 'TERRACE 11').trim().split(/\s+/);
    const last = words.length > 1 ? words.pop() : '';
    nameNode.append(document.createTextNode(words.join(' ') + (last ? ' ' : '')));
    if (last) nameNode.append(create('span', '', last));
  }
  setText('footer-tagline', footer.tagline);
  setText('footer-explore-label', footer.exploreLabel);
  setText('footer-visit-label', footer.visitLabel);
  setText('footer-hours-label', footer.hoursLabel);
  setText('footer-follow-label', footer.followLabel);
  setText('footer-address', site.address);
  setText('footer-phone', site.phone);
  setAttr('footer-phone', 'href', `tel:${(site.phoneLink || site.phone || '').replace(/[\s()-]/g, '')}`);
  setText('footer-instagram', site.instagramHandle);
  setAttr('footer-instagram', 'href', site.instagram);
  setAttr('footer-map', 'href', site.mapUrl);
  setText('footer-copyright', `© ${year} ${footer.copyright || site.name}`);
  setText('footer-note', footer.note);

  const hours = $('footer-hours');
  if (hours) {
    hours.innerHTML = '';
    (site.openingHours || []).forEach((row) => {
      const li = create('li');
      li.append(create('span', '', row.days), create('strong', '', row.hours));
      hours.append(li);
    });
  }
}

/* ------------------------------------------------------------------ */
/*  Header, mobile navigation, scroll reveal                           */
/* ------------------------------------------------------------------ */

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function initHeader() {
  const header = $('site-header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 32);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initMobileNav() {
  const nav = $('mobile-nav');
  const toggle = $('nav-toggle');
  const close = $('nav-close');
  if (!nav || !toggle) return;

  const open = () => {
    nav.hidden = false;
    requestAnimationFrame(() => nav.classList.add('is-open'));
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('nav-open');
    close?.focus();
  };
  const shut = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
    window.setTimeout(() => {
      nav.hidden = true;
    }, prefersReducedMotion() ? 0 : 320);
    toggle.focus();
  };

  toggle.addEventListener('click', open);
  close?.addEventListener('click', shut);
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', shut));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !nav.hidden) shut();
  });
}

function initReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  );
  items.forEach((item) => observer.observe(item));
}

function initSchema() {
  const schema = $('restaurant-schema');
  if (!schema) return;
  try {
    const data = JSON.parse(schema.textContent);
    data.name = site.name || data.name;
    data.telephone = site.phone || data.telephone;
    if (site.address) data.address = { '@type': 'PostalAddress', streetAddress: site.address, addressCountry: 'AE' };
    if (site.instagram) data.sameAs = [site.instagram];
    if (site.mapUrl) data.hasMap = site.mapUrl;
    data.menu = `${window.location.origin}${BASE}#menu`;
    schema.textContent = JSON.stringify(data);
  } catch {
    /* keep the static schema if parsing fails */
  }
}

/* ------------------------------------------------------------------ */
/*  Boot                                                               */
/* ------------------------------------------------------------------ */

renderBrand();
renderHero();
renderStory();
renderMenu();
renderSignature();
renderExperience();
renderVisit();
renderFooter();
initHeader();
initMobileNav();
initReveal();
initSchema();
