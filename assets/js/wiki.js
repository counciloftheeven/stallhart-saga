/* SWRICH:BEGIN (assets/js/sw-rich.js kaynağından gömülüdür) */
/* ═══════════════════════════════════════════════════════════
   SWRich — Zengin metin (HTML) ortak yardımcıları
   ---------------------------------------------------------------
   · Karakter biyografisi / sözü artık HTML olarak saklanabilir.
     Bu modül hem yönetim panelinde (admin-rte.js) hem de sitede
     (wiki.js içine gömülü kopya) KULLANILIR.
   · Güvenlik: yalnızca beyaz listedeki etiket / öznitelik / stil
     geçer; script, olay işleyicileri (onclick…), javascript: bağlantıları
     ve şüpheli stil değerleri atılır.
   · Eski düz metin / Markdown içerik bozulmaz: isHtml() false ise
     site eski çizim yolunu kullanır.

   NOT: wiki.js içindeki kopya bu dosyadan üretilir
        (SWRICH:BEGIN ile SWRICH:END işaretleri arası). Değişiklik
        yaparsanız iki yeri de güncelleyin.
   ═══════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var TAGS = { P:1, BR:1, STRONG:1, B:1, EM:1, I:1, U:1, S:1, STRIKE:1, DEL:1, SPAN:1, DIV:1,
    H1:1, H2:1, H3:1, H4:1, UL:1, OL:1, LI:1, BLOCKQUOTE:1, HR:1, TABLE:1, THEAD:1, TBODY:1,
    TR:1, TH:1, TD:1, A:1, IMG:1, SUB:1, SUP:1, FIGURE:1, FIGCAPTION:1, CITE:1 };
  var DROP = { SCRIPT:1, STYLE:1, IFRAME:1, OBJECT:1, EMBED:1, SVG:1, MATH:1, FORM:1, INPUT:1,
    BUTTON:1, TEXTAREA:1, SELECT:1, LINK:1, META:1, TITLE:1, NOSCRIPT:1, TEMPLATE:1, AUDIO:1,
    VIDEO:1, CANVAS:1, HEAD:1 };

  var COLOR = /^(#[0-9a-f]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*[\d.]+\s*)?\)|[a-z]{3,20})$/i;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function isHtml(s) {
    return /^\s*<(p|h[1-6]|div|ul|ol|blockquote|table|hr|figure|span|br|img|strong|b|em|i|u|s|del|mark|cite)[\s>\/]/i.test(String(s || ''));
  }

  function mdInlineSafe(t) {
    return String(t || '')
      .replace(/\*\*\*([^\s\n](?:(?!\*\*\*).)*?[^\s\n]|[^\s*\n])\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*([^\s\n](?:(?!\*\*).)*?[^\s\n]|[^\s*\n])\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^\s*\n](?:[^*\n]*?[^\s*\n])?)\*(?=[^*]|$)/g, '$1<em>$2</em>')
      .replace(/(^|[^*])\*([^\s*\n](?:[^*\n]*?[^\s*\n])?)\*(?=[^*]|$)/g, '$1<em>$2</em>');
  }

  function stripMd(s) {
    return String(s == null ? '' : s)
      .replace(/\*\*\*([^\s\n](?:(?!\*\*\*).)*?[^\s\n]|[^\s*\n])\*\*\*/g, '$1')
      .replace(/\*\*([^\s\n](?:(?!\*\*).)*?[^\s\n]|[^\s*\n])\*\*/g, '$1')
      .replace(/(^|[^*])\*([^\s*\n](?:[^*\n]*?[^\s*\n])?)\*(?=[^*]|$)/g, '$1$2')
      .replace(/(^|[^*])\*([^\s*\n](?:[^*\n]*?[^\s*\n])?)\*(?=[^*]|$)/g, '$1$2');
  }

  function cleanStyle(str) {
    var out = [];
    String(str || '').split(';').forEach(function (d) {
      var i = d.indexOf(':');
      if (i < 0) return;
      var p = d.slice(0, i).trim().toLowerCase();
      var v = d.slice(i + 1).trim();
      if (!v || /url\(|expression|javascript|[<>\\@]|\/\*/i.test(v)) return;
      if (p === 'color' || p === 'background-color') {
        if (COLOR.test(v)) out.push(p + ':' + v);
      } else if (p === 'font-size') {
        var m = v.match(/^(\d+(?:\.\d+)?)(px|pt|em|rem|%)$/i);
        if (m) {
          var n = parseFloat(m[1]), u = m[2].toLowerCase();
          var ok = (u === 'px' && n >= 8 && n <= 96) || (u === 'pt' && n >= 6 && n <= 72) ||
                   ((u === 'em' || u === 'rem') && n >= 0.5 && n <= 5) || (u === '%' && n >= 50 && n <= 400);
          if (ok) out.push('font-size:' + m[1] + u);
        }
      } else if (p === 'font-family') {
        if (/^[\w\s'",\-]+$/.test(v)) out.push('font-family:' + v);
      } else if (p === 'text-align') {
        if (/^(left|right|center|justify)$/i.test(v)) out.push('text-align:' + v.toLowerCase());
      } else if (p === 'font-weight') {
        if (/^(normal|bold|[1-9]00)$/i.test(v)) out.push('font-weight:' + v.toLowerCase());
      } else if (p === 'font-style') {
        if (/^(normal|italic)$/i.test(v)) out.push('font-style:' + v.toLowerCase());
      } else if (p === 'text-decoration' || p === 'text-decoration-line') {
        if (/^(none|underline|line-through|underline line-through)$/i.test(v)) out.push('text-decoration:' + v.toLowerCase());
      }
    });
    return out.join(';');
  }

  function safeUrl(u, isImg) {
    u = String(u || '').trim();
    if (!u || u.slice(0, 2) === '//') return '';
    if (/^(https?:|mailto:)/i.test(u)) return (isImg && /^mailto:/i.test(u)) ? '' : u;
    if (isImg && /^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+\/=]+$/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.\-]*:/i.test(u)) return '';   /* javascript:, data: vb. */
    return u;                                          /* göreli yol / #bağ */
  }

  function cleanClass(c) {
    return String(c || '').split(/\s+/).filter(function (t) { return /^(sw|art)-[\w-]+$/.test(t); }).join(' ');
  }

  function clean(node, doc) {
    var out = doc.createDocumentFragment();
    Array.prototype.forEach.call(node.childNodes, function (ch) {
      if (ch.nodeType === 3) { out.appendChild(doc.createTextNode(ch.nodeValue)); return; }
      if (ch.nodeType !== 1) return;
      var tag = ch.tagName;
      if (DROP[tag]) return;
      if (tag === 'FONT') {                     /* eski execCommand çıktısı */
        var sp = doc.createElement('span'), st = [];
        if (ch.getAttribute('color')) st.push('color:' + ch.getAttribute('color'));
        if (ch.getAttribute('face')) st.push('font-family:' + ch.getAttribute('face'));
        var cs = cleanStyle(st.join(';') + ';' + (ch.getAttribute('style') || ''));
        if (cs) sp.setAttribute('style', cs);
        sp.appendChild(clean(ch, doc));
        out.appendChild(sp);
        return;
      }
      if (!TAGS[tag]) { out.appendChild(clean(ch, doc)); return; }   /* etiketi aç, içeriği koru */
      var el = doc.createElement(tag.toLowerCase());
      var cls = cleanClass(ch.getAttribute('class'));
      if (cls) el.setAttribute('class', cls);
      var sty = cleanStyle(ch.getAttribute('style'));
      if (sty) el.setAttribute('style', sty);
      if (tag === 'A') {
        var href = safeUrl(ch.getAttribute('href'), false);
        if (!href) { out.appendChild(clean(ch, doc)); return; }
        el.setAttribute('href', href);
        if (/^https?:/i.test(href)) { el.setAttribute('target', '_blank'); }
        el.setAttribute('rel', 'noopener noreferrer nofollow');
      } else if (tag === 'IMG') {
        var src = safeUrl(ch.getAttribute('src'), true);
        if (!src) return;
        el.setAttribute('src', src);
        el.setAttribute('alt', (ch.getAttribute('alt') || '').slice(0, 200));
        el.setAttribute('loading', 'lazy');
        out.appendChild(el);
        return;
      } else if (tag === 'TD' || tag === 'TH') {
        ['colspan', 'rowspan'].forEach(function (a) {
          var n = parseInt(ch.getAttribute(a), 10);
          if (n > 1 && n <= 20) el.setAttribute(a, String(n));
        });
      }
      if (tag !== 'BR' && tag !== 'HR') el.appendChild(clean(ch, doc));
      out.appendChild(el);
    });
    return out;
  }

  function sanitize(html) {
    html = String(html == null ? '' : html);
    if (!html) return '';
    var doc = new DOMParser().parseFromString('<!doctype html><body>' + html, 'text/html');
    var d = doc.createElement('div');
    d.appendChild(clean(doc.body, doc));
    return d.innerHTML;
  }

  /* Arama / özet / meta açıklaması için düz metin */
  function toPlain(s) {
    s = String(s == null ? '' : s);
    if (isHtml(s)) {
      var t = s.replace(/<\/(p|div|h[1-6]|li|tr|blockquote)>|<br\s*\/?>/gi, ' ');
      var doc = new DOMParser().parseFromString('<!doctype html><body>' + t, 'text/html');
      doc.querySelectorAll('script,style').forEach(function (n) { n.remove(); });
      s = doc.body.textContent || '';
    }
    return stripMd(s).replace(/\s+/g, ' ').trim();
  }

  /* Tek satırlık kullanım (alıntı vb.): dış <p> sarmalarını kaldır, kalın/italik markdown uygula */
  function inline(s) {
    s = String(s == null ? '' : s);
    if (!s) return '';
    if (!isHtml(s)) return mdInlineSafe(esc(s)).replace(/\n+/g, '<br>');
    return sanitize(s).replace(/<\/p>\s*<p[^>]*>/gi, '<br>').replace(/^\s*<p[^>]*>/i, '').replace(/<\/p>\s*$/i, '');
  }

  function render(s) {
    return '<div class="sw-rich">' + sanitize(s) + '</div>';
  }

  /* Sayfa paragrafı: HTML ise zengin blok; değilse \n\n ile paragraflara böler ve kalın/italik uygular. Boşsa ''. */
  function para(v, cls, suffixHtml) {
    v = String(v == null ? '' : v);
    if (!v.trim()) return '';
    var suf = suffixHtml ? String(suffixHtml) : '';
    if (isHtml(v)) {
      var h = render(v);
      if (suf) {
        var idx = h.lastIndexOf('</p>');
        h = idx >= 0 ? h.slice(0, idx) + suf + h.slice(idx) : (h.slice(0, -6) + suf + '</div>');
      }
      return h;
    }
    var c = cls ? ' class="' + esc(cls) + '"' : '';
    var parts = v.replace(/\r\n?/g, '\n').trim().split(/\n\s*\n+/);
    return parts.map(function (p, i) {
      var body = mdInlineSafe(esc(p.trim())).replace(/\n/g, '<br>');
      if (suf && i === parts.length - 1) body += suf;
      return '<p' + c + '>' + body + '</p>';
    }).join('');
  }

  /* Eski Markdown / düz metin → HTML (yalnızca yönetim panelinde, düzenleme için) */
  function mdInline(t) {
    return t
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img alt="$1" src="$2">')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/__([^_]+)__/g, '<u>$1</u>')
      .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
      .replace(/~~([^~]+)~~/g, '<s>$1</s>');
  }
  function mdToHtml(md) {
    md = String(md || '').replace(/\r\n?/g, '\n').replace(/\\([~*\[\]\\>#!-])/g, '$1');
    var lines = md.split('\n'), out = [], para = [], list = null, quote = [];
    function flushPara() { if (para.length) { out.push('<p>' + para.map(function (l) { return mdInline(esc(l)); }).join('<br>') + '</p>'); para = []; } }
    function flushList() { if (list) { out.push('<' + list.t + '>' + list.items.map(function (i) { return '<li>' + mdInline(esc(i)) + '</li>'; }).join('') + '</' + list.t + '>'); list = null; } }
    function flushQuote() { if (quote.length) { out.push('<blockquote><p>' + quote.map(function (l) { return mdInline(esc(l)); }).join('<br>') + '</p></blockquote>'); quote = []; } }
    function flushAll() { flushPara(); flushList(); flushQuote(); }
    lines.forEach(function (ln) {
      var m;
      if (!ln.trim()) { flushAll(); return; }
      if ((m = ln.match(/^(#{1,4})\s+(.*)$/))) { flushAll(); out.push('<h' + m[1].length + '>' + mdInline(esc(m[2])) + '</h' + m[1].length + '>'); return; }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(ln)) { flushAll(); out.push('<hr>'); return; }
      if ((m = ln.match(/^>\s?(.*)$/))) { flushPara(); flushList(); if (!/^\[!\w+\]/.test(m[1])) quote.push(m[1]); return; }
      if ((m = ln.match(/^\s*[-*•]\s+(.*)$/))) { flushPara(); flushQuote(); if (!list || list.t !== 'ul') { flushList(); list = { t: 'ul', items: [] }; } list.items.push(m[1]); return; }
      if ((m = ln.match(/^\s*\d+[.)]\s+(.*)$/))) { flushPara(); flushQuote(); if (!list || list.t !== 'ol') { flushList(); list = { t: 'ol', items: [] }; } list.items.push(m[1]); return; }
      flushList(); flushQuote(); para.push(ln);
    });
    flushAll();
    return out.join('');
  }

  /* Spoiler: tıklayınca aç/kapat (editör alanı içinde devre dışı) */
  if (typeof document !== 'undefined') {
    document.addEventListener('click', function (e) {
      var t = e.target, sp = t && t.closest ? t.closest('.sw-spoiler') : null;
      if (sp && !sp.closest('[contenteditable="true"]')) sp.classList.toggle('on');
    });
  }

  root.SWRich = { isHtml: isHtml, sanitize: sanitize, toPlain: toPlain, inline: inline, render: render, para: para, mdToHtml: mdToHtml, esc: esc };
})(typeof window !== 'undefined' ? window : this);

/* SWRICH:END */
/* ═══════════════════════════════════════════════════════════════
   STALLHART WIKI — Ortak JS Modülü  (Sürüm 2,7: kalıcı adresler — bkz. router.js)
   --------------------------------------------------------------- (+ v16 topluluk kancaları)
   v16: LivePatches (onaylı topluluk yamalarını data/*.json üzerine
        bindirir), nav'da giriş yuvası (#sw-auth-slot) ve
        Wiki.Community.init() çağrısı eklendi. config.js boşsa hiçbir
        şey değişmez.
   v7 düzeltmeleri:
   · BASE_PATH artık <script src> adresinden türetiliyor.
     (Eski sürüm location.pathname'e bakıyordu ve GitHub Pages
      alt dizininde — user.github.io/repo/ — data/*.json dosyalarını
      kökte arayıp 404 alıyordu: "Yükleniyor…" ekranı burada donuyordu.)
   · loadData() artık hatayı yutmuyor; sayfaya görünür hata basıyor.
   · Global hata yakalayıcı: sessiz JS hatası yerine üstte uyarı şeridi.
   · Dil durumu tek anahtarda toplandı (sw-lang) ve <html lang> güncelleniyor.
   · Nav aktif bağlantı tespiti alt dizinlerde de doğru çalışıyor.
   · KRİTİK: Modülün tamamı artık IIFE içinde. Eski sürüm `Lang`, `esc`,
     `loadData` gibi adları global kapsamda tanımlıyordu; sayfalar da
     `const { Lang, esc } = Wiki;` yazdığı için tarayıcı
     "Identifier 'Lang' has already been declared" hatası veriyor ve
     sayfanın TÜM betiği çalışmadan düşüyordu. Ekranda kalan
     "Yükleniyor…" yazısının asıl sebebi buydu.
   ═══════════════════════════════════════════════════════════════ */
'use strict';

// Top-level global variable declarations for window and script scope
var Wiki = (typeof window !== 'undefined' ? (window.Wiki = window.Wiki || {}) : {});
var QuoteCard = (typeof window !== 'undefined' ? (window.QuoteCard = window.QuoteCard || {}) : {});

(function () {
  const __swEn = () => { try { return localStorage.getItem('sw-lang') === 'en'; } catch (e) { return false; } };
  var _root = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this);
  if (_root) {
    _root.Wiki = _root.Wiki || {};
    _root.QuoteCard = _root.QuoteCard || {};
    if (!_root.Lang && !_root.Wiki.Lang) {
      var _getStoredL = function () {
        try { return (typeof localStorage !== 'undefined' && localStorage.getItem('sw-lang')) || 'tr'; } catch (_) { return 'tr'; }
      };
      var _langStub = {
        get: function () {
          return (_root.Wiki && _root.Wiki.Lang && _root.Wiki.Lang !== _langStub && _root.Wiki.Lang.get)
            ? _root.Wiki.Lang.get() : _getStoredL();
        },
        set: function (l) {
          if (_root.Wiki && _root.Wiki.Lang && _root.Wiki.Lang !== _langStub && _root.Wiki.Lang.set) return _root.Wiki.Lang.set(l);
          try { if (typeof localStorage !== 'undefined') localStorage.setItem('sw-lang', l); } catch (_) {}
        },
        toggle: function () {
          var n = _langStub.get() === 'tr' ? 'en' : 'tr';
          _langStub.set(n);
        },
        t: function (obj) {
          if (_root.Wiki && _root.Wiki.Lang && _root.Wiki.Lang !== _langStub && _root.Wiki.Lang.t) return _root.Wiki.Lang.t(obj);
          if (obj === null || obj === undefined) return '';
          if (typeof obj === 'string' || typeof obj === 'number') return String(obj);
          if (Array.isArray(obj)) return obj;
          var cur = _langStub.get();
          return obj[cur] !== undefined ? obj[cur] : (obj.tr !== undefined ? obj.tr : (obj.en !== undefined ? obj.en : ''));
        },
        html: function (obj) {
          if (_root.Wiki && _root.Wiki.Lang && _root.Wiki.Lang !== _langStub && _root.Wiki.Lang.html) return _root.Wiki.Lang.html(obj);
          return _langStub.t(obj);
        },
        chapterTag: function (s) {
          return (_root.Wiki && _root.Wiki.Lang && _root.Wiki.Lang !== _langStub && _root.Wiki.Lang.chapterTag) ? _root.Wiki.Lang.chapterTag(s) : s;
        },
        eraTag: function (s) {
          return (_root.Wiki && _root.Wiki.Lang && _root.Wiki.Lang !== _langStub && _root.Wiki.Lang.eraTag) ? _root.Wiki.Lang.eraTag(s) : s;
        },
        refresh: function () {}
      };
      _root.Lang = _langStub;
      _root.Wiki.Lang = _langStub;
      if (typeof globalThis !== 'undefined') {
        globalThis.Lang = _langStub;
        globalThis.Wiki = _root.Wiki;
      }
    }
  }

/* ── 1. TEMEL YOL ─────────────────────────────────────────────
   wiki.js'in kendi URL'sinden site kökünü hesaplar. Böylece site
   ister kökte, ister /repo/ altında, ister file:// ile açılsın
   data/ ve assets/ yolları her zaman doğru çözülür.            */
const BASE_PATH = (function () {
  const self =
    document.currentScript ||
    document.querySelector('script[src*="wiki.js"]');
  if (self && self.src) {
    // .../assets/js/wiki.js  →  .../
    return self.src.replace(/assets\/js\/wiki\.js.*$/, '');
  }
  // Son çare: sayfanın bulunduğu dizin
  return location.href.replace(/[^/]*$/, '');
})();

function getBasePath() { return BASE_PATH; }

/* Kalıcı adresler (Sürüm 2,7): tüm iç bağlantılar assets/js/router.js üzerinden üretilir.
   router.js her sayfanın <head>'inde yüklenir; eksikse açık bir hata verilir. */
const R = window.SWRoute;
if (!R) throw new Error('assets/js/router.js yüklenmemiş — sayfanın <head> bölümüne ekleyin.');
if (R && R.TYPES && !R.TYPES.olay) {
  R.TYPES.olay = 'olay-detay.html';
  if (R.HAS_PARTS) R.HAS_PARTS.olay = 1;
  if (R.ENTITY) R.ENTITY.olay = 1;
}

/* ── 2. HATA ŞERİDİ ──────────────────────────────────────────── */
function showFatal(msg, detail) {
  let bar = document.getElementById('sw-error-bar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'sw-error-bar';
    bar.style.cssText =
      'position:fixed;left:0;right:0;top:0;z-index:9999;background:#2A0A0A;' +
      'border-bottom:1px solid #8B2A2A;color:#F0E6C8;font-family:Georgia,serif;' +
      'font-size:.82rem;line-height:1.6;padding:.7rem 2.5rem .7rem 1rem;';
    const close = document.createElement('button');
    close.textContent = '✕';
    close.setAttribute('aria-label', 'Kapat');
    close.style.cssText =
      'position:absolute;right:.6rem;top:.5rem;background:none;border:none;' +
      'color:#9A8870;cursor:pointer;font-size:.9rem;';
    close.onclick = () => bar.remove();
    bar.appendChild(document.createElement('span')).id = 'sw-error-text';
    bar.appendChild(close);
    (document.body || document.documentElement).appendChild(bar);
  }
  const span = document.getElementById('sw-error-text');
  span.textContent = msg + (detail ? ' — ' + detail : '');
}

window.addEventListener('error', e => {
  try {
    const msg = e && e.message ? String(e.message) : '';
    // Tarayıcı eklentileri (adblocker, grammarly vb.) ya da zararsız ağ/kaynak hatalarını filtrele
    if (!msg || msg === 'Script error.' || msg === 'ResizeObserver loop limit exceeded' ||
        msg.includes('ResizeObserver') || msg.includes('Extension context') || msg.includes('chrome-extension')) {
      return;
    }
    // Sadece konsola log düşür, kullanıcı arayüzünü kilitleme; gerçek ölümcül durumlarda bilgilendir
    console.error('[Stallhart Wiki Betik Uyarısı]:', msg, e.filename, e.lineno);
  } catch (_) {}
});
window.addEventListener('unhandledrejection', e => {
  try {
    const reason = (e && e.reason && e.reason.message) || String(e && e.reason);
    if (!reason || reason.includes('AbortError') || reason.includes('cancelled') || reason.includes('ResizeObserver')) {
      return;
    }
    console.warn('[Stallhart Wiki İstenmeyen Promise Reddi]:', reason);
  } catch (_) {}
});

/* Bir kapsayıcıya yerel hata mesajı bas (Yükleniyor… yerine). */
function renderError(target, err) {
  const el = typeof target === 'string' ? document.getElementById(target) : target;
  if (!el) return;
  const file = location.protocol === 'file:';
  el.innerHTML =
    '<div style="padding:1.5rem;border:1px solid var(--blood);background:var(--tint-blood);' +
    'color:var(--parch);font-style:italic;font-size:.86rem;line-height:1.8">' +
    '<strong style="color:var(--bloodb);font-style:normal">' + (__swEn() ? 'Data could not be loaded.' : 'Veri yüklenemedi.') + '</strong><br>' +
    (file
      ? (__swEn()
          ? 'The page was opened via <code>file://</code>. Browsers do not allow reading JSON in this mode. ' +
            'Open the site via GitHub Pages or a local server ' +
            '(<code>python3 -m http.server</code>).'
          : 'Sayfa <code>file://</code> ile açılmış. Tarayıcılar bu modda JSON okumaya izin vermez. ' +
            'Siteyi GitHub Pages üzerinden veya yerel bir sunucuyla açın ' +
            '(<code>python3 -m http.server</code>).')
      : (__swEn()
          ? 'No response from the server: ' + (err && err.message ? err.message : 'unknown error') + '.<br>' +
            'Make sure the <code>data/</code> folder is published together with the site.'
          : 'Sunucudan yanıt alınamadı: ' + (err && err.message ? err.message : 'bilinmeyen hata') + '.<br>' +
            '<code>data/</code> klasörünün siteyle birlikte yayınlandığından emin olun.')) +
    '</div>';
}

/* ── 3. TEMA (Işık / Karanlık Nöbeti) ──────────────────────────
   :root'taki CSS değişkenleri iki kez tanımlanır (karanlık varsayılan,
   ışık [data-theme="light"] altında). Bu modül yalnızca <html> öğesine
   o özniteliği ekleyip localStorage'a yazar — tüm renk geçişi CSS
   tarafında olur, JS hiçbir stil hesaplamaz. */
const Theme = (() => {
  let current = 'dark';
  try {
    const saved = localStorage.getItem('sw-theme');
    if (saved === 'dark' || saved === 'light') current = saved;
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) current = 'light';
  } catch (e) {}

  function apply(t) {
    if (t === 'light') document.documentElement.setAttribute('data-theme', 'light');
    else document.documentElement.removeAttribute('data-theme');
  }
  try { apply(current); } catch (e) {}   /* modül yüklenir yüklenmez uygula — buton beklemeden */

  function get() { return current; }
  function set(t) {
    if (t !== 'dark' && t !== 'light') return;
    current = t;
    try { localStorage.setItem('sw-theme', t); } catch (e) {}
    apply(t);
    /* İkon (güneş/ay) değişimi ani bir DOM değişimi olduğundan CSS geçişiyle
       kendiliğinden yumuşamaz — kısa bir sönüp-dönme (crossfade) ile
       birlikte değiştiriyoruz. .tb-swap sınıfı ikonu söndürüp hafifçe
       döndürür/küçültür; süre dolunca yeni ikon basılır ve sınıf kaldırılır. */
    document.querySelectorAll('[data-theme-btn]').forEach(b => {
      b.classList.add('tb-swap');
      window.setTimeout(() => {
        b.innerHTML = ICON[t];
        b.setAttribute('aria-label', __swEn() ? (t === 'light' ? 'Switch to dark mode' : 'Switch to light mode') : (t === 'light' ? 'Karanlık moda geç' : 'Işık moduna geç'));
        requestAnimationFrame(() => b.classList.remove('tb-swap'));
      }, 160);
    });
    document.dispatchEvent(new CustomEvent('themechange', { detail: t }));
  }
  function toggle() { set(current === 'dark' ? 'light' : 'dark'); }

  const ICON = {
    dark: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    light: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="6.34" y2="17.66"/><line x1="17.66" y1="6.34" x2="19.07" y2="4.93"/></svg>'
  };

  return { get, set, toggle, icon: () => ICON[current] };
})();

/* ── 3b. YAZI BOYUTU (Web + Mobil) ───────────────────────────────
   Site genelindeki yazı boyutunu büyütüp küçültür. <html> öğesine
   --font-scale özel özelliğini satır-içi stil olarak yazar; styles.css
   içindeki tüm rem tabanlı ölçüler (başlıklar, kartlar, nav, vb.) ve
   body'nin px tabanlı gövde metni buna göre otomatik ölçeklenir. Tercih
   localStorage'da tutulur, bu yüzden mobil ve masaüstünde ayrı ayrı
   hatırlanır. */
const FontSize = (() => {
  const KEY = 'sw-font-scale';
  const MIN = .85, MAX = 1.3, STEP = .1;
  let current = 1;
  try {
    const saved = parseFloat(localStorage.getItem(KEY));
    if (!isNaN(saved) && saved >= MIN && saved <= MAX) current = saved;
  } catch (e) {}

  function apply(v) {
    document.documentElement.style.setProperty('--font-scale', v);
  }
  try { apply(current); } catch (e) {} /* modül yüklenir yüklenmez uygula — buton beklemeden */

  function clamp(v) { return Math.min(MAX, Math.max(MIN, Math.round(v * 100) / 100)); }
  function get() { return current; }
  function set(v) {
    current = clamp(v);
    try { localStorage.setItem(KEY, String(current)); } catch (e) {}
    apply(current);
    syncButtons();
  }
  function inc() { set(current + STEP); }
  function dec() { set(current - STEP); }

  function syncButtons() {
    document.querySelectorAll('[data-fontsize-btn]').forEach(b => {
      const dir = b.getAttribute('data-fontsize-btn');
      b.disabled = dir === 'inc' ? current >= MAX : current <= MIN;
    });
  }

  return { get, set, inc, dec, syncButtons };
})();

/* ── 3c. AÇILIŞ EKRANI + İSKELET YÜKLEME ─────────────────────────
   Yalnızca CSS animasyonu (transform/opacity) — kütüphane yok, ek görsel
   isteği yok (sembol satır-içi SVG, ~2 KB).
   • Oturumun İLK sayfasında: halka iki yandan kapanır, kılıç iner (kısa giriş).
   • Sonraki sayfalarda: sade sürüm (sembol + hale) HER geçişte hemen görünür.
     INTRO_EVERY_PAGE = true yapılırsa her sayfada tam giriş oynar.
   • Sayfa içeriği, açılış ekranı kalkana kadar gizlidir (router.js html'e
     "sw-boot" sınıfı ekler, aşağıda kaldırılır): önce animasyon, sonra sayfa.
   • Veri (loadData) gelince ve sayfa boyanınca kapanır.
   • prefers-reduced-motion: animasyonsuz, sabit sembol. */
const SYMBOL_PATHS = {
  l: 'M430 283l-14 1l-58 13l-1 6l-4 -4l-10 4l-1 7l-6 -5l-28 12l-32 18l-24 16l-19 15l-23 21l-25 27l-24 32l-8 15l-11 15l-17 35l-27 70l-10 16l-14 15l-20 14l-15 7l-34 10l0 2l2 1l6 0l19 6l24 13l7 5l18 19l13 24l28 84l19 42l23 38l19 25l22 25l5 9l4 20l0 16l-3 14l-3 6l-5 5l-9 3l-8 0l-7 2l49 35l12 6l26 8l12 1l-2 -3l-8 -4l-8 -8l-3 -9l-1 -45l3 -17l3 -3l13 2l27 12l51 17l43 9l29 4l11 0l0 -69l-40 -9l-19 -6l-37 -17l-24 -16l-30 -29l-11 -15l-16 -25l-6 -17l-13 -28l-5 -1l-3 2l0 3l-4 -2l0 -3l8 -6l0 -3l-3 -7l-7 -33l-3 -8l-9 -69l0 -47l4 -36l14 -48l21 -44l25 -37l39 -44l18 -12l20 -10l37 -11l5 -4l-2 -6l-15 -13l-7 -4l-5 -5l1 -1l8 4l14 11l7 8l7 4l4 0l15 -5l7 -4z',
  r: 'M534 283l-1 62l7 4l15 5l4 0l7 -4l7 -8l10 -8l12 -7l1 1l-5 5l-7 4l-15 13l-2 6l5 4l37 11l20 10l18 12l39 44l25 37l21 44l14 48l4 36l0 47l-9 69l-3 8l-7 33l-3 7l0 3l8 6l0 3l-4 2l-1 -4l-7 0l-13 28l-5 15l-13 21l-15 21l-30 29l-24 16l-22 11l-34 12l-40 9l0 69l11 0l29 -4l43 -9l51 -17l27 -12l13 -2l3 3l3 17l-1 45l-3 9l-8 8l-8 4l-2 3l12 -1l26 -8l12 -6l49 -35l-22 -4l-7 -6l-3 -6l-3 -14l0 -16l4 -20l5 -9l22 -25l19 -25l23 -38l19 -42l28 -84l13 -24l18 -19l7 -5l24 -13l19 -6l6 0l2 -1l0 -2l-34 -10l-15 -7l-20 -14l-14 -15l-10 -16l-27 -70l-17 -35l-11 -15l-8 -15l-24 -32l-16 -18l-32 -30l-19 -15l-24 -16l-32 -18l-28 -12l-6 5l-1 -7l-9 -4l-5 4l-1 -6l-58 -13z',
  s: 'M481 0l-2 0l-10 21l-10 31l-1 14l-3 8l-2 35l-9 13l-12 13l-16 13l-12 7l-2 3l2 4l18 11l13 14l6 12l6 31l-2 35l1 96l-2 21l-7 11l-12 12l-22 16l20 16l16 17l8 16l3 18l0 156l1 5l4 -2l1 1l-6 6l0 54l1 2l6 2l1 6l-8 0l-1 462l30 75l2 -1l6 -12l11 -31l16 -38l-2 -560l1 -129l6 -19l9 -14l6 -6l21 -12l9 -11l-1 -3l-22 -10l-9 -6l-13 -18l-3 -10l0 -29l2 -9l0 -13l-2 -5l-2 -24l-4 -10l0 -61l4 -28l5 -12l6 -8l11 -10l13 -7l2 -4l-26 -19l-13 -12l-6 -8l-3 -13l0 -13l-2 -6l0 -9l-5 -28l-5 -19l-8 -19zM486 199l9 24l3 15l0 11l-9 23l0 12l5 12l15 23l0 3l-9 15l-8 19l-3 12l0 19l3 7l16 22l7 13l0 3l-7 10l-27 30l-10 -14l-17 -19l-4 -7l0 -5l10 -12l0 -6l12 -9l6 -14l0 -27l-16 -29l-4 -17l26 -56l2 -10l0 -22l-3 -15l0 -10zM476 119l25 30l8 13l-21 33l-8 5l-9 11l-20 18l0 -4l6 -5l9 -12l1 -12l-2 -5l-11 -15l-6 -16l11 -14l5 -11l9 -14z'
};
const Loader = (() => {
  const SEEN = 'sw-intro-seen';
  const INTRO_MIN = 650;  /* ilk ziyaret: giriş animasyonu (ms) */
  const QUICK_MIN = 80;   /* sade sürüm: mikro-fade (<120 ms) ile anında akıcı geçiş */
  const INTRO_EVERY_PAGE = false;   /* true: her sayfa geçişinde tam giriş animasyonu */
  const MAX_WAIT  = 5000;  /* güvenlik: ne olursa olsun kapat */
  let el = null, pending = 0, done = false, shownAt = 0;
  let domReady = document.readyState !== 'loading';
  let intro = false;
  try { intro = INTRO_EVERY_PAGE || !sessionStorage.getItem(SEEN); } catch (e) {}

  function show(mode) {
    if (el || done || !document.body) return;
    el = document.createElement('div');
    el.id = 'sw-loader';
    el.className = 'lh lh-' + mode;
    el.setAttribute('role', 'status');
    el.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Loading' : 'Yükleniyor');
    el.innerHTML = '<div class="lh-halo"></div>' +
      '<svg class="lh-svg" viewBox="0 0 965 1302" aria-hidden="true" focusable="false">' +
      '<g class="lh-l"><path d="' + SYMBOL_PATHS.l + '"/></g>' +
      '<g class="lh-r"><path d="' + SYMBOL_PATHS.r + '"/></g>' +
      '<g class="lh-s"><path d="' + SYMBOL_PATHS.s + '"/></g></svg>';
    document.body.appendChild(el);
    document.documentElement.classList.add('sw-loading');
    shownAt = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    if (mode === 'intro') { try { sessionStorage.setItem(SEEN, '1'); } catch (e) {} }
  }

  function hide() {
    if (!el) return;
    const node = el; el = null;
    node.classList.add('lh-out');
    document.documentElement.classList.remove('sw-loading', 'sw-boot');   /* içerik artık görünür */
    setTimeout(() => { if (node && node.remove) node.remove(); else if (node && node.parentNode) node.parentNode.removeChild(node); }, 250);
  }

  function finish() {
    if (done || pending > 0 || !domReady) return;
    done = true;
    if (!el) { document.documentElement.classList.remove('sw-boot'); return; }
    const min = el.classList.contains('lh-intro') ? INTRO_MIN : QUICK_MIN;
    const curNow = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    setTimeout(hide, Math.max(0, shownAt + min - curNow));
  }

  /* İki kare bekle: sayfa içeriği boyanmadan perdeyi kaldırma. */
  function settle() {
    if (done) return;
    if (typeof requestAnimationFrame !== 'undefined') {
      requestAnimationFrame(() => requestAnimationFrame(finish));
    } else {
      setTimeout(finish, 16);
    }
  }

  function track(promise) {
    pending++;
    const end = () => { pending--; settle(); };
    promise.then(end, end);
    return promise;
  }

  /* Her sayfada hemen göster (betik gövdenin sonunda çalışır; içerik sw-boot ile zaten gizli). */
  try { show(intro ? 'intro' : 'quick'); } catch (e) {}

  try {
    if (!domReady) document.addEventListener('DOMContentLoaded', () => { domReady = true; settle(); }, { once: true });
    else settle();
  } catch (e) { domReady = true; }
  setTimeout(() => { pending = 0; domReady = true; finish(); }, MAX_WAIT);

  return { track, hide, finish };
})();

/* ── 3d. CANLI PARŞÖMEN & KADİM DOKU (Living Parchment & Ambient Canvas) ──
   Düz koyu renk zeminler (#0e0c12) yerine kadim bir el yazması üzerinde
   ağır ağır süzülen altın tozları (golden motes), kül/köz zerrecikleri ve
   organik fırça/sis ışığı haresi sunan dinamik kanvas katmanı.
   • 60 FPS, Canvas 2D, minimal CPU tüketimi.
   • DPR (Retina) uyumlu.
   • prefers-reduced-motion etkinse animasyon durdurulur / statik çizilir.
   • Sekme arka plana geçtiğinde (document.hidden) döngü durur, pil korunur.
   • Fare hareketi veya sayfa kaydırmada mikro-esinti (subtle tactile breeze).
   • Koyu (#0c121f / #0e0c12) ve Işık (antik parşömen) modlarına dinamik renk uyumu.
   • Ayarlar panelinden (⚙) açılıp kapatılabilir, tercih sw-ambient-atmosphere anahtarıyla saklanır. */
const ParchmentAtmosphere = (() => {
  const STORAGE_KEY = 'sw-ambient-atmosphere';
  let canvas = null;
  let ctx = null;
  let animId = null;
  let enabled = true;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let isReducedMotion = false;
  let mouse = { x: -9999, y: -9999, lastX: 0, lastY: 0, moved: false };
  let scrollY = 0;
  let lastScrollY = 0;
  let scrollVelocity = 0;
  let lastTime = 0;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) enabled = saved === '1';
    isReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}

  function createParticle(w, h, initial) {
    const isGold = Math.random() < 0.65;
    const isBokeh = isGold && Math.random() < 0.18;
    const size = isBokeh
      ? (2.8 + Math.random() * 2.6)
      : (isGold ? (0.8 + Math.random() * 1.5) : (1.0 + Math.random() * 1.8));

    return {
      x: Math.random() * w,
      y: initial ? Math.random() * h : (h + 10 + Math.random() * 20),
      vx: (Math.random() - 0.5) * 0.18,
      vy: -(0.12 + Math.random() * 0.28),
      size: size,
      isGold: isGold,
      isBokeh: isBokeh,
      alpha: Math.random() * 0.5 + 0.2,
      maxAlpha: isBokeh ? (0.28 + Math.random() * 0.25) : (isGold ? (0.45 + Math.random() * 0.45) : (0.3 + Math.random() * 0.35)),
      pulseSpeed: 0.008 + Math.random() * 0.02,
      pulsePhase: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.001 + Math.random() * 0.002,
      wobbleAmp: 0.25 + Math.random() * 0.6,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.015,
      pushX: 0,
      pushY: 0
    };
  }

  function initParticles(w, h) {
    const isMobile = w < 768;
    const count = isMobile ? 22 : 46;
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push(createParticle(w, h, true));
    }
  }

  function resize() {
    if (!canvas || !canvas.parentElement) return;
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx = canvas.getContext('2d');
    if (ctx) ctx.scale(dpr, dpr);
    if (particles.length === 0) initParticles(width, height);
  }

  function drawFrame(now) {
    if (!ctx || !enabled) return;
    lastTime = now;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';

    ctx.clearRect(0, 0, width, height);

    // ── 1. Kadim Sis & Fırça Işığı Haresi (Ambient Vignette & Torch Glow) ──
    const breathe1 = Math.sin(now * 0.00035);
    const breathe2 = Math.cos(now * 0.00028);

    // Üst-orta bölgedeki altın/sıcak kehribar ışıltısı
    const g1x = width * 0.45 + breathe1 * 60;
    const g1y = height * 0.22 + breathe2 * 40;
    const g1r = Math.max(width, height) * 0.55;
    const grad1 = ctx.createRadialGradient(g1x, g1y, 10, g1x, g1y, g1r);
    if (!isLight) {
      grad1.addColorStop(0, 'rgba(212, 175, 55, 0.026)');
      grad1.addColorStop(0.5, 'rgba(184, 115, 51, 0.014)');
      grad1.addColorStop(1, 'rgba(14, 12, 18, 0)');
    } else {
      grad1.addColorStop(0, 'rgba(138, 90, 30, 0.028)');
      grad1.addColorStop(0.6, 'rgba(173, 122, 52, 0.012)');
      grad1.addColorStop(1, 'rgba(244, 236, 216, 0)');
    }
    ctx.fillStyle = grad1;
    ctx.fillRect(0, 0, width, height);

    // Sağ-alt bölgedeki kadim kan kırmızısı / derin pas köz haresi
    const g2x = width * 0.8 + breathe2 * 40;
    const g2y = height * 0.85 + breathe1 * 40;
    const g2r = Math.max(width, height) * 0.45;
    const grad2 = ctx.createRadialGradient(g2x, g2y, 5, g2x, g2y, g2r);
    if (!isLight) {
      grad2.addColorStop(0, 'rgba(139, 0, 0, 0.022)');
      grad2.addColorStop(0.6, 'rgba(94, 26, 26, 0.008)');
      grad2.addColorStop(1, 'rgba(12, 18, 31, 0)');
    } else {
      grad2.addColorStop(0, 'rgba(163, 50, 50, 0.018)');
      grad2.addColorStop(1, 'rgba(244, 236, 216, 0)');
    }
    ctx.fillStyle = grad2;
    ctx.fillRect(0, 0, width, height);

    // ── 2. Partikül Hareketi & Çizimi (Altın Tozları & Kül/Köz) ──
    const scrollImpulse = scrollVelocity * 0.08;
    scrollVelocity *= 0.90;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Fareye göre mikro-esinti (subtle drift away)
      if (mouse.moved) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 22500 && distSq > 4) { // ~150px yarıçap
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / 150) * 0.45;
          p.pushX += (dx / dist) * force;
          p.pushY += (dy / dist) * force;
        }
      }

      // Konum güncellemesi
      p.pushX *= 0.94;
      p.pushY *= 0.94;
      p.x += p.vx + Math.sin(now * p.wobbleSpeed + p.pulsePhase) * p.wobbleAmp + p.pushX;
      p.y += p.vy + scrollImpulse + p.pushY;
      p.angle += p.spin;

      // Ekran dışına çıkınca yeniden doğur
      if (p.y < -30) {
        p.y = height + 15 + Math.random() * 20;
        p.x = Math.random() * width;
        p.pushX = 0;
        p.pushY = 0;
      } else if (p.y > height + 40) {
        p.y = -10;
        p.x = Math.random() * width;
      }
      if (p.x < -30) p.x = width + 20;
      else if (p.x > width + 30) p.x = -20;

      // Yanıp sönme (glint & breathe)
      const currentAlpha = Math.max(0.04, Math.min(1, p.maxAlpha * (0.65 + 0.35 * Math.sin(now * p.pulseSpeed + p.pulsePhase))));

      if (p.isGold) {
        if (p.isBokeh) {
          // Büyük odak dışı altın tozu haresi (Bokeh Mote)
          const rad = p.size * 2.8;
          const bg = ctx.createRadialGradient(p.x, p.y, p.size * 0.2, p.x, p.y, rad);
          if (!isLight) {
            bg.addColorStop(0, `rgba(235, 195, 105, ${currentAlpha * 0.9})`);
            bg.addColorStop(0.4, `rgba(196, 150, 42, ${currentAlpha * 0.45})`);
            bg.addColorStop(1, 'rgba(184, 115, 51, 0)');
          } else {
            bg.addColorStop(0, `rgba(138, 90, 30, ${currentAlpha * 0.7})`);
            bg.addColorStop(0.4, `rgba(173, 122, 52, ${currentAlpha * 0.3})`);
            bg.addColorStop(1, 'rgba(173, 122, 52, 0)');
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.fillStyle = bg;
          ctx.fill();
        } else {
          // İnce altın tozu zerresi (Fine golden speck with halo)
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = !isLight
            ? `rgba(224, 182, 85, ${currentAlpha})`
            : `rgba(138, 90, 30, ${currentAlpha * 0.72})`;
          ctx.fill();
        }
      } else {
        // Köz / Kül zerreciği (Tumbling ash / ember flake)
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.beginPath();
        const rw = p.size * 1.6;
        const rh = p.size * 0.9;
        ctx.ellipse(0, 0, rw, rh, 0, 0, Math.PI * 2);
        if (!isLight) {
          // Gece: kızıl/pas kor zerreciği
          ctx.fillStyle = (i % 2 === 0)
            ? `rgba(210, 95, 45, ${currentAlpha * 0.75})`
            : `rgba(145, 135, 130, ${currentAlpha * 0.55})`;
        } else {
          // Gündüz: antik mürekkep / parşömen tozu
          ctx.fillStyle = `rgba(110, 90, 75, ${currentAlpha * 0.5})`;
        }
        ctx.fill();
        ctx.restore();
      }
    }

    if (mouse.moved) mouse.moved = false;

    if (!isReducedMotion) {
      animId = requestAnimationFrame(drawFrame);
    }
  }

  function start() {
    if (!enabled || animId) return;
    if (isReducedMotion) {
      requestAnimationFrame(now => drawFrame(now));
      return;
    }
    lastTime = performance.now();
    animId = requestAnimationFrame(drawFrame);
  }

  function stop() {
    if (animId) {
      cancelAnimationFrame(animId);
      animId = null;
    }
  }

  function toggle() {
    set(!enabled);
    return enabled;
  }

  function set(state) {
    enabled = !!state;
    try { localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0'); } catch (e) {}
    document.documentElement.classList.toggle('sw-no-atmosphere', !enabled);
    if (enabled) {
      start();
    } else {
      stop();
      if (ctx) ctx.clearRect(0, 0, width, height);
    }
    syncButtons();
  }

  function syncButtons() {
    document.querySelectorAll('[data-atmosphere-btn]').forEach(b => {
      b.classList.toggle('on', enabled);
      b.setAttribute('aria-pressed', String(enabled));
      const l = (window.Wiki && window.Wiki.Lang) ? window.Wiki.Lang.get() : 'tr';
      const label = enabled ? (l === 'tr' ? '✨ Açık' : '✨ On') : (l === 'tr' ? '✨ Kapalı' : '✨ Off');
      b.innerHTML = label;
    });
  }

  function init() {
    if (canvas || document.getElementById('sw-parchment-canvas')) return;
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', init, { once: true });
      return;
    }

    canvas = document.createElement('canvas');
    canvas.id = 'sw-parchment-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertAdjacentElement('afterbegin', canvas);

    if (!enabled) {
      document.documentElement.classList.add('sw-no-atmosphere');
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    window.addEventListener('mousemove', e => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.moved = true;
    }, { passive: true });

    window.addEventListener('scroll', () => {
      const sy = window.scrollY || window.pageYOffset;
      scrollVelocity = sy - lastScrollY;
      lastScrollY = sy;
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else if (enabled) start();
    });

    document.addEventListener('themechange', () => {
      if (enabled && isReducedMotion) {
        requestAnimationFrame(now => drawFrame(now));
      }
    });

    if (window.matchMedia) {
      const media = window.matchMedia('(prefers-reduced-motion: reduce)');
      media.addEventListener('change', e => {
        isReducedMotion = e.matches;
        if (isReducedMotion) stop();
        else if (enabled) start();
      });
    }

    if (enabled) start();
    syncButtons();
  }

  return { init, toggle, set, isEnabled: () => enabled, syncButtons };
})();

