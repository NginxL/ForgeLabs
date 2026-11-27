import { localize, type Language } from '../lib/locale';

export function mountTour(root: HTMLElement, language: () => Language, openCase?: (id: string) => void) {
  const trigger = root.querySelector<HTMLButtonElement>('#open-tour')!;
  const dialog = document.createElement('dialog');
  dialog.className = 'forge-tour';
  dialog.setAttribute('aria-labelledby', 'tour-title');
  dialog.innerHTML = `<form method="dialog"><button type="submit" id="tour-close" autofocus></button></form>
    <p id="tour-progress" role="status"></p><h2 id="tour-title"></h2><p id="tour-text"></p>
    <div class="tour-actions"><button type="button" id="tour-back"></button><button type="button" id="tour-next"></button><button type="button" id="tour-action"></button></div>`;
  root.append(dialog);
  const part = <T extends HTMLElement>(id: string) => dialog.querySelector<T>(`#${id}`)!;
  const previous = part<HTMLButtonElement>('tour-back');
  const next = part<HTMLButtonElement>('tour-next');
  const action = part<HTMLButtonElement>('tour-action');
  const close = part<HTMLButtonElement>('tour-close');
  const t = (pt: string, en: string) => localize(language(), pt, en);
  const progressKey = 'forgelab-tour-step';
  let step = 0;
  function save(position: number) {
    try { sessionStorage.setItem(progressKey, String(position)); } catch {}
  }
  const steps = [
    ['Estude o fundamento', 'Learn the basics', 'Abra o espaço Estudo. Comece em Python e pratique Git, projetos e PRs com progresso salvo.', 'Open Study. Start with Python and practice Git, projects and PRs with saved progress.', '?study=1#roadmap', ''],
    ['Escolha um caso', 'Pick a case', 'Use Pedidos sem perder cobertura para revisar a remoção de um teste e definir verificações.', 'Use Orders without losing coverage to review a removed test and define checks.', '?case=orders#bancada', 'orders'],
    ['Localize uma falha real', 'Locate an actual failure', 'Abra o caso Uma verificação falhou e carregue as anotações da execução. Compare o caminho, a linha e a sugestão.', 'Open A CI check failed and load the run annotations. Compare the path, line and suggestion.', '?case=ci#bancada', 'ci'],
    ['Escolha a ferramenta certa', 'Pick the right tool', 'Busque por uma tarefa no catálogo, leia o propósito da ferramenta e abra a documentação.', 'Search the catalog by task, read the tool purpose and open its documentation.', '#catalogo', ''],
    ['Registre a revisão', 'Record the review', 'Em Minha investigação, combine um diff e um relatório. Escreva hipótese, teste e critério de reversão. Exporte o caso.', 'In My investigation, combine a diff and a report. Record a hypothesis, test and rollback criteria. Export your case.', '?case=own#bancada', 'own'],
    ['Leve para a CLI e o pipeline', 'Use the CLI and pipeline', 'Use os comandos da bancada para gerar um caso no terminal. O exemplo de CI/CD salva esse JSON como artefato.', 'Use the workbench commands to generate a case from the terminal. The CI/CD example saves the JSON as an artifact.', '#lab-cli', ''],
  ] as const;

  const targets = ['#study-link, #roadmap', '[data-case="orders"]', '[data-case="ci"]', '#catalogo', '#lab-plan', '#lab-cli'];
  let highlighted: HTMLElement | undefined;
  function highlight(scroll: boolean) {
    highlighted?.removeAttribute('data-tour-highlight');
    highlighted = root.querySelector<HTMLElement>(targets[step]) ?? undefined;
    highlighted?.setAttribute('data-tour-highlight', '');
    if (scroll) highlighted?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  dialog.addEventListener('close', () => highlighted?.removeAttribute('data-tour-highlight'));
  dialog.addEventListener('keydown', (event) => { if (event.key === 'Escape') dialog.close(); });

  function refresh(scroll = false) {
    const [pt, en, bodyPt, bodyEn] = steps[step];
    part('tour-progress').textContent = localize(language(), 'Passo {0} de {1}', 'Step {0} of {1}').replace('{0}', String(step + 1)).replace('{1}', String(steps.length));
    part('tour-title').textContent = t(pt, en);
    part('tour-text').textContent = t(bodyPt, bodyEn);
    close.textContent = t('Fechar tour', 'Close tour');
    previous.textContent = t('Anterior', 'Back');
    previous.disabled = step === 0;
    next.textContent = step === steps.length - 1 ? t('Concluir', 'Finish') : t('Próximo', 'Next');
    action.textContent = t('Experimentar este passo', 'Try this step');
    highlight(scroll);
  }
  trigger.onclick = () => {
    let saved = 0;
    try { saved = Number(sessionStorage.getItem(progressKey)); } catch {}
    step = Number.isInteger(saved) && saved >= 0 && saved < steps.length ? saved : 0;
    refresh();
    if (!dialog.open) dialog.show();
    close.focus({ preventScroll: true });
  };
  previous.onclick = () => { step -= 1; save(step); refresh(true); };
  next.onclick = () => {
    if (step === steps.length - 1) { save(0); dialog.close(); }
    else { step += 1; save(step); refresh(true); }
  };
  action.onclick = () => {
    const [, , , , target, id] = steps[step];
    const advance = () => {
      if (step === steps.length - 1) { save(0); dialog.close(); }
      else { step++; save(step); refresh(); }
    };
    if (id && openCase) {
      openCase(id);
      advance();
      return;
    }
    const destination = new URL('./' + target, location.href);
    destination.searchParams.set('lang', language());
    if (openCase && target.startsWith('#')) {
      const section = root.querySelector<HTMLElement>(target);
      if (section instanceof HTMLDetailsElement) section.open = true;
      section?.scrollIntoView();
      advance();
      return;
    }
    save((step + 1) % steps.length);
    location.href = destination.href;
  };
}
