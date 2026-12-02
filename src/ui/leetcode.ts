import { leetcodeProblems, parseLeetcodeProgress } from '../data/leetcode';

const storageKey = 'forgelab-leetcode-v1';

export function mountLeetcode(root: HTMLElement) {
  let solved = new Set<string>();
  try { solved = parseLeetcodeProgress(localStorage.getItem(storageKey)); } catch {}
  root.lang = 'en';
  root.innerHTML = `
    <h2>LeetCode</h2>
    <p>${'Practice algorithms on LeetCode and mark completed challenges here. Progress is manual and saved in this browser; it does not sync with your LeetCode account.'}</p>
    <div class="catalog-controls"><label>${'Difficulty'}
      <select id="leetcode-difficulty"><option value="">${'All'}</option><option>Easy</option><option>Medium</option><option>Hard</option></select>
    </label></div>
    <p id="leetcode-count" role="status"></p>
    <p id="leetcode-storage" role="status"></p>
    <div class="lab-library-grid" id="leetcode-results"></div>`;
  const filter = root.querySelector<HTMLSelectElement>('#leetcode-difficulty')!;
  const count = root.querySelector<HTMLElement>('#leetcode-count')!;
  const results = root.querySelector<HTMLElement>('#leetcode-results')!;
  const updateCount = () => { count.textContent = `${solved.size} / ${leetcodeProblems.length} ${'completed (total)'}`; };
  function render() {
    updateCount();
    results.replaceChildren(...leetcodeProblems.filter(p => !filter.value || p.difficulty === filter.value).map(problem => {
      const card = document.createElement('article');
      const title = document.createElement('h3');
      title.textContent = problem.title;
      const topic = document.createElement('p');
      topic.textContent = `${problem.difficulty} · ${problem.topic}`;
      const link = document.createElement('a');
      link.href = `https://leetcode.com/problems/${problem.slug}/`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Solve on LeetCode ↗';
      link.setAttribute('aria-label', `${link.textContent}: ${problem.title}`);
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = solved.has(problem.slug);
      checkbox.setAttribute('aria-label', `${problem.title}: ${'Completed'}`);
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) solved.add(problem.slug); else solved.delete(problem.slug);
        const status = root.querySelector<HTMLElement>('#leetcode-storage')!;
        try {
          localStorage.setItem(storageKey, JSON.stringify({ version: 1, solved: [...solved] }));
          status.textContent = '';
        } catch {
          status.textContent = 'Unable to save. Progress will only last for this session.';
        }
        updateCount();
      });
      label.append(checkbox, document.createTextNode(' Completed'));
      card.append(title, topic, link, document.createElement('br'), label);
      return card;
    }));
  }
  filter.addEventListener('change', render);
  render();
}
