import translations from './translations.mjs';

const reverse = Object.fromEntries(Object.entries(translations).map(([pt, en]) => [en, pt]));
const asLocale = (value) => {
  const prefix = value?.toLowerCase().split('-')[0];
  return ['pt', 'en', 'es'].includes(prefix) ? prefix : undefined;
};
let saved;
try { saved = asLocale(localStorage.getItem('devstart-language')); } catch {}
const language = asLocale(new URL(location.href).searchParams.get('lang')) ?? saved ?? 'pt';
try { localStorage.setItem('devstart-language', language); } catch {}
const spanish = language === 'es' ? (await import('./spanish.mjs')).default : {};
export const locale = language;
export function t(value) {
  const dictionary = language === 'en' ? translations : language === 'es' ? spanish : reverse;
  if (dictionary[value]) return dictionary[value];
  if (value.endsWith(' | Brunno Dev')) return t(value.slice(0, -13)) + ' | Brunno Dev';
  const eyebrow = /^(.*?) \/ (Demo executável|Execução registrada|código original do repositório)$/.exec(value);
  if (eyebrow) return `${eyebrow[1]} / ${t(eyebrow[2])}`;
  const count = /^(\d+) projetos encontrados$/.exec(value);
  if (count) return language === 'en' ? `${count[1]} projects found` : language === 'es' ? `${count[1]} proyectos encontrados` : value;
  const exit = /^Saída: (\d+) · esperada: (\d+) · (.+) s$/.exec(value);
  if (exit && language === 'es') return `Salida: ${exit[1]} · esperada: ${exit[2]} · ${exit[3]} s`;
  if (exit && language === 'en') return `Exit: ${exit[1]} · expected: ${exit[2]} · ${exit[3]} s`;
  return value.split(/(?<=\.)\s+(?=[A-ZÀ-Ú])/u).map(part => dictionary[part] ?? part).join(' ');
}
const sources = new WeakMap();
function translateNode(node) {
  const current = node.nodeValue;
  const previous = sources.get(node);
  const original = previous && previous.output === current ? previous.original : current;
  const trimmed = original.trim();
  const output = trimmed ? original.replace(trimmed, t(trimmed)) : original;
  if (current !== output) node.nodeValue = output;
  sources.set(node, { original, output });
}
function translatePage() {
  document.documentElement.lang = language === 'pt' ? 'pt-BR' : language;
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.parentElement?.closest('script, style, pre, code, option[lang], [data-no-translate]')) translateNode(node);
  }
  for (const element of document.querySelectorAll('[placeholder], [aria-label], meta[name="description"]')) {
    for (const attr of ['placeholder', 'aria-label', 'content']) {
      if (element.hasAttribute(attr)) element.setAttribute(attr, t(element.getAttribute(attr)));
    }
  }
  for (const link of document.querySelectorAll('a[href]')) {
    const url = new URL(link.getAttribute('href'), location.href);
    if (url.origin !== location.origin || !url.pathname.endsWith('/')) continue;
    url.searchParams.set('lang', language);
    if (link.href !== url.href) link.href = url.href;
  }
  document.documentElement.dataset.localeReady = language;
}
translatePage();
const selector = document.querySelector('#locale');
if (selector) {
  selector.value = language;
  selector.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('lang', selector.value);
    location.href = url.href;
  });
}
new MutationObserver(translatePage).observe(document.body, { childList: true, subtree: true, characterData: true });
