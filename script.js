(() => {
  "use strict";

  /* =========================================================
     1. Menu Mobile
     ========================================================= */
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* =========================================================
     2. Cards Interativos de Casos de Uso
     ========================================================= */
  const caseCards = document.querySelectorAll(".case-card");

  function toggleCaseCard(card) {
    const isActive = card.classList.toggle("is-active");
    card.setAttribute("aria-expanded", String(isActive));
    const hint = card.querySelector(".case-toggle-hint");
    if (hint) {
      hint.textContent = isActive ? "Ocultar detalhes" : "Ver detalhes técnicos";
    }
  }

  caseCards.forEach((card) => {
    card.addEventListener("click", () => toggleCaseCard(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleCaseCard(card);
      }
    });
  });

  /* =========================================================
     3. Simulador Interativo de Diagnóstico AIOps
     ========================================================= */
  const SCENARIOS = {
    k8s: {
      title: "aiops-cli — kubernetes/prod-payments",
      command: "aiops diagnose k8s --namespace payments --pod api-checkout-7f9b8c --logs 200",
      output: `[INFO] Coletando eventos do pod api-checkout-7f9b8c e últimos 200 logs...
[INFO] Correlacionando com o último rollout (revisão #48 - há 6 min)...

=== DIAGNÓSTICO DA IA ===
• Status detectado : CrashLoopBackOff (Exit Code 137 - OOMKilled)
• Causa provável   : A aplicação excedeu o limite de memória (256Mi) ao carregar o novo cache em memória introduzido no commit a94f2c1.
• Impacto          : 2 de 3 réplicas indisponíveis; risco de degradação no checkout.

=== RECOMENDAÇÃO PRIORITÁRIA ===
1. Mitigação imediata (rollback seguro):
   kubectl rollout undo deployment/api-checkout -n payments

2. Ajuste definitivo no manifesto (Deployment):
   resources:
     requests:
       memory: "256Mi"
     limits:
       memory: "512Mi"

3. Validação pós-correção:
   kubectl top pods -n payments && kubectl get events -n payments --sort-by=.lastTimestamp

[CONFIDENCE: 96% | APROVAÇÃO HUMANA NECESSÁRIA ANTES DE APLICAR EM PRODUÇÃO]`
    },

    cpu: {
      title: "aiops-cli — linux/srv-api-02",
      command: "aiops diagnose host --target srv-api-02.internal --metric cpu-spike",
      output: `[INFO] Analisando métricas do host srv-api-02 (8 vCPUs, Ubuntu 24.04)...
[INFO] Load Average: 14.82 (1m) | CPU User: 91% | IOWait: 4%

=== DIAGNÓSTICO DA IA ===
• Processo ofensivo : worker-report (PID 4821) consumindo 640% de CPU.
• Causa provável    : Loop de retry sem backoff exponencial após timeout na consulta ao PostgreSQL (tabela audit_events sem índice composto).
• Correlação        : Aumento de conexões em estado "active" no banco no mesmo timestamp (21:58 UTC).

=== RECOMENDAÇÃO PRIORITÁRIA ===
1. Inspecionar threads e stack do processo sem derrubar o serviço:
   pidstat -t -p 4821 1 5

2. Aplicar contenção temporária de CPU via systemd/cgroup:
   systemctl set-property worker-report.service CPUQuota=200%

3. Correção estrutural sugerida:
   • Criar índice concorrente: CREATE INDEX CONCURRENTLY idx_audit_org_date ON audit_events (org_id, created_at);
   • Adicionar backoff exponencial + circuit breaker no worker.

[CONFIDENCE: 93% | SEM AÇÃO DESTRUTIVA EXECUTADA AUTOMATICAMENTE]`
    },

    firewall: {
      title: "aiops-cli — devsecops/terraform-sg-audit",
      command: "aiops audit iac --file infra/network/security_groups.tf --policy cis-benchmark",
      output: `[INFO] Escaneando infra/network/security_groups.tf contra políticas CIS & Zero Trust...
[WARN] 1 vulnerabilidade CRÍTICA e 1 alerta MÉDIO encontrados.

=== DIAGNÓSTICO DA IA ===
• Recurso          : aws_security_group.app_nodes (linha 28)
• Achado CRÍTICO   : Regra de ingress liberando TCP/22 (SSH) para 0.0.0.0/0.
• Risco            : Exposição direta da superfície administrativa a ataques de força bruta e varreduras automatizadas.

=== RECOMENDAÇÃO PRIORITÁRIA ===
1. Remover exposição pública da porta 22 e adotar AWS Systems Manager (Session Manager) ou restringir ao CIDR da VPN corporativa:

   ingress {
     description = "SSH restrito via VPN corporativa"
     from_port   = 22
     to_port     = 22
     protocol    = "tcp"
     cidr_blocks = ["10.24.0.0/16"]
   }

2. Validar plano antes do merge no pipeline:
   terraform plan -out=tfplan && checkov -f infra/network/security_groups.tf

[CONFIDENCE: 99% | BLOQUEIO RECOMENDADO NO PULL REQUEST]`
    },

    finops: {
      title: "aiops-cli — finops/aws-cost-anomaly",
      command: "aiops finops analyze --account prod-core --window 7d --anomaly nat-gateway",
      output: `[INFO] Cruzando dados do Cost Explorer, VPC Flow Logs e métricas CloudWatch...
[WARN] Anomalia detectada: +48% no custo de Data Processing do NAT Gateway (US$ 1.140/mês projetado).

=== DIAGNÓSTICO DA IA ===
• Origem do tráfego : Cluster EKS (sub-rede privada) acessando Amazon S3 e ECR via NAT Gateway.
• Causa raiz        : Ausência de VPC Gateway Endpoint para S3 e Interface Endpoint para ECR na tabela de rotas das sub-redes privadas.

=== RECOMENDAÇÃO PRIORITÁRIA ===
1. Provisionar VPC Gateway Endpoint para S3 (custo zero de tráfego interno):
   resource "aws_vpc_endpoint" "s3" {
     vpc_id            = aws_vpc.main.id
     service_name      = "com.amazonaws.sa-east-1.s3"
     vpc_endpoint_type = "Gateway"
     route_table_ids   = aws_route_table.private[*].id
   }

2. Economia estimada:
   • Redução projetada de ~US$ 890/mês (~78% do custo atual de NAT).

[CONFIDENCE: 95% | IMPACTO DE DOWNTIME: ZERO]`
    }
  };

  const scenarioButtons = document.querySelectorAll(".scenario-btn");
  const terminalTitle = document.getElementById("terminalTitle");
  const terminalCommand = document.getElementById("terminalCommand");
  const terminalOutput = document.getElementById("terminalOutput");
  const terminalBody = document.getElementById("terminalBody");
  const typingCursor = document.getElementById("typingCursor");
  const terminalStatus = document.getElementById("terminalStatus");

  const btnReplay = document.getElementById("btnReplay");
  const btnSkip = document.getElementById("btnSkip");
  const btnCopy = document.getElementById("btnCopy");

  let activeScenarioKey = "k8s";
  let typingTimer = null;
  let isTyping = false;

  function stopTyping() {
    if (typingTimer !== null) {
      clearTimeout(typingTimer);
      typingTimer = null;
    }
    isTyping = false;
  }

  function finishTyping(scenario) {
    stopTyping();
    terminalCommand.textContent = scenario.command;
    terminalOutput.textContent = scenario.output;
    typingCursor.classList.add("is-idle");
    terminalStatus.textContent = "Diagnóstico concluído";
    terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  function runScenario(key) {
    const scenario = SCENARIOS[key];
    if (!scenario) return;

    activeScenarioKey = key;
    stopTyping();

    // Atualiza estado visual dos botões de cenário
    scenarioButtons.forEach((btn) => {
      const selected = btn.dataset.scenario === key;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-selected", String(selected));
    });

    terminalTitle.textContent = scenario.title;
    terminalCommand.textContent = "";
    terminalOutput.textContent = "";
    typingCursor.classList.remove("is-idle");
    terminalStatus.textContent = "Analisando telemetria com IA...";
    isTyping = true;

    const cmdText = scenario.command;
    const outText = scenario.output;
    let cmdIndex = 0;
    let outIndex = 0;

    function typeCommand() {
      if (!isTyping) return;
      if (cmdIndex < cmdText.length) {
        terminalCommand.textContent += cmdText.charAt(cmdIndex);
        cmdIndex += 1;
        typingTimer = setTimeout(typeCommand, 16);
      } else {
        typingTimer = setTimeout(typeOutput, 220);
      }
    }

    function typeOutput() {
      if (!isTyping) return;
      if (outIndex < outText.length) {
        // Digita em pequenos blocos de 2 a 4 caracteres para fluidez natural
        const chunkSize = Math.floor(Math.random() * 3) + 2;
        terminalOutput.textContent += outText.slice(outIndex, outIndex + chunkSize);
        outIndex += chunkSize;
        terminalBody.scrollTop = terminalBody.scrollHeight;
        typingTimer = setTimeout(typeOutput, 14);
      } else {
        finishTyping(scenario);
      }
    }

    typeCommand();
  }

  scenarioButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      runScenario(btn.dataset.scenario);
    });
  });

  if (btnReplay) {
    btnReplay.addEventListener("click", () => {
      runScenario(activeScenarioKey);
    });
  }

  if (btnSkip) {
    btnSkip.addEventListener("click", () => {
      const scenario = SCENARIOS[activeScenarioKey];
      if (scenario) finishTyping(scenario);
    });
  }

  if (btnCopy) {
    btnCopy.addEventListener("click", async () => {
      const scenario = SCENARIOS[activeScenarioKey];
      if (!scenario) return;

      const textToCopy = `$ ${scenario.command}\n\n${scenario.output}`;
      try {
        await navigator.clipboard.writeText(textToCopy);
        const originalText = btnCopy.textContent;
        btnCopy.textContent = "Copiado!";
        setTimeout(() => {
          btnCopy.textContent = originalText;
        }, 1600);
      } catch {
        terminalStatus.textContent = "Não foi possível copiar automaticamente";
      }
    });
  }

  // Inicia automaticamente o primeiro cenário ao carregar a página
  runScenario(activeScenarioKey);
})();
