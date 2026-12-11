/* ═══════════════════════════════════════════════════════════════
   STALLHART WIKI — Ortak Ansiklopedi Şablon Motoru (wiki-article.js)
   6 detay sayfasında (karakter, olay, hane, devlet, tanrı, canavar)
   Vikipedi şablonunu gerçek site özelliklerine bağlar.
═══════════════════════════════════════════════════════════════ */
'use strict';

(function (root) {
  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  function getLang() {
    return (root.Wiki && root.Wiki.Lang && root.Wiki.Lang.get()) || 'tr';
  }

  /* ── 1. VİKİPEDİ ÜST BAŞLIK + EYLEM SEKMELERİ ─────────────────── */
  function renderHeader(opts) {
    const l = getLang();
    const title = opts.title || '';
    const tagline = opts.tagline || (l === 'tr'
      ? 'Stallhart Ansiklopedisi, özgür evren arşivi'
      : 'Stallhart Encyclopedia, the open world archive');
    const verifiedText = opts.verifiedText || (l === 'tr' ? 'Kontrol Edilmiş' : 'Verified Archive');
    const breadcrumbs = Array.isArray(opts.breadcrumbs) ? opts.breadcrumbs : [];
    const activeTab = opts.activeTab || 'article';
    const isBookmarked = !!opts.bookmarked;
    const showBookmark = !!opts.bookmarkId;

    const crumbHTML = breadcrumbs.length ? `
      <span class="wp-crumb-sep" aria-hidden="true">·</span>
      <nav class="wp-crumb" aria-label="${l === 'tr' ? 'Gezinme yolu' : 'Breadcrumb'}">
        ${breadcrumbs.map((b, idx) => {
          const isLast = idx === breadcrumbs.length - 1;
          const sep = idx > 0 ? '<span class="wp-crumb-sep" aria-hidden="true">›</span>' : '';
          if (b.href && !isLast) {
            return `${sep}<a href="${esc(b.href)}">${esc(b.label)}</a>`;
          }
          return `${sep}<span class="wp-crumb-cur">${esc(b.label)}</span>`;
        }).join('')}
      </nav>` : '';

    return `
      <header class="wp-header">
        <div class="wp-title-row">
          <h1 class="wp-h1">${esc(title)}</h1>
          <button type="button" class="wp-lang-btn" data-wp-action="lang" title="${l === 'tr' ? 'Dili değiştir (Türkçe / English)' : 'Switch language (Turkish / English)'}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
            <span>${l === 'tr' ? 'TR / EN · 2 dil' : 'EN / TR · 2 langs'}</span>
          </button>
        </div>

        <div class="wp-tabs-row" role="navigation" aria-label="${l === 'tr' ? 'Madde araçları' : 'Article tools'}">
          <div class="wp-tabs-left" role="tablist">
            <button type="button" role="tab" class="wp-tab ${activeTab === 'article' ? 'is-active' : ''}" aria-selected="${activeTab === 'article'}" data-wp-action="article">
              ${l === 'tr' ? 'Madde' : 'Article'}
            </button>
            <button type="button" role="tab" class="wp-tab ${activeTab === 'talk' ? 'is-active' : ''}" aria-selected="${activeTab === 'talk'}" data-wp-action="talk">
              ${l === 'tr' ? 'Tartışma' : 'Talk'}
              <span class="wp-tab-count" id="wp-talk-count"></span>
            </button>
          </div>

          <div class="wp-tabs-right">
            <button type="button" class="wp-tab is-active" data-wp-action="read">
              ${l === 'tr' ? 'Oku' : 'Read'}
            </button>
            <button type="button" class="wp-tab" data-wp-action="edit">
              ${l === 'tr' ? 'Değiştir' : 'Edit'}
            </button>
            <button type="button" class="wp-tab" data-wp-action="source">
              ${l === 'tr' ? 'Kaynağı değiştir' : 'Edit source'}
            </button>
            <button type="button" class="wp-tab" data-wp-action="history">
              ${l === 'tr' ? 'Geçmişi gör' : 'View history'}
            </button>
            ${showBookmark ? `
              <button type="button" class="wp-icon-btn ${isBookmarked ? 'is-active' : ''}" data-wp-action="bookmark" title="${l === 'tr' ? 'Yer imlerine ekle / çıkar' : 'Toggle bookmark'}" aria-label="${l === 'tr' ? 'Yer imi' : 'Bookmark'}" aria-pressed="${isBookmarked}">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" ${isBookmarked ? 'fill="currentColor"' : ''}/></svg>
              </button>` : ''}
            <button type="button" class="wp-icon-btn" data-wp-action="share" title="${l === 'tr' ? 'Kalıcı bağlantıyı kopyala' : 'Copy permalink'}" aria-label="${l === 'tr' ? 'Paylaş' : 'Share'}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
            </button>
          </div>
        </div>

        <div class="wp-tagline-row">
          <div class="wp-tagline-left">
            <span class="wp-site-tagline">${esc(tagline)}</span>
            ${crumbHTML}
          </div>
          <span class="wp-verified-status">
            <svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            <span>${esc(verifiedText)}</span>
          </span>
        </div>
      </header>`;
  }

  /* ── 2. İÇİNDEKİLER KUTUSU (AÇILIR/KAPANIR) ───────────────────── */
  function renderToc(items, { collapsed = false } = {}) {
    if (!items || !items.length) return '';
    const l = getLang();
    return `
      <nav class="wp-toc${collapsed ? ' is-collapsed' : ''}" aria-label="${l === 'tr' ? 'İçindekiler' : 'Contents'}">
        <div class="wp-toc-head">
          <span>${l === 'tr' ? 'İçindekiler' : 'Contents'}</span>
          <button type="button" class="wp-toc-toggle" data-wp-toc-toggle aria-expanded="${!collapsed}">[${l === 'tr' ? (collapsed ? 'göster' : 'gizle') : (collapsed ? 'show' : 'hide')}]</button>
        </div>
        <ol class="wp-toc-list">
          ${items.map((it, idx) => `
            <li class="${it.sub ? 'is-sub' : ''}">
              <span class="wp-toc-num">${esc(it.num || String(idx + 1))}</span>
              <a href="#${esc(it.id)}">${esc(it.label)}</a>
            </li>`).join('')}
        </ol>
      </nav>`;
  }

  /* ── 3. BÖLÜM BAŞLIĞI ([değiştir | kaynağı değiştir]) ────────── */
  function renderHeading(id, title, level, iconHtml) {
    const l = getLang();
    const tag = level === 3 ? 'h3' : 'h2';
    const cls = level === 3 ? 'wp-h3' : 'wp-h2';
    const icon = iconHtml ? `<span>${iconHtml}</span>` : '';
    return `
      <${tag} class="${cls}" id="${esc(id)}">
        <span class="wp-h2-title">${icon}<span>${esc(title)}</span></span>
        <span class="wp-edit-inline">[<button type="button" data-wp-action="edit-section" data-wp-section="${esc(title)}">${l === 'tr' ? 'değiştir' : 'edit'}</button> | <button type="button" data-wp-action="source">${l === 'tr' ? 'kaynağı değiştir' : 'edit source'}</button>]</span>
      </${tag}>`;
  }

  /* ── 4. INFOBOX (YAPILANDIRILMIŞ SAĞ BİLGİ KUTUSU + 2 SÜTUN) ─── */
  function renderInfobox(cfg) {
    const l = getLang();
    const title = cfg.title || '';
    const subhead = cfg.subhead || '';
    const media = cfg.media || null;
    const sections = cfg.sections || [];
    const actions = cfg.actions || [];

    const mediaHTML = media ? `
      <div class="wp-ib-media">
        <div class="wp-ib-media-frame ${media.contain ? 'is-contain' : ''}">
          ${media.src
            ? `<img src="${esc(media.src)}" alt="${esc(media.alt || title)}" data-zoom loading="eager" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex'">`
            : ''}
          <div class="wp-ib-placeholder" style="display:${media.src ? 'none' : 'flex'}">${media.placeholderHtml || esc(media.placeholder || (l === 'tr' ? 'Arşiv Görseli' : 'Archive Media'))}</div>
        </div>
        ${media.caption ? `<div class="wp-ib-caption">${esc(media.caption)}</div>` : ''}
      </div>` : '';

    const sectionsHTML = sections.map(sec => {
      if (sec.type === 'split') {
        const left = sec.left || [];
        const right = sec.right || [];
        const renderSide = list => `
          <ul class="wp-ib-faction-list">
            ${list.map(item => `
              <li class="wp-ib-faction-item ${item.sub ? 'is-sub' : ''}">
                ${item.color ? `<span class="wp-crest-chip" style="background:${esc(item.color)}"></span>` : ''}
                <span>${item.href ? `<a href="${esc(item.href)}">${esc(item.label)}</a>` : esc(item.label)}${item.note ? ` <small style="color:var(--parchd)">(${esc(item.note)})</small>` : ''}</span>
              </li>`).join('')}
          </ul>`;
        return `
          ${sec.title ? `<div class="wp-ib-section-bar">${esc(sec.title)}</div>` : ''}
          <div class="wp-ib-split">
            <div class="wp-ib-split-col">${renderSide(left)}</div>
            <div class="wp-ib-split-col">${renderSide(right)}</div>
          </div>`;
      }

      if (sec.type === 'subhead' && sec.title) {
        return `<div class="wp-ib-section-bar">${esc(sec.title)}</div>`;
      }

      const rows = (sec.rows || []).filter(Boolean);
      if (!rows.length) return '';
      return `
        ${sec.title ? `<div class="wp-ib-section-bar">${esc(sec.title)}</div>` : ''}
        <table class="wp-ib-table">
          <tbody>
            ${rows.map(r => `
              <tr>
                <th scope="row">${esc(r.k)}</th>
                <td>${r.v}</td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    }).join('');

    const actionsHTML = actions.length ? `
      <div class="wp-ib-actions">
        ${actions.map(a => a.href
          ? `<a class="wp-ib-action-btn" href="${esc(a.href)}">${esc(a.label)}</a>`
          : `<button type="button" class="wp-ib-action-btn" data-wp-custom="${esc(a.id || '')}">${esc(a.label)}</button>`
        ).join('')}
      </div>` : '';

    return `
      <aside class="wp-infobox" aria-label="${esc(title)}">
        <div class="wp-ib-title">${esc(title)}</div>
        ${subhead ? `<div class="wp-ib-subhead">${esc(subhead)}</div>` : ''}
        ${mediaHTML}
        ${sectionsHTML}
        ${actionsHTML}
      </aside>`;
  }

  /* ── 5. AÇILIR KAPANIR SERİ KUTUSU (NAVBOX) ───────────────────── */
  function renderNavbox(cfg) {
    const l = getLang();
    const title = cfg.title || '';
    const listHref = cfg.listHref || '#';
    const items = cfg.items || [];
    const groups = cfg.groups || null;
    const collapsed = !!cfg.collapsed;
    const wide = !!cfg.wide;

    const renderItems = arr => arr.map((it, idx) => {
      const sep = idx > 0 ? '<span class="wp-navbox-sep" aria-hidden="true">·</span> ' : '';
      if (it.current) {
        return `${sep}<span class="wp-nav-cur">${esc(it.label)}</span>`;
      }
      return `${sep}<a href="${esc(it.href)}">${esc(it.label)}</a>`;
    }).join('');

    let bodyHTML = '';
    if (groups && groups.length) {
      bodyHTML = `
        <div class="wp-navbox-group">
          ${groups.map(g => `
            <div class="wp-navbox-row">
              <div class="wp-navbox-group-label">${esc(g.label)}</div>
              <div class="wp-navbox-items">${renderItems(g.items || [])}</div>
            </div>`).join('')}
        </div>`;
    } else {
      bodyHTML = `<div class="wp-navbox-items">${renderItems(items)}</div>`;
    }

    return `
      <nav class="wp-navbox ${wide ? 'wp-navbox--wide' : ''} ${collapsed ? 'is-collapsed' : ''}" aria-label="${esc(title)}">
        <div class="wp-navbox-head">
          <span class="wp-navbox-gtd">
            <a href="${esc(listHref)}" title="${l === 'tr' ? 'Dizini göster' : 'Show index'}">G</a>
            <span aria-hidden="true">·</span>
            <button type="button" data-wp-action="talk" title="${l === 'tr' ? 'Tartışma' : 'Talk'}">T</button>
            <span aria-hidden="true">·</span>
            <button type="button" data-wp-action="edit" title="${l === 'tr' ? 'Değiştir' : 'Edit'}">D</button>
          </span>
          <span class="wp-navbox-title">${esc(title)}</span>
          <button type="button" class="wp-navbox-toggle" data-wp-navbox-toggle aria-expanded="${!collapsed}">[${collapsed ? (l === 'tr' ? 'Genişlet' : 'Expand') : (l === 'tr' ? 'Daralt' : 'Collapse')}]</button>
        </div>
        <div class="wp-navbox-body">${bodyHTML}</div>
      </nav>`;
  }

  function provinceMentionedInTitle(province, title) {
    const normalizeWords = text => root.Wiki.Fuzzy.normalize(text).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const sourceText = field => typeof field === 'string' ? field : field?.tr || field?.en || '';
    const titleWords = ' ' + normalizeWords(sourceText(title)) + ' ';
    return [sourceText(province.name), ...sourceText(province.capital).split('/')].some(value => {
      const name = normalizeWords(value.replace(/\([^)]*\)/g, ''));
      return name.length >= 4 && titleWords.includes(' ' + name + ' ');
    });
  }

  function renderRelated(entries) {
    const links = new Map();
    for (const entry of entries) {
      if (!entry?.label || !entry.href || links.has(entry.href)) continue;
      links.set(entry.href, entry);
    }
    if (!links.size) return '';
    const title = getLang() === 'tr' ? 'İlgili maddeler' : 'Related articles';
    return `
      <nav class="wp-related" aria-labelledby="wp-related-heading">
        <h2 id="wp-related-heading">${esc(title)}</h2>
        <ul class="wp-related-list">
          ${Array.from(links.values(), entry => `
            <li><a class="wp-btn-link wp-related-link" href="${esc(entry.href)}">
              <span class="wp-related-copy">
                ${entry.context ? `<span class="wp-related-context">${esc(entry.context)}</span>` : ''}
                <span class="wp-related-label">${esc(entry.label)}</span>
              </span>
              <span class="sw-ph ph-light ph-arrow-right" aria-hidden="true"></span>
            </a></li>`).join('')}
        </ul>
      </nav>`;
  }

  /* ── 6. DİPNOTLAR & KAYNAKÇA YÖNETİCİSİ ───────────────────────── */
  function createRefManager() {
    const refs = [];
    return {
      add(text, href) {
        const idx = refs.length + 1;
        refs.push({ idx, text, href: href || '' });
        return `<sup class="wp-ref-sup" id="cite_ref-${idx}"><a href="#cite_note-${idx}">[${idx}]</a></sup>`;
      },
      renderSection() {
        if (!refs.length) return '';
        const l = getLang();
        return `
          <section class="wp-references" id="kaynakca">
            ${renderHeading('kaynakca-baslik', l === 'tr' ? 'Kaynakça & Notlar' : 'References & Notes', 2)}
            <ol class="wp-ref-list">
              ${refs.map(r => `
                <li id="cite_note-${r.idx}">
                  <a class="wp-ref-back" href="#cite_ref-${r.idx}" title="${l === 'tr' ? 'Metne dön' : 'Back to text'}">↑</a>
                  ${r.href ? `<a href="${esc(r.href)}">${esc(r.text)}</a>` : esc(r.text)}
                </li>`).join('')}
            </ol>
          </section>`;
      }
    };
  }

  /* ── 7. GEÇMİŞİ GÖR MODALI ────────────────────────────────────── */
  function openHistoryModal(ctx) {
    const l = getLang();
    const existing = document.querySelector('.wp-modal-backdrop');
    if (existing) existing.remove();

    const entries = (ctx.historyEntries && ctx.historyEntries.length)
      ? ctx.historyEntries
      : [
          {
            label: l === 'tr' ? 'Veri Kaynağı' : 'Data Source',
            detail: ctx.sourceFile ? `data/${ctx.sourceFile}` : 'Stallhart Wiki Arşivi'
          },
          {
            label: l === 'tr' ? 'Son Kontrol Durumu' : 'Verification Status',
            detail: l === 'tr'
              ? 'Divan Vakanüvisleri tarafından doğrulandı · Canlı yama katmanı etkin'
              : 'Verified by Imperial Chroniclers · Live patch overlay active'
          }
        ];

    const backdrop = document.createElement('div');
    backdrop.className = 'wp-modal-backdrop';
    backdrop.innerHTML = `
      <div class="wp-modal" role="dialog" aria-modal="true" aria-label="${l === 'tr' ? 'Sayfa Geçmişi' : 'Page History'}">
        <div class="wp-modal-head">
          <h2>${esc(ctx.title || '')} — ${l === 'tr' ? 'Revizyon & Kaynak Geçmişi' : 'Revision & Source History'}</h2>
          <button type="button" class="wp-modal-close" aria-label="${l === 'tr' ? 'Kapat' : 'Close'}">✕</button>
        </div>
        <ul class="wp-hist-list">
          ${entries.map(it => `
            <li class="wp-hist-item">
              <strong>${esc(it.label)}:</strong> ${esc(it.detail)}
            </li>`).join('')}
        </ul>
      </div>`;

    const close = () => {
      backdrop.remove();
      document.removeEventListener('keydown', onKey);
    };
    const onKey = e => { if (e.key === 'Escape') close(); };
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop || e.target.closest('.wp-modal-close')) close();
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(backdrop);
  }

  /* ── 8. GENEL ETKİLEŞİM BAĞLANTILARI ───────────────────────────── */
  let currentContext = {};

  function setContext(ctx) {
    currentContext = ctx || {};
    updateTalkCount();
    const tooltip = root.Wiki?.Tooltip;
    if (!tooltip) return;
    tooltip.hide();
    document.querySelectorAll('.wp-article').forEach(article => tooltip.scan(article));
  }

  function updateTalkCount() {
    const el = document.getElementById('wp-talk-count');
    if (!el) return;
    const dvCount = document.querySelector('#divan-mount .dv-count');
    if (dvCount && dvCount.textContent.trim()) {
      const m = dvCount.textContent.match(/\d+/);
      el.textContent = m ? `(${m[0]})` : '';
    }
  }

  function setActiveTopTab(mode) {
    document.querySelectorAll('.wp-tabs-left .wp-tab').forEach(btn => {
      const act = btn.dataset.wpAction;
      const on = (mode === 'talk' && act === 'talk') || (mode !== 'talk' && act === 'article');
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });
  }

  function openSuggestion(extraNote) {
    const C = root.Wiki && root.Wiki.Community;
    if (C && typeof C.openSuggest === 'function') {
      C.openSuggest({
        type: currentContext.suggestType || currentContext.type || 'other',
        id: currentContext.id || '',
        title: extraNote ? `${currentContext.title || ''} (${extraNote})` : (currentContext.title || '')
      });
      return true;
    }
    return false;
  }

  function openSourceEditor() {
    const peBtn = document.getElementById('pe-toggle-btn') || document.querySelector('.pe-fab');
    if (peBtn) {
      peBtn.click();
      return;
    }
    if (!openSuggestion(getLang() === 'tr' ? 'Kaynak düzenleme' : 'Source edit')) {
      openHistoryModal(currentContext);
    }
  }

  function attachGlobalListeners() {
    if (root.__wpArticleListenersBound) return;
    root.__wpArticleListenersBound = true;

    document.addEventListener('click', e => {
      /* İçindekiler gizle/göster */
      const tocBtn = e.target.closest && e.target.closest('[data-wp-toc-toggle]');
      if (tocBtn) {
        const toc = tocBtn.closest('.wp-toc');
        if (toc) {
          const collapsed = toc.classList.toggle('is-collapsed');
          const l = getLang();
          tocBtn.setAttribute('aria-expanded', String(!collapsed));
          tocBtn.textContent = `[${collapsed ? (l === 'tr' ? 'göster' : 'show') : (l === 'tr' ? 'gizle' : 'hide')}]`;
        }
        return;
      }

      /* Navbox Daralt / Genişlet */
      const navBtn = e.target.closest && e.target.closest('[data-wp-navbox-toggle]');
      if (navBtn) {
        const box = navBtn.closest('.wp-navbox');
        if (box) {
          const collapsed = box.classList.toggle('is-collapsed');
          const l = getLang();
          navBtn.setAttribute('aria-expanded', String(!collapsed));
          navBtn.textContent = `[${collapsed ? (l === 'tr' ? 'Genişlet' : 'Expand') : (l === 'tr' ? 'Daralt' : 'Collapse')}]`;
        }
        return;
      }

      /* Dipnot vurgusu + pürüzsüz kaydırma */
      const refLink = e.target.closest && e.target.closest('a[href^="#cite_note-"], a[href^="#cite_ref-"]');
      if (refLink) {
        const targetId = refLink.getAttribute('href').slice(1);
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          targetEl.classList.add('is-flash');
          setTimeout(() => targetEl.classList.remove('is-flash'), 1600);
        }
        return;
      }

      /* Eksik madde (kırmızı link) → öneri penceresi */
      const miss = e.target.closest && e.target.closest('.wp-link-missing');
      if (miss) {
        e.preventDefault();
        openSuggestion(miss.textContent.trim());
        return;
      }

      /* Sekme ve Başlık Eylemleri */
      const actEl = e.target.closest && e.target.closest('[data-wp-action]');
      if (!actEl) return;
      const act = actEl.dataset.wpAction;

      if (act === 'lang') {
        if (root.Wiki && root.Wiki.Lang && typeof root.Wiki.Lang.toggle === 'function') {
          root.Wiki.Lang.toggle();
        }
      } else if (act === 'article' || act === 'read') {
        setActiveTopTab('article');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (act === 'talk') {
        setActiveTopTab('talk');
        const dv = document.getElementById('divan-mount');
        if (dv) {
          const wrap = dv.closest('.wp-divan-wrap');
          if (wrap) {
            wrap.classList.add('is-focused');
            setTimeout(() => wrap.classList.remove('is-focused'), 1800);
          }
          dv.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else if (act === 'edit') {
        openSuggestion();
      } else if (act === 'edit-section') {
        openSuggestion(actEl.dataset.wpSection || '');
      } else if (act === 'source') {
        openSourceEditor();
      } else if (act === 'history') {
        openHistoryModal(currentContext);
      } else if (act === 'bookmark') {
        const id = currentContext.bookmarkId;
        if (id && root.Wiki && root.Wiki.Bookmarks) {
          root.Wiki.Bookmarks.toggle(id);
          const on = root.Wiki.Bookmarks.has(id);
          actEl.classList.toggle('is-active', on);
          actEl.setAttribute('aria-pressed', String(on));
          const path = actEl.querySelector('path');
          if (path) path.setAttribute('fill', on ? 'currentColor' : 'none');
        }
      } else if (act === 'share') {
        const url = location.href;
        const notifyCopied = () => {
          const msg = getLang() === 'tr' ? 'Bağlantı kopyalandı.' : 'Permalink copied.';
          if (root.Wiki && root.Wiki.Community && root.Wiki.Community.util && root.Wiki.Community.util.toast) {
            root.Wiki.Community.util.toast(msg);
          } else if (root.Wiki && root.Wiki.Toast && root.Wiki.Toast.show) {
            root.Wiki.Toast.show(msg);
          }
          actEl.classList.add('is-active');
          setTimeout(() => actEl.classList.remove('is-active'), 1600);
        };
        if (navigator.share) {
          navigator.share({ title: document.title, url }).catch(() => {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(notifyCopied).catch(() => {});
        }
      }
    });

    /* Görsel büyütme (Infobox portreleri, harita & thumbnail) */
    document.addEventListener('click', e => {
      const im = e.target.closest && e.target.closest('.wp-page img[data-zoom]');
      if (!im || !im.src) return;
      const lb = document.createElement('div');
      lb.style.cssText = 'position:fixed;inset:0;z-index:960;background:rgba(5,8,15,.9);display:flex;align-items:center;justify-content:center;padding:2rem;cursor:zoom-out';
      const big = document.createElement('img');
      big.src = im.src;
      big.alt = im.alt || '';
      big.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;box-shadow:0 10px 40px rgba(0,0,0,.65)';
      lb.appendChild(big);
      const close = () => { lb.remove(); document.removeEventListener('keydown', onKey); };
      const onKey = ev => { if (ev.key === 'Escape') close(); };
      lb.addEventListener('click', close);
      document.addEventListener('keydown', onKey);
      document.body.appendChild(lb);
    });

    /* Divan yorum sayısı güncellenince Tartışma sekmesini senkronize et */
    const dvMount = document.getElementById('divan-mount');
    if (dvMount && typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => updateTalkCount()).observe(dvMount, { childList: true, subtree: true });
    }
  }

  attachGlobalListeners();

  root.SWWikiArticle = {
    renderHeader,
    renderToc,
    renderHeading,
    renderInfobox,
    renderNavbox,
    renderRelated,
    provinceMentionedInTitle,
    createRefManager,
    openHistoryModal,
    setContext,
    updateTalkCount
  };
})(window);