/* İskelet: [data-skeleton="cards|rows|blocks"] işaretli, henüz boş kapları
   gri "ışıltılı" bloklarla doldurur. Sayfanın kendi render'ı içeriği
   innerHTML ile yazınca iskelet kendiliğinden gider; ilk kez gelen içerik
   yumuşakça belirir (.sw-reveal). */
const Skeleton = (() => {
  const L = w => '<div class="skel sk-l" style="width:' + w + '"></div>';
  const KIND = {
    cards:  { n: 6, html: '<div class="sk sk-card"><div class="skel sk-img"></div>' + L('60%') + L('92%') + L('74%') + '</div>' },
    rows:   { n: 6, html: '<div class="sk sk-row"><div class="skel sk-num"></div><div class="sk-col">' + L('42%') + L('86%') + '</div></div>' },
    blocks: { n: 3, html: '<div class="sk sk-block"><div class="skel sk-img"></div><div class="sk-col">' + L('38%') + L('90%') + L('70%') + '</div></div>' }
  };
  function mount() {
    document.querySelectorAll('[data-skeleton]').forEach(el => {
      const k = KIND[el.getAttribute('data-skeleton')] || KIND.cards;
      el.innerHTML = new Array(k.n + 1).join(k.html);
      el.setAttribute('aria-busy', 'true');
      const mo = new MutationObserver(() => {
        if (el.querySelector('.sk')) return;
        mo.disconnect();
        el.removeAttribute('aria-busy');
        el.classList.add('sw-reveal');
        setTimeout(() => el.classList.remove('sw-reveal'), 600);
      });
      mo.observe(el, { childList: true });
    });
  }
  return { mount };
})();
try { Skeleton.mount(); } catch (e) {}

/* ── 4. DİL ──────────────────────────────────────────────────── */
const Lang = (() => {
  let current = 'tr';
  try { current = localStorage.getItem('sw-lang') || 'tr'; } catch (e) {}
  if (current !== 'tr' && current !== 'en') current = 'tr';

  function get() { return current; }
  function applyDom(l) {
    document.documentElement.lang = l;
    document.querySelectorAll('[data-lang-btn]').forEach(b => {
      b.textContent = l === 'tr' ? 'EN' : 'TR';
    });
    ['title', 'aria-label', 'placeholder'].forEach(a => {
      const k = a + '-en', ks = a + '-tr';
      document.querySelectorAll('[data-' + k + ']').forEach(el => {
        if (el.getAttribute('data-' + ks) === null) el.setAttribute('data-' + ks, el.getAttribute(a) || '');
        el.setAttribute(a, l === 'tr' ? el.getAttribute('data-' + ks) : el.getAttribute('data-' + k));
      });
    });
    document.querySelectorAll('[data-tr]').forEach(el => {
      const val = l === 'tr' ? el.dataset.tr : el.dataset.en;
      const attr = el.dataset.i18nAttr;
      if (val === undefined) return;
      if (attr === 'html') { el.innerHTML = val; }
      else if (attr) { attr.split(',').forEach(a => el.setAttribute(a, val)); }
      else { el.textContent = val; }
    });
  }
  function set(l) {
    if (l !== 'tr' && l !== 'en') return;
    current = l;
    try { localStorage.setItem('sw-lang', l); } catch (e) {}
    applyDom(l);
    document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  }
  function toggle() { set(current === 'tr' ? 'en' : 'tr'); }
  /* Taslak/plansız bölüm etiketleri (ör. "Bölüm – Muhafız") chapters.json'da henüz
     yer almayabilir; bu sabit sözlük yalnızca bu tür kısa etiketleri EN modunda çevirir. */
  const CHAPTER_TAG_EN = {
    'Muhafız': 'The Protector', 'Karar': 'The Decision', 'Bakır': 'The Copper',
    'Tarikat': 'The Cult', 'Mağara': 'The Cave', 'Yasa': 'The Law', 'Kıyafet': 'The Attire',
    'Elçi': 'The Envoy', 'Tembellik': 'Sloth', 'Cenaze': 'Funeral', 'Çamur': 'Mud',
    'Hırsızlar': 'Thieves', 'Kefil': 'The Guarantor', 'Ulak': 'The Messenger',
    'Cüce Kral': 'The Dwarf King', 'Süt Anne': 'The Wet Nurse', 'Akbaba': 'The Vulture',
    'Hata': 'The Mistake', 'Yalan': 'The Lie', 'Vazgeçiş': 'Giving Up', 'Dönüş': 'The Return',
    'Altavar': 'Altavar'
  };
  function chapterTag(s) {
    if (current !== 'en' || typeof s !== 'string') return s;
    const m = s.match(/^Bölüm\s*[–-]\s*(.+)$/);
    if (!m) return s;
    const en = CHAPTER_TAG_EN[m[1].trim()];
    return en ? ('Chapter – ' + en) : s;
  }
  /* "KS 1481 Öncesi" gibi zaman etiketlerini EN modunda "Before KS 1481" biçimine çevirir. */
  function eraTag(s) {
    if (current !== 'en' || typeof s !== 'string') return s;
    const m = s.match(/^(.+?)\s+Öncesi$/);
    return m ? ('Before ' + m[1]) : s;
  }
  /* html(): ham değer (zengin metin HTML olabilir). t(): HER ZAMAN düz metin döndürür;
     böylece HTML kaydedilmiş alanlar, henüz zengin gösterim desteklemeyen sayfalarda
     ham etiket olarak görünmez. Zengin gösterim için Lang.html + SWRich.render kullanın. */
  function html(obj) {
    if (obj === null || obj === undefined) return '';
    if (typeof obj === 'string' || typeof obj === 'number') return String(obj);
    if (Array.isArray(obj)) return obj;
    return obj[current] !== undefined ? obj[current]
         : obj.tr !== undefined ? obj.tr
         : obj.en !== undefined ? obj.en
         : '';
  }
  function t(obj) {
    const v = html(obj);
    return (typeof v === 'string' && window.SWRich) ? window.SWRich.toPlain(v) : v;
  }
  return { get, set, toggle, t, html, chapterTag, eraTag, refresh: () => applyDom(current) };
})();

if (typeof window !== 'undefined') {
  window.Lang = Lang;
  if (window.Wiki) window.Wiki.Lang = Lang;
}
if (typeof globalThis !== 'undefined') {
  globalThis.Lang = Lang;
}

/* ── 4. VERİ KATMANI ──────────────────────────────────────────
   Store: data/*.json dosyaları temel (base) veridir. Admin panelinde
   yapılan değişiklikler localStorage'a "sw-db:<dosya>" anahtarıyla
   yazılır ve okuma sırasında temel verinin ÜZERİNE bindirilir.
   Böylece admin'de yapılan ekleme/düzenleme/silme, sunucuya hiçbir
   şey yüklemeden tüm sayfalara anında yansır.                      */
const Store = {
  prefix: 'sw-db:',
  key(file) { return this.prefix + file; },

  /* Bu dosya için yerel taslak var mı? */
  hasOverride(file) {
    try { return localStorage.getItem(this.key(file)) !== null; }
    catch (e) { return false; }
  },

  read(file) {
    try {
      const raw = localStorage.getItem(this.key(file));
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn('Yerel taslak okunamadı:', file, e);
      return null;
    }
  },

  write(file, data) {
    try {
      localStorage.setItem(this.key(file), JSON.stringify(data));
      DataCache[file] = data;          /* açık sekmelerdeki önbelleği tazele */
      return true;
    } catch (e) {
      console.error('Yerel taslak yazılamadı:', file, e);
      return false;
    }
  },

  clear(file) {
    try { localStorage.removeItem(this.key(file)); delete DataCache[file]; }
    catch (e) {}
  },

  clearAll() {
    try {
      Object.keys(localStorage)
        .filter(k => k.indexOf(this.prefix) === 0)
        .forEach(k => localStorage.removeItem(k));
    } catch (e) {}
    Object.keys(DataCache).forEach(k => { delete DataCache[k]; });
  },

  /* Taslağı olan dosyaların listesi */
  overriddenFiles() {
    try {
      return Object.keys(localStorage)
        .filter(k => k.indexOf(this.prefix) === 0)
        .map(k => k.slice(this.prefix.length));
    } catch (e) { return []; }
  }
};

const DataCache = Object.create(null);

/* ── FALLBACK / MOCK VERİ ─────────────────────────────────────
   data/*.json dosyalarına ağ isteği tamamen başarısız olursa (CORS,
   sunucu kesintisi, 404, bozuk dosya) sayfa sonsuz "Yükleniyor…"da
   kalmasın veya boş/çökmüş görünmesin diye, her dosya için küçük ama
   şema-uyumlu bir örnek veri seti burada tutulur. Bu veri gerçek
   içeriğin yerini tutmaz; yalnızca sayfanın iskeletinin ayakta
   kalmasını sağlar ve kullanıcıya durumu bildiren bir uyarı eklenir.
   Gerçek veri her zaman öncelikli denenir — mock veri sadece son çare. */
const MOCK_DATA = {
  'characters.json': { characters: [
    { id: 'ornek-karakter', group: 'other', status: 'alive',
      name: { tr: 'Örnek Karakter', en: 'Sample Character' },
      house: { tr: 'Bilinmiyor', en: 'Unknown' },
      title: { tr: 'Veri şu an yüklenemedi', en: 'Data unavailable' },
      bio: { tr: 'Karakter verisi geçici olarak yüklenemedi. Lütfen sayfayı yenileyin.',
             en: 'Character data could not be loaded. Please refresh the page.' } }
  ] },
  'chapters.json': { arcs: [{ id: 1, name: { tr: 'Bilinmiyor', en: 'Unknown' } }], chapters: [
    { id: 0, arc: 1, free: false, num: '—', ks: '', title: { tr: 'Veri yüklenemedi', en: 'Data unavailable' },
      pov: { tr: '', en: '' }, synopsis: { tr: 'Bölüm verisi geçici olarak yüklenemedi.', en: 'Chapter data could not be loaded.' },
      firstLine: '', tags: [] }
  ] },
  'book.json': { version: 1, chapters: {} },
  'familytree.json': { version: 1, trees: [] },
  'quotes.json': { themes: [{ id: 'all', tr: 'Tümü', en: 'All' }], quotes: [
    { text: { tr: 'Söz verisi geçici olarak yüklenemedi.', en: 'Quote data could not be loaded.' },
      speaker: { tr: '—', en: '—' }, theme: 'all', tags: [] }
  ] },
  'lore.json': { houses: [], events: [], glossary: [], gods: [], factions: [], cults: [] },
  'houses.json': { provinces: [] },
  'kingdoms.json': { kingdoms: [], worldPowers: [] },
  'geography.json': { overview: {}, continent: {}, rivers: [], mountains: [], forests: [], provinces: [], worldPowers: [], capitalArava: {} },
  'language.json': { grammar: { phonetics: { tr: '', en: '' }, morphology: { tr: '', en: '' }, templatePhrases: [] }, dictionary: [] },
  'hierarchy.json': { emperor: null, branches: [] },
  'maps.json': { version: 1, maps: [] },
  'pages.json': { pages: {} }
};

function cloneMock(file) {
  const m = MOCK_DATA[file];
  return m ? JSON.parse(JSON.stringify(m)) : null;
}

/* Veri sürümü (config.js → dataVersion): tanımlıysa dosyalar "?v=…" ile istenir ve
   tarayıcı HTTP önbelleğinden gelir (sayfa geçişlerinde ağ doğrulaması yok).
   Tanımlı değilse ya da yönetim panelinde eski davranış: her seferinde doğrula. */
function dataUrl(url) {
  const ver = (window.SW_CONFIG || {}).dataVersion;
  if (!ver || /admin\.html$/.test(location.pathname)) return { url: url, opts: { cache: 'no-cache' } };
  return { url: url + (url.indexOf('?') < 0 ? '?' : '&') + 'v=' + encodeURIComponent(ver), opts: {} };
}

async function fetchJSON(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const d = dataUrl(url);
    const res = await fetch(d.url, Object.assign({ signal: controller.signal }, d.opts));
    if (!res.ok) throw new Error('HTTP ' + res.status + ' · ' + url);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/* ── 4b. CANLI YAMALAR (topluluk önerileri) ───────────────────
   Admin panelinde onaylanan öneriler Supabase'deki content_patches
   tablosuna yama olarak yazılır. Burada her sayfa yüklemesinde bu
   yamalar (yalnızca okuma, anon anahtarla düz fetch) çekilir ve
   data/*.json içeriğinin ÜZERİNE bindirilir — böylece onay anında
   herkesin sitesinde görünür, depoya commit gerekmez.

   Güvenli bozulma: yapılandırma yoksa, ağ düşerse, zaman aşımı olursa
   ya da yama bozuksa site yamasız (yani eskisi gibi) çalışmaya devam
   eder. Yerel admin taslağı olan dosyalara yama BİNDİRİLMEZ.        */
const LivePatches = (() => {
  const CACHE_KEY = 'sw-live-patches';
  const TTL = 60 * 1000;
  let promise = null;

  function cfg() { return window.SW_CONFIG || {}; }
  function enabled() {
    const c = cfg();
    return !!(c.supabaseUrl && c.supabaseAnonKey && window.SWPatches &&
              !(c.features && c.features.patches === false));
  }

  function readCache() {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      return o && Date.now() - o.t < TTL && Array.isArray(o.rows) ? o.rows : null;
    } catch (e) { return null; }
  }
  function writeCache(rows) {
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), rows })); } catch (e) {}
  }

  async function fetchRows() {
    const c = cfg();
    const base = String(c.supabaseUrl).replace(/\/+$/, '');
    const headers = { apikey: c.supabaseAnonKey };
    /* Eski tip (JWT) anahtarlar Authorization başlığıyla da gönderilir;
       yeni "publishable" anahtarlar yalnızca apikey ister. */
    if (/^eyJ/.test(c.supabaseAnonKey)) headers.Authorization = 'Bearer ' + c.supabaseAnonKey;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    try {
      const res = await fetch(
        base + '/rest/v1/content_patches?select=id,file,path,record_id,op,data,created_at' +
        '&merged_at=is.null&order=created_at.asc&limit=500',
        { headers, signal: controller.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const rows = await res.json();
      return Array.isArray(rows) ? rows : [];
    } finally { clearTimeout(timer); }
  }

  function get() {
    if (!enabled()) return Promise.resolve([]);
    if (!promise) {
      const cached = readCache();
      promise = cached ? Promise.resolve(cached)
        : fetchRows().then(rows => { writeCache(rows); return rows; })
                     .catch(e => {
                       console.warn('Canlı yamalar alınamadı:', e && e.message);
                       writeCache([]);   /* başarısızlık TTL (60 sn) boyunca tekrar denenmez: her sayfada bekleme olmasın */
                       return [];
                     });
    }
    return promise;
  }

  async function apply(file, data, livePromise) {
    try {
      const rows = await (livePromise || get());
      if (rows.length && window.SWPatches) window.SWPatches.applyAll(data, file, rows);
    } catch (e) { console.warn('Yamalar uygulanamadı:', file, e && e.message); }
  }

  /* Admin onay/geri alma sonrası önbelleği sıfırla. */
  function invalidate() {
    promise = null;
    try { sessionStorage.removeItem(CACHE_KEY); } catch (e) {}
  }

  return { get, apply, invalidate, enabled };
})();


/* Açılış ekranı, bekleyen veri isteklerini buradan sayar.
   Görsel manifestosu (Img.ready) paralel/arka planda çözülür, veri ve DOM teslimini engellemez. */
function loadData(file) {
  if (DataCache[file]) return Promise.resolve(DataCache[file]);
  return Loader.track(loadDataRaw(file));
}

async function loadDataRaw(file) {
  if (DataCache[file]) return DataCache[file];

  /* Yerel taslak varsa ağa hiç gitme */
  const local = Store.read(file);
  if (local) { DataCache[file] = local; return local; }

  /* Onaylı topluluk yamaları paralel çekilir (yapılandırılmadıysa anında boş döner). */
  const live = LivePatches.get();
  const url = BASE_PATH + 'data/' + file;

  /* İlk deneme, ardından kısa bir aradan sonra bir kez daha dene.
     Geçici ağ dalgalanmaları (mobilde sık görülür) tek denemeyle
     sayfayı hatalı biçimde "veri yok" durumuna düşürmesin. */
  try {
    const data = await fetchJSON(url, 12000);
    await LivePatches.apply(file, data, live);
    DataCache[file] = data;
    return data;
  } catch (err1) {
    await new Promise(r => setTimeout(r, 700));
    try {
      const data = await fetchJSON(url, 12000);
      await LivePatches.apply(file, data, live);
      DataCache[file] = data;
      return data;
    } catch (err2) {
      const mock = cloneMock(file);
      if (mock) {
        console.warn('[Stallhart Wiki] Veri dosyasından okunamadı, yerel güvenli kurgusal veriye dönülüyor:', file, err2 && err2.message);
        DataCache[file] = mock;
        return mock;
      }
      const reason = err2 && err2.name === 'AbortError' ? new Error('Zaman aşımı · ' + url) : err2;
      throw reason;
    }
  }
}

