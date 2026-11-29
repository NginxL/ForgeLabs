# ForgeLab

[![Qualidade](https://github.com/brunnojob/your-progress/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/brunnojob/your-progress/actions/workflows/ci.yml) [![GitHub Pages](https://github.com/brunnojob/your-progress/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/brunnojob/your-progress/actions/workflows/pages.yml) [![Versão v1.0.0](https://img.shields.io/badge/Action-v1.0.0-2088FF?logo=githubactions&logoColor=white)](https://github.com/brunnojob/your-progress/releases/tag/v1.0.0) [![Licença MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-25805A)](LICENSE)

**Da primeira linha de código à revisão de um pull request com evidências.** O ForgeLab reúne trilhas de estudo, um catálogo de ferramentas e uma bancada para investigar falhas de CI, mudanças no código e testes afetados.

[**Abrir a bancada**](https://brunnojob.github.io/your-progress/) · [Estudar Python e Git](https://brunnojob.github.io/your-progress/?study=1) · [Explorar as 76 ferramentas](https://brunnojob.github.io/your-progress/#catalogo) · [Instalar a Action](#github-action)

## Preview do ForgeLab em 46 segundos

[![Preview silencioso do ForgeLab. Mostra o tour, a trilha de estudo, uma falha de CI localizada no código e o catálogo.](public/forge-lab/media/forgelab-preview.gif)](public/forge-lab/media/forgelab-preview-silencioso.mp4)

[Abrir a demonstração interativa](https://brunnojob.github.io/your-progress/) · [Assistir ao MP4 sem áudio](public/forge-lab/media/forgelab-preview-silencioso.mp4)

## Experimente um fluxo

| Quero… | Abra |
| --- | --- |
| Aprender lógica, Python e Git | [**Estudo**](https://brunnojob.github.io/your-progress/?study=1) tem 20 etapas, 25 ideias de projetos e 9 laboratórios. O progresso fica no seu navegador. |
| Descobrir onde o CI quebrou | **Uma verificação falhou** usa as anotações do GitHub Actions para mostrar arquivo e linha no commit, quando o check informa a localização. |
| Revisar um diff | **Pedidos sem perder cobertura** mostra remoção de testes e como registrar uma hipótese de revisão. |
| Entender o impacto de uma mudança | **Checkout em dois runtimes** reúne dependências, diagnósticos e candidatos a testes. |
| Investigar meu projeto | **Minha investigação** combina diff, relatório JSON e evidências de CI, com exportação em JSON e Markdown. |

<details>
<summary>Como o diagnóstico de CI funciona?</summary>

A bancada e a Action consultam as anotações dos checks, sem baixar logs. O resultado inclui o diagnóstico publicado pela ferramenta e uma sugestão de verificação. Se o check não informou arquivo e linha, o caso registra essa limitação. O navegador aceita execuções públicas. A Action e a CLI também podem usar um token com permissões de leitura.

</details>

<details>
<summary>O que está no catálogo?</summary>

São 76 referências pesquisáveis. As 22 ferramentas RevScope vieram do ForgeScope. As outras 54 cobrem colaboração, testes, build, infraestrutura, observabilidade e qualidade. Cada entrada explica para que serve e aponta para a documentação.

</details>

## GitHub Action

A Action **ForgeLab CI Evidence** gera um caso `forgelab-case-v1` a partir de uma execução do GitHub Actions. Use-a com um evento `workflow_run` ou passe a URL da execução em `run-url`. As saídas são `case-path` e `evidence-count`.

```yaml
name: Diagnosticar CI
on:
  workflow_run:
    workflows: [Qualidade]
    types: [completed]
permissions:
  actions: read
  checks: read
jobs:
  evidence:
    if: github.event.workflow_run.conclusion == 'failure'
    runs-on: ubuntu-latest
    steps:
      - uses: brunnojob/your-progress@v1.0.0
        id: forgelab
      - uses: actions/upload-artifact@v4
        with:
          name: forgelab-case
          path: ${{ steps.forgelab.outputs.case-path }}
```

[Copiar o workflow completo](docs/examples/diagnose-ci.yml) · [Ler o guia da CLI e do CI/CD](docs/forge-lab.md)

<details>
<summary>Rodar localmente</summary>

Use Node.js 22.12 ou superior e Python 3.

```sh
git clone https://github.com/brunnojob/your-progress.git
cd your-progress
npm ci --ignore-scripts
npm run dev
```

Para gerar um caso de CI pelo terminal:

```sh
node bin/devstart.mjs ci https://github.com/brunnojob/devstart-lab/actions/runs/38196511827/attempts/1 --case > caso.json
```

Com JDK 21, o modo `scan` roda o motor Java local. A análise Roslyn usa .NET 10. [Detalhes de instalação](docs/forge-lab.md)

</details>

## Comunidade

[Como contribuir](CONTRIBUTING.md) · [Política de segurança](SECURITY.md) · [Reportar um problema](https://github.com/brunnojob/your-progress/issues/new/choose)

## Créditos

Criado por [BrunnoDev](https://github.com/brunnojob). O ForgeLab integra o material de estudo do [DevStart Lab](https://github.com/brunnojob/devstart-lab), o motor do [ForgeScope](https://github.com/brunnojob/forgescope) e o analisador [PatchScope](https://github.com/brunnojob/patchscope). [Licença MIT](LICENSE)
