(() => {
  'use strict';

  const { findings, timeline, glossary } = window.ATLAS_EDITORIAL;
  const I = window.I18N;
  const tooltip = document.querySelector('#term-tooltip');
  const dialog = document.querySelector('#term-dialog');
  const names = new Map();
  for (const [term, entry] of Object.entries(glossary)) {
    for (const name of [term, ...(entry.aliases || [])]) names.set(name.toLowerCase(), term);
  }
  const pattern = [...names.keys()].sort((a, b) => b.length - a.length)
    .map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const terms = new RegExp('(?<![\\p{L}\\p{N}])(' + pattern + ')(?![\\p{L}\\p{N}])', 'giu');
  const escape = value => String(value ?? '').replace(/[&<>"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  })[c]);
  const definition = term => glossary[term].definitions[I.lang] || glossary[term].definitions.en;

  function termButton(term, label, className = 'term-button') {
    return '<button type="button" class="' + className + '" data-term="' + escape(term) +
      '" aria-description="' + escape(definition(term)) + '">' + escape(label) + '</button>';
  }

  function linkTerms(text) {
    return String(text ?? '').split(/\[\[([^\]]+)\]\]/).map((part, i) => {
      if (i % 2 && Object.hasOwn(glossary, part)) return termButton(part, part);
      return part.split(terms).map((word, j) => (
        j % 2 ? termButton(names.get(word.toLowerCase()), word) : escape(word)
      )).join('');
    }).join('');
  }

  // Apply the same definitions to translated prose whose HTML includes emphasis.
  function annotateProse() {
    const prose = document.querySelectorAll([
      '.hero .lede', '.underhead', '.finding-strip p', '.method-column p', '.project-dossier p:not(.eyebrow):not(#dossier-relations p):not(#project-switcher p)', '.project-decision h3', '.project-dossier-platforms li'
    ].join(','));
    const template = document.createElement('template');
    for (const element of prose) {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
        acceptNode: node => node.parentElement.closest('a, button')
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
      });
      const textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);
      for (const node of textNodes) {
        const content = linkTerms(node.data);
        if (!content.includes('data-term=')) continue;
        template.innerHTML = content;
        node.replaceWith(template.content.cloneNode(true));
      }
    }
  }

  function referenceLinks(record) {
    return '<div class="finding-links">' + record.refs.map(([label, url]) => (
      '<a target="_blank" rel="noopener noreferrer" href="' + escape(url) + '">' +
      escape(label) + ' ↗</a>'
    )).join('') + '</div>';
  }

  function renderTimeline(section) {
    const locale = I.lang;
    section.lang = timeline.title[locale] ? locale : 'en';
    const title = timeline.title[locale] || timeline.title.en;
    section.querySelector('#history-title').textContent = title;
    section.querySelector('.underhead').innerHTML = linkTerms(timeline.lead[locale] || timeline.lead.en);
    document.title = title + ' · Inference Atlas';
    document.querySelector('#timeline').innerHTML = timeline.entries.map(entry => {
      const [heading, text] = entry[locale] || entry.en;
      return '<li id="history-' + escape(entry.id) + '" lang="' + (entry[locale] ? locale : 'en') + '">' +
        '<span class="timeline-period">' + escape(entry.period) + '</span><article><h2>' +
        linkTerms(heading) + '</h2><p>' + linkTerms(text) + '</p>' + referenceLinks(entry) + '</article></li>';
    }).join('');
  }

  function renderFindings() {
    const locale = I.lang;
    const historyLink = document.querySelector('.history-link');
    historyLink.textContent = (timeline.title[locale] || timeline.title.en) + ' ↗';
    historyLink.lang = timeline.title[locale] ? locale : 'en';
    document.querySelector('#findings-count').textContent = findings.length;
    document.querySelector('#insights-grid').innerHTML = findings.map(finding => {
      const [heading, text] = finding[locale] || finding.en;
      return '<article class="finding-card" id="finding-' + escape(finding.id) + '" lang="' +
        (finding[locale] ? locale : 'en') + '"><header><span>' + escape(finding.year) +
        '</span></header><h3>' + linkTerms(heading) + '</h3><p>' + linkTerms(text) + '</p>' +
        referenceLinks(finding) + '</article>';
    }).join('');
    document.querySelector('#glossary h3').textContent = I.t('termHeading');
    document.querySelector('#glossary p').textContent = I.t('pressTerm');
    document.querySelector('.term-list').innerHTML = Object.keys(glossary)
      .sort((a, b) => a.localeCompare(b, locale))
      .map(term => termButton(term, term, 'glossary-entry')).join('');
  }

  function renderEditorial() {
    hideTooltip();
    const timelineSection = document.querySelector('#history');
    if (timelineSection) renderTimeline(timelineSection);
    else if (document.querySelector('#insights-grid')) renderFindings();
    else annotateProse();
    dialog.querySelector('.term-dialog-close').textContent = I.t('hide');
  }

  let activeTerm = null;
  let hideTimer;
  function hideTooltip() {
    clearTimeout(hideTimer);
    tooltip.hidden = true;
    activeTerm = null;
  }

  function showTooltip(button) {
    clearTimeout(hideTimer);
    activeTerm = button;
    tooltip.textContent = definition(button.dataset.term);
    tooltip.lang = glossary[button.dataset.term].definitions[I.lang] ? I.lang : 'en';
    tooltip.hidden = false;
    const anchor = button.getBoundingClientRect();
    const { width, height } = tooltip.getBoundingClientRect();
    const left = Math.max(8, Math.min(anchor.left, document.documentElement.clientWidth - width - 8));
    const above = anchor.top - height - 5;
    const below = anchor.bottom + 5;
    const top = below + height > window.innerHeight && above >= 8 ? above : below;
    tooltip.style.left = left + 'px';
    tooltip.style.top = top + 'px';
  }

  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (!tooltip.matches(':hover') && !activeTerm?.matches(':hover, :focus-visible')) hideTooltip();
    }, 160);
  }

  const targetTerm = event => event.target.closest('[data-term]');
  document.addEventListener('pointerover', event => {
    const button = targetTerm(event);
    if (event.pointerType !== 'touch' && button && !dialog.open) showTooltip(button);
  });
  document.addEventListener('pointerout', event => {
    const button = targetTerm(event);
    if (button && !button.contains(event.relatedTarget)) scheduleHide();
  });
  tooltip.addEventListener('pointerleave', scheduleHide);
  document.addEventListener('focusin', event => {
    const button = targetTerm(event);
    if (button?.matches(':focus-visible') && !dialog.open) showTooltip(button);
  });
  document.addEventListener('focusout', event => {
    if (targetTerm(event)) scheduleHide();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') hideTooltip();
  });
  window.addEventListener('scroll', hideTooltip, { capture: true, passive: true });
  window.addEventListener('resize', hideTooltip);

  document.addEventListener('click', event => {
    const button = targetTerm(event);
    if (!button) return;
    const term = button.dataset.term;
    hideTooltip();
    dialog.querySelector('.term-name').textContent = button.textContent;
    const text = dialog.querySelector('.term-definition');
    text.textContent = definition(term);
    text.lang = glossary[term].definitions[I.lang] ? I.lang : 'en';
    dialog.showModal();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('.term-dialog-close')) dialog.close();
  });

  window.ATLAS_GLOSSARY = { linkTerms, annotateProse };
  window.addEventListener('DOMContentLoaded', () => {
    renderEditorial();
    I.on(renderEditorial);
  });
})();
