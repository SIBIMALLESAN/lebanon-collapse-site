// Lebanon in Collapse — site logic.
// Content lives in content/*.md and data/*.json; this file only renders it.

// Tabs in display order. `target` is the word goal for that tab (0 = no goal).
const TABS = [
  { id: 'overview',         title: 'Overview',         type: 'markdown', file: 'content/overview.md',         target: 350 },
  { id: 'timeline',         title: 'Timeline',         type: 'timeline', file: 'data/timeline.json',          target: 400 },
  { id: 'middle-class',     title: 'Middle Class',     type: 'markdown', file: 'content/middle-class.md',     target: 500 },
  { id: 'healthcare',       title: 'Healthcare',       type: 'markdown', file: 'content/healthcare.md',       target: 500 },
  { id: 'education',        title: 'Education',        type: 'markdown', file: 'content/education.md',        target: 500 },
  { id: 'financial-crisis', title: 'Financial Crisis', type: 'markdown', file: 'content/financial-crisis.md', target: 500 },
  { id: 'voices',           title: 'Voices',           type: 'voices',   file: 'data/voices.json',            target: 250 },
  { id: 'sources',          title: 'Sources',          type: 'markdown', file: 'content/sources.md',          target: 0 },
];
const SITE_TARGET = 3000; // ~10 double-spaced pages

const view = document.getElementById('view');
const nav = document.getElementById('tabs');
const progress = document.getElementById('progress');
let activeCharts = [];
let chartData = null;

// ---------- helpers ----------

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Words inside [square brackets] are placeholders and don't count.
function countWords(text) {
  return text.replace(/\[[^\]]*\]/g, ' ').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
}

