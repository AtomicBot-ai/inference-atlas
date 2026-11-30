'use strict';
window.Guide = (() => {
  const $ = id => document.getElementById(id);
  const language = () => I18N.lang === 'ru' ? 'ru' : 'en';
  const tr = (en, ru) => language() === 'ru' ? ru : en;
  const loc = value => value[language()] || value.en;
  function element(tag, text, className) {
    const el = document.createElement(tag);
    if (text != null) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function link(url, text) {
    const a = element('a', text);
    a.href = url;
    return a;
  }
  const index = rows => new Map(rows.map(row => [row.id, row]));
  const projects = index(ATLAS_DATA.projects);
  const mechanisms = index(ATLAS_LEARNING.mechanisms);
  function translate() {
    document.querySelectorAll('[data-en][data-ru]').forEach(el => el.textContent = el.dataset[language()]);
    const note = $('locale-note');
    if (note) note.hidden = ['en','ru'].includes(I18N.lang);
    if (document.body.classList.contains('guide')) document.querySelector('main').lang = language();
  }
  I18N.on(translate);
  translate();
  return { $, language, tr, loc, element, link, index, projects, mechanisms };
})();