/* ── 5. ARAMA ────────────────────────────────────────────────── */
/* Keep the CDN optional so local filters also work offline. */
const Fuzzy = (() => {
  let loading;
  const indices = new WeakMap();
  const normalize = text => String(text ?? '').normalize('NFKD').toLocaleLowerCase('tr')
    .replace(/\p{M}/gu, '').replace(/ı/g, 'i').trim();

  function load() {
    if (window.Fuse) return Promise.resolve(window.Fuse);
    return loading ||= loadCDNScript('https://cdn.jsdelivr.net/npm/fuse.js@7.1.0/dist/fuse.min.js')
      .then(() => window.Fuse);
  }

  function search(rows, query, fields) {
    const q = normalize(query);
    if (!q) return rows;
    const language = Lang.get();
    let entry = indices.get(rows);
    if (!entry || entry.language !== language) {
      const records = rows.map(row => {
        const [name, ...details] = fields(row).map(normalize);
        return { row, name, details };
      });
      entry = { language, records, fuse: null };
      indices.set(rows, entry);
    }
    if (window.Fuse && q.length >= 2) {
      entry.fuse ||= new window.Fuse(entry.records, {
        keys: [{ name: 'name', weight: .75 }, { name: 'details', weight: .25 }],
        threshold: .33, ignoreLocation: true
      });
      return entry.fuse.search(q).map(result => result.item.row);
    }
    return entry.records.filter(({ name, details }) => name.includes(q) ||
      details.some(field => field.includes(q))).map(record => record.row);
  }

  return { load, normalize, search };
})();

function loadCDNScript(src) {
  return new Promise(resolve => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = script.onerror = resolve;
    document.head.appendChild(script);
  });
}

function houseGroups(data) {
  const provinces = data?.provinces || [];
  const unassigned = data?.unassignedHouses || [];
  return unassigned.length ? [...provinces, {
    id: '',
    name: { tr: 'Eyaleti kayda geçmemiş haneler', en: 'Houses with no recorded province' },
    color: 'var(--gold)',
    houses: unassigned
  }] : provinces;
}

const Search = (() => {
  let records = [], fuse = null, loaded = false, building = null, focusIdx = -1, gen = 0;

  async function buildIndex() {
    if (loaded) return;
    if (building) return building;
    const myGen = gen;
    building = (async () => {
      const base = BASE_PATH;
      const idx = [];                       /* yerel liste: dil değişince yarım kalan kurulum eskiye yazmasın */
      const push = o => idx.push(o);
      const jobs = [
        ['characters.json', d => (d.characters || []).forEach(c => push({
          type: 'karakter', typeLabel: { tr: 'Karakter', en: 'Character' },
          id: c.id,
          name: Lang.t(c.name),
          sub: [Lang.t(c.house), Lang.t(c.title)].filter(Boolean).join(' · '),
          bio: Lang.t(c.bio),
          aliases: [Lang.t(c.title), Lang.t(c.epi), c.title?.tr, c.title?.en, c.epi?.tr, c.epi?.en],
          extra: [Lang.t(c.alleg), Lang.t(c.birth), Lang.t(c.weapon)],
          url: base + R.href('karakter', c.id)
        }))],
        ['chapters.json', d => (d.chapters || []).forEach(ch => push({
          type: 'bolum', typeLabel: { tr: 'Bölüm', en: 'Chapter' },
          id: 'b' + ch.id,
          name: ch.num + '. ' + Lang.t(ch.title),
          sub: String(Lang.t(ch.pov) || ''),
          bio: String(Lang.t(ch.synopsis) || '').substring(0, 120),
          url: base + (ch.free ? R.href('bolum', ch.id) : 'bolumler.html#bolum-' + ch.id)
        }))],
        ['lore.json', d => (d.glossary || []).forEach(g => push({
          type: 'sozluk', typeLabel: { tr: 'Terim', en: 'Term' },
          id: g.id,
          name: Lang.t(g.term),
          sub: String(g.type || ''),
          bio: Lang.t(g.def),
          url: base + R.href('evren', g.id)
        }))],
        ['houses.json', d => houseGroups(d).forEach(p => (p.houses || []).forEach(h => push({
          type: 'hane', typeLabel: { tr: 'Hane', en: 'House' },
          id: h.id,
          name: [h.name, Lang.t(h.meaning)].filter(Boolean).join(' — '),
          searchName: h.name,
          sub: [Lang.t(h.meaning), p.id ? Lang.t(p.name) : ''].filter(Boolean).join(' · '),
          bio: Lang.t(h.desc),
          extra: [Lang.t(h.origin)],
          url: base + R.href('hane', h.id)
        })))],
        ['lore.json', d => (d.events || []).filter(event => event.id).forEach(event => push({
          type: 'olay', typeLabel: { tr: 'Olay', en: 'Event' },
          id: event.id,
          name: Lang.t(event.name),
          sub: event.ks == null || event.ks === '?' ? '' : 'KS ' + event.ks,
          bio: Lang.t(event.desc),
          url: base + R.href('olay', event.id)
        }))],
        ['quotes.json', d => (d.quotes || []).forEach((q, i) => push({
          type: 'alinti', typeLabel: { tr: 'Alıntı', en: 'Quote' },
          id: 'q' + i,
          name: Lang.t(q.speaker),
          sub: String(Lang.t(q.text) || '').substring(0, 80) + '…',
          bio: String(Lang.t(q.text) || '').substring(0, 120),
          url: base + 'sozler.html'
        }))],
        ['lore.json', d => (d.gods || []).forEach(g => push({
          type: 'tanri', typeLabel: { tr: 'Tanrı', en: 'God' },
          id: 'g' + g.id,
          name: Lang.t(g.epithet) + ' (' + g.trueName + ')',
          sub: { order: 'Düzen', kaos: 'Kaos', neutral: 'Tarafsız' }[g.faction] || g.faction,
          bio: String(Lang.t(g.role) || '').substring(0, 120),
          url: base + R.href('tanri', g.id)
        }))],
        ['hierarchy.json', d => {
          if (!d) return;
          if (d.emperor) {
            push({
              type: 'makam', typeLabel: { tr: 'Makam', en: 'Office' },
              id: 'emperor',
              name: Lang.t(d.emperor.title) + ' — ' + Lang.t(d.emperor.current && d.emperor.current.name),
              sub: Lang.t(d.emperor.subtitle) || (Lang.get() === 'tr' ? 'İmparatorluk Divanı' : 'Imperial Divan'),
              bio: String(Lang.t(d.emperor.description) || '').substring(0, 120),
              url: base + 'hiyerarsi.html?office=emperor'
            });
          }
          (d.branches || []).forEach(b => (b.offices || []).forEach(o => push({
            type: 'makam', typeLabel: { tr: 'Makam', en: 'Office' },
            id: o.id,
            name: Lang.t(o.title) + ' — ' + Lang.t(o.current && o.current.name),
            sub: Lang.t(b.name) + (o.term ? ' (' + o.term + ')' : ''),
            bio: String(Lang.t(o.description) || '').substring(0, 120),
            url: base + 'hiyerarsi.html?office=' + o.id
          })));
        }],
        ['geography.json', d => (d.provinces || []).forEach(p => push({
          type: 'eyalet', typeLabel: { tr: 'Eyalet', en: 'Province' },
          id: 'prov-' + p.id,
          name: Lang.t(p.name),
          sub: [Lang.t(p.eyebrow), Lang.t(p.capital)].filter(Boolean).join(' · '),
          bio: String(Lang.t(p.economy) || Lang.t(p.history) || '').substring(0, 120),
          url: base + R.href('eyalet', p.id)
        }))],
        ['hierarchy.json', d => {
          if (d && d.institutions) {
            const instList = [
              { id: 'kurultay', tr: 'Kurultay (11 Koltuklu İmparatorluk Meclisi)', en: 'The Kurultay (11-Seat Imperial Council)', sub: 'Devlet & Yönetim', url: 'kurumlar.html#kurultay' },
              { id: 'istihbarat', tr: 'İstihbarat Üçgeni & Başmüfettişlik', en: 'Intelligence Triangle & Overseers', sub: 'Devlet Güvenliği', url: 'kurumlar.html#istihbarat' },
              { id: 'katipler', tr: 'Kâtipler Odası & Defter Makası', en: "Scribes' Chamber & Ledger Shears", sub: 'İdari Bürokrasi', url: 'kurumlar.html#katipler' },
              { id: 'ekonomi', tr: 'Stal Ekonomisi, Hesap Fermanı & Vergiler', en: 'Stal Economy, Accounting Edict & Taxes', sub: 'Maliye', url: 'kurumlar.html#ekonomi' },
              { id: 'hukuk', tr: 'İmparatorluk Hukuku, Kefil & Toprağa Bağ', en: 'Imperial Law, Surety & Serfdom Edict', sub: 'Adalet', url: 'kurumlar.html#hukuk' },
              { id: 'takvim', tr: '14×26+1 Takvim, Saat & Yas Gelenekleri', en: '14×26+1 Calendar, Time & Mourning', sub: 'Zaman & Töre', url: 'kurumlar.html#takvim' },
              { id: 'toplum', tr: 'Halklar, Büyü Yasağı & Kadınların Konumu', en: 'Peoples, Magic Ban & Women in Society', sub: 'Toplum', url: 'kurumlar.html#toplum' },
              { id: 'ozel-kurumlar', tr: 'Kül Cüppeliler & Elit Diriliş Enstitüsü', en: 'Ash-Robes & Elite Revival Institute', sub: 'Özel Kurumlar', url: 'kurumlar.html#ozel-kurumlar' }
            ];
            instList.forEach(it => push({
              type: 'makam', typeLabel: { tr: 'Kurum & Rehber', en: 'Institution & Guide' },
              id: 'inst-' + it.id,
              name: Lang.get() === 'en' ? it.en : it.tr,
              sub: it.sub,
              bio: Lang.get() === 'en' ? it.en : it.tr,
              url: base + it.url
            }));
          }
        }],
        ['language.json', d => {
          push({
            type: 'sozluk', typeLabel: { tr: 'Dil Rehberi', en: 'Language Guide' },
            id: 'lisan-main',
            name: Lang.get() === 'en' ? 'Common Tongue — Grammar, 36 Colors & Dictionary' : 'Ortak Lisan — Dilbilgisi, 36 Renk & Etimolojik Sözlük',
            sub: (d && d.dictionary ? d.dictionary.length : 627) + (Lang.get() === 'en' ? ' dictionary entries' : ' sözlük maddesi'),
            bio: Lang.t(d && d.grammar && d.grammar.phonetics) || '',
            url: base + 'lisan.html'
          });
          (d && d.dictionary || []).forEach(w => push({
            type: 'sozluk', typeLabel: { tr: 'Ortak Lisan', en: 'Common Tongue' },
            id: 'lisan-' + Book.slug(w.word),
            name: w.word,
            sub: w.pos || '',
            bio: String((Lang.get() === 'en' && w.meaning_en) ? w.meaning_en : (w.meaning || '')).substring(0, 110),
            extra: [w.meaning, w.meaning_en, w.origin, w.origin_en, w.example, w.example_en],
            url: base + 'lisan.html?q=' + encodeURIComponent(w.word)
          }));
          (d && d.grammar && d.grammar.templatePhrases || []).forEach(p => {
            const ph = Lang.t(p.phrase);
            if (!ph || ph.length < 3) return;
            push({
              type: 'sozluk', typeLabel: { tr: 'Ortak Lisan Kalıp İfade', en: 'Common Tongue Phrase' },
              id: 'lisan-ph-' + Book.slug(ph),
              name: ph,
              sub: Lang.get() === 'en' ? 'Common Tongue Phrase' : 'Ortak Lisan Kalıp İfade',
              bio: String(Lang.t(p.meaning) || '').substring(0, 110),
              url: base + 'lisan.html'
            });
          });
        }],
        ['rulers.json', d => {
          if (!d) return;
          push({
            type: 'makam', typeLabel: { tr: 'Külliyat', en: 'Chronicle' },
            id: 'hukumdarlar-main',
            name: Lang.get() === 'en' ? 'Rulers Chronicle — 21 Monarchs & Succession Law' : 'Hükümdarlar Külliyatı — 21 İmparator ve Veraset Hukuku',
            sub: Lang.get() === 'en' ? 'KS 1144–1491 Imperial Lineage' : 'KS 1144–1491 Hanedan Silsilesi',
            bio: String(Lang.t(d.overview) || '').substring(0, 120),
            url: base + 'hukumdarlar.html'
          });
          (d.periods || []).forEach(p => push({
            type: 'makam', typeLabel: { tr: 'Tarihî Çağ', en: 'Historical Era' },
            id: 'period-' + p.id,
            name: Lang.t(p.name) + ' (' + p.era + ')',
            sub: (p.rulers || []).join(' · '),
            bio: String(Lang.t(p.summary) || '').substring(0, 120),
            url: base + 'hukumdarlar.html#' + p.id
          }));
          (d.successionPhases || []).forEach(s => push({
            type: 'makam', typeLabel: { tr: 'Veraset Evresi', en: 'Succession Phase' },
            id: 'succ-' + s.phase,
            name: Lang.t(s.title) + ' (' + s.year + ')',
            sub: Lang.get() === 'en' ? 'Succession Law' : 'Veraset Hukuku',
            bio: String(Lang.t(s.desc) || '').substring(0, 120),
            url: base + 'hukumdarlar.html#veraset'
          }));
          (d.institutionsAndEconomy || []).forEach((it, idx) => push({
            type: 'makam', typeLabel: { tr: 'Kurum & Ordu', en: 'Institution' },
            id: 'reinst-' + idx,
            name: Lang.t(it.title),
            sub: Lang.get() === 'en' ? 'Rulers Chronicle' : 'Hükümdarlar Külliyatı',
            bio: String(Lang.t(it.desc) || '').substring(0, 120),
            url: base + 'hukumdarlar.html#kurumlar'
          }));
        }],
        ['lore.json', d => {
          const rel = d && d.religion;
          if (rel) {
            push({
              type: 'tanri', typeLabel: { tr: 'Külliyat', en: 'Treatise' },
              id: 'inanc-main',
              name: Lang.get() === 'en' ? 'Faith of the Council of the Even — Cosmology & Doctrine' : 'Denge Konseyi Dini — Kozmoloji, Ritüel ve Teoloji',
              sub: Lang.get() === 'en' ? 'Era, Ordo & Chaos, Six Hymns, Mabed' : 'Era, Ordo ve Kaos, Altı Ezgi, Mabed',
              bio: String(Lang.t(rel.overview) || '').substring(0, 120),
              url: base + 'inanc.html'
            });
            (rel.eraTerms || []).forEach((t, i) => push({
              type: 'tanri', typeLabel: { tr: 'Kozmoloji', en: 'Cosmology' },
              id: 'rel-era-' + i,
              name: t.term,
              sub: Lang.t(t.role),
              bio: String(Lang.t(t.desc) || '').substring(0, 120),
              url: base + 'inanc.html#kozmoloji'
            }));
            (rel.sixHymns || []).forEach(h => push({
              type: 'tanri', typeLabel: { tr: 'Altı Ezgi', en: 'Six Hymns' },
              id: 'hymn-' + h.num,
              name: h.num + '. ' + Lang.t(h.title),
              sub: Lang.get() === 'en' ? 'Sacred Book of the Council' : 'Denge Konseyi Kutsal Kitabı',
              bio: String(Lang.t(h.summary) || '').substring(0, 120),
              url: base + 'inanc.html#altiezgi'
            }));
            (rel.divineArtifacts || []).forEach((a, i) => push({
              type: 'tanri', typeLabel: { tr: 'İlahi Eser', en: 'Divine Artifact' },
              id: 'art-' + i,
              name: Lang.t(a.name),
              sub: Lang.t(a.clearance),
              bio: String(Lang.t(a.desc) || '').substring(0, 120),
              url: base + 'inanc.html#eserler'
            }));
          }
          const pw = d && d.peoplesAndWorld;
          if (pw) {
            push({
              type: 'sozluk', typeLabel: { tr: 'Külliyat', en: 'Treatise' },
              id: 'halklar-main',
              name: Lang.get() === 'en' ? 'Peoples, Species & World Rules' : 'Halklar, Türler ve Dünya Kuralları',
              sub: Lang.get() === 'en' ? 'Dwarves, Meren, Elves, Plague, Economy' : 'Cüce, Meren, Elf, Salgın, Ekonomi',
              bio: String(Lang.t(pw.overview) || '').substring(0, 120),
              url: base + 'halklar.html'
            });
            (pw.speciesAndCastes || []).forEach((s, i) => push({
              type: 'sozluk', typeLabel: { tr: 'Halk & Kast', en: 'Species & Caste' },
              id: 'sp-' + i,
              name: Lang.t(s.name),
              sub: Lang.t(s.kind),
              bio: String(Lang.t(s.desc) || '').substring(0, 120),
              url: base + 'halklar.html#turler'
            }));
          }
        }],
        /* Kurultay Meclis Odaları & Başlıkları */
        ['lore.json', () => {
          const kurultayChambers = [
            { id: 'bolum', name: { tr: 'Bölüm Müzakereleri (Kurultay)', en: 'Chapter Chamber (Kurultay)' }, sub: { tr: 'Bölüm incelemeleri, replikler ve sahne teorileri', en: 'Chapter reviews, lines & theories' } },
            { id: 'teori', name: { tr: 'Teori & Kehanetler Divanı (Kurultay)', en: 'Theory & Prophecy Chamber (Kurultay)' }, sub: { tr: 'Kutsal kehanetler, gizemler ve okur tezleri', en: 'Sacred prophecies & theories' } },
            { id: 'haneler', name: { tr: 'Hanedan Meclisleri (Kurultay)', en: 'House Councils (Kurultay)' }, sub: { tr: 'Stallhart, Selya, Solgar, Arhan siyasi tartışmaları', en: 'House political disputes' } },
            { id: 'lore', name: { tr: 'Kadim Büyü & Dünya Düzeni (Kurultay)', en: 'Lore & Ancient Arts (Kurultay)' }, sub: { tr: 'On İki Tanrı, Khaan sihrî ve efsunlar', en: 'Twelve Gods, magic and lore' } },
            { id: 'yazar-divani', name: { tr: 'Yazarın Divanı (Kurultay)', en: 'Author’s Divan (Kurultay)' }, sub: { tr: 'Kanon soruları, evren notları ve yazar yanıtları', en: 'Canon inquiries & AMA' } },
            { id: 'sohbet', name: { tr: 'Serbest Meydan / Taverna (Kurultay)', en: 'The Tavern / Open Square (Kurultay)' }, sub: { tr: 'Kanon dışı serbest sohbetler ve okur muhabbeti', en: 'Open discussions' } }
          ];
          kurultayChambers.forEach(ch => push({
            type: 'kurultay', typeLabel: { tr: 'Kurultay Konusu', en: 'Kurultay Topic' },
            id: 'kch-' + ch.id,
            name: Lang.t(ch.name),
            sub: Lang.t(ch.sub),
            bio: Lang.t(ch.sub),
            url: base + 'forum-kategori.html?kat=' + ch.id
          }));
        }]
      ];

      /* Dosyalar paralel yüklenir (lore.json bir kez); bir dosya düşerse diğerleri yine de indekslensin. */
      const files = Array.from(new Set(jobs.map(j => j[0])));
      const got = {};
      await Promise.all(files.map(f => loadData(f).then(d => { got[f] = d; }, e => console.warn('Arama indeksi:', f, e && e.message))));
      for (const [file, fn] of jobs) {
        if (!got[file]) continue;
        try { fn(got[file]); }
        catch (e) { console.warn('Arama indeksi:', file, e && e.message); }
      }

      if (myGen !== gen) return;            /* dil değişti: bu kurulum eskimiş, atılır */
      records = idx.map(item => ({
        item,
        name: Fuzzy.normalize(item.searchName || item.name),
        aliases: (item.aliases || []).map(Fuzzy.normalize),
        sub: Fuzzy.normalize(item.sub),
        bio: Fuzzy.normalize(item.bio),
        extra: (item.extra || []).map(Fuzzy.normalize)
      }));
      loaded = true;
      Fuzzy.load().then(Fuse => {
        if (!Fuse || myGen !== gen) return;
        fuse = new Fuse(records, {
          keys: [{ name: 'name', weight: .46 }, { name: 'aliases', weight: .24 }, { name: 'sub', weight: .14 }, { name: 'bio', weight: .10 }, { name: 'extra', weight: .06 }],
          threshold: .35, ignoreLocation: true
        });
        document.dispatchEvent(new Event('sw-search-fuzzy-ready'));
      });
    })();
    return building;
  }

  const RECENTS_KEY = 'sw-recent-searches';
  function getRecents() {
    try { return JSON.parse(localStorage.getItem(RECENTS_KEY) || '[]'); }
    catch (e) { return []; }
  }
  function saveRecent(q) {
    if (!q || q.length < 2) return;
    try {
      let list = getRecents().filter(x => x.toLowerCase() !== q.toLowerCase());
      list.unshift(q);
      localStorage.setItem(RECENTS_KEY, JSON.stringify(list.slice(0, 8)));
    } catch (e) {}
  }
  function removeRecent(q) {
    try {
      let list = getRecents().filter(x => x !== q);
      localStorage.setItem(RECENTS_KEY, JSON.stringify(list));
    } catch (e) {}
  }
  function clearRecents() {
    try { localStorage.removeItem(RECENTS_KEY); } catch (e) {}
  }

  let activeType = 'all';

  function query(q) {
    if (!q || q.length < 2) return [];
    const qNormalized = Fuzzy.normalize(q);
    if (!qNormalized) return [];
    const matchesType = record => activeType === 'all' || record.item.type === activeType;
    const literal = records.filter(record => matchesType(record) &&
      [record.name, ...record.aliases].some(text => text.includes(qNormalized)));
    const other = fuse
      ? fuse.search(qNormalized).map(result => result.item).filter(matchesType)
      : records.filter(record => matchesType(record) &&
        [record.sub, record.bio, ...record.extra].some(text => text.includes(qNormalized)));
    return Array.from(new Set([...literal, ...other]), record => record.item).slice(0, 20);
  }

  function highlight(text, q) {
    text = String(text || '');
    if (!q) return esc(text);
    const idx = text.toLocaleLowerCase('tr').indexOf(q.toLocaleLowerCase('tr'));
    if (idx < 0) return esc(text);
    return esc(text.slice(0, idx)) +
      '<mark style="background:var(--tint-copper-md);color:var(--parchl)">' +
      esc(text.slice(idx, idx + q.length)) + '</mark>' +
      esc(text.slice(idx + q.length));
  }

  const TYPE_ICON = { karakter: '👤', bolum: '📖', sozluk: '📜', hane: '🛡️', alinti: '❝', tanri: '⚖️', makam: '👑', kurultay: '⚔️', eyalet: '🗺️', olay: '🕒' };

  let openFn = null, closeFn = null;

  function open(initialQ) {
    if (openFn) openFn(initialQ);
  }

  function close() {
    if (closeFn) closeFn();
  }

  function init() {
    const overlay = document.getElementById('search-overlay');
    const input   = document.getElementById('search-input');
    const results = document.getElementById('search-results');
    const tabsWrap = document.getElementById('search-tabs');
    const status = document.getElementById('search-status');
    let returnFocus;
    const renderCurrent = () => {
      if (!overlay.classList.contains('open')) return;
      const q = input.value.trim();
      render(q, query(q));
    };
    if (!overlay || !input || !results) return;

    function bindRecentListeners() {
      const clrBtn = results.querySelector('#sr-clear-recents');
      if (clrBtn) {
        clrBtn.onclick = () => {
          clearRecents();
          render('', []);
        };
      }
      results.querySelectorAll('.search-recent-tag').forEach(tag => {
        tag.onclick = e => {
          if (e.target.closest('.sr-tag-del')) {
            e.stopPropagation();
            removeRecent(e.target.dataset.del);
            render('', []);
            return;
          }
          const qVal = tag.dataset.recent;
          input.value = qVal;
          render(qVal, query(qVal));
          input.focus();
        };
      });
    }

    if (tabsWrap) {
      tabsWrap.addEventListener('click', e => {
        const btn = e.target.closest('.search-tab');
        if (!btn) return;
        activeType = btn.dataset.type || 'all';
        tabsWrap.querySelectorAll('.search-tab').forEach(b => {
          b.classList.toggle('on', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });
        const q = input.value.trim();
        render(q, query(q));
      });
    }

    openFn = function (initialQ) {
      if (!overlay.classList.contains('open')) returnFocus = document.activeElement;
      overlay.inert = false;
      overlay.classList.add('open');
      if (typeof initialQ === 'string') {
        input.value = initialQ;
      }
      input.focus();
      const curQ = input.value.trim();
      render(curQ, query(curQ));
      buildIndex().then(renderCurrent);
    };
    closeFn = function () {
      if (!overlay.classList.contains('open')) return;
      overlay.classList.remove('open');
      overlay.inert = true;
      returnFocus?.focus();
      input.value = '';
      results.innerHTML = '';
      focusIdx = -1;
      status.textContent = '';
    };
    document.getElementById('search-close-kbd').addEventListener('click', close);
    function render(q, items) {
      const l = Lang.get();
      focusIdx = -1;
      status.textContent = '';
      if (!q) {
        const recents = getRecents();
        if (recents.length > 0) {
          results.innerHTML = `
            <div class="search-recents">
              <div class="search-recents-head">
                <span>🕒 ${l === 'tr' ? 'Son Arananlar' : 'Recent Searches'}</span>
                <button type="button" class="search-recents-clear" id="sr-clear-recents">${l === 'tr' ? '↺ Temizle' : '↺ Clear'}</button>
              </div>
              <div class="search-recents-list">
                ${recents.map(r => `
                  <span class="search-recent-tag" data-recent="${esc(r)}">
                    <span>${esc(r)}</span>
                    <span class="sr-tag-del" data-del="${esc(r)}" title="${l === 'tr' ? 'Sil' : 'Delete'}">×</span>
                  </span>
                `).join('')}
              </div>
            </div>
            <p class="search-empty" style="padding-top:1.2rem">${l === 'tr' ? 'Karakter, bölüm, hane, tanrı veya Kurultay konusu ara…' : 'Search characters, chapters, houses, gods or Kurultay topics…'}</p>
          `;
          bindRecentListeners();
          return;
        }
        results.innerHTML = '<p class="search-empty">' +
          (l === 'tr' ? 'Karakter, yer, olay veya terim ara…'
                      : 'Search characters, places, events or terms…') + '</p>';
        return;
      }

      if (!loaded || q.length < 2) {
        const message = q.length < 2
          ? (l === 'tr' ? 'En az iki karakter yaz.' : 'Enter at least two characters.')
          : (l === 'tr' ? 'Arama dizini hazırlanıyor…' : 'Preparing the search index…');
        results.innerHTML = '<p class="search-empty">' + esc(message) + '</p>';
        status.textContent = message;
        return;
      }
      const filtered = items.slice(0, 12);

      if (!filtered.length) {
        status.textContent = l === 'tr' ? 'Sonuç bulunamadı.' : 'No results.';
        results.innerHTML = '<p class="search-empty">' +
          (l === 'tr' ? 'Sonuç bulunamadı: ' : 'No results for: ') + esc(q) + '</p>';
        return;
      }
      status.textContent = l === 'tr' ? filtered.length + ' sonuç gösteriliyor.' : 'Showing ' + filtered.length + ' results.';
      results.innerHTML = filtered.map((item, i) =>
        '<a class="sr-item" href="' + esc(item.url) + '" data-idx="' + i + '" data-q="' + esc(q) + '">' +
        '<div class="sr-icon">' + (TYPE_ICON[item.type] || '?') + '</div>' +
        '<div class="sr-copy"><div class="sr-type">' + esc(Lang.t(item.typeLabel)) + '</div>' +
        '<div class="sr-name">' + highlight(item.name, q) + '</div>' +
        '<div class="sr-meta">' + highlight(item.sub, q) + '</div></div></a>'
      ).join('');
      focusIdx = -1;

      results.querySelectorAll('.sr-item').forEach(el => {
        el.onclick = () => saveRecent(q);
      });
    }

    input.addEventListener('keydown', e => {
      const items = results.querySelectorAll('.sr-item');
      if (e.key === 'ArrowDown') { e.preventDefault(); focusIdx = Math.min(focusIdx + 1, items.length - 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); focusIdx = Math.max(focusIdx - 1, -1); }
      else if (e.key === 'Escape') { close(); return; }
      else if (e.key === 'Enter') {
        e.preventDefault();
        const curQ = input.value.trim();
        if (curQ) saveRecent(curQ);
        if (focusIdx >= 0 && items[focusIdx]) items[focusIdx].click();
        return;
      }
      items.forEach((el, i) => el.classList.toggle('focused', i === focusIdx));
      if (focusIdx >= 0 && items[focusIdx]) items[focusIdx].scrollIntoView({ block: 'nearest' });
    });

    input.addEventListener('input', () => {
      renderCurrent();
      if (!loaded) buildIndex().then(renderCurrent);
    });

    /* Dil değişince indeks (adlar/özetler dile göre yazılıyor) yeniden kurulur. */
    document.addEventListener('langchange', () => {
      gen++; loaded = false; building = null; fuse = null; records = [];
      input.setAttribute('aria-label', Lang.get() === 'tr' ? 'Arama sorgusu' : 'Search query');
      if (overlay.classList.contains('open')) {
        renderCurrent();
        buildIndex().then(renderCurrent);
      }
    });

    document.querySelectorAll('[data-search-btn]').forEach(b => b.addEventListener('click', () => open()));
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        overlay.classList.contains('open') ? close() : open();
      }
      if (e.key === 'Escape' && overlay.classList.contains('open')) close();
    });
    document.addEventListener('sw-search-fuzzy-ready', () => {
      if (!results.contains(document.activeElement) && focusIdx < 0) renderCurrent();
    });
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    overlay.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const controls = [...overlay.querySelectorAll('a[href], button, input')].filter(el => el.getClientRects().length);
      const edge = e.shiftKey ? controls[0] : controls.at(-1);
      if (document.activeElement !== edge) return;
      e.preventDefault();
      (e.shiftKey ? controls.at(-1) : controls[0]).focus();
    });
  }

  return { init, buildIndex, open, close, query };
})();

/* ── 6. YARDIMCILAR ──────────────────────────────────────────── */
function groupClass(g) {
  return ['stallhart', 'arhan', 'solgar', 'selya', 'rebel', 'court', 'arathen', 'other']
    .includes(g) ? g : 'other';
}

