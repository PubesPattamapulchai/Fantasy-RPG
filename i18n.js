(() => {
  'use strict';

  const preferenceKey = 'emberfall-language';
  const entries = Object.entries({
    ...window.EmberfallCombatTH,
    ...window.EmberfallTH,
    ...window.EmberfallFrontierTH,
    ...window.EmberfallExpansionTH
  });
  const normalize = text => text.trim().replace(/\s+/g, ' ').toLowerCase();
  const exact = new Map(entries.map(([key, value]) => [normalize(key), value]));
  const escapeRegex = text => text.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  const templates = entries.filter(([key]) => /\{\d+\}/.test(key))
    .sort(([a], [b]) => b.replace(/\{\d+\}/g,'').length - a.replace(/\{\d+\}/g,'').length)
    .map(([key, value]) => {
      const slots = [];
      const parts = key.split(/(\{\d+\})/).map(part => {
        if (!/^\{\d+\}$/.test(part)) return escapeRegex(part);
        slots.push(Number(part.slice(1, -1)));
        return '([\\s\\S]*?)';
      });
      return { check: new RegExp('^' + parts.join('') + '$', 'i'), slots, value };
    });
  const sourceText = new WeakMap();
  const sourceAttributes = new WeakMap();
  const attributes = ['aria-label', 'aria-description', 'title', 'placeholder'];
  let language = navigator.language?.toLowerCase().startsWith('th') ? 'th' : 'en';
  try {
    const saved = localStorage.getItem(preferenceKey);
    if (saved === 'th' || saved === 'en') language = saved;
  } catch (_) {}

  function lookup(raw, depth = 0) {
    const key = normalize(raw);
    if (exact.has(key)) return exact.get(key);
    if (depth > 3 || !/[a-z]/i.test(key)) return raw;
    for (const {check, slots, value} of templates) {
      const match = check.exec(raw);
      if (!match) continue;
      const args = {};
      slots.forEach((slot, i) => { args[slot] = lookup(match[i + 1], depth + 1); });
      return value.replace(/\{(\d+)\}/g, (_, i) => args[i] ?? '');
    }
    // HUD lines and combat reports concatenate independent labels and sentences.
    const parts = raw.split(/(\s+·\s+|(?<=[.!?])\s+(?=[A-Z])|\s+\|\s+)/);
    if (parts.length > 1) return parts.map((part, i) => i % 2 ? part : lookup(part, depth + 1)).join('');
    return raw;
  }

  const cache = new Map();
  function t(value) {
    if (typeof value !== 'string' || language !== 'th' || !/[a-z]/i.test(value)) return value;
    if (cache.has(value)) return cache.get(value);
    const result = value.replace(/\S[\s\S]*\S|\S/, body => lookup(body));
    if (cache.size >= 2048) cache.clear();
    cache.set(value, result);
    return result;
  }

  function paintText(node) {
    const current = node.data;
    const old = sourceText.get(node);
    if (!current.trim() || (!old && !/[a-z]/i.test(current))) return;
    const original = old && old.display === current ? old.original : current;
    const display = t(original);
    if (current !== display) node.data = display;
    sourceText.set(node, {original, display});
  }

  function paintAttribute(el, name) {
    const current = el.getAttribute(name);
    if (!current) return;
    const record = sourceAttributes.get(el) || {};
    const old = record[name];
    const original = old && old.display === current ? old.original : current;
    const display = t(original);
    if (display !== current) el.setAttribute(name, display);
    record[name] = {original, display};
    sourceAttributes.set(el, record);
  }

  function paint(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!node.parentElement?.closest('script,style,[translate="no"]')) paintText(node);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches('script,style,[translate="no"]')) return;
    for (const name of attributes) if (node.hasAttribute(name)) paintAttribute(node, name);
    for (const child of node.childNodes) paint(child);
  }

  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') paintAttribute(record.target, record.attributeName);
      else if (record.type === 'characterData') paint(record.target);
      else for (const child of record.addedNodes) paint(child);
    }
  });
  function refresh() {
    observer.disconnect();
    document.documentElement.lang = language;
    paint(document.body);
    if (language === 'th') observer.observe(document.body, {
      subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes
    });
  }
  function setLanguage(next) {
    if (!['en', 'th'].includes(next)) return;
    language = next;
    try { localStorage.setItem(preferenceKey, next); } catch (_) {}
    refresh();
    window.dispatchEvent(new CustomEvent('emberfall:languagechange', {detail: {language}}));
  }
  window.EmberfallI18n = { t, setLanguage, get language() { return language; } };
  refresh();
})();
