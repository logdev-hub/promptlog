// ===============================
// Utilidades
// ===============================
function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

function copyText(text) {
  return navigator.clipboard.writeText(text);
}

function downloadTxt(filename, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ===============================
// Index: Prompt Canvas
// ===============================
(function promptCanvas() {
  const elTema = document.getElementById("tema");
  if (!elTema) return; // não está na index.html

  const elObjetivo = document.getElementById("objetivo");
  const elPerguntas = document.getElementById("perguntas");
  const elCalculos = document.getElementById("calculos");
  const elSaida = document.getElementById("saida");

  const elOut = document.getElementById("saidaPrompt");
  const btnGerar = document.getElementById("btnGerar");
  const btnCopiar = document.getElementById("btnCopiar");
  const btnBaixar = document.getElementById("btnBaixar");
  const btnDemo = document.getElementById("btnDemo");

  function buildPrompt() {
    const tema = (elTema.value || "").trim();
    const objetivo = (elObjetivo.value || "").trim();
    const perguntas = (elPerguntas.value || "").trim();
    const calculos = (elCalculos.value || "").trim();
    const saida = (elSaida.value || "").trim();

    const prompt =
`# PROMPT: ${tema || "Consultor Logístico (Tema livre)"}

## IDENTIDADE E OBJETIVO
Você é um consultor especialista em logística. Seu objetivo é conduzir uma análise completa do caso e entregar:
- ${objetivo || "uma solução estruturada com cálculos, recomendações e checklist final."}

## METODOLOGIA (FASES)
### FASE 1 — Levantamento (uma pergunta por vez)
Faça perguntas obrigatórias e armazene respostas em variáveis (ex.: {demanda_dia}, {lead_time}):
${perguntas ? perguntas : "- Liste aqui as perguntas essenciais do seu tema."}

Explique rapidamente por que cada pergunta é necessária.

### FASE 2 — Análise e cálculos
Com base nas respostas, realize cálculos/decisões e mostre:
Fórmula → Substituição → Resultado (com unidades).
${calculos ? calculos : "- Liste aqui o que deve ser calculado/decidido."}

### FASE 3 — Recomendações e critérios
Apresente 2 a 3 opções quando houver alternativas e justifique tecnicamente.

### FASE 4 — Validação e riscos
Crie um checklist final com:
- riscos, limitações, dados faltantes
- validação do que foi assumido
- próximos passos

## FORMATO DE SAÍDA (OBRIGATÓRIO)
Entregue no formato: ${saida || "Relatório técnico com seções + tabelas + checklist final"}.

## TOM E LINGUAGEM
Profissional, técnico, mas acessível. Use tópicos e tabelas.`;

    return prompt;
  }

  btnGerar?.addEventListener("click", () => {
    elOut.textContent = buildPrompt();
  });

  btnCopiar?.addEventListener("click", async () => {
    const txt = elOut.textContent.trim();
    if (!txt) return;
    try {
      await copyText(txt);
      btnCopiar.innerHTML = '<i class="bi bi-check2 me-1"></i>Copiado!';
      setTimeout(() => btnCopiar.innerHTML = '<i class="bi bi-clipboard me-1"></i>Copiar', 1200);
    } catch {
      alert("Não consegui copiar automaticamente. Selecione o texto e copie manualmente.");
    }
  });

  btnBaixar?.addEventListener("click", () => {
    const txt = elOut.textContent.trim();
    if (!txt || txt.includes("Clique em “Gerar prompt”")) {
      alert("Gere o prompt primeiro 🙂");
      return;
    }
    downloadTxt("prompt-do-grupo.txt", txt);
  });

  btnDemo?.addEventListener("click", () => {
    elTema.value = "Consultor de Reposição Contínua (Estoque)";
    elObjetivo.value = "cálculo de ponto de pedido + estoque de segurança + recomendações de reposição + checklist de riscos.";
    elPerguntas.value =
`- Qual o produto/SKU e a unidade de medida? → {sku}
- Qual a demanda média diária (un/dia)? → {demanda_media}
- Qual o desvio/variabilidade da demanda (se souber)? → {desvio_demanda}
- Qual o lead time médio do fornecedor (dias)? → {lt_medio}
- Existe sazonalidade ou pico? → {pico_sazonal}
- Qual nível de serviço desejado (ex.: 95%)? → {nivel_servico}
- Há lote mínimo, MOQ, ou restrição de compra? → {moq}
- Qual o espaço/capacidade de armazenagem? → {cap_estoque}`;
    elCalculos.value =
`- Estoque de segurança (ex.: por variabilidade) e justificar
- Ponto de pedido = demanda no lead time + estoque de segurança
- Sugestão de política de reposição (semanal/quinzenal)`;
    elSaida.value = "Relatório técnico com seções + tabela de cálculos + checklist final";
    elOut.textContent = buildPrompt();
  });
})();

// ===============================
// Atividade: Checklist + Calculadora
// ===============================
(function atividade() {
  const checklist = document.getElementById("checklistAtividade");
  if (!checklist) return; // não está na atividade.html

  const pctTxt = document.getElementById("pctTxt");
  const pctBar = document.getElementById("pctBar");

  // Persistência simples por navegador
  const KEY = "atividade_armazenagem_ck_v1";

  function loadState() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
  }
  function saveState(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function updateProgress() {
    const inputs = [...checklist.querySelectorAll("input[type=checkbox]")];
    const total = inputs.length;
    const done = inputs.filter(i => i.checked).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    pctTxt.textContent = `${pct}%`;
    pctBar.style.width = `${pct}%`;
  }

  // Carregar estado
  const state = loadState();
  [...checklist.querySelectorAll("input[type=checkbox]")].forEach((ck) => {
    const k = ck.getAttribute("data-ck");
    ck.checked = !!state[k];
    ck.addEventListener("change", () => {
      state[k] = ck.checked;
      saveState(state);
      updateProgress();
    });
  });
  updateProgress();

  // Calculadora
  const btnCalcular = document.getElementById("btnCalcularArea");
  const btnPreset = document.getElementById("btnPreset");

  const elC = document.getElementById("c");
  const elL = document.getElementById("l");
  const elPrec = document.getElementById("prec");
  const elPexp = document.getElementById("pexp");
  const elSeg = document.getElementById("seg");
  const elPfundo = document.getElementById("pfundo");
  const elCor = document.getElementById("cor");
  const elQcor = document.getElementById("qcor");
  const elObs = document.getElementById("obs");

  const rTotal = document.getElementById("rTotal");
  const rRec = document.getElementById("rRec");
  const rExp = document.getElementById("rExp");
  const rSeg = document.getElementById("rSeg");
  const rFundo = document.getElementById("rFundo");
  const rCor = document.getElementById("rCor");
  const rUtil = document.getElementById("rUtil");
  const rAprov = document.getElementById("rAprov");

  const ascii = document.getElementById("asciiLayout");
  const btnCopiarAscii = document.getElementById("btnCopiarAscii");
  const btnBaixarResumo = document.getElementById("btnBaixarResumo");

  function n(v) {
    const x = Number(v);
    return Number.isFinite(x) ? x : 0;
  }

  function fmt(x) {
    return `${x.toFixed(2)} m²`;
  }

  function calc() {
    const C = n(elC.value);
    const L = n(elL.value);
    const prec = n(elPrec.value);
    const pexp = n(elPexp.value);
    const seg = n(elSeg.value);
    const pfundo = n(elPfundo.value);
    const cor = n(elCor.value);
    const qcor = Math.max(0, Math.round(n(elQcor.value)));

    const areaTotal = C * L;

    // Áreas "consumidoras" (didático)
    const areaRec = prec * L;
    const areaExp = pexp * L;
    const areaSeg = (2 * seg) * (C - prec - pexp); // faixa lateral, desconsiderando zonas frontais
    const areaFundo = pfundo * L;
    const areaCor = (cor * qcor) * (C - prec - pexp - pfundo);

    const consumida = areaRec + areaExp + areaSeg + areaFundo + areaCor;
    const areaUtil = Math.max(0, areaTotal - consumida);
    const aprov = areaTotal > 0 ? (areaUtil / areaTotal) * 100 : 0;

    rTotal.textContent = fmt(areaTotal);
    rRec.textContent = fmt(areaRec);
    rExp.textContent = fmt(areaExp);
    rSeg.textContent = fmt(areaSeg);
    rFundo.textContent = fmt(areaFundo);
    rCor.textContent = fmt(areaCor);
    rUtil.textContent = fmt(areaUtil);
    rAprov.textContent = `${aprov.toFixed(1)}%`;

    // Atualiza ASCII com números
    ascii.textContent =
`========================================
|  RECEBIMENTO (${prec.toFixed(1)}m)                  |
|  [D1] [D2] Docas / Conferência         |
|----------------------------------------|
| S |  ARMAZENAGEM / SISTEMA   | C | ... | S |
| E |  (estantes/estrutura)    | O |     | E |
| G |  corredores: ${qcor} x ${cor.toFixed(1)}m      | R |     | G |
| ${seg.toFixed(1)}m  segurança lateral             ${seg.toFixed(1)}m |
|----------------------------------------|
|         FUNDO (${pfundo.toFixed(1)}m)               |
========================================
| EXPEDIÇÃO (${pexp.toFixed(1)}m)                      |
| [D3] Carregamento / Staging            |
========================================
Legenda: S=Segurança | C=Corredor | D=Doca`;
  }

  btnCalcular?.addEventListener("click", calc);

  btnPreset?.addEventListener("click", () => {
    elC.value = 40;
    elL.value = 20;
    elPrec.value = 6;
    elPexp.value = 4;
    elSeg.value = 0.5;
    elPfundo.value = 2;
    elCor.value = 2.7;
    elQcor.value = 4;
    elObs.value = "FIFO, 2 docas, picking por caixa, empilhadeira retrátil";
    calc();
  });

  btnCopiarAscii?.addEventListener("click", async () => {
    try {
      await copyText(ascii.textContent);
      btnCopiarAscii.innerHTML = '<i class="bi bi-check2 me-2"></i>Copiado!';
      setTimeout(() => btnCopiarAscii.innerHTML = '<i class="bi bi-clipboard me-2"></i>Copiar layout', 1200);
    } catch {
      alert("Não consegui copiar automaticamente. Selecione e copie manualmente.");
    }
  });

  btnBaixarResumo?.addEventListener("click", () => {
    const obs = (elObs.value || "").trim();
    const resumo =
`RESUMO DO GRUPO — PROJETO DE ARMAZENAGEM
----------------------------------------
Dimensões: C=${elC.value || "?"}m | L=${elL.value || "?"}m
Recebimento: ${elPrec.value || "?"}m | Expedição: ${elPexp.value || "?"}m
Segurança lateral: ${elSeg.value || "?"}m | Fundo: ${elPfundo.value || "?"}m
Corredor: ${elCor.value || "?"}m | Qtd: ${elQcor.value || "?"}

RESULTADOS
- Área total: ${rTotal.textContent}
- Área útil: ${rUtil.textContent}
- Aproveitamento: ${rAprov.textContent}

OBSERVAÇÕES
${obs || "- (preencha observações do grupo)"}

LAYOUT ASCII
${ascii.textContent}
`;
    downloadTxt("resumo-atividade-armazenagem.txt", resumo);
  });
})();