function esc(str) {
  return String(str === null || str === undefined ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

const Bookmarks = {
  key: 'sw-bookmarks',
  get() {
    try {
      const raw = localStorage.getItem(this.key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(item => {
        if (typeof item === 'string' || typeof item === 'number') {
          return { id: String(item), chapterId: String(item), type: 'chapter', time: Date.now() };
        }
        return item;
      }).sort((a, b) => (b.time || 0) - (a.time || 0));
    } catch (e) { return []; }
  },
  has(id, pIdx) {
    const list = this.get();
    const strId = String(id);
    if (typeof pIdx === 'number' && pIdx >= 0) {
      return list.some(b => (String(b.id) === strId || String(b.chapterId) === strId) && b.pIdx === pIdx);
    }
    return list.some(b => (String(b.id) === strId || String(b.chapterId) === strId));
  },
  getByChapter(chapterId) {
    const strId = String(chapterId);
    return this.get().filter(b => String(b.chapterId) === strId || String(b.id) === strId);
  },
  getRecent() {
    return this.get()[0] || null;
  },
  add(bookmark) {
    if (!bookmark || (!bookmark.chapterId && !bookmark.id)) return null;
    const chapId = String(bookmark.chapterId || bookmark.id);
    const pIdx = (typeof bookmark.pIdx === 'number') ? bookmark.pIdx : undefined;
    
    // Remove duplicate entry for same chapter/paragraph if already exists
    const list = this.get().filter(b => {
      const bChapId = String(b.chapterId || b.id);
      if (pIdx !== undefined && b.pIdx !== undefined) {
        return !(bChapId === chapId && b.pIdx === pIdx);
      }
      return bChapId !== chapId;
    });

    const entry = Object.assign({
      id: bookmark.id || ('bm-' + chapId + (pIdx !== undefined ? ('-p' + pIdx) : '')),
      chapterId: chapId,
      time: Date.now(),
      type: 'chapter'
    }, bookmark);

    list.unshift(entry);
    try { localStorage.setItem(this.key, JSON.stringify(list.slice(0, 50))); } catch (e) {}
    document.dispatchEvent(new CustomEvent('bookmarkschange', { detail: list }));
    return entry;
  },
  remove(id, pIdx) {
    const strId = String(id);
    let list = this.get();
    if (typeof pIdx === 'number' && pIdx >= 0) {
      list = list.filter(b => !((String(b.id) === strId || String(b.chapterId) === strId) && b.pIdx === pIdx));
    } else {
      list = list.filter(b => String(b.id) !== strId && String(b.chapterId) !== strId);
    }
    try { localStorage.setItem(this.key, JSON.stringify(list)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('bookmarkschange', { detail: list }));
    return list;
  },
  toggle(chapterId, meta) {
    meta = meta || {};
    const pIdx = meta.pIdx !== undefined ? meta.pIdx : null;
    const isSaved = this.has(chapterId, pIdx);
    if (isSaved) {
      this.remove(chapterId, pIdx);
      return false;
    } else {
      this.add(Object.assign({ chapterId: chapterId }, meta));
      return true;
    }
  },
  clear() {
    try { localStorage.removeItem(this.key); } catch (e) {}
    document.dispatchEvent(new CustomEvent('bookmarkschange', { detail: [] }));
  }
};

const ReadTracker = {
  key: 'sw-read',
  get() { try { return JSON.parse(localStorage.getItem(this.key) || '[]'); } catch (e) { return []; } },
  mark(id) { const l = this.get(); if (l.indexOf(id) < 0) { l.push(id); try { localStorage.setItem(this.key, JSON.stringify(l)); } catch (e) {} } },
  unmark(id) { try { localStorage.setItem(this.key, JSON.stringify(this.get().filter(x => x !== id))); } catch (e) {} },
  has(id) { return this.get().indexOf(id) >= 0; }
};

/* ── 7. ARAYÜZ PARÇALARI ─────────────────────────────────────── */
function injectSearchOverlay() {
  if (document.getElementById('search-overlay')) return;
  const l = Lang.get();
  document.body.insertAdjacentHTML('beforeend',
    '<div class="search-overlay" id="search-overlay" role="dialog" aria-modal="true" inert data-tr="Arama" data-en="Search" data-i18n-attr="aria-label" aria-label="' + (l === 'tr' ? 'Arama' : 'Search') + '">' +
    '<div class="search-box" role="search"><div class="search-input-wrap">' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
    '<circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="22" y2="22"/></svg>' +
    '<input type="search" id="search-input" aria-label="' + (l === 'tr' ? 'Arama sorgusu' : 'Search query') + '" data-tr="Karakter, bölüm, hane, terim…" data-en="Character, chapter, house, term…" data-i18n-attr="placeholder" placeholder="' +
    (l === 'tr' ? 'Karakter, bölüm, hane, terim…' : 'Character, chapter, house, term…') + '" autocomplete="off" spellcheck="false">' +
    '<button type="button" id="search-close-kbd" data-tr="Aramayı kapat" data-en="Close search" data-i18n-attr="aria-label" aria-label="' +
    (l === 'tr' ? 'Aramayı kapat' : 'Close search') + '"><span aria-hidden="true">×</span></button></div>' +
    '<div class="search-tabs" id="search-tabs" role="group" data-tr="Sonuç türü" data-en="Result type" data-i18n-attr="aria-label" aria-label="' +
    (l === 'tr' ? 'Sonuç türü' : 'Result type') + '">' +
    [
      ['all', 'Tümü', 'All'], ['karakter', 'Karakterler', 'Characters'], ['hane', 'Haneler', 'Houses'],
      ['eyalet', 'Eyaletler', 'Provinces'], ['olay', 'Olaylar', 'Events'], ['sozluk', 'Sözlük', 'Glossary'],
      ['bolum', 'Bölümler', 'Chapters'], ['tanri', 'Tanrılar', 'Gods'], ['kurultay', 'Kurultay', 'Kurultay']
    ].map(([type, tr, en]) =>
      '<button type="button" class="search-tab' + (type === 'all' ? ' on' : '') + '" data-type="' + type +
      '" data-tr="' + tr + '" data-en="' + en + '" aria-pressed="' + (type === 'all') + '">' + (l === 'tr' ? tr : en) + '</button>'
    ).join('') + '</div>' +
    '<div id="search-status" class="sr-only" role="status"></div><div id="search-results"></div>' +
    '<div class="search-footer">' +
    '<span data-tr="↑↓ Gezin" data-en="↑↓ Navigate">' + (l === 'tr' ? '↑↓ Gezin' : '↑↓ Navigate') + '</span>' +
    '<span data-tr="↵ Git" data-en="↵ Go">' + (l === 'tr' ? '↵ Git' : '↵ Go') + '</span>' +
    '<span data-tr="Esc Kapat" data-en="Esc Close">' + (l === 'tr' ? 'Esc Kapat' : 'Esc Close') + '</span>' +
    '</div></div></div>');
}

function injectScrollUp() {
  if (document.getElementById('scroll-up')) return;
  const l = Lang.get();
  document.body.insertAdjacentHTML('beforeend',
    '<button class="up" id="scroll-up" type="button" data-tr="Yukarı çık" data-en="Scroll to top" data-i18n-attr="aria-label" aria-label="' +
    (l === 'tr' ? 'Yukarı çık' : 'Scroll to top') + '">' +
    '<svg class="up-svg" viewBox="0 0 44 44" width="42" height="42" aria-hidden="true">' +
    '<circle class="up-bg-circle" cx="22" cy="22" r="18" fill="none" stroke="var(--tint-copper-md)" stroke-width="2.5"/>' +
    '<circle class="up-prog-circle" id="scroll-up-circle" cx="22" cy="22" r="18" fill="none" stroke="var(--gold, #C4962A)" stroke-width="2.5" stroke-dasharray="113.1" stroke-dashoffset="113.1" transform="rotate(-90 22 22)"/>' +
    '<polyline points="15 25 22 18 29 25" fill="none" stroke="var(--parchl, #F4ECD8)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg></button>');
}

function injectFooter() {
  if (document.getElementById('site-footer')) return;
  const l = Lang.get();
  const year = new Date().getFullYear();
  document.body.insertAdjacentHTML('beforeend',
    '<footer id="site-footer">' +
      '<div class="ft-inner">' +
        '<!-- Kolon 1: Marka & Özet -->' +
        '<div class="ft-col">' +
          '<h4>The Stallhart Saga</h4>' +
          '<p data-tr="Azad Çelik tarafından kaleme alınan Türkçe dark fantasy epik romanı, evren ansiklopedisi ve interaktif harita rehberi." data-en="A Turkish dark fantasy epic novel, lore encyclopedia and interactive map guide authored by Azad Çelik.">' +
            (l === 'tr' ? 'Azad Çelik tarafından kaleme alınan Türkçe dark fantasy epik romanı, evren ansiklopedisi ve interaktif harita rehberi.' : 'A Turkish dark fantasy epic novel, lore encyclopedia and interactive map guide authored by Azad Çelik.') +
          '</p>' +
          '<div style="font-family:var(--font-display);font-style:italic;font-size:.82rem;color:var(--goldd);">' +
            (l === 'tr' ? '“İmparatorluklar taştan değil, itaatten inşa edilir.”' : '“Empires are built not of stone, but of obedience.”') +
          '</div>' +
        '</div>' +

        '<!-- Kolon 2: Evren Rehberi & Harita -->' +
        '<div class="ft-col">' +
          '<h4 data-tr="Evren Rehberi" data-en="Lore Guide">' + (l === 'tr' ? 'Evren Rehberi' : 'Lore Guide') + '</h4>' +
          '<ul class="ft-links">' +
            '<li><a href="' + BASE_PATH + 'harita.html" data-tr="Evren Haritası" data-en="Realm Map">' + (l === 'tr' ? 'Evren Haritası' : 'Realm Map') + '</a></li>' +
            '<li><a href="' + BASE_PATH + 'karakterler.html" data-tr="Karakter Rehberi" data-en="Characters">' + (l === 'tr' ? 'Karakter Rehberi' : 'Characters') + '</a></li>' +
            '<li><a href="' + BASE_PATH + 'haneler.html" data-tr="Haneler & Devletler" data-en="Houses & States">' + (l === 'tr' ? 'Haneler & Devletler' : 'Houses & States') + '</a></li>' +
            '<li><a href="' + BASE_PATH + 'hukumdarlar.html" data-tr="Hükümdarlar Külliyatı" data-en="Rulers Chronicle">' + (l === 'tr' ? 'Hükümdarlar Külliyatı' : 'Rulers Chronicle') + '</a></li>' +
            '<li><a href="' + BASE_PATH + 'tanrilar.html" data-tr="Denge Konseyi Panteonu" data-en="Council of the Even">' + (l === 'tr' ? 'Denge Konseyi Panteonu' : 'Council of the Even') + '</a></li>' +
            '<li><a href="' + BASE_PATH + 'inanc.html" data-tr="Din ve İnanç Külliyatı" data-en="Faith & Doctrine">' + (l === 'tr' ? 'Din ve İnanç Külliyatı' : 'Faith & Doctrine') + '</a></li>' +
            '<li><a href="' + BASE_PATH + 'halklar.html" data-tr="Halklar ve Dünya Kuralları" data-en="Peoples & World Rules">' + (l === 'tr' ? 'Halklar ve Dünya Kuralları' : 'Peoples & World Rules') + '</a></li>' +
            '<li><a href="' + BASE_PATH + 'hiyerarsi.html" data-tr="İmparatorluk Hiyerarşisi" data-en="Hierarchy">' + (l === 'tr' ? 'İmparatorluk Hiyerarşisi' : 'Hierarchy') + '</a></li>' +
            '<li><a href="' + BASE_PATH + 'lore.html" data-tr="Kadim Tarihçe" data-en="Lore Archive">' + (l === 'tr' ? 'Kadim Tarihçe' : 'Lore Archive') + '</a></li>' +
          '</ul>' +
        '</div>' +

        '<!-- Kolon 3: Kitap & Okuma Platformları -->' +
        '<div class="ft-col">' +
          '<h4 data-tr="Kitap & Platformlar" data-en="Book & Platforms">' + (l === 'tr' ? 'Kitap & Platformlar' : 'Book & Platforms') + '</h4>' +
          '<div class="ft-platform-btns">' +
            '<a href="' + BASE_PATH + 'bolumler.html" class="ft-pbtn" data-tr="Sitede Oku (Cilt I)" data-en="Read on Site (Vol I)">' + (l === 'tr' ? 'Sitede Oku (Cilt I)' : 'Read on Site (Vol I)') + '</a>' +
            '<a href="https://www.wattpad.com/story/414192162-the-stallhart-saga-the-last-emperor-part-i" target="_blank" rel="noopener noreferrer" class="ft-pbtn" data-tr="Wattpad\'de Oku" data-en="Read on Wattpad">' + (l === 'tr' ? 'Wattpad\'de Oku' : 'Read on Wattpad') + '</a>' +
            '<a href="https://substack.com" target="_blank" rel="noopener noreferrer" class="ft-pbtn" data-tr="Substack Edebi Bülten" data-en="Substack Literary Newsletter">' + (l === 'tr' ? 'Substack Edebi Bülten' : 'Substack Literary Newsletter') + '</a>' +
            '<a href="https://www.royalroad.com" target="_blank" rel="noopener noreferrer" class="ft-pbtn" data-tr="Royal Road İncele" data-en="View on Royal Road">' + (l === 'tr' ? 'Royal Road İncele' : 'View on Royal Road') + '</a>' +
          '</div>' +
        '</div>' +

        '<!-- Kolon 4: Kurumsal & Topluluk -->' +
        '<div class="ft-col">' +
          '<h4 data-tr="Kurumsal & Topluluk" data-en="Info & Community">' + (l === 'tr' ? 'Kurumsal & Topluluk' : 'Info & Community') + '</h4>' +
          '<ul class="ft-links">' +
            '<li><a href="' + BASE_PATH + 'hakkinda.html" data-tr="Hakkında & Yazar" data-en="About & Author">' + (l === 'tr' ? 'Hakkında & Yazar' : 'About & Author') + '</a></li>' +
            '<li><a href="' + BASE_PATH + 'iletisim.html" data-tr="İletişim & Geri Bildirim" data-en="Contact & Feedback">' + (l === 'tr' ? 'İletişim & Geri Bildirim' : 'Contact & Feedback') + '</a></li>' +
            '<li><a href="' + BASE_PATH + 'gizlilik-politikasi.html" data-tr="Gizlilik & Çerezler" data-en="Privacy & Cookies">' + (l === 'tr' ? 'Gizlilik & Çerezler' : 'Privacy & Cookies') + '</a></li>' +
            '<li><a href="' + BASE_PATH + 'forum.html" data-tr="Kurultay Meclisi" data-en="Kurultay Forum">' + (l === 'tr' ? 'Kurultay Meclisi' : 'Kurultay Forum') + '</a></li>' +
          '</ul>' +
        '</div>' +
      '</div>' +

      '<!-- Alt Kısım -->' +
      '<div class="ft-bottom">' +
        '<div>' +
          '© ' + year + ' Azad Çelik · The Stallhart Saga — <span data-tr="Tüm hakları saklıdır." data-en="All rights reserved.">' + (l === 'tr' ? 'Tüm hakları saklıdır.' : 'All rights reserved.') + '</span>' +
        '</div>' +
        '<div class="ft-seo-chips">' +
          '<span class="ft-chip" data-tr="Türkçe Dark Fantasy" data-en="Turkish Dark Fantasy">' + (l === 'tr' ? 'Türkçe Dark Fantasy' : 'Turkish Dark Fantasy') + '</span>' +
          '<span class="ft-chip">·</span>' +
          '<span class="ft-chip" data-tr="Karanlık Fantezi Ansiklopedisi" data-en="Dark Fantasy Encyclopedia">' + (l === 'tr' ? 'Karanlık Fantezi Ansiklopedisi' : 'Dark Fantasy Encyclopedia') + '</span>' +
          '<span class="ft-chip">·</span>' +
          '<span class="ft-chip" data-tr="Etkileşimli Harita" data-en="Interactive Atlas">' + (l === 'tr' ? 'Etkileşimli Harita' : 'Interactive Atlas') + '</span>' +
        '</div>' +
      '</div>' +
    '</footer>');
}

const EVREN_SUB_LINKS = [
  { href: 'lore.html',        tr: 'Tarihçe & Kronik',         en: 'Lore & Chronicle' },
  { href: 'hukumdarlar.html', tr: 'Hükümdarlar Külliyatı',    en: 'Rulers Chronicle' },
  { href: 'haneler.html',     tr: 'Haneler & Devletler',      en: 'Houses & States' },
  { href: 'tanrilar.html',    tr: 'Denge Konseyi Panteonu',   en: 'Council of the Even' },
  { href: 'inanc.html',       tr: 'Din ve İnanç Külliyatı',   en: 'Faith & Doctrine' },
  { href: 'halklar.html',     tr: 'Halklar ve Dünya Kuralları', en: 'Peoples & World Rules' },
  { href: 'hiyerarsi.html',   tr: 'İmparatorluk Düzeni',      en: 'Imperial Hierarchy' },
  { href: 'kurumlar.html',    tr: 'Kurumlar & Loncalar',      en: 'Institutions' },
  { href: 'lisan.html',       tr: 'Ortak Lisan',              en: 'Common Tongue' },
  { href: 'lore.html#/evren/canavar', tr: 'Canavarlar & Bestiarium', en: 'Bestiary' },
  { href: 'sozler.html',      tr: 'Sözler & Epigraflar',      en: 'Quotes & Epigraphs' }
];

const NAV_LINKS = [
  { href: 'bolumler.html',    tr: 'Bölümler',        en: 'Chapters' },
  { href: 'lore.html',        tr: 'Evren',           en: 'Lore', children: EVREN_SUB_LINKS },
  { href: 'karakterler.html', tr: 'Karakterler',     en: 'Characters' },
  { href: 'harita.html',      tr: 'Harita',          en: 'Map' },
  { href: 'forum.html',       tr: 'Kurultay',        en: 'Kurultay' },
  { href: 'hakkinda.html',    tr: 'Hakkında & Yazar', en: 'About & Author' }
];

/* ── Mobil alt gezinme çubuğu ──────────────────────────────────
   Telefonda (≤760px) ana bölümlere tek dokunuşla erişim. CSS: styles.css “ALT MENÜ”. */
const BOTTOM_NAV = [
  { href: 'karakterler.html', tr: 'Karakterler', en: 'Characters', match: ['karakterler', 'karakter-sablon'],
    icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <circle cx="9" cy="7" r="4" /> <path d="M22 21v-2a4 4 0 0 0-3-3.87" /> <path d="M16 3.13a4 4 0 0 1 0 7.75" />' },
  { href: 'haneler.html',     tr: 'Haneler',     en: 'Houses',     match: ['haneler', 'hane-detay'],
    icon: '<path d="M22 20v-9H2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2Z" /> <path d="M18 11V4H6v7" /> <path d="M15 22v-4a3 3 0 0 0-3-3a3 3 0 0 0-3 3v4" /> <path d="M22 11V9" /> <path d="M2 11V9" /> <path d="M6 4V2" /> <path d="M18 4V2" /> <path d="M10 4V2" /> <path d="M14 4V2" />' },
  { href: 'harita.html',      tr: 'Harita',      en: 'Map',        match: ['harita'],
    icon: '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" /> <path d="M15 5.764v15" /> <path d="M9 3.236v15" />' },
  { href: 'oku.html',         tr: 'Oku',         en: 'Read',       match: ['oku', 'bolumler'],
    icon: '<path d="M12 7v14" /> <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />' }
];

function injectBottomNav() {
  if (document.getElementById('bottom-nav')) return;
  const l = Lang.get();
  const page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '');
  const items = BOTTOM_NAV.map(x => {
    const on = x.match.indexOf(page) !== -1;
    return '<a class="bn-item' + (on ? ' active' : '') + '" href="' + BASE_PATH + x.href + '" data-page="' + x.href + '"' +
      (on ? ' aria-current="page"' : '') + '>' +
      '<svg class="bn-ic" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + x.icon + '</svg>' +
      '<span class="bn-lb" data-tr="' + x.tr + '" data-en="' + x.en + '">' + (l === 'tr' ? x.tr : x.en) + '</span></a>';
  }).join('');
  document.body.insertAdjacentHTML('beforeend',
    '<nav id="bottom-nav" class="bottom-nav" aria-label="' + (l === 'tr' ? 'Ana bölümler' : 'Main sections') + '" data-tr="Ana bölümler" data-en="Main sections" data-i18n-attr="aria-label">' + items + '</nav>');
  document.documentElement.classList.add('has-bottom-nav');
}

function injectNav() {
  if (document.getElementById('site-nav')) return;
  const l = Lang.get();
  const links = NAV_LINKS.map(x => {
    if (x.children && x.children.length) {
      const sub = x.children.map(c =>
        '<li><a href="' + BASE_PATH + c.href + '" data-page="' + c.href +
        '" data-tr="' + c.tr + '" data-en="' + c.en + '">' + (l === 'tr' ? c.tr : c.en) + '</a></li>'
      ).join('');
      return '<li class="nav-dropdown-wrap" id="nav-evren-wrap">' +
        '<button type="button" class="nav-drop-btn" id="nav-evren-btn" data-page="' + x.href + '" aria-haspopup="true" aria-expanded="false">' +
        '<span data-tr="' + x.tr + '" data-en="' + x.en + '">' + (l === 'tr' ? x.tr : x.en) + '</span>' +
        '<svg class="nav-drop-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>' +
        '</button>' +
        '<ul class="nav-dropdown" id="nav-evren-menu">' + sub + '</ul>' +
        '</li>';
    }
    return '<li><a href="' + BASE_PATH + x.href + '" data-page="' + x.href +
      '" data-tr="' + x.tr + '" data-en="' + x.en + '">' + (l === 'tr' ? x.tr : x.en) + '</a></li>';
  }).join('');

  document.body.insertAdjacentHTML('afterbegin',
    '<nav id="site-nav"><div class="nav-in">' +
    '<a class="nav-brand" href="' + BASE_PATH + 'index.html">Stallhart</a>' +
    '<ul class="nav-links" id="nav-links">' + links + '</ul>' +
    '<div class="nav-r">' +
    '<button class="nav-search-btn" type="button" data-search-btn data-tr="Ara (Ctrl K)" data-en="Search (Ctrl K)" data-i18n-attr="aria-label,title" aria-label="' +
    (l === 'tr' ? 'Ara (Ctrl K)' : 'Search (Ctrl K)') + '" title="' + (l === 'tr' ? 'Ara (Ctrl K)' : 'Search (Ctrl K)') + '">' +
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
    '<circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="22" y2="22"/></svg><span class="nsb-label" data-tr="Ara" data-en="Search">' + (l === 'tr' ? 'Ara' : 'Search') + '</span><kbd>Ctrl K</kbd></button>' +
    '<div class="nav-settings" id="nav-settings">' +
    '<button class="nav-set-btn" id="nav-set-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="nav-set-panel" data-tr="Ayarlar" data-en="Settings" data-i18n-attr="aria-label,title" aria-label="' +
    (l === 'tr' ? 'Ayarlar' : 'Settings') + '" title="' + (l === 'tr' ? 'Ayarlar' : 'Settings') + '">' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></button>' +
    '<div class="nav-set-panel" id="nav-set-panel" role="group" data-tr="Ayarlar" data-en="Settings" data-i18n-attr="aria-label" aria-label="' + (l === 'tr' ? 'Ayarlar' : 'Settings') + '">' +
    '<div class="ns-row"><span class="ns-l" data-tr="Yazı boyutu" data-en="Text size">' + (l === 'tr' ? 'Yazı boyutu' : 'Text size') + '</span>' +
    '<div class="fontsize-ctrl">' +
    '<button class="fontsize-btn" type="button" data-fontsize-btn="dec" data-tr="Yazı boyutunu küçült" data-en="Decrease text size" data-i18n-attr="aria-label" aria-label="' + (l === 'tr' ? 'Yazı boyutunu küçült' : 'Decrease text size') + '">A</button>' +
    '<button class="fontsize-btn" type="button" data-fontsize-btn="inc" data-tr="Yazı boyutunu büyüt" data-en="Increase text size" data-i18n-attr="aria-label" aria-label="' + (l === 'tr' ? 'Yazı boyutunu büyüt' : 'Increase text size') + '">A</button>' +
    '</div></div>' +
    '<div class="ns-row"><span class="ns-l" data-tr="Dil" data-en="Language">' + (l === 'tr' ? 'Dil' : 'Language') + '</span>' +
    '<button class="lang-btn" type="button" data-lang-btn>' + (l === 'tr' ? 'EN' : 'TR') + '</button></div>' +
    '<div class="ns-row"><span class="ns-l" data-tr="Tema" data-en="Theme">' + (l === 'tr' ? 'Tema' : 'Theme') + '</span>' +
    '<button class="theme-btn" type="button" data-theme-btn data-tr="Tema değiştir" data-en="Toggle theme" data-i18n-attr="aria-label" aria-label="' + (l === 'tr' ? 'Tema değiştir' : 'Toggle theme') + '">' + Theme.icon() + '</button></div>' +
    '<div class="ns-row"><span class="ns-l" data-tr="Kadim Doku" data-en="Atmosphere">' + (l === 'tr' ? 'Kadim Doku' : 'Atmosphere') + '</span>' +
    '<button class="atmosphere-btn' + (ParchmentAtmosphere.isEnabled() ? ' on' : '') + '" type="button" data-atmosphere-btn data-tr="Parşömen partikülleri: Açık/Kapalı" data-en="Living parchment: On/Off" data-i18n-attr="aria-label,title" aria-label="' + (l === 'tr' ? 'Parşömen partikülleri' : 'Living parchment particles') + '">' + (ParchmentAtmosphere.isEnabled() ? (l === 'tr' ? 'Açık' : 'On') : (l === 'tr' ? 'Kapalı' : 'Off')) + '</button></div>' +
    '</div></div>' +
    '<span class="nav-auth-slot" id="sw-auth-slot"></span>' +
    '<a class="nav-read-cta" href="' + BASE_PATH + 'oku.html" data-tr="Oku" data-en="Read">' + (l === 'tr' ? 'Oku' : 'Read') + '</a>' +
    '<button class="nav-ham" id="nav-ham" type="button" data-tr="Menü" data-en="Menu" data-i18n-attr="aria-label" aria-label="' + (l === 'tr' ? 'Menü' : 'Menu') + '" aria-expanded="false">' +
    '<span></span><span></span><span></span></button>' +
    '</div></div></nav>');
  injectBottomNav();
}

function initNav() {
  const ham   = document.getElementById('nav-ham');
  const links = document.getElementById('nav-links');
  if (links) {
    // Soy ağacı ana menüden ve açılır çekmeceden kaldırıldı — eski önbellek kalıntılarını da temizle
    links.querySelectorAll('a[href*="soy-agaci"], a[data-page*="soy-agaci"]').forEach(a => {
      const li = a.closest('li');
      if (li) li.remove();
    });
  }
  const evrenWrap = document.getElementById('nav-evren-wrap');
  const evrenBtn = document.getElementById('nav-evren-btn');
  let evrenHoverTimer = null;
  const setEvrenOpen = on => {
    if (!evrenWrap || !evrenBtn) return;
    evrenWrap.classList.toggle('open', on);
    if (!on) evrenWrap.classList.remove('hover-open');
    evrenBtn.setAttribute('aria-expanded', String(on || evrenWrap.classList.contains('hover-open')));
  };

  if (ham && links) {
    const closeMenu = () => {
      links.classList.remove('open');
      ham.setAttribute('aria-expanded', 'false');
    };
    ham.addEventListener('click', e => {
      e.stopPropagation();
      const isOpen = links.classList.toggle('open');
      ham.setAttribute('aria-expanded', String(isOpen));
      if (isOpen && window.innerWidth < 980) {
        setEvrenOpen(true);
      }
    });
    // Menüdeki bir bağlantıya tıklandığında menüyü kapat
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        closeMenu();
        if (window.innerWidth >= 980) setEvrenOpen(false);
      });
    });
    document.addEventListener('click', e => {
      if (!ham.contains(e.target) && !links.contains(e.target)) {
        closeMenu();
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && links.classList.contains('open')) {
        closeMenu();
        ham.focus();
      }
    });
    let wasDesktop = window.innerWidth >= 980;
    window.addEventListener('resize', () => {
      const isDesktop = window.innerWidth >= 980;
      if (isDesktop && links.classList.contains('open')) {
        closeMenu();
      }
      if (isDesktop !== wasDesktop) {
        wasDesktop = isDesktop;
        setEvrenOpen(!isDesktop);
      }
    }, { passive: true });
  }

  /* Evren arşiv açılır menüsü — masaüstünde kesintisiz hover + tıklama toggle, mobilde varsayılan açık */
  if (evrenWrap && evrenBtn) {
    if (window.innerWidth < 980) {
      setEvrenOpen(true);
    }
    evrenWrap.addEventListener('mouseenter', () => {
      if (window.innerWidth < 980) return;
      if (evrenHoverTimer) { clearTimeout(evrenHoverTimer); evrenHoverTimer = null; }
      evrenWrap.classList.add('hover-open');
      evrenBtn.setAttribute('aria-expanded', 'true');
    });
    evrenWrap.addEventListener('mouseleave', () => {
      if (window.innerWidth < 980) return;
      if (evrenHoverTimer) clearTimeout(evrenHoverTimer);
      evrenHoverTimer = setTimeout(() => {
        evrenHoverTimer = null;
        evrenWrap.classList.remove('hover-open');
        if (!evrenWrap.classList.contains('open')) {
          evrenBtn.setAttribute('aria-expanded', 'false');
        }
      }, 150);
    });
    evrenBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (evrenHoverTimer) { clearTimeout(evrenHoverTimer); evrenHoverTimer = null; }
      const next = !evrenWrap.classList.contains('open');
      setEvrenOpen(next);
    });
    document.addEventListener('click', e => {
      if (window.innerWidth >= 980 && !evrenWrap.contains(e.target)) {
        setEvrenOpen(false);
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && (evrenWrap.classList.contains('open') || evrenWrap.classList.contains('hover-open'))) {
        if (evrenHoverTimer) { clearTimeout(evrenHoverTimer); evrenHoverTimer = null; }
        setEvrenOpen(false);
        evrenBtn.focus();
      }
    });
  }

  /* Ayarlar (⚙) açılır menüsü: yazı boyutu + dil + tema */
  const setBtn = document.getElementById('nav-set-btn');
  const setBox = document.getElementById('nav-settings');
  if (setBtn && setBox) {
    const setOpen = on => {
      setBox.classList.toggle('open', on);
      setBtn.setAttribute('aria-expanded', String(on));
    };
    setBtn.addEventListener('click', e => {
      e.stopPropagation();
      setOpen(!setBox.classList.contains('open'));
    });
    document.addEventListener('click', e => { if (!setBox.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && setBox.classList.contains('open')) { setOpen(false); setBtn.focus(); }
    });
  }

  const atmBtn = document.querySelector('[data-atmosphere-btn]');
  if (atmBtn) {
    atmBtn.addEventListener('click', () => {
      const active = ParchmentAtmosphere.toggle();
      atmBtn.classList.toggle('on', active);
    });
  }

  const up = document.getElementById('scroll-up');
  const upCircle = document.getElementById('scroll-up-circle');
  if (up) {
    let ticking = false;
    const updateUpProgress = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      up.classList.toggle('vis', pct >= 0.15 || scrollY > 280);
      if (upCircle) {
        const offset = 113.1 * (1 - pct);
        upCircle.style.strokeDashoffset = offset.toFixed(1);
      }
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(updateUpProgress);
        ticking = true;
      }
    }, { passive: true });
    up.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* Aktif sayfa — sorgu ve hash'ten arındırılmış dosya adına göre */
  const page = (location.pathname.split('/').pop() || 'index.html');
  const evrenPages = new Set([
    'lore.html', 'hukumdarlar.html', 'inanc.html', 'halklar.html',
    'haneler.html', 'hane-detay.html', 'krallik-detay.html',
    'tanrilar.html', 'tanri-detay.html', 'hiyerarsi.html', 'kurumlar.html',
    'lisan.html', 'canavar-detay.html', 'eyalet-detay.html',
    'sozler.html'
  ]);
  if (evrenBtn) {
    evrenBtn.classList.toggle('active', evrenPages.has(page));
  }
  document.querySelectorAll('.nav-links a[data-page]').forEach(a => {
    const href = a.dataset.page;
    a.classList.toggle('active',
      (href === page && (page !== 'lore.html' || location.hash.indexOf('canavar') === -1)) ||
      (page === 'lore.html' && href === 'lore.html#/evren/canavar' && location.hash.indexOf('canavar') !== -1) ||
      (page.indexOf('karakter') === 0 && href.indexOf('karakter') === 0) ||
      ((page === 'hane-detay.html' || page === 'krallik-detay.html') && href === 'haneler.html') ||
      (page === 'tanri-detay.html' && href === 'tanrilar.html') ||
      (page === 'canavar-detay.html' && href === 'lore.html#/evren/canavar') ||
      (page === 'eyalet-detay.html' && href === 'lore.html'));
  });
}

function initLang(onChangeCb) {
  Lang.refresh();
  document.querySelectorAll('[data-lang-btn]').forEach(b => {
    b.addEventListener('click', () => Lang.toggle());
  });
  if (onChangeCb) document.addEventListener('langchange', e => onChangeCb(e.detail));
}

function initTheme() {
  document.querySelectorAll('[data-theme-btn]').forEach(b => {
    b.innerHTML = Theme.icon();
    b.addEventListener('click', () => Theme.toggle());
  });
}

function initFontSize() {
  document.querySelectorAll('[data-fontsize-btn]').forEach(b => {
    const dir = b.getAttribute('data-fontsize-btn');
    b.addEventListener('click', () => (dir === 'inc' ? FontSize.inc() : FontSize.dec()));
  });
  FontSize.syncButtons();
}

function initFaq() {
  document.querySelectorAll('.fi').forEach(item => {
    const q = item.querySelector('.fq');
    if (q) q.addEventListener('click', () => item.classList.toggle('on'));
  });
}


