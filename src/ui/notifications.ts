import './notifications.css';
import { diagnoseRun, guidance } from '../lib/ci-diagnostics.mjs';

type Translate = (pt: string, en: string, es?: string) => string;
type Item = { id: string; kind: string; title: string; href: string; at: string; diagnose?: string; pull?: number };
type Pull = { number: number; title: string; created_at: string; merged_at: string | null };
type Issue = { number: number; title: string; created_at: string; pull_request?: unknown };
type Run = { id: number; name: string; updated_at: string; conclusion: string; run_attempt: number };
type Invitation = { id: number; created_at: string; repository: { full_name: string } };
type Review = { path: string; commit_id: string; line: number | null; side: string; original_line: number | null; original_commit_id: string };
const failed = new Set(['failure', 'timed_out', 'startup_failure', 'action_required']);
const repoPattern = /^[\w.-]+\/[\w.-]+$/;
const authenticatedInterval = 60_000;
const anonymousInterval = 240_000;

function githubLink(url: string, label: string) {
  const link = document.createElement('a');
  link.href = url;
  link.textContent = label;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function sourceLink(repo: string, sha: string, path: string, line: number | null) {
  const parts = path.split('/');
  if (!/^[a-f0-9]{40}$/i.test(sha) || !line || !Number.isSafeInteger(line) || line < 1 ||
      parts.some(part => !part || part === '.' || part === '..')) return null;
  return `https://github.com/${repo}/blob/${sha}/${parts.map(encodeURIComponent).join('/')}#L${line}`;
}

export function mountNotifications(panel: HTMLElement, t: Translate) {
  const labels = {
    pr: t('Pull request', 'Pull request'),
    merge: t('Merge', 'Merge'),
    issue: t('Issue', 'Issue'),
    failure: t('Falha de CI', 'CI failure'),
    invite: t('Convite', 'Invitation'),
  };
  panel.innerHTML = `
    <h2>${t('Atividade do repositório', 'Repository activity')}</h2>
    <form class="fix-controls">
      <label>${t('Repositório', 'Repository')} <input name="repository" required value="brunnojob/ForgeLabs" placeholder="owner/repository" spellcheck="false"></label>
      <label>${t('Token GitHub (opcional)', 'GitHub token (optional)')} <input name="token" type="password" autocomplete="off" spellcheck="false"></label>
      <button class="lab-primary" type="submit">${t('Acompanhar', 'Watch')}</button>
      <button type="button" data-disconnect disabled>${t('Desconectar', 'Disconnect')}</button>
    </form>
    <p>${t('Atualiza com a aba aberta: 1 minuto com token ou 4 minutos no modo público. Use um token para consultar seus convites e repositórios privados autorizados.', 'Refreshes with the tab open: 1 minute with a token or 4 minutes in public mode. Use a token to see your invitations and authorized private repositories.')}</p>
    <p role="status"></p><ul class="fix-feed"></ul>`;
  const form = panel.querySelector('form')!;
  const status = panel.querySelector('[role="status"]')!;
  const feed = panel.querySelector('ul')!;
  const disconnect = panel.querySelector<HTMLButtonElement>('[data-disconnect]')!;
  const repoInput = form.elements.namedItem('repository') as HTMLInputElement;
  const tokenInput = form.elements.namedItem('token') as HTMLInputElement;
  let session: AbortController | undefined;
  let timer: number | undefined;

  function stop() {
    session?.abort();
    session = undefined;
    clearTimeout(timer);
    tokenInput.value = '';
    disconnect.disabled = true;
    feed.replaceChildren();
  }

  disconnect.addEventListener('click', () => {
    stop();
    status.textContent = t('Monitoramento desconectado.', 'Monitoring disconnected.');
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const repo = repoInput.value.trim();
    const token = tokenInput.value.trim();
    if (!repoPattern.test(repo) || repo.split('/').some(part => part === '.' || part === '..')) {
      status.textContent = t('Use o formato dono/repositório.', 'Use the owner/repository format.');
      return;
    }
    stop();
    disconnect.disabled = false;
    const controller = new AbortController();
    session = controller;
    const { signal } = controller;
    const prefix = `/repos/${repo}`;
    const web = `https://github.com/${repo}`;
    const cache = new Map<string, { etag: string; data: unknown }>();
    let login: string | undefined;
    const seen = new Map<string, Item>();
    const cards = new Map<string, { signature: string; node: HTMLLIElement }>();

    async function get<T>(path: string): Promise<T> {
      const cached = cache.get(path);
      const headers = new Headers({ Accept: 'application/vnd.github+json' });
      if (token) headers.set('Authorization', `Bearer ${token}`);
      if (cached) headers.set('If-None-Match', cached.etag);
      const response = await fetch(`https://api.github.com${path}`, { headers, signal, redirect: 'error' });
      if (response.status === 304 && cached) return cached.data as T;
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data: T = await response.json();
      const etag = response.headers.get('ETag');
      if (etag) cache.set(path, { etag, data });
      return data;
    }

    function render(item: Item) {
      const card = document.createElement('li');
      const heading = document.createElement('h3');
      heading.append(githubLink(item.href, item.title));
      const meta = document.createElement('p');
      meta.textContent = `${item.kind} · ${new Date(item.at).toLocaleString()}`;
      card.append(heading, meta);
      if (!item.diagnose && !item.pull) return card;

      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = t('Localizar no código', 'Locate in source');
      const details = document.createElement('div');
      details.setAttribute('aria-live', 'polite');
      card.append(button, details);
      button.addEventListener('click', async () => {
        button.disabled = true;
        details.textContent = t('Consultando evidências…', 'Loading evidence…');
        try {
          const links: HTMLLIElement[] = [];
          const add = (url: string, label: string, message?: string) => {
            const row = document.createElement('li');
            row.append(githubLink(url, label));
            if (message) row.append(document.createTextNode(` · ${message}`));
            links.push(row);
          };
          if (item.diagnose) {
            const result = await diagnoseRun(item.diagnose, { token, signal });
            for (const finding of result.evidence) {
              if (finding.source) add(finding.source, `${finding.path}:${finding.line}`, `${finding.message} ${t(...guidance[finding.suggestion])}`);
            }
          } else {
            const comments = await get<Review[]>(`${prefix}/pulls/${item.pull}/comments?per_page=100`);
            for (const comment of comments) {
              if (comment.side !== 'RIGHT') continue;
              const line = comment.line ?? comment.original_line;
              const url = sourceLink(repo, comment.line ? comment.commit_id : comment.original_commit_id, comment.path, line);
              if (url) add(url, `${comment.path}:${line}`);
            }
          }
          if (signal.aborted) return;
          if (links.length) {
            const list = document.createElement('ul');
            list.append(...links);
            details.replaceChildren(list);
          } else {
            details.textContent = t('O GitHub não forneceu uma linha de código para este evento.', 'GitHub did not provide a source line for this event.');
          }
        } catch {
          if (!signal.aborted) details.textContent = t('Não foi possível consultar as linhas. Verifique o acesso ao repositório.', 'Could not load source lines. Check repository access.');
        } finally {
          button.disabled = false;
        }
      });
      return card;
    }

    async function refresh() {
      const result = await Promise.allSettled([
        get<Pull[]>(`${prefix}/pulls?state=all&sort=updated&direction=desc&per_page=20`),
        get<Issue[]>(`${prefix}/issues?state=all&sort=created&per_page=20`),
        get<{ workflow_runs: Run[] }>(`${prefix}/actions/runs?status=completed&per_page=20`),
        token ? get<Invitation[]>('/user/repository_invitations?per_page=30') : Promise.resolve([]),
      ]);
      if (signal.aborted) return;
      const [pulls, issues, runs, invites] = result;
      if (pulls.status === 'fulfilled') for (const pr of pulls.value) {
        const href = `${web}/pull/${pr.number}`;
        seen.set(`pr-${pr.number}`, { id: `pr-${pr.number}`, kind: labels.pr, title: pr.title, href, at: pr.created_at, pull: pr.number });
        if (pr.merged_at) seen.set(`merge-${pr.number}`, { id: `merge-${pr.number}`, kind: labels.merge, title: pr.title, href, at: pr.merged_at, pull: pr.number });
      }
      if (issues.status === 'fulfilled') for (const issue of issues.value) {
        if (!issue.pull_request) seen.set(`issue-${issue.number}`, { id: `issue-${issue.number}`, kind: labels.issue, title: issue.title, href: `${web}/issues/${issue.number}`, at: issue.created_at });
      }
      if (runs.status === 'fulfilled') for (const run of runs.value.workflow_runs) {
        if (!failed.has(run.conclusion)) continue;
        const href = `${web}/actions/runs/${run.id}/attempts/${run.run_attempt}`;
        seen.set(href, { id: href, kind: labels.failure, title: run.name, href, at: run.updated_at, diagnose: href });
      }
      if (invites.status === 'fulfilled') {
        for (const [key, item] of seen) if (item.kind === labels.invite) seen.delete(key);
        for (const invite of invites.value) {
          const id = `invite-${invite.id}`;
          const href = repoPattern.test(invite.repository.full_name)
            ? `https://github.com/${invite.repository.full_name}/invitations` : 'https://github.com/notifications';
          seen.set(id, { id, kind: labels.invite, title: invite.repository.full_name, href, at: invite.created_at });
        }
      }
      const items = [...seen.values()].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 40);
      const retained = new Set(items.map(item => item.id));
      for (const key of seen.keys()) if (!retained.has(key)) seen.delete(key);
      for (const [key, card] of cards) if (!retained.has(key)) {
        card.node.remove();
        cards.delete(key);
      }
      items.forEach((item, index) => {
        const signature = JSON.stringify(item);
        const current = cards.get(item.id);
        if (current?.signature !== signature) {
          current?.node.remove();
          cards.set(item.id, { signature, node: render(item) });
        }
        const node = cards.get(item.id)!.node;
        if (feed.children[index] !== node) feed.insertBefore(node, feed.children[index] ?? null);
      });
      const errors = result.flatMap((entry, index) => entry.status === 'rejected'
        ? [`${[labels.pr, labels.issue, labels.failure, labels.invite][index]} (${String(entry.reason)})`] : []);
      status.textContent = errors.length ? `${t('Fontes indisponíveis', 'Unavailable sources')} · ${errors.join(', ')}`
        : items.length ? `${login ? `@${login} · ` : ''}${repo} · ${t('Monitoramento ativo', 'Monitoring active')}`
        : t('Nenhum evento recente.', 'No recent events.');
      timer = window.setTimeout(() => void refresh(), token ? authenticatedInterval : anonymousInterval);
    }

    status.textContent = t('Consultando o GitHub…', 'Connecting to GitHub…');
    async function connect() {
      try {
        if (token) login = (await get<{ login: string }>('/user')).login;
        if (!signal.aborted) await refresh();
      } catch {
        if (signal.aborted) return;
        stop();
        status.textContent = t('Não foi possível autenticar o token no GitHub.', 'Could not authenticate the GitHub token.');
      }
    }
    void connect();
  });
}
