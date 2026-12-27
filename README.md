# IA aplicada à Infraestrutura e DevOps

Landing page estática construída em **HTML, CSS e JavaScript puros** (sem frameworks e sem etapa de build), apresentando casos de uso práticos de Inteligência Artificial em operações de Infraestrutura, Cloud e DevOps, incluindo um simulador interativo estilo terminal.

- **Produção:** https://project-antigravity.brunooliverdevops.workers.dev/
- **Autor:** Produzido por Bruno Oliveira

---

## Visão Geral da Página

1. **Hero**: proposta de valor sobre IA aplicada à Infraestrutura e DevOps, indicadores de impacto e painel visual de telemetria.
2. **Casos de uso interativos**: 5 cards clicáveis (com suporte a teclado) cobrindo *AIOps e Detecção de Anomalias*, *Geração e Revisão de IaC (Terraform/Ansible)*, *Análise Inteligente de Logs*, *Otimização de Custos Cloud (FinOps)* e *Segurança e DevSecOps Automatizado*.
3. **Simulador de diagnóstico AIOps**: painel estilo terminal em JavaScript puro com efeito de digitação, controles de reexecução, pular animação e copiar saída para 4 cenários (*Kubernetes CrashLoopBackOff*, *Pico de CPU no Linux*, *Revisão de regra de firewall* e *Anomalia de custos Cloud*).
4. **Boas práticas e rodapé**: diretrizes de governança (*Human-in-the-loop*, sanitização de segredos, validação em CI/CD e auditoria).

---

## Estrutura do Projeto

| Arquivo | Função |
| --- | --- |
| `index.html` | Estrutura semântica da landing page e metadados de SEO (Open Graph, Twitter Card, `canonical`). |
| `style.css` | Tema dark mode (grafite/preto com destaques ciano/azul), layout responsivo e estilos da página `404.html`. |
| `script.js` | Menu mobile, expansão interativa dos cards e motor do simulador de terminal com efeito de digitação. |
| `_headers` | Cabeçalhos HTTP de segurança (`Content-Security-Policy` estrita, HSTS, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`) e `Cache-Control`. |
| `404.html` | Página de erro personalizada no mesmo tema dark mode. |
| `favicon.svg` | Ícone vetorial exibido na aba do navegador. |
| `robots.txt` | Diretivas para crawlers e referência ao sitemap. |
| `sitemap.xml` | Mapa XML da URL publicada. |
| `wrangler.jsonc` | Configuração do **Cloudflare Workers com Static Assets** (`directory: "."` e `not_found_handling: "404-page"`). |
| `.assetsignore` | Impede que arquivos internos (`wrangler.jsonc`, `.gitignore`, `README.md`, etc.) sejam servidos publicamente. |
| `.gitignore` | Arquivos temporários ignorados pelo Git. |

---

## Processo Completo (Antigravity + GitHub + Cloudflare)

### 1. Desenvolvimento e Planejamento com Google Antigravity
- A landing page inicial foi gerada diretamente no workspace em HTML, CSS e JavaScript puros, com ícones SVG inline e tipografia via Google Fonts (`Inter` e `JetBrains Mono`).
- Em seguida, foi utilizado um fluxo estruturado de planejamento e revisão (`/plan` + `/grill-me`) no **Antigravity** para decidir a arquitetura de publicação:
  - Fluxo de deploy contínuo via GitHub + Cloudflare;
  - Endurecimento de segurança com `_headers` e **CSP estrita** (removendo os estilos inline do HTML para dispensar `'unsafe-inline'`);
  - Pacote completo de SEO (`favicon.svg`, Open Graph, Twitter Card, `canonical`, `robots.txt`, `sitemap.xml`) e página `404.html`;
  - Checklist completo de validação pós-deploy.

### 2. Versionamento no GitHub
- O repositório local foi organizado na branch `main` com `.gitignore` configurado e conectado ao repositório remoto no GitHub (`brunoserraoliveira/project_antigravity`).
- Cada alteração validada localmente (`node --check script.js` e checagem de ausência de estilos/handlers inline) é enviada com `git push origin main`, disparando o deploy automático na Cloudflare.

### 3. Publicação na Cloudflare (Workers com Static Assets)
- No painel da Cloudflare (**Workers & Pages → + Create application → From Git repository → Continue with GitHub**), o repositório foi conectado usando o fluxo moderno de **Workers com Static Assets**.
- Como não há etapa de build, o deploy é controlado pelo `wrangler.jsonc`:
  - **Build command:** *(vazio)*
  - **Deploy command:** `npx wrangler deploy`
  - **Preview builds:** habilitado para gerar URLs de preview automaticamente em Pull Requests.
- O arquivo `.assetsignore` garante que arquivos de configuração e documentação não fiquem acessíveis na borda pública, enquanto `_headers` e `404.html` são aplicados nativamente pela Cloudflare.

### 4. Validação Pós-Deploy
Após a publicação, a validação foi feita via terminal (`curl`) e navegador:

```bash
# 1. Conferir HTTP/2 200 e cabeçalhos de segurança (CSP, HSTS, X-Frame-Options, nosniff)
curl -sI https://project-antigravity.brunooliverdevops.workers.dev/

# 2. Conferir página 404 personalizada e bloqueio de arquivos internos
curl -sI https://project-antigravity.brunooliverdevops.workers.dev/rota-inexistente
curl -sI https://project-antigravity.brunooliverdevops.workers.dev/wrangler.jsonc

# 3. Conferir cache de assets e arquivos de SEO
curl -sI https://project-antigravity.brunooliverdevops.workers.dev/style.css
curl -sI https://project-antigravity.brunooliverdevops.workers.dev/robots.txt
curl -sI https://project-antigravity.brunooliverdevops.workers.dev/sitemap.xml
```

No navegador (DevTools), confirma-se ausência de erros de CSP no console, carregamento correto das fontes, responsividade e funcionamento dos cards e do simulador.

---

## Como Executar Localmente

Você pode abrir `index.html` diretamente no navegador ou subir um servidor HTTP local (recomendado para testar a cópia no clipboard sem restrições de `file://`):

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`.

---

## Conectar um Domínio Próprio (Opcional)

Quando desejar publicar em um domínio próprio gerenciado no DNS da Cloudflare:
1. No painel do Worker, acesse **Settings → Domains & Routes → Add Custom Domain**.
2. Informe o domínio ou subdomínio desejado (a Cloudflare cria o registro DNS e o certificado SSL automaticamente).
3. Atualize a URL base em `index.html` (`canonical` e `og:url`), `robots.txt` e `sitemap.xml`, e envie o commit para `main`.

---

*Produzido por Bruno Oliveira.*