/* ── 9. WIKI TOOLTIP (otomatik bağlantı + mini bilgi kartı) ───
   v18: Sözlük artık karakter ve sözlük terimlerinin yanında hane, devlet,
   yer (eyalet / şehir / nehir / dağ / orman), tanrı, topluluk (fraksiyon,
   kült) ve tarihsel olay adlarını da içerir.

   · Metin içinde geçen adların üzerine gelince (dokunmatik ekranda:
     dokununca) küçük bir bilgi kartı açılır; kart maddeye bağlanır.
   · Fare ile terime tıklamak doğrudan maddeye götürür; dokunmatik
     ekranda ilk dokunuş kartı açar, karttaki "Maddeyi aç" maddeye götürür.
   · Tarama yalnızca izin verilen kapsayıcılarda ve yalnızca metin
     düğümlerinde yapılır; mevcut bağlantılar ve HTML yapısı bozulmaz.
   · once:true (okuyucu) → her varlık, taranan bölümde YALNIZCA ilk
     geçtiği yerde işaretlenir; elle konmuş [ad](wiki:…) köprüleri de
     "ilk geçiş" sayılır. */
const Tooltip = (() => {
  let terms = null;          /* normalleştirilmiş anahtar → kayıt */
  let sorted = [];           /* uzundan kısaya anahtar listesi */
  let card = null;
  let hideTimer = null;
  let building = null;
  let activeEl = null;
  let preview = null;
  let tippyLoading;
  let byId = new Map(), languageRevision = 0;
  let opts = { newTab: false, once: false };

  function loadTippy() {
    if (window.tippy) return Promise.resolve(window.tippy);
    return tippyLoading ||= loadCDNScript('https://unpkg.com/@popperjs/core@2.11.8/dist/umd/popper.min.js')
      .then(() => window.Popper && loadCDNScript('https://unpkg.com/tippy.js@6.3.7/dist/tippy-bundle.umd.min.js'))
      .then(() => window.tippy);
  }

  const SCAN_SELECTOR =
    '.art-p, .cc-desc, .ci-d, .gls-def, .read-synopsis, .ip-desc, ' +
    '.hc-desc, .kc-desc, .modal-bio, .tl-desc, .q-text, .lc p, .book-body p, #rd-body p, .rd-article p, .bk-quote p, ' +
    '.wp-article p, .wp-article li, .wp-article blockquote';

  const KIND = {
    karakter: { tr: 'Karakter', en: 'Character', rank: 1, icon: '👤' },
    devlet:   { tr: 'Devlet & Hanedanlık', en: 'State & Realm', rank: 2, icon: '👑' },
    yer:      { tr: 'Yer & Kale', en: 'Place',   rank: 3, icon: '🏰' },
    hane:     { tr: 'Hane & Sancak', en: 'House', rank: 4, icon: '🛡️' },
    tanri:    { tr: 'Tanrı & Panteon', en: 'God', rank: 5, icon: '⚡' },
    sihir:    { tr: 'Kadim / Yasak Sihir', en: 'Ancient / Forbidden Magic', rank: 5.5, icon: '🔮' },
    grup:     { tr: 'Topluluk & Teşkilat', en: 'Faction & Order', rank: 6, icon: '⚔️' },
    olay:     { tr: 'Tarihî Olay', en: 'Event',  rank: 7, icon: '📜' },
    unvan:    { tr: 'Unvan & Makam', en: 'Title & Rank', rank: 8, icon: '⚜️' },
    sozluk:   { tr: 'Vakanüvis Dipnotu', en: 'Chronicler Note', rank: 9, icon: '✒️' }
  };
  const GLS_TYPE = {
    geo: { tr: 'Coğrafya', en: 'Geography' }, title: { tr: 'Unvan & Makam', en: 'Title & Rank' },
    political: { tr: 'Siyasi Düzen', en: 'Political Order' }, military: { tr: 'Askerî Teşkilat', en: 'Military Order' },
    religious: { tr: 'Kadim İnanç', en: 'Ancient Faith' }, magic: { tr: 'Yasak / Kadim Sihir', en: 'Forbidden / Ancient Magic' }
  };
  /* Elle yazılmış köprü türü → sözlük kaydı türü (ilk-geçiş takibi için) */
  const WT_KIND = { character: 'karakter', god: 'tanri', house: 'hane', kingdom: 'devlet' };

  /* Ortak sözcük olup özel ad olarak yanlış eşleşme yaratabilecek anahtarlar */
  const STOP = Object.create(null);
  ['kral', 'kralı', 'han', 'bey', 'lord', 'lady', 'usta', 'genç', 'yaşlı', 'vali', 'general', 'prens', 'kont', 'dük',
   'vezir', 'veziri', 'vezirleri', 'konsey', 'sessiz', 'istihbarat', 'komutan', 'başkomutan', 'danışman']
    .forEach(w => { STOP[w] = true; });

  const lc = x => String(x || '').toLocaleLowerCase('tr');
  /* Anahtar / metin normalleştirme: küçük harf + kıvrık kesme işaretleri tek tipe.
     Uzunluk korunur (indeksler özgün metinle birebir örtüşmeli). */
  const norm = x => lc(x).replace(/[\u2018\u2019\u02BC\u00B4`]/g, "'");
  function normSafe(text) {
    const n = norm(text);
    if (n.length === text.length) return n;
    return text.replace(/[\s\S]/g, c => { const l = norm(c); return l.length === 1 ? l : c; });
  }
  const isUpper = ch => !!ch && ch !== ch.toLocaleLowerCase('tr');

  /* Çok dilli alan: geçerli dilde boşsa Türkçeye düş */
  function tt(o) {
    if (o === null || o === undefined) return '';
    if (typeof o === 'string' || typeof o === 'number') return String(o);
    const v = Lang.t(o);
    if (typeof v === 'string' && v.trim()) return v;
    const f = (o && typeof o.tr === 'string') ? o.tr : '';
    return (window.SWRich) ? window.SWRich.toPlain(f) : f;
  }
  function tidy(s) {
    return String(s || '').replace(/\\([~*\[\]\\>#!-])/g, '$1').replace(/\s+/g, ' ').trim();
  }
  function snip(s, max) {
    s = tidy(s);
    if (s.length <= max) return s;
    const cut = s.slice(0, max), sp = cut.lastIndexOf(' ');
    return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:—–-]+$/, '') + '…';
  }
  function fmt(n) { return Number(n).toLocaleString(Lang.get() === 'en' ? 'en-US' : 'tr-TR'); }

  /* "Ad (Takma Ad) / Öteki Ad" → ana ad(lar) + (varsa) çok sözcüklü takma ad */
  function nameVariants(name, parenMin) {
    const out = [];
    String(name || '').split('/').forEach(part => {
      const p = part.trim();
      const paren = /\(([^)]+)\)/.exec(p);
      const base = p.replace(/\s*\([^)]*\)/g, '').trim();
      if (base) out.push(base);
      if (paren && !/[.=]|---/.test(paren[1])) {
        const alt = paren[1].trim(), n = alt.split(/\s+/).length;
        if (n >= (parenMin || 2) && n <= 3) out.push(alt);
      }
    });
    return out;
  }

  const ROMAN = /^[IVXL]+\.?$/;

  async function build() {
    if (terms) return;
    if (building) return building;
    const revision = languageRevision;
    building = (async () => {
      const prim = Object.create(null);   /* birincil adlar: tür sırasına göre çatışma çözülür */
      const aliasList = [];               /* takma adlar: hiçbir birincil adı ezmez */
      const T = Book.TITLE_WORDS;

      const addPrimary = (key, rec) => {
        const k = norm(String(key || '').trim());
        if (k.length < 3 || STOP[k]) return;
        const cur = prim[k];
        if (!cur || KIND[rec.kind].rank < KIND[cur.kind].rank) prim[k] = rec;
      };
      const addAlias = (key, rec) => {
        const k = norm(String(key || '').trim());
        if (k.length >= 3 && !STOP[k]) aliasList.push([k, rec]);
      };
      const load = async f => { try { return await loadData(f); } catch (e) { console.warn('Tooltip: ' + f + ' atlandı', e && e.message); return null; } };
      const url = p => BASE_PATH + p;
      const en = Lang.get() === 'en';

      /* ── Karakterler ── */
      const pre = await Promise.all(['characters.json', 'houses.json', 'kingdoms.json', 'geography.json', 'lore.json', 'language.json', 'rulers.json'].map(load));
      const charData = pre[0] || {}, hd = pre[1] || {}, kd = pre[2] || {}, geo = pre[3] || {}, lore = pre[4] || {}, langData = pre[5] || {}, rulersData = pre[6] || {};
      const chars = charData.characters || [];
      /* Betimleme metinlerinde küçük harfle de geçen sözcükler ortak sözcüktür
         ("Sessiz Avcı" → "Sessiz", "Hazine Veziri" → "Veziri"): bunlardan takma ad üretme. */
      const lowerWords = Object.create(null);
      const TEXT_KEYS = { bio: 1, desc: 1, def: 1, origin: 1, role: 1, psychology: 1, belief: 1, imperialTie: 1, ritual: 1, economy: 1, neighbors: 1 };
      const walk = (o, key) => {
        if (typeof o === 'string') {
          if (TEXT_KEYS[key]) ((window.SWRich ? window.SWRich.toPlain(o) : o).match(/(?:^|[^\p{L}])\p{Ll}[\p{L}]+/gu) || []).forEach(w => { lowerWords[lc(w.replace(/^[^\p{L}]/u, ''))] = true; });
        } else if (Array.isArray(o)) o.forEach(v => walk(v, key));
        else if (o && typeof o === 'object') Object.keys(o).forEach(k => walk(o[k], (k === 'tr' || k === 'en') ? key : k));
      };
      [charData, hd, kd, geo, lore].forEach(d => walk(d, ''));
      /* ── Haneler ── */
      const houseRec = Object.create(null);
      const houseMap = Object.create(null);
      houseGroups(hd).forEach(p => (p.houses || []).forEach(h => {
        if (!h.name) return;
        const hAccent = (h.colors && (h.colors[1] || h.colors[0])) || '#c4962a';
        const rec = {
          uid: 'hane:' + h.id, kind: 'hane', title: h.name,
          sub: [tt(h.meaning), p.id ? tt(p.name) : ''].filter(Boolean).join(' · '),
          body: snip(tt(h.desc) || tt(h.origin), 170), cs: true,
          url: url(R.href('hane', h.id)),
          portrait: safeImg(h.banner),
          watermark: safeImg(h.banner),
          watermarkGlyph: h.name.charAt(0) || '🛡️',
          accent: hAccent
        };
        houseRec[h.id] = rec;
        houseMap[h.id.toLowerCase()] = { house: h, province: p, rec };
        houseMap[h.name.toLowerCase()] = { house: h, province: p, rec };
        addPrimary(h.name, rec);
        addAlias(h.name + ' Hanesi', rec);
        addAlias(h.name + ' Hanedanı', rec);
        addAlias('House ' + h.name, rec);
      }));

      const tokOwners = Object.create(null), coreOwners = Object.create(null), items = [];
      chars.forEach(ch => {
        const nm = tt(ch.name);
        if (!nm) return;
        let chBanner = '';
        let chAccent = '';
        let chGlyph = '';
        if (ch.house) {
          const hRaw = tt(ch.house).toLowerCase().replace(/\s*(?:hanesi|hanedanı|house)\b/gi, '').trim();
          const hit = houseMap[hRaw] || (ch.group && houseMap[ch.group.toLowerCase()]);
          if (hit) {
            chBanner = hit.house.banner ? safeImg(hit.house.banner) : '';
            chAccent = (hit.house.colors && (hit.house.colors[1] || hit.house.colors[0])) || '';
            chGlyph = hit.house.name ? hit.house.name.charAt(0) : '';
          }
        }
        if (!chBanner && ch.image) chBanner = safeImg(ch.image);
        if (!chGlyph && nm) chGlyph = nm.charAt(0);
        const rec = {
          uid: 'karakter:' + ch.id, kind: 'karakter', title: nm.replace(/\s*\/\s*/g, ' / '),
          sub: [tt(ch.house), tt(ch.title)].filter(Boolean).join(' · '),
          body: snip(tt(ch.bio), 170), status: ch.status, cs: true,
          url: url(R.href('karakter', ch.id)),
          portrait: safeImg(ch.image) || chBanner,
          watermark: chBanner,
          watermarkGlyph: chGlyph || '⚔',
          accent: chAccent || '#c4962a'
        };
        const vs = nameVariants(nm, 1);
        const cores = [];
        vs.forEach(v => {
          const toks = v.split(/\s+/).filter(t => !ROMAN.test(t) && T.indexOf(t) < 0);
          const core = toks.join(' ');
          if (core && core !== v) cores.push(core);
          const tokset = new Set();
          v.split(/\s+/).forEach(t => {
            t = t.replace(/[.,;:()]/g, '');
            if (t.length >= 4 && /^\p{Lu}/u.test(t) && T.indexOf(t) < 0 && !ROMAN.test(t)) tokset.add(norm(t));
          });
          tokset.forEach(t => { (tokOwners[t] = tokOwners[t] || new Set()).add(ch.id); });
        });
        cores.forEach(c => { (coreOwners[norm(c)] = coreOwners[norm(c)] || new Set()).add(ch.id); });
        items.push({ rec, vs, cores });
      });
      items.forEach(it => {
        it.vs.forEach(v => addPrimary(v, it.rec));
        it.cores.forEach(c => { if (coreOwners[norm(c)].size === 1) addAlias(c, it.rec); });
        it.vs.forEach(v => v.split(/\s+/).forEach(t => {
          t = t.replace(/[.,;:()]/g, '');
          const k = norm(t);
          if (tokOwners[k] && tokOwners[k].size === 1 && t.length >= 4 && /^\p{Lu}/u.test(t) && !lowerWords[k]) addAlias(t, it.rec);
        }));
      });

      /* ── Devletler ── */
      const kingByKey = Object.create(null);
      (kd.kingdoms || []).forEach(k => {
        const nm = tt(k.name);
        if (!nm) return;
        const rec = {
          uid: 'devlet:' + k.id, kind: 'devlet', title: nm,
          sub: tt(k.capital) ? (en ? 'Capital: ' : 'Başkent: ') + tt(k.capital) : '',
          body: snip(tt(k.desc), 170), cs: true,
          url: url(R.href('devlet', k.id)),
          watermark: k.banner ? safeImg(k.banner) : (k.arms ? safeImg(k.arms) : ''),
          watermarkGlyph: '👑',
          accent: '#c4962a'
        };
        nameVariants(nm).forEach(v => { addPrimary(v, rec); kingByKey[norm(v)] = rec; });
        const first = nm.split(/\s+/)[0];
        if (first && first.length >= 5 && first !== nm) { addAlias(first, rec); kingByKey[norm(first)] = rec; }
      });
      (kd.worldPowers || []).forEach(w => {
        const nm = tt(w.name);
        if (!nm) return;
        const vs = nameVariants(nm);
        const k0 = vs.length ? norm(vs[0]) : '';
        if (!k0) return;
        /* Sıralamadaki devlet, sayfası olan bir devletse ("Örebas Krallığı" → Örebas) onun sayfasına bağla */
        const hit = kingByKey[k0] || kingByKey[norm(nm.split(/\s+/)[0])];
        if (hit) { vs.forEach(v => addAlias(v, hit)); return; }
        if (prim[k0]) return;
        const rec = {
          uid: 'devlet:wp:' + Book.slug(vs[0]), kind: 'devlet', title: vs[0],
          sub: en ? 'World power #' + w.rank : 'Dünya gücü #' + w.rank,
          body: (en ? 'Population ' : 'Nüfus ') + fmt(w.population) + ' · ' + (en ? 'Military ' : 'Askerî güç ') + fmt(w.military),
          cs: true, url: url(R.href('evren', 'dunya')),
          watermarkGlyph: '👑',
          accent: '#b87333'
        };
        vs.forEach(v => addPrimary(v, rec));
      });

      /* ── Yerler ── */
      const cityInfo = geo.capitalArava && geo.capitalArava.location ? tt(geo.capitalArava.location) : '';
      (geo.provinces || []).forEach(p => {
        const pNameStr = tt(p.name);
        const pid = p.id || Book.slug(pNameStr);
        if (!pid) return;
        const vs = nameVariants(pNameStr);
        const short = String(pNameStr).replace(/\s*\([^)]*\)/g, '').trim();
        const rec = {
          uid: 'yer:' + pid, kind: 'yer', title: vs[0] || pNameStr, sub: en ? 'Province' : 'Eyalet',
          body: snip([tt(p.economy), tt(p.neighbors)].filter(Boolean).join(' · '), 170), cs: true,
          url: url(R.href('eyalet', pid)),
          watermark: p.banner ? safeImg(p.banner) : '',
          watermarkGlyph: '🏰',
          accent: p.color || '#c4962a'
        };
        vs.forEach(v => addPrimary(v, rec));
        if (short && short !== pNameStr) addAlias(short, rec);
        String(tt(p.cities) || '').split(/[,;]/).forEach(c => {
          const cn = c.replace(/\s*\([^)]*\)/g, '').replace(/---.*$/, '').trim();
          if (cn.length < 3 || cn.split(/\s+/).length > 3) return;
          addPrimary(cn, {
            uid: 'yer:' + pid + ':' + Book.slug(cn), kind: 'yer', title: cn,
            sub: (en ? 'City · ' : 'Şehir · ') + short,
            body: /^arava$/i.test(cn) && cityInfo ? snip(cityInfo, 170) : (en ? 'A city of ' : '') + short + (en ? '.' : ' eyaletinde şehir.'),
            cs: true, url: rec.url,
            watermarkGlyph: '🏰',
            accent: p.color || '#c4962a'
          });
        });
      });
      [['rivers', 'Nehir', 'River'], ['mountains', 'Dağ', 'Mountain'], ['forests', 'Orman', 'Forest']].forEach(g => {
        (geo[g[0]] || []).forEach(f => {
          String(f.name || '').split(/[,;]/).forEach(n => {
            n = n.replace(/\s*\([^)]*\)/g, '').trim();
            if (n.length < 3) return;
            addPrimary(n, {
              uid: 'yer:' + g[0] + ':' + Book.slug(n), kind: 'yer', title: n, sub: en ? g[2] : g[1],
              body: snip(tt(f.desc), 170), cs: true, url: url(R.href('evren', 'cog'))
            });
          });
        });
      });

      /* ── Lore: tanrılar, topluluklar, olaylar, sözlük ── */
      (lore.houses || []).forEach(h => {                       /* "Arhan Hanesi" gibi etiketler */
        const r = houseRec[h.id], lab = tt(h.label);
        if (r && lab) addAlias(lab, r);
      });
      (lore.gods || []).forEach(g => {
        if (!g.trueName) return;
        const ep = tt(g.epithet);
        const rec = {
          uid: 'tanri:' + g.id, kind: 'tanri', title: g.trueName,
          sub: (ep ? ep + ' · ' : '') + (en ? 'God' : 'Tanrı'),
          body: snip(tt(g.role), 170), cs: true,
          url: url(R.href('tanri', g.id)),
          watermark: g.symbolImg ? safeImg(g.symbolImg) : '',
          watermarkGlyph: '⚡',
          accent: g.faction === 'order' ? '#6a9ac9' : (g.faction === 'chaos' ? '#c95a5a' : '#c4962a')
        };
        addPrimary(g.trueName, rec);
        if (ep) addAlias(ep + ' ' + g.trueName, rec);
      });
      (lore.factions || []).concat(lore.cults || []).forEach(f => {
        const nm = tt(f.name);
        if (!nm) return;
        const parts = nm.split(/\s+[—–]\s+/).map(s => s.replace(/["“”„]/g, '').trim()).filter(Boolean);
        const isKarabicak = /karabıçak/i.test(nm) || f.id === 'karabicaklar';
        const rec = {
          uid: 'grup:' + f.id, kind: 'grup', title: parts[0] || nm,
          sub: parts[1] || (isKarabicak ? (en ? 'Imperial Covert Order' : 'İmparatorluk Gizli Teşkilatı') : (en ? 'Faction / Order' : 'Gizli Birlik & Teşkilat')),
          body: snip(tt(f.belief) || tt(f.desc), 190), cs: true,
          url: url(R.href('evren', 'grup-' + f.id)),
          watermarkGlyph: isKarabicak ? '🗡️' : '⚔️',
          accent: isKarabicak ? '#8b1e1e' : '#c4962a'
        };
        parts.forEach(p => addPrimary(p, rec));
        if (isKarabicak) {
          addAlias('Karabıçaklar', rec);
          addAlias('Karabıçak', rec);
          addAlias('Karabıçaklar Teşkilatı', rec);
        }
      });
      (lore.events || []).forEach(e => {
        const nm = tt(e.name);
        if (!nm) return;
        const rec = {
          uid: 'olay:' + e.id, kind: 'olay', title: nm,
          sub: e.ks ? 'KS ' + e.ks : '', body: snip(tt(e.desc), 170), cs: true,
          url: url(R.href('evren', e.id))
        };
        addPrimary(nm, rec);
        const base = nm.split(/\s*[:—–(]\s*/)[0].trim();
        if (base !== nm && base.length >= 8 && base.split(/\s+/).length >= 2) addPrimary(base, rec);
      });
      (lore.glossary || []).forEach(g => {
        const term = tt(g.term);
        if (!term || term.length < 3) return;
        const isMagic = g.type === 'magic' || /sihir|büyü|magic/i.test(term) || g.id === 'khaan' || g.id === 'loth-sihri';
        const isKarabicak = /karabıçak/i.test(term) || g.id === 'karabicaklar';
        const ty = GLS_TYPE[g.type];
        const rec = {
          uid: 'sozluk:' + g.id,
          kind: isMagic ? 'sihir' : (isKarabicak ? 'unvan' : 'sozluk'),
          title: term,
          sub: isMagic ? (en ? 'Forbidden Magic · Arcane Lore' : 'Yasak Sihir · Kadim Gizem') : (isKarabicak ? (en ? 'Imperial Covert Order & Title' : 'İmparatorluk Gizli Teşkilatı & Unvan') : (ty ? ty[en ? 'en' : 'tr'] : (g.type || ''))),
          body: snip(tt(g.def), 190),
          cs: false,
          url: url(R.href('evren', g.id)),
          watermarkGlyph: isMagic ? '🔮' : (isKarabicak ? '🗡️' : '📜'),
          accent: isMagic ? '#8b1e1e' : (isKarabicak ? '#9c1c1c' : '#c4962a')
        };
        addPrimary(term, rec);
        if (g.id === 'loth-sihri' || /loth/i.test(term)) {
          addPrimary('Loth', rec);
          addAlias('Loth', rec);
          addAlias('Loth Sihri', rec);
          addAlias('Loth Sihrî', rec);
          addAlias('Loth Büyüsü', rec);
          addAlias('Loth Magic', rec);
        }
        if (g.id === 'khaan' || /khaan/i.test(term)) {
          addPrimary('Khaan', rec);
          addAlias('Khaan', rec);
          addAlias('Khaan Sihri', rec);
          addAlias('Khaan Büyüsü', rec);
          addAlias('Khaan Magic', rec);
        }
        if (isKarabicak) {
          addPrimary('Karabıçaklar', rec);
          addAlias('Karabıçaklar', rec);
          addAlias('Karabıçak', rec);
          addAlias('Karabıçaklar Teşkilatı', rec);
          addAlias('Black Claws', rec);
        }
      });

      /* ── Ortak Lisan & Vakanüvis Sözlüğü (Unvanlar, Arkaik Terimler) ── */
      (langData.dictionary || []).forEach(w => {
        const word = tt(w.word);
        if (!word || word.length < 3) return;
        const vs = nameVariants(word);
        const cleanWord = vs[0] || word;
        const isTitle = /unvan|title|makam|komutan|vezir|muhafız/i.test(w.pos || '');
        const rec = {
          uid: 'lisan:' + Book.slug(cleanWord),
          kind: isTitle ? 'unvan' : 'sozluk',
          title: cleanWord,
          sub: [en && w.pos_en ? w.pos_en : w.pos, (en && w.origin_en ? w.origin_en : w.origin) ? (en ? 'Origin: ' : 'Köken: ') + (en && w.origin_en ? w.origin_en : w.origin) : ''].filter(Boolean).join(' · '),
          body: snip((en && w.meaning_en ? w.meaning_en : w.meaning) + (w.example ? ' — “' + (en && w.example_en ? w.example_en : w.example) + '”' : ''), 190),
          cs: false,
          url: url('lisan.html')
        };
        vs.forEach(v => addPrimary(v, rec));
      });
      (langData.grammar && langData.grammar.templatePhrases || []).forEach(p => {
        const ph = tt(p.phrase);
        if (!ph || ph.length < 3) return;
        const rec = {
          uid: 'lisan:kalip:' + Book.slug(ph),
          kind: 'sozluk',
          title: ph,
          sub: en ? 'Common Tongue Phrase' : 'Ortak Lisan Kalıp İfade',
          body: snip(tt(p.meaning), 170),
          cs: false,
          url: url('lisan.html')
        };
        addPrimary(ph, rec);
      });

      /* ── Din, Halklar ve Hükümdarlar Külliyatı Terimleri ── */
      if (lore && lore.religion) {
        const rel = lore.religion;
        (rel.eraTerms || []).forEach(it => {
          const rec = {
            uid: 'inanc:era:' + Book.slug(it.term), kind: 'tanri', title: it.term,
            sub: tt(it.role) || (en ? 'Cosmology' : 'Kozmoloji'),
            body: snip(tt(it.desc), 170), cs: true, url: url('inanc.html#kozmoloji')
          };
          addPrimary(it.term, rec);
        });
        (rel.divineArtifacts || []).forEach(a => {
          const nm = tt(a.name);
          if (!nm) return;
          addPrimary(nm, {
            uid: 'inanc:art:' + Book.slug(nm), kind: 'tanri', title: nm,
            sub: tt(a.clearance), body: snip(tt(a.desc), 170), cs: true, url: url('inanc.html#eserler')
          });
        });
        [
          { k: 'Altı Ezgi', enK: 'Six Hymns', body: en ? 'The six canonical books of the Council of the Even scripture.' : 'Denge Konseyi inancının altı kitaplık kutsal metni.', anchor: 'inanc.html#altiezgi' },
          { k: 'Cezalandırıcı Sessizlik', enK: 'Punitive Silence', body: en ? 'Official Mabed doctrine explaining divine silence as wrathful withdrawal.' : 'Mabed’in tanrısal sessizliği açıklayan resmî öğretisi.', anchor: 'inanc.html#sessizlik' },
          { k: 'Arava Centruion', enK: 'Arava Centruion', body: en ? 'Political temple seat of the female High Priestess in the imperial capital.' : 'Başkentte kadın Yüce Rahibe’nin oturduğu siyasi tapınak merkezi.', anchor: 'inanc.html#mabed' },
          { k: 'Üçlü Yemin', enK: 'Threefold Oath', body: en ? 'Sacred temple vow taken in adulthood before witness priests.' : 'Yetişkinliğe geçişte rahipler huzurunda edilen kutsal Mabed yemini.', anchor: 'inanc.html#rituel' },
          { k: 'Kutsal Hançer', enK: 'Sacred Dagger', body: en ? 'Ritual bronze-and-gold dagger used in Stallhart wedding vows.' : 'Evlilik antlaşmasında kullanılan törensel hançer.', anchor: 'inanc.html#rituel' },
          { k: 'Yasak Parşömenler', enK: 'Forbidden Scrolls', body: en ? 'Archival label for proscribed heterodox texts banned by the Mabed.' : 'Mabed tarafından yasaklanmış sapkın metinlerin arşiv sınıfı.', anchor: 'inanc.html#yasak-parsomenler' },
          { k: 'İlk Anne Kültü', enK: 'Cult of the First Mother', body: en ? 'Pre-Council folk devotion formally absorbed and archived under the Mabed.' : 'Konsey öncesi halk inancı; Mabed arşivlerinde kayıtlı kadim gelenek.', anchor: 'inanc.html#ilk-anne' }
        ].forEach(it => {
          const rec = { uid: 'inanc:term:' + Book.slug(it.k), kind: 'sozluk', title: en ? it.enK : it.k, sub: en ? 'Faith & Doctrine' : 'Din ve İnanç', body: it.body, cs: true, url: url(it.anchor) };
          addPrimary(it.k, rec);
          if (it.enK !== it.k) addAlias(it.enK, rec);
        });
      }
      if (lore && lore.peoplesAndWorld) {
        (lore.peoplesAndWorld.speciesAndCastes || []).forEach(s => {
          const nm = tt(s.name);
          if (!nm) return;
          const short = nm.split(/\s*[—–/(]\s*/)[0].trim();
          const rec = {
            uid: 'halk:sp:' + Book.slug(short), kind: 'sozluk', title: nm,
            sub: tt(s.kind), body: snip(tt(s.desc), 170), cs: true, url: url('halklar.html#turler')
          };
          addPrimary(short, rec);
        });
        [
          { k: 'Büyük Salgın', enK: 'Great Plague', body: en ? 'KS 1470–1471 epidemic that reduced imperial population from 14.4M to 13M.' : 'KS 1470–1471 salgınında nüfusu 14,4 milyondan 13 milyona düşüren felaket.', anchor: 'halklar.html#salgin' },
          { k: 'Toprağa Bağ Fermanı', enK: 'Soil-Binding Edict', body: en ? 'Imperial decree binding free peasants to provincial estates after the Great Plague.' : 'Büyük Salgın sonrası köylülerin göçünü yasaklayan tarımsal emek fermanı.', anchor: 'halklar.html#salgin' },
          { k: 'Lougat', enK: 'Lougat', body: en ? 'Letter-of-credit fiscal system audited under the Defter Makası bureaucracy.' : 'Defter Makası denetimi altında işleyen kâğıt kredi ve poliçe düzeni.', anchor: 'halklar.html#ekonomi' },
          { k: 'Defter Makası', enK: 'Ledger Shears', body: en ? 'Dual-copy torn tax ledger system audited by the Scribes’ Chamber.' : 'Kâtipler Odası’nın çifte kayıt ve yırtmalı vergi makası denetim usulü.', anchor: 'halklar.html#ekonomi' },
          { k: 'Ateş Kuleleri', enK: 'Beacon Towers', body: en ? 'Continental signal beacon network carrying urgent military dispatches.' : 'Acil askerî haberleşmeyi sağlayan kıtasal ateş kuleleri ağı.', anchor: 'halklar.html#olcek' }
        ].forEach(it => {
          const rec = { uid: 'halk:term:' + Book.slug(it.k), kind: 'sozluk', title: en ? it.enK : it.k, sub: en ? 'Peoples & World Rules' : 'Halklar ve Dünya Kuralları', body: it.body, cs: true, url: url(it.anchor) };
          addPrimary(it.k, rec);
          if (it.enK !== it.k) addAlias(it.enK, rec);
        });
      }
      if (rulersData && rulersData.institutionsAndEconomy) {
        [
          { k: 'Altın Kafes', enK: 'Golden Cage', body: en ? 'Atrion I’s bloodless supervision estates around Arava for dynastic claimants.' : 'I. Atrion’un taht iddiacılarını idamsız gözetimde tuttuğu malikâne düzeni.', anchor: 'hukumdarlar.html#kurumlar' },
          { k: 'Mabed Eş Başkanlığı', enK: 'Mabed Co-Priesthood', body: en ? 'Dual male High Priest and female High Priestess governance instituted after Domkha Remal.' : 'Domkha Remal sonrası kurulan erkek ve kadın Yüce Rahip eş başkanlığı.', anchor: 'hukumdarlar.html#kurumlar' },
          { k: 'Stall Elit', enK: 'Stall Elite', body: en ? '2,000-strong royal guard answering solely to the Emperor.' : 'Yalnızca İmparator’a bağlı 2.000 kişilik seçkin hassa birliği.', anchor: 'hukumdarlar.html#kurumlar' },
          { k: 'Garryon', enK: 'Garryon', body: en ? 'Palace guard answering to the Kurultay rather than the Emperor directly.' : 'Doğrudan İmparator’a değil Kurultay’a bağlı saray muhafız gücü.', anchor: 'hukumdarlar.html#kurumlar' }
        ].forEach(it => {
          const rec = { uid: 'huk:term:' + Book.slug(it.k), kind: 'unvan', title: en ? it.enK : it.k, sub: en ? 'Rulers Chronicle' : 'Hükümdarlar Külliyatı', body: it.body, cs: true, url: url(it.anchor) };
          addPrimary(it.k, rec);
          if (it.enK !== it.k) addAlias(it.enK, rec);
        });
      }

      const map = prim;
      aliasList.forEach(a => { if (!map[a[0]]) map[a[0]] = a[1]; });
      if (revision !== languageRevision) return;
      terms = map;
      byId = new Map(Object.values(map).map(rec => [rec.uid, rec]));
      sorted = Object.keys(map).sort((a, b) => b.length - a.length);
    })();
    return building;
  }

  const coarse = () => !!(window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches);

  function ensureCard() {
    if (card) return card;
    card = document.createElement('div');
    card.className = 'wk-card';
    card.setAttribute('role', 'tooltip');
    card.addEventListener('mouseenter', () => clearTimeout(hideTimer));
    card.addEventListener('mouseleave', hide);
    document.body.appendChild(card);
    return card;
  }

  const previewSelector = '.wk, a.bk-wl[data-wt="character"], a.bk-wl[data-wt="house"]';

  function show(el) {
    const rec = el.dataset.wk ? terms?.[el.dataset.wk]
      : byId.get(WT_KIND[el.dataset.wt] + ':' + el.dataset.wi);
    if (!rec || (activeEl === el && preview)) return;
    hideNow();
    activeEl = el;
    const l = Lang.get() === 'en' ? 'en' : 'tr';
    const useTippy = window.tippy && !coarse();
    const c = useTippy ? document.createElement('div') : ensureCard();
    if (useTippy) c.className = 'wk-preview wk-preview-' + rec.kind;
    const kInfo = KIND[rec.kind] || KIND.sozluk;
    const kLabel = kInfo[l] || kInfo.tr;
    const kIcon = kInfo.icon || '📜';

    const accent = rec.accent || '#c4962a';
    c.style.setProperty('--wk-accent', accent);

    const stLabel = rec.status === 'alive' ? (l === 'tr' ? 'Hayatta' : 'Alive')
      : rec.status === 'deceased' ? (l === 'tr' ? 'Vefat' : 'Deceased')
      : rec.status === 'historical' ? (l === 'tr' ? 'Tarihsel' : 'Historical')
      : '';

    const portrait = useTippy && rec.portrait;
    c.innerHTML =
      (portrait ? '<img class="wk-preview-portrait" ' + Img.attrs(portrait, '70px', { eager: true, base: BASE_PATH }) + ' alt="">' : '') +
      (useTippy ? '' : '<div class="wk-watermark" aria-hidden="true">' +
        (rec.watermark
          ? '<img src="' + esc(rec.watermark) + '" class="wk-watermark-img" alt="">'
          : '<span class="wk-watermark-glyph">' + esc(rec.watermarkGlyph || kIcon) + '</span>') +
      '</div>') +
      '<div class="wk-top-bar">' +
        '<span class="wk-kind">' + esc(kLabel) +
        (stLabel ? ' · ' + esc(stLabel) : '') + '</span>' +
        '<button type="button" class="wk-close-btn" aria-label="' + (l === 'en' ? 'Close' : 'Kapat') + '">✕</button>' +
      '</div>' +
      '<div class="wk-title">' + esc(rec.title) + '</div>' +
      (rec.sub ? '<div class="wk-sub">' + esc(rec.sub) + '</div>' : '') +
      (rec.body ? '<div class="wk-body">' + esc(rec.body) + '</div>' : '') +
      (rec.url ? '<div class="wk-footer"><a class="wk-go" href="' + esc(rec.url) + '"' + (opts.newTab ? ' target="_blank" rel="noopener"' : '') + '>' +
      (l === 'tr' ? 'Ansiklopedide Aç →' : 'Open in Encyclopedia →') + '</a></div>' : '');

    const cb = c.querySelector('.wk-close-btn');
    if (cb) cb.onclick = function (ev) { ev.stopPropagation(); hideNow(); };

    if (useTippy) {
      const image = c.querySelector('.wk-preview-portrait');
      if (image) image.addEventListener('error', () => image.remove());
      preview = window.tippy(el, {
        content: c,
        theme: 'encyclopedia',
        trigger: 'manual',
        interactive: true,
        appendTo: () => document.body,
        placement: 'top',
        maxWidth: 'min(330px, calc(100vw - 24px))',
        aria: { content: 'describedby', expanded: false },
        zIndex: 950
      });
      c.addEventListener('mouseenter', () => clearTimeout(hideTimer));
      c.addEventListener('mouseleave', hide);
      c.addEventListener('focusin', () => clearTimeout(hideTimer));
      c.addEventListener('focusout', e => { if (!c.contains(e.relatedTarget)) hide(); });
      preview.show();
      return;
    }

    const isMobile = window.innerWidth <= 640 || coarse();
    if (isMobile) {
      c.classList.add('wk-drawer');
      let scrim = document.getElementById('wk-scrim');
      if (!scrim) {
        scrim = document.createElement('div');
        scrim.id = 'wk-scrim';
        scrim.className = 'wk-scrim';
        scrim.onclick = hideNow;
        document.body.appendChild(scrim);
      }
      scrim.classList.add('on');
      c.style.left = '';
      c.style.top = '';
      c.style.visibility = 'visible';
      requestAnimationFrame(() => c.classList.add('on'));
    } else {
      c.classList.remove('wk-drawer');
      const scrim = document.getElementById('wk-scrim');
      if (scrim) scrim.classList.remove('on');
      c.style.visibility = 'hidden';
      c.classList.add('on');

      const rects = el.getClientRects();
      const r = rects.length ? rects[0] : el.getBoundingClientRect();
      const cw = c.offsetWidth, chh = c.offsetHeight;
      let left = r.left + r.width / 2 - cw / 2;
      left = Math.max(8, Math.min(left, window.innerWidth - cw - 8));
      let top = r.top - chh - 10;
      if (top < 8) top = r.bottom + 10;                       /* yukarıda yer yoksa alta aç */
      top = Math.max(8, Math.min(top, window.innerHeight - chh - 8));
      c.style.left = Math.round(left) + 'px';
      c.style.top = Math.round(top) + 'px';
      c.style.visibility = 'visible';
    }
  }

  function hide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hideNow, 160);
  }
  function hideNow() {
    clearTimeout(hideTimer);
    if (preview) { preview.destroy(); preview = null; }
    if (card) {
      card.classList.remove('on');
      if (card.classList.contains('wk-drawer')) {
        setTimeout(() => { if (!card.classList.contains('on')) card.style.visibility = 'hidden'; }, 220);
      }
    }
    const scrim = document.getElementById('wk-scrim');
    if (scrim) scrim.classList.remove('on');
    activeEl = null;
  }

  function go(rec, e) {
    if (!rec || !rec.url) return;
    if (opts.newTab || (e && (e.ctrlKey || e.metaKey || e.shiftKey))) window.open(rec.url, '_blank', 'noopener');
    else location.href = rec.url;
  }

  /* Şu an açık olan sayfanın kendi maddesine bağlantı verme */
  function isSelf(rec) {
    if (!rec || !rec.url) return false;
    const cur = R.current();
    if (!cur) return false;
    /* Yeni (#/tür/kimlik) ve eski (?id=) adres biçimleri aynı maddeyi gösterir */
    return rec.url.replace(BASE_PATH, '') === R.href.apply(null, [cur.type].concat(cur.parts));
  }

  /* "İlk geçiş" takibi için: kökte zaten işaretli / elle köprülenmiş varlıkları önceden say */
  function seedSeen(root, seen) {
    root.querySelectorAll('.wk').forEach(el => {
      const rec = terms[el.dataset.wk];
      if (rec) seen[rec.uid] = true;
    });
    root.querySelectorAll('a.bk-wl').forEach(a => {
      seen[norm(a.textContent)] = true;
      const k = WT_KIND[a.dataset.wt];
      if (k && a.dataset.wi) seen[k + ':' + a.dataset.wi] = true;
    });
  }

  /* Bir kökün altındaki metin düğümlerini tarayıp anahtarları sarar. */
  function markup(root, o) {
    if (!terms || !sorted.length || !root) return;
    const once = !!((o && o.once !== undefined) ? o.once : opts.once);
    let scopes = [];
    if (root.id === 'rd-body' || (root.classList && root.classList.contains('book-body'))) {
      scopes = Array.prototype.slice.call(root.querySelectorAll('p'));
    } else if (root.matches && root.matches(SCAN_SELECTOR)) {
      scopes = [root];
    } else {
      scopes = Array.prototype.slice.call(root.querySelectorAll(SCAN_SELECTOR));
      if (!scopes.length && root.querySelectorAll) {
        scopes = Array.prototype.slice.call(root.querySelectorAll('p'));
      }
    }
    const shared = Object.create(null);
    if (once) seedSeen(root, shared);

    const WORD = /[\p{L}\p{N}]/u;
    const MAX_PER_NODE = 8;   /* aşırı işaretlemeyi önle (yalnızca düğüm başına mod) */

    /* Bir metin parçasındaki EN ERKEN eşleşmeyi bulur.
       Aynı konumda birden çok anahtar varsa en uzunu kazanır
       ("Lun Aldris" → "Lun"den önce gelir). Özel adlar büyük harfle başlamalı. */
    function firstMatch(text) {
      const low = normSafe(text);
      let best = null;
      for (let i = 0; i < sorted.length; i++) {
        const k = sorted[i];
        if (best && best.at === 0) break;                     /* en uzun anahtar zaten başta */
        const rec = terms[k];
        let from = 0, idx;
        while ((idx = low.indexOf(k, from)) >= 0) {
          const before = idx === 0 ? ' ' : text[idx - 1];
          const after = idx + k.length >= text.length ? ' ' : text[idx + k.length];
          if (!WORD.test(before) && !WORD.test(after) && (!rec.cs || isUpper(text[idx]))) {
            if (!best || idx < best.at || (idx === best.at && k.length > best.key.length)) {
              best = { key: k, at: idx };
            }
            break;                                            /* bu anahtar için ilk geçerli yeter */
          }
          from = idx + 1;
        }
      }
      return best;
    }

    scopes.forEach(scope => {
      if (scope.dataset.wkDone === '1' && !(o && o.force)) return;
      scope.dataset.wkDone = '1';

      const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || node.nodeValue.length < 3) return NodeFilter.FILTER_REJECT;
          /* Bağlantı, başlık ve mevcut işaretlerin içine girme */
          if (node.parentElement.closest('a, .wk, mark, code, pre, button, h1, h2, h3, figcaption, script, style, .sw-ic, [contenteditable]')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      const nodes = [];
      let n;
      while ((n = walker.nextNode())) nodes.push(n);

      nodes.forEach(node => {
        let current = node;
        const seen = once ? shared : Object.create(null);
        let count = 0;

        while (current && (once || count < MAX_PER_NODE)) {
          const text = current.nodeValue;
          if (!text || text.length < 3) break;

          const m = firstMatch(text);
          if (!m) break;

          const rec = terms[m.key];
          const rest = current.splitText(m.at);          /* [önce][eşleşme+sonrası] */
          const tail = rest.splitText(m.key.length);     /* [eşleşme][sonrası]      */

          if (seen[rec.uid] || (once && seen[m.key]) || isSelf(rec)) {
            /* Aynı varlık ikinci kez (ya da kendi sayfası): işaretleme, düz metin bırak ve devam et */
            current = tail;
            continue;
          }
          seen[rec.uid] = true;
          if (once) seen[m.key] = true;

          const span = document.createElement('span');
          span.className = 'wk' + (rec.kind ? ' wk-' + rec.kind : '');
          span.dataset.wk = m.key;
          span.dataset.kind = rec.kind || 'sozluk';
          span.textContent = rest.nodeValue;
          span.tabIndex = 0;
          span.setAttribute('role', 'link');
          rest.parentNode.replaceChild(span, rest);

          current = tail;
          count++;
        }
      });
    });
  }

  /* Dışarıya açılan tarama fonksiyonu — render sonrası çağrılır. */
  /* Sayfa ilk boyandıktan sonra, tarayıcı boştayken çalışır: 5 JSON'un indirilmesi ve
     taranması ana içerikle (LCP/etkileşim) yarışmaz. Döndürülen söz yine tamamlanınca çözülür. */
  function idle(fn) {
    if (window.requestIdleCallback) window.requestIdleCallback(fn, { timeout: 1500 });
    else setTimeout(fn, 200);
  }

  let lazyObserver = null;
  function getLazyObserver() {
    if (lazyObserver) return lazyObserver;
    if (!('IntersectionObserver' in window)) return null;
    lazyObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          obs.unobserve(el);
          if (el.dataset.wkDone !== '1') {
            markup(el, { force: false });
          }
        }
      });
    }, { rootMargin: '300px 0px 300px 0px', threshold: 0.01 });
    return lazyObserver;
  }

  /* Lazy scanning: Uzun kitap bölümlerinde (40+ sayfa / yüzlerce paragraf)
     tüm metni tek bir Regex döngüsüyle kitlemek yerine ekrana yaklaşan
     paragrafları IntersectionObserver ile parça parça tarar. */
  function scanLazy(root, o) {
    root = root || document.body;
    return build().then(() => {
      const obs = getLazyObserver();
      if (!obs) return markup(root, o);

      let paras = [];
      if (root.id === 'rd-body' || (root.classList && root.classList.contains('book-body'))) {
        paras = Array.prototype.slice.call(root.querySelectorAll('p, blockquote'));
      } else {
        paras = Array.prototype.slice.call(root.querySelectorAll(SCAN_SELECTOR));
      }

      if (paras.length <= 15) {
        return markup(root, o);
      }

      /* İlk 6 paragrafı hemen kullanıcı okumaya başlasın diye tara */
      for (let i = 0; i < Math.min(6, paras.length); i++) {
        markup(paras[i], o);
      }
      /* Geri kalan tüm paragrafları ekrana yaklaştıkça taranmak üzere observer'a bağla */
      for (let j = 6; j < paras.length; j++) {
        if (paras[j].dataset.wkDone !== '1') {
          obs.observe(paras[j]);
        }
      }
    });
  }

  function scan(root, o) {
    root = root || document.body;
    /* Eğer taranan alan kitap gövdesi veya 25'ten fazla paragraf içeriyorsa otomatik lazy scan kullan */
    const isLongText = (root.id === 'rd-body') ||
                       (root.classList && root.classList.contains('book-body')) ||
                       (root.querySelectorAll && root.querySelectorAll('p').length > 25);

    if (isLongText && 'IntersectionObserver' in window) {
      return scanLazy(root, o);
    }

    return new Promise((resolve, reject) => {
      idle(() => { build().then(() => markup(root, o)).then(resolve, reject); });
    });
  }

  function onClick(e) {
    const t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('.wk-card, .wk-preview')) return;                        /* kart içindeki bağlantı normal çalışır */
    const el = t.closest('.wk');
    if (!el) { if (activeEl) hideNow(); return; }
    const rec = terms && terms[el.dataset.wk];
    if (!rec) return;
    e.preventDefault(); e.stopPropagation();
    /* Okumayı bölmeden minik dipnot kartını aç/kapat */
    if (activeEl === el && !preview) {
      hideNow();
    } else {
      show(el);
    }
  }

  function init(o) {
    opts = Object.assign({ newTab: false, once: false }, o || {});
    if (!coarse()) idle(loadTippy);

    /* Olay devri: sonradan eklenen işaretler de çalışır */
    document.addEventListener('mouseover', e => {
      if (coarse()) return;                                   /* dokunmatik: yalnızca dokunuşla açılır */
      const el = e.target.closest?.(previewSelector);
      if (el && !el.contains(e.relatedTarget)) show(el);
    });
    document.addEventListener('mouseout', e => {
      if (coarse()) return;
      const el = e.target.closest?.(previewSelector);
      if (el && !el.contains(e.relatedTarget)) hide();
    });
    document.addEventListener('focusin', e => {
      if (coarse()) return;
      if (e.target.matches?.(previewSelector)) show(e.target);
    });
    document.addEventListener('focusout', e => {
      if (coarse()) return;
      if (e.target.matches?.(previewSelector)) hide();
    });
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') hideNow();
      else if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('wk')) {
        const rec = terms && terms[e.target.dataset.wk];
        if (rec) { e.preventDefault(); go(rec, e); }
      }
    });
    window.addEventListener('scroll', () => { if (activeEl && !preview) hideNow(); }, { passive: true });

    /* Dil değişince işaretleri sıfırla ve yeniden tara */
    document.addEventListener('langchange', () => {
      languageRevision++;
      terms = null; sorted = []; building = null; byId.clear();
      hideNow();
      document.querySelectorAll('[data-wk-done]').forEach(el => { delete el.dataset.wkDone; });
      setTimeout(() => scan(document.body), 250);
    });

    scan(document.body);
  }

  return { init, scan, build, hide: hideNow, terms: () => terms };
})();

/* ── 9b. VERİ ÖNCEDEN YÜKLEME & BAĞLANTI SEZGİSİ (Prefetch on Hover) ── */
const Prefetch = (() => {
  const PREFETCH_MAP = [
    { match: /karakter/i, files: ['characters.json', 'houses.json'] },
    { match: /hane/i, files: ['houses.json'] },
    { match: /bolum|oku\.html/i, files: ['chapters.json', 'book.json'] },
    { match: /forum/i, files: ['houses.json', 'lore.json'] },
    { match: /lore|evren/i, files: ['lore.json', 'geography.json'] },
    { match: /tanri/i, files: ['lore.json'] },
    { match: /eyalet/i, files: ['geography.json', 'houses.json', 'characters.json'] },
    { match: /kurumlar/i, files: ['hierarchy.json', 'lore.json', 'characters.json'] },
    { match: /lisan/i, files: ['language.json'] },
    { match: /hukumdarlar/i, files: ['rulers.json', 'characters.json'] },
    { match: /inanc/i, files: ['lore.json', 'language.json'] },
    { match: /halklar/i, files: ['lore.json', 'hierarchy.json', 'geography.json', 'kingdoms.json'] },
    { match: /harita/i, files: ['maps.json', 'geography.json'] },
    { match: /soy-agaci/i, files: ['familytree.json', 'characters.json'] },
    { match: /sozler/i, files: ['quotes.json'] }
  ];
  const fetched = Object.create(null);

  function trigger(href) {
    if (!href) return;
    for (let i = 0; i < PREFETCH_MAP.length; i++) {
      const item = PREFETCH_MAP[i];
      if (item.match.test(href)) {
        item.files.forEach(f => {
          if (!fetched[f] && !DataCache[f]) {
            fetched[f] = true;
            loadDataRaw(f).catch(() => {});
          }
        });
      }
    }
  }

  function init() {
    const onEnter = e => {
      const t = e.target;
      if (!t || !t.closest) return;
      const a = t.closest('a, .wk, .sr-item, [data-page]');
      if (!a) return;
      const href = a.getAttribute('href') || a.getAttribute('data-page') || (a.dataset && a.dataset.wk ? 'karakter' : '');
      if (href) trigger(href);
    };
    document.addEventListener('pointerenter', onEnter, { passive: true, capture: true });
    document.addEventListener('touchstart', onEnter, { passive: true });
  }

  return { init, trigger };
})();

/* ── 9c. OKUYUCU ALINTI PAYLAŞIMI (CANVAS QUOTE GENERATOR) ────────── */
const QuoteCard = (() => {
  let modalEl = null;
  let currentOpts = null;
  let activeFormat = 'story'; // 'story' (9:16) or 'post' (16:9)

  function open(options) {
    if (typeof options === 'string') {
      options = { text: options };
    }
    const l = Lang.get();
    const chNum = (window.location.hash || window.location.search || '').match(/\d+/) || ['I'];
    currentOpts = {
      text: (options.text || '').trim(),
      speaker: options.speaker || (l === 'tr' ? 'Stallhart Kadim Sözü' : 'Ancient Stallhart Proverb'),
      cite: options.cite || (l === 'tr' ? `Stallhart Destanı · Bölüm ${chNum[0]}` : `The Stallhart Saga · Chapter ${chNum[0]}`),
      theme: options.theme || ''
    };

    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.id = 'sw-quote-card-modal';
      modalEl.className = 'sw-qc-modal';
      document.body.appendChild(modalEl);
    }

    renderModal();
    modalEl.style.display = 'flex';
    document.body.classList.add('tc-no-scroll');
    drawCanvas();
  }

  function close() {
    if (modalEl) modalEl.style.display = 'none';
    document.body.classList.remove('tc-no-scroll');
  }

  function renderModal() {
    const l = Lang.get();
    modalEl.innerHTML = `
      <div class="sw-qc-dialog" role="dialog" aria-modal="true" aria-label="${l === 'tr' ? 'Alıntı Kartı Oluşturucu' : 'Quote Card Generator'}">
        <button type="button" class="tc-modal-close" id="sw-qc-close-btn" style="position:absolute;top:1rem;right:1rem;background:none;border:none;color:#9a8870;font-size:1.2rem;cursor:pointer;">✕</button>
        <h3 style="font-family:var(--font-display);color:#f7d88b;margin:0 0 .35rem;font-size:1.15rem;display:flex;align-items:center;gap:.5rem">
          <span>📜</span>
          <span>${l === 'tr' ? 'Parşömen Alıntı Kartı Oluşturucu' : 'Parchment Quote Card Generator'}</span>
        </h3>
        <p style="font-size:.78rem;color:#9a8870;margin:0 0 1rem;font-style:italic">
          ${l === 'tr' ? 'Cümleyi Instagram Story veya Twitter formatında kart görseli (PNG) olarak indirin veya paylaşın.' : 'Export this quote as an Instagram Story or Twitter image card (PNG) or share instantly.'}
        </p>

        <!-- Format Seçimi -->
        <div class="sw-qc-formats">
          <button type="button" class="sw-qc-fmt-btn ${activeFormat === 'story' ? 'on' : ''}" data-fmt="story">
            📱 Instagram Story (9:16)
          </button>
          <button type="button" class="sw-qc-fmt-btn ${activeFormat === 'post' ? 'on' : ''}" data-fmt="post">
            𝕏 Twitter & Gönderi (16:9)
          </button>
        </div>

        <!-- Canlı Canvas Önizleme -->
        <div class="sw-qc-canvas-wrap">
          <canvas id="sw-qc-canvas"></canvas>
        </div>

        <!-- Eylemler -->
        <div class="sw-qc-actions">
          <button type="button" class="btn-g" id="sw-qc-btn-copy" style="padding:.5rem .9rem;font-size:.82rem">
            📋 ${l === 'tr' ? 'Metni Kopyala' : 'Copy Quote'}
          </button>
          <button type="button" class="btn-g" id="sw-qc-btn-x" style="padding:.5rem .9rem;font-size:.82rem;background:#1d9bf0;border-color:#1d9bf0;color:#fff">
            𝕏 ${l === 'tr' ? 'X’te Paylaş' : 'Share on X'}
          </button>
          <button type="button" class="btn-g" id="sw-qc-btn-download" style="padding:.5rem 1.1rem;font-size:.85rem;background:linear-gradient(135deg,var(--gold),var(--goldb));color:var(--on-accent);border-color:var(--gold-line);font-weight:700">
            📥 ${l === 'tr' ? 'Görseli İndir (PNG)' : 'Download Image (PNG)'}
          </button>
        </div>
      </div>
    `;

    modalEl.querySelector('#sw-qc-close-btn').onclick = close;
    modalEl.onclick = e => { if (e.target === modalEl) close(); };

    modalEl.querySelectorAll('.sw-qc-fmt-btn').forEach(b => {
      b.onclick = () => {
        activeFormat = b.dataset.fmt;
        modalEl.querySelectorAll('.sw-qc-fmt-btn').forEach(btn => btn.classList.toggle('on', btn.dataset.fmt === activeFormat));
        drawCanvas();
      };
    });

    modalEl.querySelector('#sw-qc-btn-copy').onclick = () => {
      const shareText = `“${currentOpts.text}”\n\n— ${currentOpts.speaker} (${currentOpts.cite})\nhttps://stallhart.com`;
      navigator.clipboard.writeText(shareText).then(() => {
        if (window.Community && Community.util && Community.util.toast) Community.util.toast(l === 'tr' ? 'Alıntı panoya kopyalandı!' : 'Quote copied!');
        else if (window.Wiki && window.Wiki.Toast) window.Wiki.Toast.show(l === 'tr' ? 'Alıntı panoya kopyalandı!' : 'Quote copied!');
      });
    };

    modalEl.querySelector('#sw-qc-btn-x').onclick = () => {
      const tweetText = encodeURIComponent(`“${currentOpts.text}”\n\n— ${currentOpts.speaker} (${currentOpts.cite})\n#Stallhart #DarkFantasy`);
      const tweetUrl = encodeURIComponent(window.location.href);
      window.open(`https://twitter.com/intent/tweet?text=${tweetText}&url=${tweetUrl}`, '_blank', 'noopener,noreferrer');
    };

    modalEl.querySelector('#sw-qc-btn-download').onclick = downloadImage;
  }

  function wrapText(ctx, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let currentLine = '';
    for (let n = 0; n < words.length; n++) {
      const testLine = currentLine ? (currentLine + ' ' + words[n]) : words[n];
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        lines.push(currentLine);
        currentLine = words[n];
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  }

  function drawCanvas() {
    const canvas = document.getElementById('sw-qc-canvas');
    if (!canvas || !currentOpts) return;
    const ctx = canvas.getContext('2d');

    const isStory = activeFormat === 'story';
    const W = isStory ? 1080 : 1200;
    const H = isStory ? 1920 : 675;

    canvas.width = W;
    canvas.height = H;

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const pal = isLight
      ? {
          bg0: '#fbf5e6', bg1: '#f4ecd8', bg2: '#e9dbb8',
          dust: 'rgba(138, 90, 30, 0.055)',
          border: '#8a5a1e', innerBorder: 'rgba(138, 90, 30, 0.4)',
          head: '#7a4f12', quoteMark: 'rgba(138, 90, 30, 0.22)',
          text: '#1c150e', shadow: 'rgba(90, 60, 20, 0.12)',
          div: 'rgba(138, 90, 30, 0.45)', speaker: '#7a4f12', cite: '#6b5c45',
          foot: 'rgba(107, 68, 21, 0.78)'
        }
      : {
          bg0: '#1c1510', bg1: '#0e1118', bg2: '#05070a',
          dust: 'rgba(196, 150, 42, 0.035)',
          border: '#c4962a', innerBorder: 'rgba(196, 150, 42, 0.45)',
          head: '#f7d88b', quoteMark: 'rgba(196, 150, 42, 0.28)',
          text: '#f5ede0', shadow: 'rgba(0, 0, 0, 0.8)',
          div: 'rgba(196, 150, 42, 0.5)', speaker: '#f7d88b', cite: '#bfa57a',
          foot: 'rgba(196, 150, 42, 0.7)'
        };

    // 1. Zemin Degrade
    const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, Math.max(W, H) / 1.1);
    bgGrad.addColorStop(0, pal.bg0);
    bgGrad.addColorStop(0.5, pal.bg1);
    bgGrad.addColorStop(1, pal.bg2);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Parşömen / Yıldız tozu doku simülasyonu
    ctx.fillStyle = pal.dust;
    for (let i = 0; i < 90; i++) {
      const rx = (Math.sin(i * 997) * 0.5 + 0.5) * W;
      const ry = (Math.cos(i * 613) * 0.5 + 0.5) * H;
      const rr = (Math.sin(i) * 0.5 + 0.5) * 2.5 + 0.8;
      ctx.beginPath();
      ctx.arc(rx, ry, rr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Çift Bakır/Altın Bordür & Köşe İşlemeleri
    const pad = isStory ? 48 : 32;
    const innerPad = pad + 14;

    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);

    ctx.strokeStyle = pal.innerBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(innerPad, innerPad, W - innerPad * 2, H - innerPad * 2);

    const drawDiamond = (x, y, r) => {
      ctx.save();
      ctx.fillStyle = pal.border;
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r, y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    drawDiamond(pad, pad, 8);
    drawDiamond(W - pad, pad, 8);
    drawDiamond(pad, H - pad, 8);
    drawDiamond(W - pad, H - pad, 8);

    // 4. Tepe Başlığı
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = pal.head;
    ctx.font = '600 ' + (isStory ? '28px' : '22px') + ' Georgia, serif';
    try { ctx.letterSpacing = '4px'; } catch (e) {}
    const headY = isStory ? 120 : 64;
    ctx.fillText('⚔️   S T A L L H A R T   D E S T A N I   ⚔️', W / 2, headY);
    ctx.restore();

    // 5. Dev Tırnak İşareti
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = pal.quoteMark;
    ctx.font = 'italic ' + (isStory ? '160px' : '100px') + ' Georgia, serif';
    const quoteMarkY = isStory ? 340 : 150;
    ctx.fillText('❝', W / 2, quoteMarkY);
    ctx.restore();

    // 6. Alıntı Metni
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = pal.text;
    ctx.shadowColor = pal.shadow;
    ctx.shadowBlur = isLight ? 4 : 12;

    const maxTextWidth = isStory ? W - 220 : W - 260;
    const textLength = currentOpts.text.length;
    let fontSize = isStory
      ? (textLength < 80 ? 56 : textLength < 160 ? 46 : textLength < 280 ? 38 : 32)
      : (textLength < 80 ? 40 : textLength < 160 ? 34 : textLength < 280 ? 28 : 24);

    ctx.font = 'italic ' + fontSize + 'px "IM Fell English", "Merriweather", Georgia, serif';
    const lineHeight = fontSize * 1.55;
    let lines = wrapText(ctx, '“' + currentOpts.text + '”', maxTextWidth);

    const totalBlockHeight = lines.length * lineHeight;
    let startY = isStory
      ? (H / 2 - totalBlockHeight / 2 - 20)
      : (H / 2 - totalBlockHeight / 2 - 10);

    lines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, startY + (idx * lineHeight));
    });
    ctx.restore();

    // 7. Bakır/Altın Ayraç Çizgisi ve Elmas
    const dividerY = startY + totalBlockHeight + (isStory ? 70 : 35);
    ctx.save();
    ctx.strokeStyle = pal.div;
    ctx.lineWidth = 1.5;
    const divWidth = isStory ? 280 : 200;
    ctx.beginPath();
    ctx.moveTo(W / 2 - divWidth, dividerY);
    ctx.lineTo(W / 2 - 20, dividerY);
    ctx.moveTo(W / 2 + 20, dividerY);
    ctx.lineTo(W / 2 + divWidth, dividerY);
    ctx.stroke();
    drawDiamond(W / 2, dividerY, 7);
    ctx.restore();

    // 8. Konuşan / Sahibi
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = pal.speaker;
    ctx.font = 'bold ' + (isStory ? '34px' : '26px') + ' Georgia, serif';
    const speakerY = dividerY + (isStory ? 60 : 38);
    ctx.fillText('— ' + currentOpts.speaker, W / 2, speakerY);

    // Kaynak / Bölüm
    ctx.fillStyle = pal.cite;
    ctx.font = 'italic ' + (isStory ? '24px' : '19px') + ' Georgia, serif';
    ctx.fillText(currentOpts.cite, W / 2, speakerY + (isStory ? 44 : 28));
    ctx.restore();

    // 9. Alt Bilgi
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = pal.foot;
    ctx.font = '600 ' + (isStory ? '20px' : '16px') + ' Georgia, serif';
    try { ctx.letterSpacing = '3px'; } catch (e) {}
    const footY = H - (isStory ? 90 : 50);
    ctx.fillText('STALLHART.COM · KARANLIK FANTAZİ DESTANI', W / 2, footY);
    ctx.restore();
  }

  function downloadImage() {
    const canvas = document.getElementById('sw-qc-canvas');
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.download = `stallhart-alinti-${activeFormat}.png`;
    a.href = dataUrl;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    const l = Lang.get();
    if (window.Community && Community.util && Community.util.toast) {
      Community.util.toast(l === 'tr' ? 'Görsel kart başarıyla indirildi!' : 'Image card downloaded successfully!');
    }
  }

  return { open, close, drawCanvas, downloadImage };
})();

