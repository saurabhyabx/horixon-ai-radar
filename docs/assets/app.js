/* Horixon front end: calm broadsheet shell, feed, reader, auth & Pro flow. No build step. */
(() => {
  const C = window.HORIXON || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const BASE = document.documentElement.dataset.base || '';
  const page = document.body.dataset.page;
  const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* private mode */ } },
  };
  const getJson = async (p) => { const r = await fetch(BASE + p, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); return r.json(); };

  /* ---------- icons ---------- */
  const I = {
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    flame: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1.5 2 2 3 2-1-3 0-5 0-7Z"/>',
    paper: '<path d="M4 4h12v16H6a2 2 0 0 1-2-2V4Z"/><path d="M16 8h4v10a2 2 0 0 1-2 2M8 8h4M8 12h4M8 16h4"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    crown: '<path d="m3 7 4 4 5-6 5 6 4-4-2 12H5L3 7Z"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    rocket: '<path d="M5 15c-1 1-2 5-2 5s4-1 5-2M14 4c4 0 6 2 6 6l-7 7-6-6 7-7ZM15 9h.01"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5ZM3 13l9 5 9-5"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  };
  const icon = (n, sz = 16) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;

  const getMember = () => store.get('hx-member', null);
  const announce = (msg) => {
    const el = $('#sr-status');
    if (!el) return;
    el.textContent = '';
    requestAnimationFrame(() => { el.textContent = msg; });
  };

  /* ---------- shell ---------- */
  const TOP_LINKS = [
    ['index.html', 'Featured'],
    ['all.html', 'All news'],
    ['hot.html', 'Hot list'],
    ['daily.html', 'Daily'],
    ['weekly.html', 'Weekly'],
    ['topics.html', 'Topics'],
    ['saved.html', 'Saved'],
  ];
  const here = (location.pathname.split('/').pop() || 'index.html');

  function shell() {
    if (!document.body.classList.contains('has-skip')) {
      document.body.classList.add('has-skip');
      document.body.insertAdjacentHTML('afterbegin', '<a class="skip-link visually-hidden" href="#main-content">Skip to content</a><div id="sr-status" class="sr" aria-live="polite"></div>');
    }
    const masthead = $('#masthead');
    const member = getMember();
    const showSearch = page === 'featured' || page === 'all';
    if (masthead) {
      masthead.innerHTML = `<div class="masthead-inner">
        <a class="brand" href="${BASE}index.html"><span class="brand-name">${esc(C.siteName || 'Horixon')}</span><span class="brand-tag">AI news hub</span></a>
        <nav class="top-nav" aria-label="Primary">${TOP_LINKS.map(([href, label]) => `<a href="${BASE}${href}"${href === here ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
        <div class="masthead-actions">
          ${showSearch ? `<search><label class="search-wrap" for="q"><span class="sr">Search stories</span>${icon('search', 14)}<input id="q" type="search" placeholder="Search stories" enterkeyhint="search" spellcheck="false"><kbd aria-hidden="true">/</kbd></label></search>` : ''}
          ${member ? `<a class="member-pill" href="${BASE}${member.pro ? 'daily.html' : 'pro.html'}">${member.pro ? 'Pro member' : esc(member.name?.split(' ')[0] || 'Account')}</a>` : `<a class="nav-link-quiet" href="${BASE}login.html">Sign in</a><a class="btn sm" href="${BASE}pro.html">Start Pro</a>`}
          <button class="icon-btn" data-theme-toggle type="button" aria-label="Toggle color theme"></button>
        </div>
      </div>`;
    }
    const bottom = $('#bottom');
    if (bottom) {
      bottom.innerHTML = [
        ['index.html', 'Featured', 'spark'],
        ['all.html', 'All', 'list'],
        ['hot.html', 'Hot', 'flame'],
        ['daily.html', 'Daily', 'paper'],
        ['pro.html', 'Pro', 'crown'],
      ].map(([href, t, ic]) => `<a href="${BASE}${href}"${href === here ? ' aria-current="page"' : ''}>${icon(ic, 18)}<span>${t}</span></a>`).join('');
    }
    $$('[data-theme-toggle]').forEach((b) => {
      const sync = () => {
        const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
        b.innerHTML = icon(dark ? 'sun' : 'moon', 16);
        b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      };
      sync();
      b.addEventListener('click', () => {
        const dark = !(document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
        document.documentElement.dataset.theme = dark ? 'dark' : 'light';
        store.set('hx-theme', dark ? 'dark' : 'light');
        sync();
        announce(dark ? 'Dark theme enabled' : 'Light theme enabled');
      });
    });
    const foot = $('#foot');
    if (foot) {
      foot.innerHTML = `<span>© ${new Date().getFullYear()} Horixon</span>
        <a href="${BASE}newsletter.html">Weekly newsletter</a>
        <a href="${BASE}templates.html">Free templates</a>
        <a href="${BASE}pro.html">Horixon Pro</a>
        <a href="${BASE}advertise.html">Advertise</a>
        <a href="${BASE}agent.html">RSS &amp; API</a>
        <a href="${BASE}about.html">About &amp; sources</a>
        <span class="spacer"></span>
        ${member ? `<button type="button" id="signout-link" style="background:none;border:0;color:var(--muted);cursor:pointer;padding:0;font-size:inherit">Sign out</button>` : `<a href="${BASE}login.html">Sign in</a>`}
        ${C.telegramUrl ? `<a href="${esc(C.telegramUrl)}" target="_blank" rel="noopener">Telegram</a>` : ''}`;
      $('#signout-link')?.addEventListener('click', () => { store.del('hx-member'); location.reload(); });
    }
  }

  /* ---------- formatting & story rows ---------- */
  const CAT = { models: 'Models', products: 'Products', industry: 'Industry', research: 'Research', github: 'GitHub', founders: 'Founders' };
  const time = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  function dayLabel(iso) {
    const d = new Date(iso), t = new Date(), k = (x) => x.toDateString();
    if (k(d) === k(t)) return 'Today';
    const y = new Date(t); y.setDate(t.getDate() - 1);
    if (k(d) === k(y)) return 'Yesterday';
    return d.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
  }
  const readSet = new Set(store.get('hx-read', []));
  const saved = store.get('hx-saved', {});
  const markRead = (id) => { readSet.add(id); store.set('hx-read', [...readSet].slice(-2000)); };
  const outHref = (i) => (i.go ? BASE + i.go : i.url);
  const readerHref = (i) => `${BASE}reader.html?id=${encodeURIComponent(i.id)}`;

  function storyRow(i, { showDate = false, lead = false } = {}) {
    const tags = [
      i.badges?.includes('radar-pick') && '<span class="tag-inline pick">· Radar pick</span>',
      i.badges?.includes('first-party') && '<span class="tag-inline">· First-party</span>',
      i.badges?.includes('launch') && '<span class="tag-inline launch">· Launch</span>',
      i.category && `<span>· ${esc(CAT[i.category] || i.category)}</span>`,
    ].filter(Boolean).join(' ');
    const isSaved = !!saved[i.id];
    const datePrefix = showDate ? `${new Date(i.publishedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })} · ` : '';
    const titleTag = lead ? 'h1' : 'h3';
    return `<article class="${lead ? 'lead-story' : 'story'}${readSet.has(i.id) ? ' read' : ''}" data-id="${esc(i.id)}">
      <div class="story-meta">
        ${lead ? '<span class="kicker">Lead story</span>' : `<span class="time">${datePrefix}${time(i.publishedAt)}</span>`}
        <span class="src">${esc(i.source)}</span>
        ${tags}
        ${lead ? `<span class="time">· ${time(i.publishedAt)}</span>` : ''}
        <span class="score-num" title="Horixon score">Score ${i.score}</span>
      </div>
      <${titleTag}><a href="${esc(readerHref(i))}">${esc(i.title)}</a></${titleTag}>
      ${i.summary ? `<p class="summary">${esc(i.summary)}</p>` : ''}
      ${i.why ? `<div class="why-box"><b>Why it matters:</b> ${esc(i.why)}</div>` : ''}
      <div class="story-foot">
        <a class="primary-link" href="${esc(readerHref(i))}">Read brief →</a>
        <a href="${esc(outHref(i))}" target="_blank" rel="noopener" data-out>Original ${icon('ext', 12)}</a>
        ${i.also?.length ? `<span class="muted" title="${esc(i.also.map((a) => a.source).join(', '))}">Also covered by ${i.also.length} more</span>` : ''}
        <button class="star" type="button" data-star aria-pressed="${isSaved}">${isSaved ? '★ Saved' : '☆ Save'}</button>
        ${i.lang === 'zh' ? '<span class="muted">Original in Chinese</span>' : ''}
      </div>
    </article>`;
  }

  /* ---------- ads / CTA & conversion strip ---------- */
  let ADS = null;
  async function loadAds() { if (!ADS) ADS = (await getJson('data/ads.json').catch(() => ({ ads: [] }))).ads || []; return ADS; }
  const adUrl = (ad, placement) => BASE + (ad.href ? ad.href : `go/?to=${encodeURIComponent(`ad-${ad.id}-${placement}`)}`);
  function pickAd(placement, { category, n = 0, paidOnly = false } = {}) {
    const fit = (ADS || []).filter((a) => (a.placements || []).includes(placement));
    const paid = fit.filter((a) => a.type !== 'house');
    const targeted = paid.filter((a) => !a.categories?.length || !category || category === 'all' || a.categories.includes(category));
    const pool = targeted.length ? targeted : paid.length ? paid : paidOnly ? [] : fit;
    if (!pool.length) return null;
    const slots = pool.flatMap((a) => Array(Math.max(1, a.weight || 1)).fill(a));
    return slots[n % slots.length];
  }
  function promo(ad, placement) {
    if (!ad) return '';
    const paid = ad.type !== 'house';
    return `<aside class="inset-cta${paid ? ' paid' : ''}" data-ad="${esc(ad.id)}" data-placement="${placement}">
      <div><span class="kicker">${esc(ad.label || (paid ? 'Sponsored' : 'Horixon Pro · Daily Briefing'))}</span>
      <h3>${esc(ad.title)}</h3><p>${esc(ad.text)}</p></div>
      <a class="btn${paid ? ' ghost' : ''}" href="${esc(adUrl(ad, placement))}"${paid ? ' rel="sponsored noopener" target="_blank"' : ''}>${esc(ad.cta)}</a>
    </aside>`;
  }
  const upgradeStrip = () => {
    if (getMember()?.pro) return '';
    return `<aside class="inset-cta">
      <div><span class="kicker">Horixon Pro · Daily Briefing</span>
      <h3>Read the full daily briefing every morning before 8am.</h3>
      <p>Research explained, founder kits, and the daily GitHub trend board — ${esc(C.proPriceMonthly || '$9')}/mo or ${esc(C.proPriceAnnual || '$90')}/yr.</p></div>
      <a class="btn" href="${BASE}pro.html">Start 7-day trial →</a>
    </aside>`;
  };
  function track(name, props = {}) {
    try { if (typeof window.plausible === 'function') window.plausible(name, { props }); } catch { /* ignore */ }
    try { if (typeof window.gtag === 'function') window.gtag('event', name, props); } catch { /* ignore */ }
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-ad] a'); if (!a) return;
    const box = a.closest('[data-ad]');
    track('ad_click', { ad: box.dataset.ad, placement: box.dataset.placement, page });
  });

  function bindStories(root, items) {
    const byId = Object.fromEntries(items.map((i) => [i.id, i]));
    root.addEventListener('click', (e) => {
      const el = e.target.closest('.story, .lead-story'); if (!el) return;
      const id = el.dataset.id;
      if (e.target.closest('[data-out]')) { markRead(id); el.classList.add('read'); }
      const star = e.target.closest('[data-star]');
      if (star) {
        if (saved[id]) delete saved[id]; else saved[id] = byId[id];
        store.set('hx-saved', saved);
        const on = !!saved[id];
        star.setAttribute('aria-pressed', on);
        star.textContent = on ? '★ Saved' : '☆ Save';
        announce(on ? 'Story saved to browser' : 'Removed from saved');
      }
    });
  }

  /* ---------- tabs edge fade fallback ---------- */
  function initTabFades(tabs) {
    if (!tabs || CSS.supports('animation-timeline', 'scroll()')) return;
    const first = tabs.firstElementChild, last = tabs.lastElementChild;
    if (!first || !last) return;
    const obs = new IntersectionObserver((entries) => {
      for (const { target, intersectionRatio } of entries) {
        tabs.classList.toggle(target === first ? 'more-start' : 'more-end', intersectionRatio < 1);
      }
    }, { root: tabs, threshold: 1, rootMargin: '1px' });
    obs.observe(first);
    obs.observe(last);
  }

  /* ---------- feed pages ---------- */
  async function feedPage({ featured }) {
    const root = $('#feed'), leadBox = $('#lead-slot'), tabs = $('#tabs'), q = $('#q'), unread = $('#unread');
    const params = new URLSearchParams(location.search);
    let cat = params.get('cat') || 'all';
    const topic = params.get('topic');
    let data;
    try { data = await getJson('data/latest.json'); }
    catch { root.innerHTML = '<div class="empty">News is loading for the first time. Run the daily job, then refresh.</div>'; return; }
    await loadAds();
    let items = data.items;
    if (featured) {
      const cut = items.map((i) => i.score).sort((a, b) => b - a)[Math.min(items.length - 1, 80)] || 0;
      items = items.filter((i) => i.score >= cut);
    }
    const issueLine = $('#issue-meta');
    if (issueLine) {
      const sources = new Set(data.items.map((i) => i.source)).size;
      const dStr = new Date(data.generatedAt).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
      issueLine.textContent = `${dStr} · ${data.count} stories · ${sources} sources`;
    }
    tabs.innerHTML = [['all', 'All'], ...data.categories.map((c) => [c.key, c.label])]
      .map(([k, l]) => `<button class="tab" role="tab" type="button" data-cat="${k}" aria-selected="${k === cat}">${l}</button>`).join('');
    initTabFades(tabs);

    let limit = 50;
    function render() {
      const term = (q?.value || '').trim().toLowerCase();
      let filtered = items.filter((i) =>
        (cat === 'all' || i.category === cat) &&
        (!topic || i.tags?.includes(topic)) &&
        (!unread?.checked || !readSet.has(i.id)) &&
        (!term || `${i.title} ${i.summary} ${i.source}`.toLowerCase().includes(term))
      );

      let leadItem = null;
      if (leadBox) {
        if (featured && cat === 'all' && !topic && !term && !unread?.checked && filtered.length) {
          leadItem = filtered.slice().sort((a, b) => b.score - a.score)[0];
          leadBox.innerHTML = storyRow(leadItem, { lead: true });
          filtered = filtered.filter((i) => i.id !== leadItem.id);
        } else {
          leadBox.innerHTML = '';
        }
      }

      const total = filtered.length;
      const list = filtered.slice(0, limit);
      if (!list.length && !leadItem) {
        root.innerHTML = '<div class="empty">No stories match. Try another tab or clear the search.</div>';
        announce('0 stories match your filter');
        return;
      }

      let html = '', day = '', n = 0;
      const every = C.sponsorEvery || 8;
      const counts = {};
      list.forEach((i) => { const d = dayLabel(i.publishedAt); counts[d] = (counts[d] || 0) + 1; });

      for (const i of list) {
        const d = dayLabel(i.publishedAt);
        if (d !== day) {
          if (day) html += '</div>';
          day = d;
          html += `<div class="day-head"><h2>${d}</h2><span>${counts[d]} stories</span></div><div class="feed">`;
        }
        html += storyRow(i);
        n++;
        if (featured && n === 3) html += upgradeStrip();
        if (n % every === 0) html += promo(pickAd('feed', { category: cat === 'all' ? i.category : cat, n: n / every - 1 }), 'feed');
      }
      if (day) html += '</div>';
      if (total > limit) html += `<button class="btn ghost more" type="button" id="more">Show more (${total - limit})</button>`;
      root.innerHTML = html;
      $('#more')?.addEventListener('click', () => { limit += 50; render(); });
      document.dispatchEvent(new CustomEvent('horixon:rendered', { detail: { root } }));
      announce(`Showing ${list.length + (leadItem ? 1 : 0)} stories`);
    }

    tabs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]'); if (!b) return;
      cat = b.dataset.cat;
      $$('.tab', tabs).forEach((t) => t.setAttribute('aria-selected', t === b));
      b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      const u = new URL(location);
      cat === 'all' ? u.searchParams.delete('cat') : u.searchParams.set('cat', cat);
      history.replaceState(null, '', u);
      limit = 50;
      render();
    });

    q?.addEventListener('input', () => { limit = 50; render(); });
    if (unread) {
      unread.checked = store.get('hx-unread', false);
      unread.addEventListener('change', () => { store.set('hx-unread', unread.checked); render(); });
    }
    bindStories(root, data.items);
    if (leadBox) bindStories(leadBox, data.items);
    render();
    if (topic) {
      const h = $('#topic-note');
      if (h) h.innerHTML = `Topic: <b>#${esc(topic)}</b> · <a href="${location.pathname.split('/').pop()}">clear filter</a>`;
    }
    hotRail();
  }

  async function hotRail() {
    const el = $('#hot-rail'); if (!el) return;
    try {
      const { items } = await getJson('data/hot.json');
      el.innerHTML = `<div class="rail-head"><h2>Hot right now</h2><a href="${BASE}hot.html">Full list →</a></div>
        <ol class="hot-index">${items.slice(0, 6).map((i, idx) => `<li><span class="rank">${String(idx + 1).padStart(2, '0')}</span><a href="${esc(readerHref(i))}">${esc(i.title)}</a><span class="heat">${i.score}</span></li>`).join('')}</ol>`;
    } catch { el.remove(); }
  }

  /* ---------- reader page (daily reader -> path to purchase) ---------- */
  async function readerPage() {
    const root = $('#reader'); if (!root) return;
    const id = new URLSearchParams(location.search).get('id');
    const [latest, hot] = await Promise.all([
      getJson('data/latest.json').catch(() => ({ items: [] })),
      getJson('data/hot.json').catch(() => ({ items: [] })),
    ]);
    const all = [...(latest.items || []), ...(hot.items || [])];
    const item = (id && all.find((x) => x.id === id)) || all.slice().sort((a, b) => b.score - a.score)[0];
    if (!item) { root.innerHTML = '<div class="empty">Story not found. <a href="index.html">Back to Featured</a></div>'; return; }

    document.title = `${item.title} — Horixon`;
    markRead(item.id);
    const isSaved = !!saved[item.id];
    const member = getMember();
    const isPro = !!member?.pro;
    const catLabel = CAT[item.category] || item.category || 'AI';
    const related = (latest.items || []).filter((x) => x.id !== item.id && x.category === item.category).slice(0, 3);

    root.innerHTML = `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${BASE}index.html">Featured</a><span aria-hidden="true">/</span>
        <a href="${BASE}all.html?cat=${encodeURIComponent(item.category || 'all')}">${esc(catLabel)}</a><span aria-hidden="true">/</span>
        <span class="kicker">Reader brief</span>
        <span class="spacer"></span>
        <span class="mono" style="font-size:0.75rem;color:var(--muted)">4 MIN READ · SCORE ${item.score}</span>
      </nav>
      <article class="lead-story" data-id="${esc(item.id)}" style="padding-block-start:0.5rem">
        <h1>${esc(item.title)}</h1>
        ${item.summary ? `<p class="summary">${esc(item.summary)}</p>` : ''}
        <div class="story-foot" style="padding-block:0.5rem;border-block:1px solid var(--line)">
          <span><b>Source:</b> ${esc(item.source)}</span>
          <span class="muted">${new Date(item.publishedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
          ${item.also?.length ? `<span class="muted">Also covered by ${item.also.map((a) => esc(a.source)).join(', ')}</span>` : ''}
          <span class="spacer" style="flex:1"></span>
          <button class="star" type="button" data-star aria-pressed="${isSaved}">${isSaved ? '★ Saved' : '☆ Save'}</button>
          <a class="primary-link" href="${esc(outHref(item))}" target="_blank" rel="noopener">Original source ${icon('ext', 12)}</a>
        </div>
        ${item.why ? `<div class="why-box"><b>Why it matters:</b> ${esc(item.why)}</div>` : `<div class="why-box"><b>Why it matters:</b> Tracked across ${esc(item.source)} (${esc(catLabel)}) with a Horixon relevance score of ${item.score}.</div>`}
        <p style="max-inline-size:var(--measure);line-height:1.65">Horixon ranks daily releases across primary AI labs, Hugging Face, GitHub, and independent engineering blogs so builders can evaluate signal without wading through hype.</p>
      </article>
      ${isPro ? `
        <section class="paywall-gate" aria-label="Horixon Pro briefing unlocked">
          <span class="kicker">Horixon Pro · Unlocked</span>
          <h2>Builder breakdown</h2>
          <ul class="paywall-list">
            <li><b>Deployment check:</b> Verify license, API latency, and local fallback options before adopting in production.</li>
            <li><b>Cost &amp; lock-in signal:</b> Score ${item.score} places this in the top tier of this week's ${esc(catLabel.toLowerCase())} launches.</li>
            <li><b>Next step:</b> Compare against your stack using the <a href="${BASE}templates.html">AI Tool Evaluation Scorecard</a>.</li>
          </ul>
        </section>
      ` : `
        <section class="paywall-gate" aria-label="Continue reading with Horixon Pro">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap">
            <span class="kicker">Horixon Pro · Builder Briefing</span>
            <span class="mono muted" style="font-size:0.74rem">3-MIN DEEP DIVE</span>
          </div>
          <h2>Continue reading with the daily builder breakdown</h2>
          <ul class="paywall-list">
            <li>Benchmark &amp; pricing comparison across competing models and tools</li>
            <li>Production implementation notes, eval traps, and starter repo links</li>
            <li>Full Daily Morning Report in your inbox + GitHub Trend Board</li>
          </ul>
          <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;padding-top:0.25rem">
            <a class="btn" href="${BASE}signup.html?plan=pro-monthly">Start Horixon Pro · ${esc(C.proPriceMonthly || '$9')}/mo</a>
            <a class="btn ghost" href="${BASE}pro.html">Compare plans</a>
            <a class="nav-link-quiet" style="display:inline-flex" href="${BASE}login.html">Already Pro? Sign in</a>
          </div>
        </section>
      `}
      ${related.length ? `<section style="padding-top:0.75rem"><h2 style="font-size:1.25rem;margin-bottom:0.5rem">More in ${esc(catLabel)}</h2><div class="feed">${related.map((r) => storyRow(r, { showDate: true })).join('')}</div></section>` : ''}
    `;
    bindStories(root, all);
    document.dispatchEvent(new CustomEvent('horixon:rendered', { detail: { root } }));
  }

  /* ---------- auth pages (login & signup) ---------- */
  function bindPasswordToggle(btn, input) {
    if (!btn || !input) return;
    btn.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-pressed', show);
      btn.textContent = show ? 'Hide' : 'Show';
    });
  }

  function validateField(input, errEl) {
    if (!input || !errEl) return true;
    let msg = '';
    if (input.validity.valueMissing) msg = 'This field is required.';
    else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) msg = 'Enter a valid email address.';
    else if (input.minLength > 0 && input.value.length < input.minLength) msg = `Enter at least ${input.minLength} characters.`;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    errEl.textContent = msg;
    return !msg;
  }

  function loginPage() {
    const form = $('#login-form'); if (!form) return;
    const email = $('#login-email'), pwd = $('#login-password');
    bindPasswordToggle($('#toggle-login-pwd'), pwd);
    [email, pwd].forEach((inp) => {
      const err = $(`#${inp.id}-err`);
      inp.addEventListener('blur', () => { if (inp.value) validateField(inp, err); });
      inp.addEventListener('input', () => { if (inp.getAttribute('aria-invalid') === 'true') validateField(inp, err); });
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const okEmail = validateField(email, $('#login-email-err'));
      const okPwd = validateField(pwd, $('#login-password-err'));
      if (!okEmail) { email.focus(); return; }
      if (!okPwd) { pwd.focus(); return; }
      const existing = getMember();
      store.set('hx-member', { email: email.value.trim(), name: existing?.name || email.value.split('@')[0], pro: existing?.pro ?? true });
      store.set('hx-subscribed', true);
      const status = $('#login-status');
      status.className = 'form-msg ok';
      status.textContent = 'Signed in. Redirecting to your daily reader…';
      setTimeout(() => { location.href = `${BASE}reader.html`; }, 450);
    });
    $$('[data-sso]').forEach((b) => {
      b.addEventListener('click', () => {
        store.set('hx-member', { email: 'reader@horixon.ai', name: `${b.dataset.sso} Reader`, pro: true });
        store.set('hx-subscribed', true);
        const status = $('#login-status');
        status.className = 'form-msg ok';
        status.textContent = `Authenticated via ${b.dataset.sso}. Redirecting…`;
        setTimeout(() => { location.href = `${BASE}reader.html`; }, 450);
      });
    });
  }

  function signupPage() {
    const form = $('#signup-form'); if (!form) return;
    const plan = new URLSearchParams(location.search).get('plan') || 'pro-monthly';
    const planText = $('#plan-label'), planPrice = $('#plan-price'), submitBtn = $('#signup-submit');
    if (plan === 'pro-annual') {
      if (planText) planText.textContent = 'Plan: Horixon Pro Annual (7 days free)';
      if (planPrice) planPrice.textContent = `${C.proPriceAnnual || '$90'}/yr after`;
      if (submitBtn) submitBtn.textContent = `Create account & continue · ${C.proPriceAnnual || '$90'}/yr`;
    } else if (plan === 'weekly') {
      if (planText) planText.textContent = 'Plan: The Horixon Weekly + Free Templates';
      if (planPrice) planPrice.textContent = 'Free forever';
      if (submitBtn) submitBtn.textContent = 'Create free account';
    } else {
      if (planText) planText.textContent = 'Plan: Horixon Pro Monthly (7 days free)';
      if (planPrice) planPrice.textContent = `${C.proPriceMonthly || '$9'}/mo after`;
      if (submitBtn) submitBtn.textContent = `Create account & start 7-day trial`;
    }

    const name = $('#signup-name'), email = $('#signup-email'), pwd = $('#signup-password');
    bindPasswordToggle($('#toggle-signup-pwd'), pwd);
    [name, email, pwd].forEach((inp) => {
      const err = $(`#${inp.id}-err`);
      inp.addEventListener('blur', () => { if (inp.value) validateField(inp, err); });
      inp.addEventListener('input', () => { if (inp.getAttribute('aria-invalid') === 'true') validateField(inp, err); });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const checks = [
        [name, validateField(name, $('#signup-name-err'))],
        [email, validateField(email, $('#signup-email-err'))],
        [pwd, validateField(pwd, $('#signup-password-err'))],
      ];
      const firstBad = checks.find(([, ok]) => !ok);
      if (firstBad) { firstBad[0].focus(); return; }
      const isPro = plan !== 'weekly';
      store.set('hx-member', { name: name.value.trim(), email: email.value.trim(), pro: false, pendingPlan: plan });
      store.set('hx-subscribed', true);
      const status = $('#signup-status');
      status.className = 'form-msg ok';
      if (isPro) {
        status.textContent = 'Account created. Opening checkout…';
        setTimeout(() => { location.href = `${BASE}pro.html?plan=${encodeURIComponent(plan)}#checkout`; }, 450);
      } else {
        status.textContent = 'Free reader account created. Redirecting…';
        setTimeout(() => { location.href = `${BASE}templates.html`; }, 450);
      }
    });
  }

  /* ---------- other pages ---------- */
  async function liveAlerts(root) {
    try {
      const { items = [], updatedAt } = await getJson('data/alerts.json');
      if (!items.length) return;
      const tg = C.telegramUrl ? ` · <a href="${esc(C.telegramUrl)}" target="_blank" rel="noopener">Get these on Telegram</a>` : '';
      root.insertAdjacentHTML('beforebegin', `<section class="rail-inset" style="margin-bottom:1.5rem">
        <h2 style="font-size:1.1rem;display:flex;align-items:center;gap:0.5rem"><span class="live-dot" aria-hidden="true"></span> Live alerts</h2>
        <p>Last sent ${new Date(updatedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}${tg}</p>
        <ul class="hot-index">${items.slice(0, 6).map((a) => `<li><span class="rank">${new Date(a.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span><a href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.title)}</a></li>`).join('')}</ul>
      </section>`);
    } catch { /* no alerts yet */ }
  }

  async function hotPage() {
    const root = $('#feed');
    await liveAlerts(root);
    try {
      const { items, generatedAt } = await getJson('data/hot.json');
      const stamp = $('#issue-meta');
      if (stamp) stamp.textContent = `Last 48 hours · updated ${new Date(generatedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`;
      root.innerHTML = `<div class="feed">${items.map((i) => storyRow(i, { showDate: true })).join('')}</div>`;
      bindStories(root, items);
      document.dispatchEvent(new CustomEvent('horixon:rendered', { detail: { root } }));
    } catch { root.innerHTML = '<div class="empty">No hot list yet.</div>'; }
    hotRail();
  }

  async function dailyPage() {
    const root = $('#daily'), arch = $('#archive');
    let index = [];
    try { index = await getJson('data/daily/index.json'); }
    catch { root.innerHTML = '<div class="empty">The first daily digest appears after the first daily run.</div>'; return; }
    const date = new URLSearchParams(location.search).get('date') || index[0]?.date;
    arch.innerHTML = `<div class="rail-head"><h2>Past issues</h2></div><ul class="archive">${index.slice(0, 30).map((d) => `<li><span>#${d.issue} · ${d.date.slice(5)}</span><a href="?date=${d.date}"${d.date === date ? ' style="color:var(--accent);font-weight:600"' : ''}>${esc(d.headline)}</a></li>`).join('')}</ul>`;
    await loadAds();
    let d;
    try { d = await getJson(`data/daily/${date}.json`); }
    catch { root.innerHTML = '<div class="empty">Issue not found.</div>'; return; }
    const nice = new Date(`${d.date}T12:00:00Z`).toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const secs = Object.entries(d.sections).filter(([, v]) => v.length);
    const pos = index.findIndex((x) => x.date === d.date);
    const prev = index[pos + 1], next = index[pos - 1];
    root.innerHTML = `
      <header class="page-header"><span class="kicker">Horixon Daily · Issue #${d.issue}</span><h1>${nice}</h1>
        <div class="stats-row"><div><b>${d.stats.stories}</b><span>stories</span></div><div><b>${d.stats.sources}</b><span>sources</span></div><div><b>${d.stats.firstParty}</b><span>first-party</span></div><div><b>~${d.stats.readMinutes} min</b><span>read</span></div></div>
      </header>
      <nav class="chips" aria-label="Issue sections">${secs.map(([k, v]) => `<a class="chip" href="#s-${k}">${CAT[k]} · ${v.length}</a>`).join('')}<a class="chip" href="${BASE}d/${d.date}.html">Shareable static page</a></nav>
      ${storyRow(d.lead, { showDate: true, lead: true })}
      <div class="day-head"><h2>Today's highlights</h2></div>
      <div class="feed">${d.highlights.map((i) => storyRow(i, { showDate: true })).join('')}</div>
      ${upgradeStrip()}
      ${promo(pickAd('daily', { n: d.issue }), 'daily')}
      ${secs.map(([k, v]) => `<div class="day-head" id="s-${k}"><h2>${CAT[k]}</h2><span>${v.length}</span></div><div class="feed">${v.map((i) => storyRow(i, { showDate: true })).join('')}</div>`).join('')}
      <p style="display:flex;justify-content:space-between;padding-top:1.5rem">${prev ? `<a href="?date=${prev.date}">← #${prev.issue} ${prev.date}</a>` : '<span></span>'}${next ? `<a href="?date=${next.date}">#${next.issue} ${next.date} →</a>` : ''}</p>`;
    bindStories(root, [d.lead, ...d.highlights, ...secs.flatMap(([, v]) => v)]);
    document.dispatchEvent(new CustomEvent('horixon:rendered', { detail: { root } }));
  }

  async function weeklyPage() {
    const root = $('#weekly');
    let index = [];
    try { index = await getJson('data/weekly/index.json'); }
    catch { root.innerHTML = '<div class="empty">The first weekly digest is published on Monday. <a href="newsletter.html">Subscribe</a> to get it by email.</div>'; return; }
    const wk = new URLSearchParams(location.search).get('week') || index[0]?.week;
    const d = await getJson(`data/weekly/${wk}.json`).catch(() => null);
    if (!d) { root.innerHTML = '<div class="empty">Week not found.</div>'; return; }
    root.innerHTML = `<header class="page-header"><span class="kicker">Horixon Weekly · ${d.week}</span><h1>The ${d.top.length} AI stories that mattered this week</h1><p class="lead">${d.total} stories tracked across 25+ sources.</p></header>
      <div class="feed">${d.top.map((i) => storyRow(i, { showDate: true })).join('')}</div>
      ${d.github.length ? `<div class="day-head"><h2>GitHub this week</h2></div><div class="feed">${d.github.map((i) => storyRow(i, { showDate: true })).join('')}</div>` : ''}
      <div class="inset-cta"><div><span class="kicker">Monday Inbox</span><h3>Get this in your inbox every Monday</h3><p>Free. One email a week. Unsubscribe anytime.</p></div><div style="min-width:260px;flex:1;max-width:420px">${formHtml('weekly-page')}</div></div>
      <section style="margin-top:1.5rem"><h2 style="font-size:1.25rem;margin-bottom:0.75rem">Past weeks</h2><ul class="archive">${index.map((w) => `<li><span>${w.week}</span><a href="?week=${w.week}">${esc(w.headline)}</a></li>`).join('')}</ul></section>`;
    bindStories(root, [...d.top, ...d.github]);
    bindForms(root);
    document.dispatchEvent(new CustomEvent('horixon:rendered', { detail: { root } }));
  }

  async function topicsPage() {
    const root = $('#topics');
    try {
      const { topics } = await getJson('data/topics.json');
      root.innerHTML = `<div class="chips">${topics.map((t) => `<a class="chip" href="all.html?topic=${encodeURIComponent(t.tag)}">#${esc(t.tag)} <span class="mono muted">${t.count}</span></a>`).join('')}</div>`;
    } catch { root.innerHTML = '<div class="empty">No topics yet.</div>'; }
  }

  function savedPage() {
    const root = $('#feed');
    const items = Object.values(saved).filter(Boolean);
    root.innerHTML = items.length ? `<div class="feed">${items.map((i) => storyRow(i, { showDate: true })).join('')}</div>` : '<div class="empty">Nothing saved yet. Tap ☆ Save on any story. Saved stories stay in this browser.</div>';
    bindStories(root, items);
    hotRail();
  }

  /* ---------- forms (newsletter + lead magnet) ---------- */
  function formHtml(source, { cta = 'Subscribe free', list = 'weekly' } = {}) {
    return `<form class="subscribe-form" data-subscribe data-source="${source}" data-list="${list}" novalidate>
      <div class="subscribe"><label class="sr" for="em-${source}">Email address</label><input class="input" id="em-${source}" type="email" name="email" placeholder="you@company.com" autocomplete="email" spellcheck="false" required><button class="btn ink" type="submit">${cta}</button></div>
      <div class="form-msg" role="status"></div></form>`;
  }

  function bindForms(root = document) {
    $$('[data-form-slot]', root).forEach((slot) => {
      slot.outerHTML = formHtml(slot.dataset.formSlot, { cta: slot.dataset.cta, list: slot.dataset.list });
    });
    $$('form[data-subscribe]', root).forEach((f) => {
      if (f.dataset.bound) return;
      f.dataset.bound = '1';
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const msg = $('.form-msg', f), email = f.email.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          msg.className = 'form-msg err';
          msg.textContent = 'Please enter a valid email address.';
          f.email.setAttribute('aria-invalid', 'true');
          f.email.focus();
          return;
        }
        f.email.setAttribute('aria-invalid', 'false');
        const btn = $('button', f); btn.disabled = true;
        const fd = new FormData(); fd.append('email', email); fd.append('source', f.dataset.source); fd.append('list', f.dataset.list || 'weekly');
        try {
          if (C.newsletterEndpoint) await fetch(C.newsletterEndpoint, { method: 'POST', body: fd, mode: 'no-cors' });
          store.set('hx-subscribed', true);
          msg.className = 'form-msg ok';
          msg.textContent = C.newsletterEndpoint ? "You're in. Check your inbox to confirm." : "You're in (demo mode: set newsletterEndpoint in assets/config.js to collect emails).";
          f.dispatchEvent(new CustomEvent('subscribed', { bubbles: true }));
          f.reset();
        } catch {
          msg.className = 'form-msg err';
          msg.textContent = 'Something went wrong. Please try again.';
        }
        btn.disabled = false;
      });
    });
  }

  function templatesPage() {
    const grid = $('#tpl-grid'); if (!grid) return;
    const unlocked = store.get('hx-subscribed', false) || !!getMember();
    grid.innerHTML = (C.templates || []).map((t) => `<article class="tpl">
      <span class="kicker">Builder Kit</span>
      <h3>${esc(t.title)}</h3>
      <p>${esc(t.desc)}</p>
      <a class="btn ${unlocked ? '' : 'ghost'}" data-tpl href="${unlocked ? BASE + esc(t.file) : '#get'}" ${unlocked ? 'download' : ''}>${unlocked ? 'Download .md ↓' : 'Unlock free'}</a>
    </article>`).join('');
    document.addEventListener('subscribed', () => {
      $$('[data-tpl]', grid).forEach((a, n) => {
        const t = C.templates[n];
        a.href = BASE + t.file;
        a.setAttribute('download', '');
        a.textContent = 'Download .md ↓';
        a.classList.remove('ghost');
      });
      const ok = $('#unlocked'); if (ok) ok.hidden = false;
    });
    if (unlocked) { const ok = $('#unlocked'); if (ok) ok.hidden = false; }
  }

  function proPage() {
    const monthlyBtn = $('#bill-monthly'), annualBtn = $('#bill-annual');
    const proBtn = $('#pro-primary-cta'), checkoutBtn = $('#checkout-submit'), checkoutEmail = $('#checkout-email');
    const member = getMember();
    if (member?.email && checkoutEmail) checkoutEmail.value = member.email;

    const setCycle = (annual) => {
      monthlyBtn?.setAttribute('aria-pressed', String(!annual));
      annualBtn?.setAttribute('aria-pressed', String(annual));
      const price = annual ? (C.proPriceAnnual || '$90') : (C.proPriceMonthly || '$9');
      const unit = annual ? '/ year' : '/ month';
      if (proBtn) proBtn.textContent = `Start 7-day trial · ${price}${annual ? '/yr' : '/mo'}`;
      if (checkoutBtn) checkoutBtn.textContent = `Start trial · ${price}${annual ? '/yr' : '/mo'}`;
      const dynPrice = $('#dyn-pro-price');
      if (dynPrice) dynPrice.innerHTML = `${esc(price)} <small>${unit}</small>`;
    };

    const initAnnual = new URLSearchParams(location.search).get('plan') === 'pro-annual';
    setCycle(initAnnual);
    monthlyBtn?.addEventListener('click', () => setCycle(false));
    annualBtn?.addEventListener('click', () => setCycle(true));

    $$('[data-price]').forEach((el) => { el.firstChild.textContent = C[el.dataset.price] || el.firstChild.textContent; });
    $$('[data-checkout]').forEach((a) => {
      const url = C[a.dataset.checkout];
      if (url) a.href = url;
    });

    const checkoutForm = $('#pro-checkout-form');
    checkoutForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = checkoutEmail.value.trim();
      const msg = $('#checkout-msg');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        checkoutEmail.setAttribute('aria-invalid', 'true');
        msg.className = 'form-msg err';
        msg.textContent = 'Enter a valid email address to start your trial.';
        checkoutEmail.focus();
        return;
      }
      checkoutEmail.setAttribute('aria-invalid', 'false');
      const annual = annualBtn?.getAttribute('aria-pressed') === 'true';
      const url = annual ? C.proCheckoutAnnual : C.proCheckoutMonthly;
      if (url) { location.href = url; return; }
      store.set('hx-member', { ...(getMember() || {}), email, name: getMember()?.name || email.split('@')[0], pro: true });
      store.set('hx-subscribed', true);
      msg.className = 'form-msg ok';
      msg.textContent = 'Pro trial activated in demo mode. All reader briefings are now unlocked.';
      shell();
    });
  }

  async function goPage() {
    const slug = new URLSearchParams(location.search).get('to');
    const msg = $('#go-msg');
    try {
      const list = await getJson('data/affiliates.json');
      const a = list.find((x) => x.slug === slug);
      if (!a || !/^https?:\/\//.test(a.target)) throw new Error('unknown');
      const clicks = store.get('hx-go', {}); clicks[slug] = (clicks[slug] || 0) + 1; store.set('hx-go', clicks);
      track(a.kind === 'ad' ? 'ad_redirect' : 'affiliate_click', { partner: a.partner, slug, placement: a.placement || '', campaign: a.campaign || '' });
      msg.innerHTML = `Taking you to <b>${esc(a.partner)}</b>… <a href="${esc(a.target)}" rel="sponsored noopener">Continue</a>`;
      location.replace(a.target);
    } catch { msg.innerHTML = `Link not found. <a href="${BASE}index.html">Back to Horixon</a>`; }
  }

  async function advertisePage() {
    const [latest, health] = await Promise.all([getJson('data/latest.json').catch(() => null), getJson('data/health.json').catch(() => null)]);
    const set = (id, v) => { const el = $(id); if (el && v != null) el.textContent = v; };
    if (latest) {
      set('#st-week', latest.count);
      set('#st-day', Math.round(latest.count / 7));
      set('#st-sources', new Set(latest.items.map((i) => i.source)).size);
      const cats = {}; latest.items.forEach((i) => { cats[i.category] = (cats[i.category] || 0) + 1; });
      const el = $('#st-cats'); if (el) el.innerHTML = Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span class="chip">${CAT[k] || k} · ${v}</span>`).join('');
    }
    if (health) set('#st-updated', new Date(health.generatedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }));
  }

  if (C.plausibleDomain) {
    window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };
    const sc = document.createElement('script'); sc.defer = true; sc.dataset.domain = C.plausibleDomain; sc.src = 'https://plausible.io/js/script.js'; document.head.appendChild(sc);
  }

  /* ---------- boot ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName || '')) {
      const q = $('#q'); if (q) { e.preventDefault(); q.focus(); }
    }
  });
  shell();
  bindForms();
  const routes = {
    featured: () => feedPage({ featured: true }),
    all: () => feedPage({ featured: false }),
    hot: hotPage,
    daily: dailyPage,
    weekly: weeklyPage,
    topics: topicsPage,
    saved: savedPage,
    reader: readerPage,
    login: loginPage,
    signup: signupPage,
    templates: templatesPage,
    pro: proPage,
    go: goPage,
    advertise: advertisePage,
  };
  routes[page]?.();
})();
