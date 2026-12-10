/* Phosphor ikonları: çevrilmiş ve dinamik metinlerde özgün metni korur. */
(function () {
  'use strict';
  var ICONS = {
    "📜": "scroll",
    "⚔": "sword",
    "👑": "crown",
    "⚖": "scales",
    "🔮": "magic-wand",
    "📖": "book-open",
    "🔥": "fire",
    "✉": "envelope",
    "📧": "envelope",
    "🛡": "shield",
    "🔖": "bookmark",
    "👤": "user",
    "✒": "pen-nib",
    "🖋": "pen",
    "🪶": "feather",
    "🏰": "castle-turret",
    "🗺": "map-trifold",
    "🏛": "bank",
    "👁": "eye",
    "👀": "eye",
    "📊": "chart-bar",
    "⚡": "lightning",
    "📋": "clipboard",
    "🔗": "link",
    "📌": "push-pin",
    "⚓": "anchor",
    "🗑": "trash",
    "🩸": "drop",
    "😄": "smiley",
    "😅": "smiley",
    "📍": "map-pin",
    "🌐": "globe",
    "🎙": "microphone",
    "🎨": "palette",
    "📚": "books",
    "📶": "cell-signal-high",
    "❤": "heart",
    "⚜": "sparkle",
    "🌊": "waves",
    "🏔": "mountains",
    "🔒": "lock",
    "🎲": "dice-five",
    "🗡": "sword",
    "🏆": "trophy",
    "📷": "camera",
    "📸": "camera",
    "🎖": "medal",
    "📁": "folder",
    "💧": "drop",
    "🧭": "compass",
    "🧠": "brain",
    "🔓": "lock-open",
    "🚫": "prohibit",
    "⚠": "warning",
    "📥": "download-simple",
    "💬": "chat-circle",
    "🎯": "target",
    "🗳": "check-square",
    "🐎": "horse",
    "🚶": "person-simple-walk",
    "🖼": "image",
    "🍲": "cooking-pot",
    "🗣": "chat-circle",
    "🏷": "tag",
    "🏞": "mountains",
    "🌲": "tree-evergreen",
    "🕯": "flame",
    "🔤": "text-aa",
    "🌳": "tree",
    "🔄": "arrows-clockwise",
    "📤": "upload-simple",
    "✈": "airplane",
    "🎼": "music-notes",
    "⏮": "skip-back",
    "⏭": "skip-forward",
    "⏹": "stop",
    "📐": "ruler",
    "🗂": "folders",
    "🌿": "leaf",
    "☘": "clover",
    "⛵": "sailboat",
    "🦹": "mask-happy",
    "⭐": "star",
    "🌙": "moon",
    "✂": "scissors",
    "🕒": "clock",
    "📱": "device-mobile",
    "💡": "lightbulb",
    "⚙": "gear",
    "✨": "sparkle",
    "🏙": "buildings",
    "🔍": "magnifying-glass",
    "✅": "check-circle",
    "❌": "x-circle",
    "📝": "note-pencil",
    "🔔": "bell",
    "⏳": "hourglass",
    "✍": "signature",
    "📑": "bookmarks",
    "💾": "floppy-disk",
    "🎭": "mask-happy",
    "🌍": "globe",
    "💀": "skull",
    "☠": "skull",
    "👥": "users",
    "🐺": "paw-print",
    "🐾": "paw-print",
    "🟠": "circle",
    "💭": "chat-circle-dots",
    "💻": "laptop",
    "▶": "play",
    "⌛": "hourglass",
    "⭕": "circle",
    "↗": "arrow-up-right",
    "↔": "arrows-left-right",
    "☰": "list",
    "✕": "x",
    "✖": "x",
    "✓": "check",
    "✔": "check",
    "✦": "sparkle",
    "✧": "sparkle",
    "‹": "caret-left",
    "›": "caret-right",
    "◀": "caret-left",
    "◉": "radio-button",
    "⏸": "pause",
    "🔎": "magnifying-glass",
    "💎": "diamond",
    "👋": "hand-waving",
    "🏠": "house",
    "➕": "plus",
    "➖": "minus",
    "☀": "sun",
    "✝": "cross",
    "⚒": "hammer",
    "🗝": "key",
    "🎵": "music-note",
    "📕": "book",
    "📗": "book",
    "📘": "book",
    "🐉": "fire",
    "💰": "coins",
    "🪙": "coin",
    "🔴": "circle",
    "🟢": "circle",
    "🔵": "circle"
  };
  var KEYS = Object.keys(ICONS);
  var RX = new RegExp('(' + KEYS.join('|') + ')' + '[\uFE0E\uFE0F]?', 'gu');
  var RX_TEST = new RegExp(RX.source);
  var SKIP = 'script,style,textarea,option,select,title,noscript,code,pre,[contenteditable],[contenteditable="true"],[data-no-icons],.sw-ic';

  function make(base, original) {
    var wrap = document.createElement('span');
    wrap.className = 'sw-ic';
    var icon = document.createElement('span');
    icon.className = 'ph-light ph-' + ICONS[base];
    icon.setAttribute('aria-hidden', 'true');
    var t = document.createElement('span');
    t.className = 'sw-ic-t';
    t.textContent = original;
    wrap.appendChild(icon);
    wrap.appendChild(t);
    return wrap;
  }

  function convert(node) {
    var text = node.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
    RX.lastIndex = 0;
    while ((m = RX.exec(text))) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      frag.appendChild(make(m[1], m[0]));
      last = m.index + m[0].length;
    }
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    if (node.parentNode) node.parentNode.replaceChild(frag, node);
  }

  function eligible(n) {
    if (!RX_TEST.test(n.nodeValue)) return false;
    var p = n.parentElement;
    return !!p && !p.closest(SKIP);
  }

  function scan(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (eligible(root)) convert(root); return; }
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) if (eligible(n)) list.push(n);
    list.forEach(convert);
  }

  var queue = [], scheduled = false, mo;
  function flush() {
    scheduled = false;
    var items = queue; queue = [];
    if (mo) mo.disconnect();
    try { items.forEach(function (n) { if (n.isConnected) scan(n); }); } finally { observe(); }
  }
  function enqueue(n) {
    queue.push(n);
    if (!scheduled) { scheduled = true; (window.requestAnimationFrame || setTimeout)(flush); }
  }
  function observe() {
    if (!mo) {
      mo = new MutationObserver(function (recs) {
        recs.forEach(function (r) {
          if (r.type === 'characterData') enqueue(r.target);
          else r.addedNodes.forEach(function (n) { if (n.nodeType === 1 || n.nodeType === 3) enqueue(n); });
        });
      });
    }
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }

  function start() { scan(document.body); observe(); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.SWIcons = { scan: scan, has: function (e) { return !!ICONS[String(e).replace(/[\uFE0E\uFE0F]/g, '')]; } };
})();