if (typeof window !== 'undefined') {
  window.QuoteCard = QuoteCard;
  if (window.Wiki) window.Wiki.QuoteCard = QuoteCard;
}

/* ── 9d. METİN SEÇİMİNDE HIZLI TANIM & DİVAN DEFTERİ (Selection Lookup, Highlight & Share) ─────── */
const SelectionLookup = (() => {
  let bubble = null;
  let activeText = '';
  let activeRange = null;

  const HIGHLIGHTS_KEY = 'sw-reader-highlights-v1';

  function getHighlights() {
    try {
      const raw = localStorage.getItem(HIGHLIGHTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }

  function saveHighlight(text, note) {
    try {
      const list = getHighlights();
      const chNum = (window.location.hash || window.location.search || '').match(/\d+/) || ['I'];
      const item = {
        id: 'hl-' + Date.now(),
        text: text,
        note: note || '',
        ch: chNum[0] || 'I',
        time: new Date().toISOString()
      };
      list.unshift(item);
      localStorage.setItem(HIGHLIGHTS_KEY, JSON.stringify(list.slice(0, 100)));
      return item;
    } catch (e) { return null; }
  }

  function openShareCardModal(quoteText) {
    if (typeof QuoteCard !== 'undefined' && QuoteCard && QuoteCard.open) {
      QuoteCard.open(quoteText);
    } else if (typeof window !== 'undefined' && window.QuoteCard && window.QuoteCard.open) {
      window.QuoteCard.open(quoteText);
    } else if (typeof window !== 'undefined' && window.Wiki && window.Wiki.QuoteCard && window.Wiki.QuoteCard.open) {
      window.Wiki.QuoteCard.open(quoteText);
    }
  }

  function ensureBubble() {
    if (bubble) return bubble;
    bubble = document.createElement('div');
    bubble.id = 'sw-selection-bubble';
    bubble.className = 'sw-sel-bubble';
    bubble.innerHTML = `
      <button type="button" class="sw-sel-btn" id="sw-sel-highlight" title="Altın Mürekkeple İşaretle">
        <span>🖋️</span>
        <span class="sw-sel-lbl">Mühürle</span>
      </button>
      <button type="button" class="sw-sel-btn" id="sw-sel-card" title="Parşömen Kartı Oluştur & Paylaş">
        <span>📜</span>
        <span class="sw-sel-lbl">Paylaş</span>
      </button>
      <button type="button" class="sw-sel-btn" id="sw-sel-search" title="Ansiklopedide Ara">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="7"/><line x1="16.5" y1="16.5" x2="22" y2="22"/></svg>
        <span class="sw-sel-lbl">Ara</span>
      </button>
    `;
    document.body.appendChild(bubble);

    bubble.querySelector('#sw-sel-search').addEventListener('click', e => {
      e.stopPropagation();
      e.preventDefault();
      const q = activeText;
      hide();
      Search.open(q);
    });

    bubble.querySelector('#sw-sel-highlight').addEventListener('click', e => {
      e.stopPropagation();
      e.preventDefault();
      const q = activeText;
      const l = Lang.get();
      if (q) {
        saveHighlight(q);
        try {
          const sel = window.getSelection();
          if (sel && sel.rangeCount > 0) {
            const range = sel.getRangeAt(0);
            const mark = document.createElement('mark');
            mark.className = 'sw-gold-highlight';
            mark.title = l === 'tr' ? 'Divan Kütüğüne İşlenmiş Aforizma' : 'Saved Highlight';
            range.surroundContents(mark);
          }
        } catch (err) {}
        if (window.Community && Community.util && Community.util.toast) {
          Community.util.toast(l === 'tr' ? 'Aforizma divan defterinize altın mürekkeple işlendi!' : 'Quote sealed in your personal codex!');
        } else if (window.Wiki && window.Wiki.Toast && window.Wiki.Toast.show) {
          window.Wiki.Toast.show(l === 'tr' ? 'Aforizma kaydedildi!' : 'Quote saved!');
        }
      }
      hide();
    });

    bubble.querySelector('#sw-sel-card').addEventListener('click', e => {
      e.stopPropagation();
      e.preventDefault();
      const q = activeText;
      hide();
      if (q) openShareCardModal(q);
    });

    return bubble;
  }

  function hide() {
    if (bubble) bubble.classList.remove('on');
    activeText = '';
  }

  function check() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      hide();
      return;
    }
    const text = sel.toString().trim();
    if (text.length < 2 || text.length > 320) {
      hide();
      return;
    }
    const anchor = sel.anchorNode && (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode);
    if (!anchor || !anchor.closest('.book-body, .rd-article, .art-p, .lc, .cc-desc, main, article, #rd-body')) {
      hide();
      return;
    }
    activeText = text;
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) { hide(); return; }

    const b = ensureBubble();
    const l = Lang.get();
    b.querySelector('#sw-sel-highlight .sw-sel-lbl').textContent = l === 'tr' ? 'Mühürle' : 'Highlight';
    b.querySelector('#sw-sel-card .sw-sel-lbl').textContent = l === 'tr' ? 'Paylaş' : 'Share';
    b.querySelector('#sw-sel-search .sw-sel-lbl').textContent = l === 'tr' ? 'Ara' : 'Search';
    b.classList.add('on');

    const bw = b.offsetWidth || 190;
    const bh = b.offsetHeight || 34;
    let left = rect.left + rect.width / 2 - bw / 2;
    left = Math.max(10, Math.min(left, window.innerWidth - bw - 10));
    let top = rect.top - bh - 8;
    if (top < 10) top = rect.bottom + 8;
    b.style.left = Math.round(left) + 'px';
    b.style.top = Math.round(top) + 'px';
  }

  function init() {
    document.addEventListener('mouseup', () => setTimeout(check, 30));
    document.addEventListener('touchend', () => setTimeout(check, 80));
    document.addEventListener('mousedown', e => {
      if (bubble && !bubble.contains(e.target)) hide();
    });
    window.addEventListener('scroll', () => { if (bubble && bubble.classList.contains('on')) hide(); }, { passive: true });
  }

  return { init, hide, getHighlights, saveHighlight, openShareCardModal };
})();

