import portugueseEvidence from '../data/evidence.pt.json';

export type Language = 'pt' | 'en' | 'es';
let dictionary: Record<string, string> = {};
let spanishLoad: Promise<void> | undefined;

export async function prepareLanguage(language: Language) {
  if (language !== 'es') return;
  spanishLoad ??= import('../data/spanish.json').then(({ default: messages }) => { dictionary = messages; });
  await spanishLoad;
}

export function normalizeLanguage(value: string | null | undefined): Language | undefined {
  const prefix = value?.toLowerCase().split('-')[0];
  return prefix === 'pt' || prefix === 'en' || prefix === 'es' ? prefix : undefined;
}

export function currentLanguage(): Language {
  const requested = normalizeLanguage(new URLSearchParams(location.search).get('lang'));
  if (requested) return requested;
  try { return normalizeLanguage(localStorage.getItem('devstart-language')) ?? 'pt'; }
  catch { return 'pt'; }
}

export function setLanguage(language: Language) {
  document.documentElement.lang = language === 'pt' ? 'pt-BR' : language;
  try { localStorage.setItem('devstart-language', language); } catch {}
}

export function localize(language: Language, pt: string, en: string, es?: string): string {
  if (language === 'pt') return pt;
  if (language === 'en') return en;
  return es ?? (Object.hasOwn(dictionary, en) ? dictionary[en] : undefined) ??
    (Object.hasOwn(dictionary, pt) ? dictionary[pt] : undefined) ?? en;
}

const englishEvidence: Record<string, string> = {
  'Candidato a teste de regressão': 'Regression test candidate',
  'Confirme se a referência alcança o comportamento em revisão.': 'Confirm that the reference reaches the behavior under review.',
  'Verifique se esse teste cobre o comportamento alterado.': 'Check whether this test exercises the changed behavior.',
  'Diff unificado sem arquivos alterados.': 'The unified diff has no changed files.',
  'Arquivo de caso inválido.': 'Invalid case file.',
  'Relatório de análise incompatível. Use JSON de esquema v1.': 'Incompatible analysis report. Use a schema v1 JSON file.',
};

export function translateEvidence(value: string, language: Language) {
  const cleaned = value.replace(/&#(?:x0*20|0*32);/gi, ' ');
  const messages: Record<string, string> = language === 'es' ? dictionary : language === 'pt' ? portugueseEvidence : englishEvidence;
  return Object.hasOwn(messages, cleaned) ? messages[cleaned] : cleaned;
}