async function load(file, asJson) {
  const res = await fetch(file, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Could not load ${file} (${res.status})`);
  return asJson ? res.json() : res.text();
}

function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function imagePlaceholder(src, caption) {
  return `<div class="img-placeholder" role="img" aria-label="Image placeholder">
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z"/></svg>
    <span>Image goes here</span>
    <code>${esc(src)}</code>
    ${caption ? `<small>${esc(caption)}</small>` : ''}
  </div>`;
}

// Swap any image that fails to load for a visible placeholder.
function watchImages(root) {
  root.querySelectorAll('img').forEach(img => {
    const swap = () => { img.outerHTML = imagePlaceholder(img.getAttribute('src'), ''); };
    if (img.complete && img.naturalWidth === 0) swap();
    else img.addEventListener('error', swap, { once: true });
  });
}

function figure(src, caption) {
  if (!src) return '';
  return `<figure class="figure"><img src="${esc(src)}" alt="${esc(caption)}">${caption ? `<figcaption>${marked.parseInline(caption)}</figcaption>` : ''}</figure>`;
}

// ---------- markdown ----------

function renderStats(body) {
  const cards = body.trim().split('\n').filter(Boolean).map(line => {
    const [value, ...rest] = line.split('|');
    return `<div class="stat"><span class="stat-value">${esc(value.trim())}</span><span class="stat-label">${marked.parseInline(rest.join('|').trim())}</span></div>`;
  }).join('');
  return `<div class="stats">${cards}</div>`;
}

marked.use({
  renderer: {
    code(code, lang) {
      if (lang === 'stats') return renderStats(code);
      if (lang === 'chart') return `<div class="chart-block" data-chart="${esc(code.trim())}"></div>`;
      return false;
    },
    image(href, title, text) {
      return figure(href, title || text);
    },
    paragraph(text) {
      return text.startsWith('<figure') ? text + '\n' : `<p>${text}</p>\n`;
    },
  },
});

function markdownWords(root) {
  return [...root.querySelectorAll('p, li')]
    .filter(el => !el.closest('.stats, figure, .chart-block'))
    .reduce((n, el) => n + countWords(el.textContent), 0);
}

async function renderMarkdown(tab) {
  const html = marked.parse(await load(tab.file));
  view.innerHTML = `<article class="prose">${html}</article>`;
  watchImages(view);
  await renderCharts(view);
  return markdownWords(view);
}

// ---------- charts ----------

async function renderCharts(root) {
  const blocks = root.querySelectorAll('.chart-block');
  if (!blocks.length) return;
  chartData ??= await load('data/charts.json', true).catch(() => ({}));
  const palette = [cssVar('--chart-1'), cssVar('--chart-2'), cssVar('--chart-3')];

  blocks.forEach(block => {
    const id = block.dataset.chart;
    const cfg = chartData[id];
    const title = cfg?.title || id;
    const hasData = cfg?.labels?.length && cfg.datasets?.some(d => d.data?.length);

    if (!hasData || !window.Chart) {
      block.innerHTML = `<div class="chart-placeholder">
        <strong>Chart: ${esc(title)}</strong>
        <span>${window.Chart ? `Add numbers for <code>${esc(id)}</code> in <code>data/charts.json</code>.` : 'Chart library could not load (are you offline?).'}</span>
      </div>`;
      return;
    }

    block.innerHTML = `<figure class="chart-figure">
      <figcaption class="chart-title">${esc(title)}</figcaption>
      <div class="chart-canvas"><canvas></canvas></div>
      ${cfg.source ? `<p class="chart-source">Source: ${marked.parseInline(cfg.source)}</p>` : ''}
    </figure>`;
    const muted = cssVar('--muted'), grid = cssVar('--border');
    activeCharts.push(new Chart(block.querySelector('canvas'), {
      type: cfg.type || 'line',
      data: {
        labels: cfg.labels,
        datasets: cfg.datasets.map((d, i) => ({
          borderColor: palette[i % 3], backgroundColor: palette[i % 3],
          borderWidth: 2, pointRadius: 3, tension: 0.25, ...d,
        })),
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: cfg.datasets.length > 1, labels: { color: muted } } },
        scales: {
          x: { ticks: { color: muted }, grid: { display: false } },
          y: { ticks: { color: muted }, grid: { color: grid }, title: { display: !!cfg.yLabel, text: cfg.yLabel, color: muted } },
        },
      },
    }));
  });
}

// ---------- filter chips (timeline + voices) ----------

function chips(options) {
  return `<div class="chips" role="group" aria-label="Filter">${['All', ...options].map((c, i) =>
    `<button type="button" class="chip" data-filter="${esc(c)}" aria-pressed="${i === 0}">${esc(c)}</button>`).join('')}</div>`;
}

function wireChips(root, itemSelector) {
  root.querySelectorAll('.chip').forEach(btn => btn.addEventListener('click', () => {
    root.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', b === btn));
    const f = btn.dataset.filter;
    root.querySelectorAll(itemSelector).forEach(el => { el.hidden = f !== 'All' && el.dataset.filter !== f; });
  }));
}

// ---------- timeline ----------

async function renderTimeline(tab) {
  const data = await load(tab.file, true);
  view.innerHTML = `
    <article class="prose"><h1>${esc(data.title)}</h1><p>${marked.parseInline(data.intro || '')}</p></article>
    <div class="toolbar">${chips(data.categories || [])}<button type="button" class="link-btn" id="expand-all">Expand all</button></div>
    <ol class="timeline">${data.events.map((e, i) => `
      <li class="tl-item" data-filter="${esc(e.category)}">
        <span class="tl-dot" aria-hidden="true"></span>
        <button type="button" class="tl-head" aria-expanded="false" aria-controls="tl-${i}">
          <span class="tl-date">${esc(e.date)}</span>
          <span class="tl-title">${esc(e.title)}</span>
          <span class="tl-cat">${esc(e.category)}</span>
        </button>
        <div class="tl-body" id="tl-${i}" hidden>
          ${figure(e.image, e.imageCaption)}
          <p>${marked.parseInline(e.text || '')}</p>
          ${e.source ? `<p class="tl-source">Source: ${marked.parseInline(e.source)}</p>` : ''}
        </div>
      </li>`).join('')}
    </ol>`;

  const toggle = (head, open) => {
    head.setAttribute('aria-expanded', open);
    document.getElementById(head.getAttribute('aria-controls')).hidden = !open;
  };
  view.querySelectorAll('.tl-head').forEach(h => h.addEventListener('click', () => toggle(h, h.getAttribute('aria-expanded') !== 'true')));
  const expandAll = view.querySelector('#expand-all');
  expandAll.addEventListener('click', () => {
    const open = expandAll.textContent === 'Expand all';
    view.querySelectorAll('.tl-head').forEach(h => toggle(h, open));
    expandAll.textContent = open ? 'Collapse all' : 'Expand all';
  });
  wireChips(view, '.tl-item');
  watchImages(view);
  return timelineWords(data);
}

function timelineWords(data) {
  return countWords([data.intro, ...data.events.flatMap(e => [e.title, e.text])].join(' '));
}

// ---------- voices ----------

function initials(name) {
  const letters = name.replace(/\[[^\]]*\]/g, '').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2);
  return letters || '?';
}

async function renderVoices(tab) {
  const data = await load(tab.file, true);
  view.innerHTML = `
    <article class="prose"><h1>${esc(data.title)}</h1><p>${marked.parseInline(data.intro || '')}</p></article>
    <div class="toolbar">${chips(data.topics || [])}</div>
    <div class="voices">${data.voices.map(v => `
      <figure class="voice" data-filter="${esc(v.topic)}">
        <blockquote>${marked.parseInline(v.quote || '')}</blockquote>
        <figcaption>
          ${v.image ? `<img class="avatar" src="${esc(v.image)}" alt="">` : `<span class="avatar">${esc(initials(v.name || ''))}</span>`}
          <span><strong>${esc(v.name)}</strong><span class="voice-role">${esc(v.role)}</span>
          ${v.source ? `<span class="voice-source">${marked.parseInline(v.source)}</span>` : ''}</span>
        </figcaption>
        <span class="voice-topic">${esc(v.topic)}</span>
      </figure>`).join('')}
    </div>`;
  wireChips(view, '.voice');
  view.querySelectorAll('img.avatar').forEach(img => img.addEventListener('error', () => {
    img.outerHTML = '<span class="avatar">?</span>';
  }, { once: true }));
  return voicesWords(data);
}

function voicesWords(data) {
  return countWords([data.intro, ...data.voices.flatMap(v => [v.quote, v.role])].join(' '));
}

// ---------- word-count progress ----------

// Counts every tab without rendering it, for the whole-site total.
async function tabWords(tab) {
  if (tab.type === 'markdown') {
    const div = document.createElement('div');
    div.innerHTML = marked.parse(await load(tab.file));
    return markdownWords(div);
  }
  const data = await load(tab.file, true);
  return tab.type === 'timeline' ? timelineWords(data) : voicesWords(data);
}

async function showProgress(tab, words) {
  const counts = await Promise.all(TABS.map(t => tabWords(t).catch(() => 0)));
  const total = counts.reduce((a, b) => a + b, 0);
  const bar = (label, n, goal) => {
    const pct = Math.min(100, Math.round((n / goal) * 100));
    return `<div class="meter"><span class="meter-label">${label}</span>
      <span class="meter-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></span>
      <span class="meter-num">${n.toLocaleString()} / ${goal.toLocaleString()} words</span></div>`;
  };
  progress.innerHTML = (tab.target ? bar(`This tab`, words, tab.target) : '') + bar('Whole site', total, SITE_TARGET);
}

// ---------- routing ----------

const renderers = { markdown: renderMarkdown, timeline: renderTimeline, voices: renderVoices };

nav.innerHTML = TABS.map(t => `<a href="#${t.id}" data-tab="${t.id}">${esc(t.title)}</a>`).join('');

async function route() {
  const id = location.hash.slice(1) || TABS[0].id;
  const index = Math.max(0, TABS.findIndex(t => t.id === id));
  const tab = TABS[index];

  nav.querySelectorAll('a').forEach(a => {
    if (a.dataset.tab === tab.id) { a.setAttribute('aria-current', 'page'); a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    else a.removeAttribute('aria-current');
  });
  activeCharts.forEach(c => c.destroy());
  activeCharts = [];

  let words = 0;
  try {
    words = await renderers[tab.type](tab);
  } catch (err) {
    view.innerHTML = `<div class="error"><strong>Couldn't load this tab.</strong><p>${esc(err.message)}</p>
      <p>Start the site with <code>./serve.sh</code> and open <code>http://localhost:8000</code>. Opening <code>index.html</code> directly won't work.</p></div>`;
  }

  const prev = TABS[index - 1], next = TABS[index + 1];
  view.insertAdjacentHTML('beforeend', `<nav class="pager" aria-label="Previous and next">
    ${prev ? `<a href="#${prev.id}" class="pager-prev"><small>Previous</small>${esc(prev.title)}</a>` : '<span></span>'}
    ${next ? `<a href="#${next.id}" class="pager-next"><small>Next</small>${esc(next.title)}</a>` : '<span></span>'}
  </nav>`);

  document.title = `${tab.title} · Lebanon in Collapse`;
  showProgress(tab, words);
}

window.addEventListener('hashchange', () => { route().then(() => window.scrollTo(0, 0)); });
route();

// ---------- theme ----------

document.getElementById('theme-toggle').addEventListener('click', () => {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  if (activeCharts.length) route(); // redraw charts in the new colors
});