/* ── 9b. SAYFA CMS & META DİNAMİK YÖNETİMİ (pages.json) ──────── */
async function applyPageCMS() {
  try {
    const rawFile = (location.pathname.split('/').pop() || 'index.html').split('?')[0].split('#')[0];
    const fileName = rawFile || 'index.html';
    const pagesData = await loadData('pages.json');
    if (!pagesData || !pagesData.pages) return;

    let page = null;
    for (const key of Object.keys(pagesData.pages)) {
      const p = pagesData.pages[key];
      if (p && (p.path === fileName || p.id === fileName.replace('.html', '') || (fileName === '' && p.id === 'index'))) {
        page = p;
        break;
      }
    }
    if (!page) return;

    const lang = Lang.get() || 'tr';
    const t = obj => {
      if (!obj) return '';
      if (typeof obj === 'string') return obj;
      return obj[lang] || obj.tr || obj.en || '';
    };

    const pTitle = t(page.title);
    if (pTitle && (document.title.includes('·') || !document.title.trim())) {
      document.title = pTitle;
    }
    const pDesc = t(page.description);
    if (pDesc) {
      const md = document.querySelector('meta[name="description"]');
      if (md) md.setAttribute('content', pDesc);
      const ogd = document.querySelector('meta[property="og:description"]');
      if (ogd) ogd.setAttribute('content', pDesc);
    }
    if (pTitle) {
      const ogt = document.querySelector('meta[property="og:title"]');
      if (ogt) ogt.setAttribute('content', pTitle);
    }

    if (fileName === 'index.html' || fileName === '') {
      if (page.hero) {
        if (page.hero.eyebrow) {
          const eye = document.getElementById('hero-eye');
          if (eye) eye.textContent = t(page.hero.eyebrow);
        }
        if (page.hero.quote) {
          const q = document.getElementById('hero-q');
          if (q) {
            const qText = t(page.hero.quote);
            q.innerHTML = esc(qText).replace(/\n/g, '<br>');
          }
        }
        if (page.hero.logoImage) {
          const logo = document.getElementById('hero-logo');
          if (logo && page.hero.logoImage && !logo.src.endsWith(page.hero.logoImage)) {
            logo.src = page.hero.logoImage;
          }
        }
      }

      const annEl = document.getElementById('sw-hero-announcement');
      if (annEl) annEl.remove();
    }
  } catch (_) {}
}

/* ── 10. AÇILIŞ ──────────────────────────────────────────────── */
function initWiki(options) {
  options = options || {};
  const doFooter = options.injectFooter !== false;

  injectNav();
  injectSearchOverlay();
  injectScrollUp();
  if (doFooter) injectFooter();

  initNav();
  initLang(options.onLangChange);
  initTheme();
  initFontSize();
  Search.init();
  const localSearches = '#char-search, #h-search, #prov-search, #gods-search, #tl-search, #gls-search, #dil-search, #bz-q';
  if (document.querySelector(localSearches)) {
    Fuzzy.load().then(Fuse => {
      if (!Fuse) return;
      document.querySelectorAll(localSearches).forEach(input => {
        if (input.value.trim()) input.dispatchEvent(new Event('input', { bubbles: true }));
      });
    });
  }
  initFaq();
  Prefetch.init();
  SelectionLookup.init();
  ParchmentAtmosphere.init();
  applyPageCMS();
  document.addEventListener('langchange', applyPageCMS);

  if (options.tooltips !== false) Tooltip.init(options.tooltipOpts);
  showDraftBadge();
  initPWA();

  /* Topluluk katmanı (giriş, yorum, öneri) — community.js yüklüyse ve
     config.js doldurulmuşsa devreye girer; aksi halde site eskisi gibidir. */
  if (window.Wiki && window.Wiki.Community && window.Wiki.Community.init) {
    try { window.Wiki.Community.init(); }
    catch (e) { console.warn('Topluluk katmanı başlatılamadı:', e); }
  }
}

/* Yerel (yayınlanmamış) taslak varsa kullanıcıyı bilgilendir. */
function showDraftBadge() {
  const files = Store.overriddenFiles();
  if (!files.length || document.getElementById('sw-draft-badge')) return;
  const b = document.createElement('div');
  b.id = 'sw-draft-badge';
  b.innerHTML = '<span>' + (__swEn() ? 'Viewing local draft (' + files.length + ' files)' : 'Yerel taslak görüntüleniyor (' + files.length + ' dosya)') + '</span>';
  document.body.appendChild(b);
}

/* Progressive Web App (PWA) — Service Worker & Yükleme Desteği */
function initPWA() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then(reg => {
          // SW registered
        })
        .catch(err => {
          console.warn('[PWA] Service Worker registration warning:', err);
        });
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.deferredPWAInstallPrompt = e;
    document.querySelectorAll('.pwa-install-btn, [data-act="install-pwa"]').forEach(btn => {
      btn.hidden = false;
      btn.onclick = () => {
        if (window.deferredPWAInstallPrompt) {
          window.deferredPWAInstallPrompt.prompt();
          window.deferredPWAInstallPrompt.userChoice.then(() => {
            window.deferredPWAInstallPrompt = null;
            btn.hidden = true;
          });
        }
      };
    });
  });

  initOfflineIndicator();
}

/* Çevrimdışı Durum Bildirimi (PWA) — .sw-offline-banner */
function initOfflineIndicator() {
  if (typeof document === 'undefined') return;

  function ensureBanner() {
    let banner = document.getElementById('sw-offline-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'sw-offline-banner';
      banner.className = 'sw-offline-banner';
      banner.style.display = 'none';
      banner.setAttribute('role', 'status');
      banner.setAttribute('aria-live', 'polite');
      banner.innerHTML = '<span class="sw-offline-dot"></span><span id="sw-offline-msg"></span>';
      (document.body || document.documentElement).appendChild(banner);
    }
    return banner;
  }

  function update() {
    const banner = ensureBanner();
    if (!banner) return;
    const msg = document.getElementById('sw-offline-msg') || banner.querySelector('span:last-child');
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    const l = (window.Lang && window.Lang.get) ? window.Lang.get() : 'tr';

    if (!isOnline) {
      if (msg) {
        msg.textContent = l === 'tr'
          ? '📶 Çevrimdışı Mod — Kayıtlı wiki sayfaları ve bölümler önbellekten kesintisiz sunuluyor.'
          : '📶 Offline Mode — Browsing cached wiki pages and chapters.';
      }
      banner.style.display = 'flex';
      banner.style.borderColor = '#d97706';
    } else {
      if (banner.style.display === 'flex') {
        if (msg) {
          msg.textContent = l === 'tr'
            ? '✓ Bağlantı sağlandı — Güncel kütük etkin.'
            : '✓ Connection restored — Online records active.';
        }
        banner.style.borderColor = '#10b981';
        setTimeout(() => {
          banner.style.display = 'none';
          banner.style.borderColor = '#d97706';
        }, 3000);
      }
    }
  }

  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  document.addEventListener('langchange', () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) update();
  });

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', update);
    } else {
      update();
    }
  }
}

/* Görsel kaynağı doğrulaması: yalnızca depo yolu, http(s) veya data:image/png|jpeg|webp|gif.
   javascript: gibi şemalar ve protokol-göreli (//) adresler boş döner. */
