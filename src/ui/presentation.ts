import { localize, type Language } from '../lib/locale';

export function presentation(asset: string, language: Language) {
  const t = (pt: string, en: string) => localize(language, pt, en);
  return `<figure class="lab-demo">
    <figcaption><strong>${t('A mesma falha, dois fluxos', 'Same failure, two workflows')}</strong>
    <span>${t('Veja a busca manual e compare com a evidência no commit e a sugestão de correção.', 'Compare the manual search with commit-level evidence and a suggested fix.')}</span></figcaption>
    <video controls playsinline preload="none" width="768" height="432" poster="${asset}media/ci-${language}.webp" aria-label="${t('Demonstração antes e depois do ForgeLabs', 'ForgeLabs before-and-after demo')}">
      <source src="${asset}media/ci-${language}.mp4" type="video/mp4">
    </video>
    <a class="lab-full-demo" href="${asset}media/forgelab-tour-pt.mp4">${localize(language, 'Ver demonstração completa (PT-BR)', 'Watch the full walkthrough (Brazilian Portuguese)', 'Ver la demostración completa (portugués de Brasil)')}</a>
    <details><summary>${t('Transcrição', 'Transcript')}</summary>
      <p>${t('Sem ForgeLabs, abra a execução, encontre o check com falha e siga a anotação até o commit.', 'Without ForgeLabs, open the run, find the failed check and trace its annotation to the commit.')}</p>
      <p>${t('Com ForgeLabs, o caso reúne a localização src/main.ts:72, a declaração sem uso e um próximo passo: verificar onde ela deveria ser usada e executar a checagem de tipos de novo.', 'With ForgeLabs, the case collects the location src/main.ts:72, the unused declaration and the next step: check where it should be used and run the type checker again.')}</p>
    </details>
  </figure>`;
}