const IMG_OK = /^(data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+|(?!\/\/)(?![a-z][a-z0-9+.-]*:)[^\s"'<>]+|https?:\/\/[^\s"'<>]+)$/i;
function safeImg(src) {
  src = String(src || '').trim();
  return src && IMG_OK.test(src) ? src : '';
}

/* -- Görsel optimizasyonu: WebP + srcset -----------------------------
   assets/images/manifest.json'u scripts/optimize-images.py (ve GitHub
   Action'ı) üretir: "orijinal yol → WebP + küçük boyutlar".
   • JSON'daki yollar DEĞİŞMEZ (.png/.jpg kalır). Manifestte karşılığı varsa
     WebP + srcset kullanılır; yoksa orijinal gösterilir → hiçbir görsel kırılmaz.
   • Manifest loadData ile birlikte beklenir; sayfa render'ı başladığında hazırdır.
   • WebP dosyası herhangi bir nedenle yüklenemezse orijinale düşülür.
   Kullanım (HTML şablonunda):  <img ${Wiki.imgAttrs(src, '(max-width:600px) 90vw, 320px')} alt="…">
   imgAttrs; src, srcset, sizes, loading="lazy" ve decoding="async" üretir.
   { eager: true } → sayfanın en üstündeki görsel için lazy'yi kapatır. */
const Img = (() => {
  let map = null;
  let ready = Promise.resolve();
  try {
    ready = fetchJSON(BASE_PATH + 'assets/images/manifest.json', 6000)
      .then(m => { map = (m && m.images) || null; }, () => { map = null; });
  } catch (e) {}

  function entry(src) {
    if (!map) return null;
    const s = String(src || '').trim();
    if (map[s]) return map[s];
    try { const d = decodeURI(s); if (map[d]) return map[d]; } catch (e) {}
    return null;
  }
  function url(src) { const e = entry(src); return e ? e.u : src; }

  function attrs(src, sizes, opts) {
    opts = opts || {};
    const raw = safeImg(src);
    if (!raw) return '';
    const local = !/^(data:|https?:)/i.test(raw);
    const pre = local ? (opts.base || '') : '';
    const e = local ? entry(raw) : null;
    let a = 'src="' + esc(pre + (e ? e.u : raw)) + '"';
    if (e) {
      if (e.s && e.s.length) {
        const parts = e.s.map(v => encodeURI(pre + v[1]) + ' ' + v[0] + 'w');
        parts.push(encodeURI(pre + e.u) + ' ' + e.w + 'w');
        a += ' srcset="' + esc(parts.join(', ')) + '" sizes="' + esc(sizes || '100vw') + '"';
      }
      a += ' data-orig="' + esc(pre + raw) + '"';
    }
    return a + (opts.eager ? ' decoding="async"' : ' loading="lazy" decoding="async"');
  }

  /* WebP açılmazsa orijinale dön (bir kez); orijinal de açılmazsa sayfanın
     kendi onerror işleyicisi çalışır. */
  window.addEventListener('error', ev => {
    const im = ev.target;
    if (!im || im.tagName !== 'IMG' || !im.dataset || !im.dataset.orig || im.dataset.fb) return;
    im.dataset.fb = '1';
    im.removeAttribute('srcset'); im.removeAttribute('sizes');
    im.src = im.dataset.orig;
    ev.stopImmediatePropagation();
  }, true);

  return { ready, url, attrs };
})();

/* ── Tanrı sembol görseli ─────────────────────────────────────
   tanrilar.html (yuvarlak düğümler) ve tanri-detay.html (amblem +
   karşı kutup kartı) aynı görseli buradan alır; böylece iki sayfa
   hiçbir zaman birbirinden ayrışmaz.

   Kaynak sırası:
     1) lore.json → gods[].image   (yönetim panelinden belirlenir;
        depo yolu veya taslak olarak yüklenmiş data: URL)
     2) assets/images/gods/<id>.png
     3) assets/images/gods/<id>.jpg
   Hiçbiri yüklenemezse <img> kaldırılır ve sayfadaki baş harf rozeti
   görünür kalır. */
const GOD_IMG_DIR = 'assets/images/gods/';
function godImgSources(g) {
  const out = [];
  if (!g) return out;
  const own = safeImg(g.image);
  if (own) out.push(own);
  if (g.id && /^[a-z0-9_-]+$/i.test(g.id)) {
    ['png', 'jpg'].forEach(ext => out.push(GOD_IMG_DIR + g.id + '.' + ext));
  }
  return out.filter((v, i, a) => a.indexOf(v) === i);
}
function godImgHTML(g) {
  const list = godImgSources(g);
  if (!list.length) return '';
  return '<img class="god-img" ' + Img.attrs(list[0], '240px') + ' data-alt="' +
    esc(JSON.stringify(list.slice(1))) + '" alt="">';
}
/* godImgHTML ile üretilmiş görselleri bağlar: yüklenemezse sıradaki
   kaynağı dener, hepsi biterse görseli kaldırır. Aynı kapsayıcıda
   tekrar çağrılması güvenlidir. */
function wireGodImgs(root) {
  (root || document).querySelectorAll('img.god-img').forEach(img => {
    if (img.dataset.wired) return;
    img.dataset.wired = '1';
    const next = () => {
      let rest = [];
      try { rest = JSON.parse(img.dataset.alt || '[]'); } catch (e) {}
      if (!rest.length) { img.remove(); return; }
      img.dataset.alt = JSON.stringify(rest.slice(1));
      img.removeAttribute('srcset'); img.src = Img.url(rest[0]);
    };
    img.addEventListener('error', next);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) next();
  });
}

/* ── KİTAP METNİ (okuma sayfası + admin önizlemesi ortak motoru) ─────
   Bölüm metni küçük, güvenli bir Markdown alt kümesiyle saklanır:

     **kalın**   *italik*   ***kalın italik***
     ## Başlık   ### Alt başlık
     > alıntı (ardışık > satırları tek blok; boş ">" satırı paragraf ayırır)
     ---         sahne ayracı (* * * da olur)
     ![Alt yazı](img:g1 "boyut=orta hiza=sag")   görsel (boyut: kucuk|orta|tam,
                                                  hiza: sol|orta|sag)
     [Erthan](wiki:character:erthan)             Wiki köprüsü (kalın + yeni sekme)
     [metin](https://…)                          dış bağlantı (yeni sekme)
     \*  \[  \]  \\                              kaçış (harfi olduğu gibi yazar)

   Metin ASLA ham HTML olarak yorumlanmaz: her şey önce kaçışlanır, yalnızca
   bu motorun ürettiği etiketler çıkar. Bozuk/eşleşmeyen işaretler düz metin
   kalır; render() hiçbir girdide hata fırlatmaz. */
const Book = (() => {
  const LINK_TYPES = {
    character: { label: 'Karakter', href: id => R.href('karakter', id) },
    god:       { label: 'Tanrı',    href: id => R.href('tanri', id) },
    house:     { label: 'Hane',     href: id => R.href('hane', id) },
    kingdom:   { label: 'Devlet',   href: id => R.href('devlet', id) },
    place:     { label: 'Şehir / Eyalet', href: id => R.href('eyalet', id) }
  };
  const ID_OK = /^[A-Za-z0-9_-]+$/;
  const ESCAPABLE = '*[]\\>#!-';

  function slug(str) {
    const map = { 'ı': 'i', 'İ': 'i', 'ş': 's', 'Ş': 's', 'ğ': 'g', 'Ğ': 'g', 'ü': 'u', 'Ü': 'u', 'ö': 'o', 'Ö': 'o', 'ç': 'c', 'Ç': 'c' };
    return String(str || '').replace(/[ıİşŞğĞüÜöÖçÇ]/g, m => map[m])
      .toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').substring(0, 60);
  }

  function linkHref(type, id) {
    const t = LINK_TYPES[type];
    if (!t || !ID_OK.test(String(id || ''))) return '';
    return BASE_PATH + t.href(id);
  }

  /* ── satır içi ── */
  function findClose(s, from, k) {
    if (from >= s.length || s[from] === ' ' || s[from] === '\n') return -1;
    let j = from;
    while (j < s.length) {
      const c = s[j];
      if (c === '\\' && ESCAPABLE.indexOf(s[j + 1]) >= 0) { j += 2; continue; }
      if (c === '*') {
        let r = 1; while (s[j + r] === '*') r++;
        if (r === k && j > from && s[j - 1] !== ' ') return j;
        j += r; continue;
      }
      j++;
    }
    return -1;
  }
  function matchLink(s, i) {
    const n = s.length; let j = i + 1;
    while (j < n) {
      const c = s[j];
      if (c === '\\') { j += 2; continue; }
      if (c === '[') return null;
      if (c === ']') break;
      j++;
    }
    if (j >= n || s[j + 1] !== '(') return null;
    const close = s.indexOf(')', j + 2);
    if (close < 0) return null;
    const href = s.slice(j + 2, close);
    if (!href || /\s/.test(href)) return null;
    return { label: s.slice(i + 1, j), href: href, end: close + 1 };
  }
  function renderLink(m, depth) {
    const inner = inl(m.label, depth + 1);
    const w = /^wiki:([a-z]+):([A-Za-z0-9_-]+)$/.exec(m.href);
    if (w && LINK_TYPES[w[1]]) {
      const u = linkHref(w[1], w[2]);
      if (u) return '<a class="bk-wl" data-wt="' + w[1] + '" data-wi="' + esc(w[2]) + '" href="' + esc(u) +
        '" target="_blank" rel="noopener noreferrer"><strong>' + inner + '</strong></a>';
    }
    if (/^https?:\/\/[^\s"'<>]+$/i.test(m.href)) {
      return '<a class="bk-ext" href="' + esc(m.href) + '" target="_blank" rel="noopener noreferrer nofollow">' + inner + '</a>';
    }
    return inner;
  }
  function inl(s, depth) {
    depth = depth || 0;
    if (depth > 6) return esc(s);
    let out = '', i = 0; const n = s.length;
    while (i < n) {
      const ch = s[i];
      if (ch === '\\' && i + 1 < n && ESCAPABLE.indexOf(s[i + 1]) >= 0) { out += esc(s[i + 1]); i += 2; continue; }
      if (ch === '[') {
        const m = matchLink(s, i);
        if (m) { out += renderLink(m, depth); i = m.end; continue; }
      }
      if (ch === '*') {
        let run = 1; while (s[i + run] === '*') run++;
        if (run > 3) { out += '*'.repeat(run); i += run; continue; }
        const close = findClose(s, i + run, run);
        if (close > 0 && s.slice(i + run, close).trim()) {
          const inner = inl(s.slice(i + run, close), depth + 1);
          out += run === 1 ? '<em>' + inner + '</em>' : run === 2 ? '<strong>' + inner + '</strong>' : '<strong><em>' + inner + '</em></strong>';
          i = close + run; continue;
        }
        out += '*'.repeat(run); i += run; continue;
      }
      out += esc(ch); i++;
    }
    return out;
  }
  function stripInline(s) {
    return String(s || '').replace(/\[([^\]]*)\]\([^)\s]*\)/g, '$1').replace(/\\([*\[\]\\>#!-])/g, '$1').replace(/\*+/g, '');
  }

  /* ── bloklar ── */
  function figure(alt, src, title, images) {
    let url = '';
    const km = /^img:([A-Za-z0-9_-]+)$/.exec(src);
    url = safeImg(km ? (images || {})[km[1]] : src);
    if (!url) return '<div class="bk-missing" role="note">Görsel bulunamadı</div>';
    const rawUrl = url, rel = !/^(data:|https?:)/i.test(url);
    const size = (/boyut=(kucuk|orta|tam)/.exec(title || '') || [])[1] || 'orta';
    const al = (/hiza=(sol|orta|sag)/.exec(title || '') || [])[1] || 'orta';
    return '<figure class="bk-fig bk-s-' + size + ' bk-a-' + al + '"><img ' +
      Img.attrs(rawUrl, '(max-width:760px) 100vw, 760px', { base: rel ? BASE_PATH : '' }) + ' alt="' +
      esc(stripInline(alt)) + '">' +
      (String(alt).trim() ? '<figcaption>' + inl(alt) + '</figcaption>' : '') + '</figure>';
  }

  function renderBlocks(md, images) {
    const lines = md.replace(/\r\n?/g, '\n').split('\n');
    const html = []; let para = [];
    const flush = () => {
      if (para.length) { html.push('<p>' + para.map(l => inl(l.trim())).join('<br>') + '</p>'); para = []; }
    };
    for (let i = 0; i < lines.length; i++) {
      const t = lines[i].trim();
      if (!t) { flush(); continue; }
      if (t.charAt(0) === '>') {
        flush();
        const ps = []; let cur = [];
        while (i < lines.length && lines[i].trim().charAt(0) === '>') {
          const c = lines[i].trim().replace(/^>\s?/, '').trim();
          if (!c) { if (cur.length) { ps.push(cur); cur = []; } } else cur.push(c);
          i++;
        }
        i--; if (cur.length) ps.push(cur);
        html.push('<blockquote class="bk-quote">' + ps.map(p => '<p>' + p.map(l => inl(l)).join('<br>') + '</p>').join('') + '</blockquote>');
        continue;
      }
      let m;
      if ((m = /^(#{2,3})\s+(.+)$/.exec(t))) { flush(); const lv = m[1].length; html.push('<h' + lv + ' class="bk-h' + lv + '">' + inl(m[2]) + '</h' + lv + '>'); continue; }
      if (/^(-{3,}|(\*\s*){3,})$/.test(t)) { flush(); html.push('<hr class="bk-break">'); continue; }
      if ((m = /^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)$/.exec(t))) { flush(); html.push(figure(m[1], m[2], m[3], images)); continue; }
      para.push(lines[i]);
    }
    flush();
    return html.join('\n');
  }

  function render(md, opts) {
    try { return renderBlocks(String(md || ''), (opts && opts.images) || {}); }
    catch (e) {
      console.warn('Kitap metni işlenemedi:', e);
      return '<p>' + esc(String(md || '')).replace(/\n{2,}/g, '</p><p>') + '</p>';
    }
  }

  /* ── ölçüler ── */
  function plain(md) {
    return String(md || '').replace(/^!\[[^\]]*\]\([^)]*\)\s*$/gm, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/^>\s?/gm, '').replace(/^#{2,3}\s+/gm, '').replace(/\\([*\[\]\\>#!-])/g, '$1').replace(/\*+/g, '');
  }
  function words(md) { const m = plain(md).match(/[\p{L}\p{N}]+/gu); return m ? m.length : 0; }
  function minutes(md) { return Math.max(1, Math.round(words(md) / 200)); }

  /* ── Wiki dizini (köprü seçici, otomatik öneri, kırık bağlantı denetimi) ── */
  const TITLE_WORDS = ['İmparator', 'İmparatoriçe', 'Melik', 'Kral', 'Kraliçe', 'Prens', 'Prenses', 'Lord', 'Lady', 'Vali',
    'Kağan', 'Han', 'Hanım', 'Bey', 'Kont', 'Dük', 'Şövalye', 'Komutan', 'General', 'Rahip', 'Başrahip', 'Kâhin', 'Usta', 'Genç', 'Yaşlı'];
  const tr = o => (o && (o.tr || o.en)) || '';

  function variantsOf(name) {
    const out = [];
    String(name || '').split('/').forEach(part => {
      let p = part.trim().replace(/^[IVXL]+\.\s*/, '');
      const paren = /\(([^)]+)\)/.exec(p);
      const base = p.replace(/\s*\([^)]*\)/g, '').trim();
      if (base) out.push(base);
      if (paren && !/[.=]|---/.test(paren[1]) && paren[1].trim().split(/\s+/).length <= 3) out.push(paren[1].trim());
    });
    return out;
  }

  async function buildIndex() {
    const idx = [];
    const add = (type, id, name, sub, names) => {
      if (!id || !name) return;
      idx.push({ type: type, id: String(id), name: name, sub: sub || '', names: names });
    };
    const safe = async (file, fn) => { try { fn(await loadData(file)); } catch (e) { console.warn('Wiki dizini:', file, e && e.message); } };

    await safe('characters.json', d => {
      const list = d.characters || [];
      const tokCount = {};
      list.forEach(c => variantsOf(tr(c.name)).forEach(v => v.split(/\s+/).forEach(t => { tokCount[t] = (tokCount[t] || 0) + 1; })));
      list.forEach(c => {
        const names = [];
        variantsOf(tr(c.name)).forEach(v => {
          names.push(v);
          const toks = v.split(/\s+/);
          if (toks.length > 1) toks.forEach(t => {
            if (t.length >= 4 && tokCount[t] < 3 && TITLE_WORDS.indexOf(t) < 0 && /^\p{Lu}/u.test(t)) names.push(t);
          });
        });
        add('character', c.id, tr(c.name), tr(c.house), names);
      });
    });
    await safe('lore.json', d => (d.gods || []).forEach(g => {
      const names = [g.trueName, tr(g.epithet)].filter(Boolean);
      add('god', g.id, (tr(g.epithet) ? tr(g.epithet) + ' — ' : '') + (g.trueName || ''), 'Tanrı', names);
    }));
    await safe('houses.json', d => houseGroups(d).forEach(p => (p.houses || []).forEach(h =>
      add('house', h.id, h.name, p.id ? tr(p.name) : 'Hane', variantsOf(h.name)))));
    await safe('kingdoms.json', d => (d.kingdoms || []).forEach(k => {
      const nm = tr(k.name), names = variantsOf(nm);
      const first = nm.split(/\s+/)[0];
      if (first && first.length >= 5 && first !== nm) names.push(first);
      add('kingdom', k.id, nm, 'Devlet', names);
    }));
    await safe('geography.json', d => (d.provinces || []).forEach(p => {
      const pid = slug(p.name);
      if (!pid) return;
      add('place', pid, p.name, 'Eyalet', variantsOf(p.name));
      String(p.cities || '').split(/[,;]/).forEach(c => {
        const cn = c.replace(/\s*\([^)]*\)/g, '').replace(/---.*$/, '').trim();
        if (cn.length >= 3 && cn.split(/\s+/).length <= 3) add('place', pid, cn, 'Şehir · ' + p.name.replace(/\s*\([^)]*\)/, ''), [cn]);
      });
    }));
    return idx;
  }

  /* Korunan aralıklar: mevcut köprüler, görsel satırları, başlıklar, kaçışlar */
  function mask(md) {
    const a = md.split('');
    const cover = (re) => { let m; while ((m = re.exec(md))) for (let k = m.index; k < m.index + m[0].length; k++) a[k] = '\u0000'; };
    cover(/\[[^\]\n]*\]\([^)\s\n]*\)/g);
    cover(/^!\[[^\n]*$/gm);
    cover(/^#{2,3}[^\n]*$/gm);
    cover(/\\[*\[\]\\>#!-]/g);
    return a.join('');
  }
  const LETTER = /[\p{L}\p{N}]/u;
  function occurrences(md, variant, taken, masked) {
    masked = masked || mask(md);
    const res = []; let from = 0;
    while (true) {
      const p = masked.indexOf(variant, from);
      if (p < 0) break;
      from = p + 1;
      const before = p > 0 ? masked[p - 1] : '', after = masked[p + variant.length] || '';
      if ((before && LETTER.test(before)) || (after && LETTER.test(after))) continue;
      let clash = false;
      if (taken) for (let k = p; k < p + variant.length; k++) if (taken[k]) { clash = true; break; }
      if (!clash) res.push(p);
    }
    return res;
  }

  /* Metinde geçen, henüz bağlanmamış Wiki adlarını bulur */
  function suggest(md, index) {
    md = String(md || '');
    const map = new Map();
    index.forEach(e => (e.names || []).forEach(v => {
      v = String(v || '').trim();
      if (v.length < 3) return;
      if (!map.has(v)) map.set(v, []);
      const arr = map.get(v);
      if (!arr.some(x => x.type === e.type && x.id === e.id)) arr.push(e);
    }));
    const taken = new Array(md.length).fill(false);
    const masked = mask(md);
    const found = [];
    Array.from(map.keys()).sort((a, b) => b.length - a.length).forEach(v => {
      const occ = occurrences(md, v, taken, masked);
      if (!occ.length) return;
      occ.forEach(p => { for (let k = p; k < p + v.length; k++) taken[k] = true; });
      const cands = map.get(v).map(e => ({ type: e.type, id: e.id, name: e.name, sub: e.sub }));
      found.push({ text: v, count: occ.length, cands: cands, ambiguous: cands.length > 1 });
    });
    return found.sort((a, b) => b.count - a.count || a.text.localeCompare(b.text, 'tr'));
  }

  /* picks: [{ text, type, id, all }] — all=false ise yalnızca ilk geçtiği yer bağlanır */
  function applyLinks(md, picks) {
    md = String(md || '');
    const taken = new Array(md.length).fill(false);
    const masked = mask(md);
    const edits = [];
    picks.slice().sort((a, b) => b.text.length - a.text.length).forEach(pk => {
      if (!LINK_TYPES[pk.type] || !ID_OK.test(pk.id)) return;
      let occ = occurrences(md, pk.text, taken, masked);
      if (!pk.all) occ = occ.slice(0, 1);
      occ.forEach(p => {
        for (let k = p; k < p + pk.text.length; k++) taken[k] = true;
        edits.push({ p: p, len: pk.text.length, rep: '[' + pk.text + '](wiki:' + pk.type + ':' + pk.id + ')' });
      });
    });
    edits.sort((a, b) => b.p - a.p).forEach(e => { md = md.slice(0, e.p) + e.rep + md.slice(e.p + e.len); });
    return md;
  }

  function findLinks(md) {
    const out = [], re = /\[([^\]\n]*)\]\(wiki:([a-z]+):([A-Za-z0-9_-]+)\)/g; let m;
    while ((m = re.exec(String(md || '')))) out.push({ label: m[1], type: m[2], id: m[3] });
    return out;
  }

  return { LINK_TYPES, TITLE_WORDS, slug, linkHref, render, plain, words, minutes, buildIndex, suggest, applyLinks, findLinks, stripInline };
})();

/* ── ETİKET (TAGS) SİSTEMİ ───────────────────────────────────────
   Karakter / hane / krallık / tanrı verilerinde ortak "tags"
   dizisini besleyen sabit havuz. Tema temelli, kişi/hane/krallık
   arası anlatısal ortaklıkları yakalar (group/tier/status'un
   yakalamadığı boyut). Yeni sayfalarda da aynı havuzu kullanmak
   için buradan (Wiki.Tags) tüketilir. */
const TAG_DEFS = [
  { id: 'savas',              tr: 'Savaş',                   en: 'War' },
  { id: 'din',                tr: 'Din & İnanç',             en: 'Religion & Faith' },
  { id: 'ihanet',             tr: 'İhanet',                  en: 'Betrayal' },
  { id: 'ask',                tr: 'Aşk',                     en: 'Romance' },
  { id: 'suikast-casusluk',   tr: 'Suikast & Casusluk',      en: 'Assassination & Espionage' },
  { id: 'saray-entrikasi',    tr: 'Saray Entrikası',         en: 'Court Intrigue' },
  { id: 'isyan',              tr: 'İsyan',                   en: 'Rebellion' },
  { id: 'surgun',             tr: 'Sürgün',                  en: 'Exile' },
  { id: 'miras-veraset',      tr: 'Miras & Veraset',         en: 'Legacy & Succession' },
  { id: 'ittifak-diplomasi',  tr: 'İttifak & Diplomasi',     en: 'Alliance & Diplomacy' },
  { id: 'ticaret',            tr: 'Ticaret',                 en: 'Trade' },
  { id: 'buyu-mit',           tr: 'Büyü & Mit',              en: 'Magic & Myth' },
  { id: 'sinir-bolgesi',      tr: 'Sınır Bölgesi',           en: 'Borderland' }
];
const Tags = (function () {
  function label(id, l) {
    const d = TAG_DEFS.find(x => x.id === id);
    if (!d) return id;
    return (l === 'tr' ? d.tr : d.en) || d.tr;
  }
  /* Çip barı üretir. activeSet: Set<string>. onToggle(id) tıklamada çağrılır.
     onlyPresent: yalnızca verilen id listesinde en az bir kez geçen etiketleri göster. */
  function chipsHTML(activeSet, l, onlyPresentIds) {
    let defs = TAG_DEFS;
    if (onlyPresentIds) {
      const present = new Set(onlyPresentIds);
      defs = TAG_DEFS.filter(d => present.has(d.id));
    }
    return defs.map(d => `<button class="f-btn tag-chip${activeSet.has(d.id) ? ' on' : ''}" data-tag="${d.id}">${esc(l === 'tr' ? d.tr : d.en)}</button>`).join('');
  }
  /* OR mantığı: activeSet boşsa herkes geçer; doluysa itemTags ile en az 1 kesişim gerekir. */
  function matches(itemTags, activeSet) {
    if (!activeSet || activeSet.size === 0) return true;
    if (!itemTags || !itemTags.length) return false;
    for (let i = 0; i < itemTags.length; i++) if (activeSet.has(itemTags[i])) return true;
    return false;
  }
  return { defs: TAG_DEFS, label, chipsHTML, matches };
})();


/* ── 15. ZENGİN METİN & MAKALE AYRIŞTIRICI (Rich Text & Article Renderer) ── */
function renderRichText(text) {
  if (!text) return "";
  var str = String(text).trim();
  if (!str) return "";
  if (typeof window !== "undefined" && window.SWRich && window.SWRich.isHtml(str)) return window.SWRich.render(str);
  if (typeof window !== "undefined" && window.ArticleEditor && typeof window.ArticleEditor.renderMarkdown === "function") {
    return window.ArticleEditor.renderMarkdown(str);
  }
  var h = esc(str);
  h = h.replace(/^#### (.*?)$/gm, "<h4 class=\"art-subhead-sm\">◈ $1</h4>");
  h = h.replace(/^### (.*?)$/gm, "<h3 class=\"art-sec-subhead\"><span>✦</span> $1</h3>");
  h = h.replace(/^## (.*?)$/gm, "<h2 class=\"art-sec-head\"><span>👑</span> $1</h2>");
  h = h.replace(/^# (.*?)$/gm, "<h1 class=\"art-title\"><span>⚜️</span> $1</h1>");
  h = h.replace(/^> \*\*Divan Başvakanüvisi Şerhi:\*\*\s*\n((?:> .*?\n?)+)/gm, function(m, c) {
    return "<div class=\"art-callout\"><div class=\"art-callout-head\"><span>📜</span> <strong>" + (__swEn() ? "Commentary of the Chief Chronicler of the Divan" : "Divan Başvakanüvisi Şerhi") + "</strong></div><div class=\"art-callout-body\">" + c.replace(/^> /gm, "") + "</div></div>";
  });
  h = h.replace(/^> \[\!LEAD\]\s*\n((?:> .*?\n?)+)/gm, function(m, c) {
    var cl = c.replace(/^> /gm, "").trim();
    return "<div class=\"art-lead-box\"><p class=\"art-lead\"><span class=\"art-dropcap\">" + cl.charAt(0) + "</span>" + cl.slice(1) + "</p></div>";
  });
  h = h.replace(/^> \[\!NOTE\]\s*\n((?:> .*?\n?)+)/gm, function(m, c) {
    return "<div class=\"art-note\"><div class=\"art-note-head\"><span>💡</span> <strong>Evren Notu</strong></div><div class=\"art-note-body\">" + c.replace(/^> /gm, "").trim() + "</div></div>";
  });
  h = h.replace(/^> \[\!WARNING\]\s*\n((?:> .*?\n?)+)/gm, function(m, c) {
    return "<div class=\"art-warning\"><div class=\"art-warning-head\"><span>⚠️</span> <strong>Yasak İlim</strong></div><div class=\"art-warning-body\">" + c.replace(/^> /gm, "").trim() + "</div></div>";
  });
  h = h.replace(/^> \[\!LAW\]\s*\n((?:> .*?\n?)+)/gm, function(m, c) {
    return "<div class=\"art-law\"><div class=\"art-law-head\"><span>⚖️</span> <strong>İmparatorluk Kanun Maddesi</strong></div><div class=\"art-law-body\">" + c.replace(/^> /gm, "").trim() + "</div></div>";
  });
  h = h.replace(/^((?:> .*?\n?)+)/gm, function(m, c) { return "<blockquote class=\"art-quote\">" + c.replace(/^> /gm, "") + "</blockquote>"; });
  h = h.replace(/^---$/gm, "<div class=\"art-hr-wrap\"><hr class=\"art-hr\"><span class=\"art-hr-crest\">❖</span></div>");
  h = h.replace(/\*\*\*([^\s\n](?:(?!\*\*\*).)*?[^\s\n]|[^\s*\n])\*\*\*/g, "<strong><em>$1</em></strong>");
  h = h.replace(/\*\*([^\s\n](?:(?!\*\*).)*?[^\s\n]|[^\s*\n])\*\*/g, "<strong>$1</strong>");
  h = h.replace(/(^|[^*])\*([^\s*\n](?:[^*\n]*?[^\s*\n])?)\*(?=[^*]|$)/g, "$1<em>$2</em>");
  h = h.replace(/(^|[^*])\*([^\s*\n](?:[^*\n]*?[^\s*\n])?)\*(?=[^*]|$)/g, "$1<em>$2</em>");
  h = h.replace(/~~(.*?)~~/g, "<del>$1</del>");
  h = h.replace(/`([^`]+)`/g, "<code class=\"art-code\">$1</code>");
  h = h.replace(/&lt;u&gt;(.*?)&lt;\/u&gt;/g, "<u>$1</u>");
  h = h.replace(/&lt;mark class=\"gold\"&gt;(.*?)&lt;\/mark&gt;/g, "<mark class=\"art-mark-gold\">$1</mark>");
  h = h.replace(/&lt;span class=\"blood\"&gt;(.*?)&lt;\/span&gt;/g, "<span class=\"art-mark-blood\">$1</span>");
  h = h.replace(/&lt;span class=\"small-caps\"&gt;(.*?)&lt;\/span&gt;/g, "<span class=\"art-small-caps\">$1</span>");
  h = h.replace(/\[(.*?)\]\((.*?)\)/g, function(m, l, u) { return "<a href=\"" + esc(u) + "\" class=\"art-link bk-wl\" target=\"_blank\"><strong>" + l + "</strong></a>"; });
  h = h.replace(/^((?:- \*\*.*?\n?)+)/gm, function(m, c) { return "<ul class=\"art-meta-list\">" + c.trim().split("\n").map(function(l) { return "<li>" + l.replace(/^- /, "") + "</li>"; }).join("") + "</ul>"; });
  h = h.replace(/^((?:- .*?\n?)+)/gm, function(m, c) { return "<ul class=\"art-list\">" + c.trim().split("\n").map(function(l) { return "<li>" + l.replace(/^- /, "") + "</li>"; }).join("") + "</ul>"; });
  h = h.replace(/^((?:\d+\. .*?\n?)+)/gm, function(m, c) { return "<ol class=\"art-num-list\">" + c.trim().split("\n").map(function(l) { return "<li>" + l.replace(/^\d+\. /, "") + "</li>"; }).join("") + "</ol>"; });
  var ps = h.split(/\n{2,}/);
  return ps.map(function(p) {
    p = p.trim();
    if (!p) return "";
    if (/^<(h[1-4]|blockquote|div|ul|ol|figure|table)/.test(p)) return p;
    return "<p class=\"art-p\">" + p.replace(/\n/g, "<br>") + "</p>";
  }).join("\n");
}
/* ── 12. HIZLI ÖNİZLEME ÇEKMECESİ (Wiki.Preview) ───────────────── */
const Preview = (() => {
  let scrim = null;
  let drawer = null;
  let prevFocus = null;

  function ensureDOM() {
    if (drawer) return;
    scrim = document.createElement('div');
    scrim.className = 'sw-preview-scrim';
    scrim.setAttribute('aria-hidden', 'true');
    scrim.addEventListener('click', close);

    drawer = document.createElement('aside');
    drawer.className = 'sw-preview-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-labelledby', 'sw-pv-title');
    drawer.innerHTML =
      '<div class="sw-pv-head">' +
        '<div><div class="sw-pv-kicker" id="sw-pv-kicker"></div><h2 class="sw-pv-title" id="sw-pv-title"></h2></div>' +
        '<button type="button" class="sw-pv-close" id="sw-pv-close" aria-label="Kapat">×</button>' +
      '</div>' +
      '<div class="sw-pv-body" id="sw-pv-body"></div>' +
      '<div class="sw-pv-foot" id="sw-pv-foot"></div>';

    document.body.appendChild(scrim);
    document.body.appendChild(drawer);

    drawer.querySelector('#sw-pv-close').addEventListener('click', close);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) close();
    });
  }

  function close() {
    if (!drawer || !drawer.classList.contains('open')) return;
    drawer.classList.remove('open');
    scrim.classList.remove('open');
    document.body.style.overflow = '';
    if (prevFocus && typeof prevFocus.focus === 'function') {
      try { prevFocus.focus(); } catch (e) {}
    }
    prevFocus = null;
  }

  async function open(opts) {
    opts = opts || {};
    ensureDOM();
    prevFocus = document.activeElement;

    const l = Lang.get();
    const tt = v => (v && typeof v === 'object') ? (v[l] || v.tr || v.en || '') : (v || '');
    let type = opts.type || 'character';
    let item = opts.item || null;

    if (!item && opts.id) {
      if (type === 'character') {
        const d = await loadData('characters.json').catch(() => null);
        item = d && d.characters && d.characters.find(x => x.id === opts.id);
      } else if (type === 'chapter') {
        const d = await loadData('chapters.json').catch(() => null);
        item = d && d.chapters && d.chapters.find(x => x.id === opts.id || String(x.num) === String(opts.id));
      } else if (type === 'house') {
        const d = await loadData('houses.json').catch(() => null);
        item = d && d.houses && d.houses.find(x => x.id === opts.id);
      }
    }

    if (!item) return;

    const kickerEl = drawer.querySelector('#sw-pv-kicker');
    const titleEl = drawer.querySelector('#sw-pv-title');
    const bodyEl = drawer.querySelector('#sw-pv-body');
    const footEl = drawer.querySelector('#sw-pv-foot');

    let kicker = '';
    let title = '';
    let sub = '';
    let meta = [];
    let quote = '';
    let text = '';
    let pairs = [];
    let fullUrl = opts.url || '';
    let ctaText = l === 'tr' ? 'Tam Sayfayı Aç →' : 'Open Full Page →';

    if (type === 'character') {
      const stMap = {
        alive: l === 'tr' ? 'Hayatta' : 'Alive',
        deceased: l === 'tr' ? 'Vefat' : 'Deceased',
        historical: l === 'tr' ? 'Tarihsel' : 'Historical'
      };
      kicker = [tt(item.house) || (l === 'tr' ? 'Karakter Sicili' : 'Character Registry'), stMap[item.status] || ''].filter(Boolean).join(' · ');
      title = tt(item.name);
      sub = tt(item.role || item.title);
      if (item.born) meta.push((l === 'tr' ? 'Doğum: ' : 'Born: ') + tt(item.born));
      if (item.origin) meta.push(tt(item.origin));
      quote = Lang.html(item.quote);
      text = Lang.html(item.bio || item.shortBio);
      if (item.epitaph) pairs.push([l === 'tr' ? 'Mühürlü Yazıt' : 'Epitaph', tt(item.epitaph)]);
      if (!fullUrl) fullUrl = BASE_PATH + 'karakter-sablon.html?id=' + encodeURIComponent(item.id);
      ctaText = l === 'tr' ? 'Ansiklopedi Maddesini Aç →' : 'Open Article →';
    } else if (type === 'chapter') {
      const words = item.words || 0;
      const mins = words ? Math.max(1, Math.round(words / 220)) : null;
      kicker = (l === 'tr' ? 'Cilt I · ' : 'Vol I · ') + (item.num ? item.num + '. ' + (l === 'tr' ? 'Bölüm' : 'Chapter') : '');
      title = tt(item.title);
      sub = tt(item.subtitle);
      if (item.era) meta.push(tt(item.era));
      if (mins) meta.push(mins + (l === 'tr' ? ' dk okuma' : ' min read'));
      if (item.pov) meta.push('POV: ' + tt(item.pov));
      quote = Lang.html(item.first_line || item.epigraph);
      text = Lang.html(item.synopsis || item.summary || item.desc);
      if (!fullUrl) fullUrl = BASE_PATH + 'oku.html?ch=' + encodeURIComponent(item.id);
      ctaText = l === 'tr' ? 'Okuyucuda Aç →' : 'Read Chapter →';
    } else {
      kicker = tt(item.kicker || (l === 'tr' ? 'Evren Arşivi' : 'Lore Archive'));
      title = tt(item.name || item.title);
      sub = tt(item.motto || item.subtitle);
      text = Lang.html(item.summary || item.desc || item.history);
      ctaText = l === 'tr' ? 'Detayları Gör →' : 'View Details →';
    }

    kickerEl.textContent = kicker;
    titleEl.textContent = title;
    bodyEl.innerHTML =
      (sub ? '<div class="sw-pv-sub">' + esc(sub) + '</div>' : '') +
      (meta.length ? '<div class="sw-pv-meta tabular-nums">' + meta.map(m => '<span>' + esc(m) + '</span>').join('<span aria-hidden="true">·</span>') + '</div>' : '') +
      (quote ? '<blockquote class="sw-pv-quote">“' + SWRich.inline(quote) + '”</blockquote>' : '') +
      (text ? '<div class="sw-pv-text">' + SWRich.para(text, 'sw-pv-text-p') + '</div>' : '') +
      (pairs.length ? '<dl class="sw-pv-dl">' + pairs.map(p => '<div><dt>' + esc(p[0]) + '</dt><dd>' + esc(p[1]) + '</dd></div>').join('') + '</dl>' : '');

    footEl.innerHTML =
      '<button type="button" class="btn-o" style="padding:.55rem 1.1rem;font-size:.82rem;" id="sw-pv-dismiss">' + (l === 'tr' ? 'Kapat' : 'Close') + '</button>' +
      (fullUrl ? '<a class="btn-g" style="padding:.55rem 1.25rem;font-size:.82rem;" href="' + esc(fullUrl) + '">' + esc(ctaText) + '</a>' : '');

    footEl.querySelector('#sw-pv-dismiss').addEventListener('click', close);

    document.body.style.overflow = 'hidden';
    scrim.classList.add('open');
    drawer.classList.add('open');
    drawer.querySelector('#sw-pv-close').focus();
  }

  return { open, close };
})();

/* ── 13. OTOMATİK ÇAPRAZ KÖPRÜLEYİCİ (Wiki.autoLink) ──────────────── */
const AutoLink = (() => {
  let cachedLang = null;
  let cachedEntries = null;
  let building = null;

  const lc = x => String(x || '').toLocaleLowerCase('tr');
  const norm = x => lc(x).replace(/[\u2018\u2019\u02BC\u00B4`]/g, "'");
  function normSafe(text) {
    const n = norm(text);
    if (n.length === text.length) return n;
    return text.replace(/[\s\S]/g, c => { const l = norm(c); return l.length === 1 ? l : c; });
  }
  const WORD = /[\p{L}\p{N}]/u;

  async function ensureDict() {
    const l = Lang.get() === 'en' ? 'en' : 'tr';
    if (cachedEntries && cachedLang === l) return cachedEntries;
    if (building && cachedLang === l) return building;
    cachedLang = l;
    building = (async () => {
      const safe = f => loadData(f).catch(() => null);
      const [charD, loreD, geoD, houseD, kingD] = await Promise.all([
        safe('characters.json'),
        safe('lore.json'),
        safe('geography.json'),
        safe('houses.json'),
        safe('kingdoms.json')
      ]);
      const map = Object.create(null);
      const add = (key, href, uid) => {
        const k = norm(String(key || '').trim());
        if (k.length < 4) return;
        if (!map[k]) map[k] = { key: k, href: BASE_PATH + href, uid: uid || (href + ':' + k) };
      };
      const tt = o => (o && typeof o === 'object') ? (o[l] || o.tr || o.en || '') : (o || '');

      /* 1. Tanrılar */
      ((loreD && loreD.gods) || []).forEach(g => {
        if (g.trueName) add(g.trueName, R.href('tanri', g.id), 'tanri:' + g.id);
      });

      /* 2. Eyaletler */
      ((geoD && geoD.provinces) || []).forEach(p => {
        const nm = tt(p.name).replace(/\s*\([^)]*\)/g, '').trim();
        if (nm) add(nm, R.href('eyalet', p.id), 'eyalet:' + p.id);
      });

      /* 3. Devletler */
      ((kingD && kingD.kingdoms) || []).forEach(k => {
        const nm = tt(k.name).replace(/\s*\([^)]*\)/g, '').trim();
        if (nm) add(nm, R.href('devlet', k.id), 'devlet:' + k.id);
      });

      /* 4. Karakterler (tam ad + güvenli tekil hükümdar/kısa adlar) */
      const shortCounts = Object.create(null);
      const chars = (charD && charD.characters) || [];
      chars.forEach(c => {
        const nm = tt(c.name);
        if (!nm) return;
        nm.split('/').forEach(part => {
          const base = part.replace(/\s*\([^)]*\)/g, '').trim();
          const first = base.replace(/^[IVXL]+\.\s*/, '').split(/\s+/)[0];
          if (first && first.length >= 5) shortCounts[norm(first)] = (shortCounts[norm(first)] || 0) + 1;
        });
      });
      chars.forEach(c => {
        const nm = tt(c.name);
        if (!nm) return;
        const href = R.href('karakter', c.id);
        nm.split('/').forEach(part => {
          const base = part.replace(/\s*\([^)]*\)/g, '').trim();
          if (base) add(base, href, 'karakter:' + c.id);
          const clean = base.replace(/\s+Stallhart$/i, '').trim();
          if (clean && clean !== base && clean.length >= 5) add(clean, href, 'karakter:' + c.id);
        });
      });
      /* Kısa adları yalnız çakışmıyorsa ekle */
      ['Zeandor', 'Amadon', 'Imloth', 'Garnor', 'Scifella', 'Mazurekt', 'Reanloth', 'Lunrye', 'Elron', 'Rones Alvro', 'Leno Kridas', 'Celios Selya', 'Olinder Albea', 'Aertas Sınglew', 'Rean Certfa', 'Ralhe Hedon', 'Serme Onneva', 'Ertler Serbam', 'Hiles Vizelar', 'Erthan'].forEach(n => {
        const hit = chars.find(c => {
          const tnm = tt(c.name);
          return tnm === n || tnm.startsWith(n + ' ') || tnm.includes(n + ' Stallhart');
        });
        if (hit) add(n, R.href('karakter', hit.id), 'karakter:' + hit.id);
      });

      /* 5. Haneler */
      ((houseD && houseD.provinces) || []).forEach(p => (p.houses || []).forEach(h => {
        if (!h.name) return;
        const href = R.href('hane', h.id);
        add(h.name + ' Hanesi', href, 'hane:' + h.id);
        add(h.name + ' Hanedanı', href, 'hane:' + h.id);
        add('House ' + h.name, href, 'hane:' + h.id);
      }));

      /* 6. Kanonik Doktrin & Kurum Terimleri */
      const canonTerms = [
        ['Denge Konseyi', 'tanrilar.html', 'doc:council'],
        ['Council of the Even', 'tanrilar.html', 'doc:council'],
        ['Hükümdarlar Külliyatı', 'hukumdarlar.html', 'doc:rulers'],
        ['Rulers Chronicle', 'hukumdarlar.html', 'doc:rulers'],
        ['Altı Ezgi', 'inanc.html#altiezgi', 'doc:hymns'],
        ['Six Hymns', 'inanc.html#altiezgi', 'doc:hymns'],
        ['Evren Atlası', 'inanc.html#eserler', 'doc:atlas'],
        ['Atlas of the Universe', 'inanc.html#eserler', 'doc:atlas'],
        ['Kozmik Kum Saati', 'inanc.html#eserler', 'doc:hourglass'],
        ['Cosmic Hourglass', 'inanc.html#eserler', 'doc:hourglass'],
        ['Mahşer Mekanizması', 'inanc.html#eserler', 'doc:doomsday'],
        ['Doomsday Mechanism', 'inanc.html#eserler', 'doc:doomsday'],
        ['Sessizlik Sorunu', 'inanc.html#sessizlik', 'doc:silence'],
        ['Cezalandırıcı Sessizlik', 'inanc.html#sessizlik', 'doc:silence'],
        ['Punitive Silence', 'inanc.html#sessizlik', 'doc:silence'],
        ['Kutsal Kan Doktrini', 'inanc.html#kutsal-kan', 'doc:holyblood'],
        ['Kutsal Kan', 'inanc.html#kutsal-kan', 'doc:holyblood'],
        ['Holy Blood Doctrine', 'inanc.html#kutsal-kan', 'doc:holyblood'],
        ['İlk Anne Kültü', 'inanc.html#ilk-anne', 'doc:firstmother'],
        ['Cult of the First Mother', 'inanc.html#ilk-anne', 'doc:firstmother'],
        ['Yasak Parşömenler', 'inanc.html#yasak-parsomenler', 'doc:scrolls'],
        ['Forbidden Scrolls', 'inanc.html#yasak-parsomenler', 'doc:scrolls'],
        ['Üçlü Yemin', 'inanc.html#rituel', 'doc:oath'],
        ['Threefold Oath', 'inanc.html#rituel', 'doc:oath'],
        ['Kutsal Hançer', 'inanc.html#rituel', 'doc:dagger'],
        ['Sacred Dagger', 'inanc.html#rituel', 'doc:dagger'],
        ['Kül Cüppeliler', 'inanc.html#engizisyon', 'doc:ash'],
        ['Ash-Robed', 'inanc.html#engizisyon', 'doc:ash'],
        ['Arava Centruion', 'inanc.html#mabed', 'doc:centruion'],
        ['Mabed Eş Başkanlığı', 'hukumdarlar.html#kurumlar', 'doc:copriest'],
        ['Büyük Salgın', 'halklar.html#salgin', 'doc:plague'],
        ['Great Plague', 'halklar.html#salgin', 'doc:plague'],
        ['Toprağa Bağ Fermanı', 'halklar.html#salgin', 'doc:serfdom'],
        ['Soil-Binding Edict', 'halklar.html#salgin', 'doc:serfdom'],
        ['Ateş Kuleleri', 'halklar.html#olcek', 'doc:beacons'],
        ['Defter Makası', 'halklar.html#ekonomi', 'doc:shears'],
        ['Ledger Shears', 'halklar.html#ekonomi', 'doc:shears'],
        ['Lougat', 'halklar.html#ekonomi', 'doc:lougat'],
        ['Altın Kafes', 'hukumdarlar.html#kurumlar', 'doc:cage'],
        ['Golden Cage', 'hukumdarlar.html#kurumlar', 'doc:cage'],
        ['Veraset Yasası', 'hukumdarlar.html#veraset', 'doc:succession'],
        ['Kurultay', 'kurumlar.html#kurultay', 'doc:kurultay'],
        ['İstihbarat Üçgeni', 'kurumlar.html#istihbarat', 'doc:intel'],
        ['Kâtipler Odası', 'kurumlar.html#katipler', 'doc:scribes'],
        ['Ortak Lisan', 'lisan.html', 'doc:tongue'],
        ['Common Tongue', 'lisan.html', 'doc:tongue']
      ];
      canonTerms.forEach(([term, href, uid]) => add(term, href, uid));

      const keys = Object.keys(map).sort((a, b) => b.length - a.length);
      cachedEntries = { map, keys };
      return cachedEntries;
    })();
    return building;
  }

  function isCurrentPage(href) {
    try {
      const curPage = (location.pathname.split('/').pop() || 'index.html').split('?')[0].split('#')[0];
      const tgt = href.replace(BASE_PATH, '').split('?')[0].split('#')[0];
      if (!tgt || tgt === curPage) return true;
      const curRoute = R.current();
      if (curRoute) {
        const curHref = R.href.apply(null, [curRoute.type].concat(curRoute.parts));
        if (href.replace(BASE_PATH, '') === curHref) return true;
      }
    } catch (_) {}
    return false;
  }

  async function run(container, opts) {
    const root = typeof container === 'string' ? document.querySelector(container) : container;
    if (!root) return;
    opts = opts || {};
    const { map, keys } = await ensureDict();
    if (!keys.length) return;

    const seen = Object.create(null);
    const maxLinks = opts.maxLinks || 60;
    let total = 0;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || node.nodeValue.trim().length < 4) return NodeFilter.FILTER_REJECT;
        if (node.parentElement && node.parentElement.closest('a, h1, h2, h3, h4, h5, h6, button, code, pre, script, style, svg, .wk, .wk-autolink, mark, nav, .wp-toc, .wp-infobox, .wp-navbox, .wp-cat-box, .wp-references, th, figcaption')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);

    for (let ni = 0; ni < nodes.length && total < maxLinks; ni++) {
      let cur = nodes[ni];
      while (cur && total < maxLinks) {
        const text = cur.nodeValue;
        if (!text || text.length < 4) break;
        const low = normSafe(text);
        let best = null;
        for (let i = 0; i < keys.length; i++) {
          const k = keys[i];
          if (best && best.at === 0) break;
          let from = 0, idx;
          while ((idx = low.indexOf(k, from)) >= 0) {
            const before = idx === 0 ? ' ' : text[idx - 1];
            const after = idx + k.length >= text.length ? ' ' : text[idx + k.length];
            const firstCh = text[idx];
            if (!WORD.test(before) && !WORD.test(after) && firstCh === firstCh.toLocaleUpperCase('tr')) {
              if (!best || idx < best.at || (idx === best.at && k.length > best.key.length)) {
                best = { key: k, at: idx };
              }
              break;
            }
            from = idx + 1;
          }
        }
        if (!best) break;
        const rec = map[best.key];
        const rest = cur.splitText(best.at);
        const tail = rest.splitText(best.key.length);
        if (seen[rec.uid] || isCurrentPage(rec.href)) {
          cur = tail;
          continue;
        }
        seen[rec.uid] = true;
        const a = document.createElement('a');
        a.className = 'wk-autolink';
        a.href = rec.href;
        a.textContent = rest.nodeValue;
        rest.parentNode.replaceChild(a, rest);
        total++;
        cur = tail;
      }
    }
  }

  document.addEventListener('langchange', () => { cachedEntries = null; building = null; });
  return { run };
})();

function autoLink(container, opts) { return AutoLink.run(container, opts); }

Object.assign(window.Wiki, {
  renderRichText,
  LivePatches,
  Lang, Theme, FontSize, ParchmentAtmosphere, loadData, Store, Search, Fuzzy, Tooltip, Bookmarks, ReadTracker, Book, houseGroups,
  initWiki, injectNav, groupClass, esc, safeImg, godImgHTML, wireGodImgs, godImgSources,
  getBasePath, BASE_PATH, renderError, showFatal, Tags, Prefetch, SelectionLookup, QuoteCard, Preview,
  Img, imgAttrs: Img.attrs, imgUrl: Img.url, initOfflineIndicator, autoLink
});
window.QuoteCard = QuoteCard;
window.Preview = Preview;
window.Bookmarks = Bookmarks;
window.ParchmentAtmosphere = ParchmentAtmosphere;
window.Lang = Lang;
window.loadData = loadData;
window.initWiki = initWiki;
window.initOfflineIndicator = initOfflineIndicator;
window.esc = esc;
window.safeImg = safeImg;
window.ReadTracker = ReadTracker;
window.groupClass = groupClass;
window.renderError = renderError;
window.showFatal = showFatal;
window.Theme = Theme;
window.FontSize = FontSize;
window.Store = Store;
window.Search = Search;
window.Tooltip = Tooltip;
window.Book = Book;

if (typeof globalThis !== 'undefined') {
  globalThis.Wiki = window.Wiki;
  globalThis.QuoteCard = QuoteCard;
  globalThis.Bookmarks = Bookmarks;
  globalThis.ParchmentAtmosphere = ParchmentAtmosphere;
  globalThis.Lang = Lang;
  globalThis.loadData = loadData;
  globalThis.initWiki = initWiki;
  globalThis.esc = esc;
  globalThis.safeImg = safeImg;
}

})();

// Global sync for Safari / WebKit window scope
if (typeof window !== 'undefined') {
  Wiki = window.Wiki;
  QuoteCard = window.QuoteCard = (window.QuoteCard || (window.Wiki ? window.Wiki.QuoteCard : null));
  if (!window.Lang) window.Lang = window.Wiki.Lang;
}
