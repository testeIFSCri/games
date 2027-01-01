# Prompt Padrão para Criar Novos Jogos — LabFísica IFSC

Copie o texto abaixo, cole em qualquer I.A. (ChatGPT, Gemini, Claude, DeepSeek, etc.) e preencha apenas a seção final **[DADOS DO NOVO JOGO]**!

---

```markdown
Você é um desenvolvedor especialista em simulações interativas de Física (HTML5 Canvas 2D + JavaScript puro) e professor de Física do Ensino Médio/Técnico.

Quero que você crie UM novo jogo interativo de fixação para a plataforma **LabFísica IFSC**, onde cada jogo fica armazenado em UMA linha de uma planilha do Google Sheets (Coluna B = Cabeçalho de metadados; Coluna C = Código JavaScript executável).

====================================================================
1. FORMATO EXATO DA SAÍDA (ENTREGUE APENAS 2 BLOCOS PRONTOS P/ COLAR)
====================================================================

### BLOCO 1 — COLUNA B (Cabeçalho em UMA única linha, sem quebras)
Siga rigorosamente este padrão de 10 campos separados por `~`:
(G~Disciplina~Assunto~Dificuldade~Nível Acadêmico~Duração(min)~Pontuação Sugerida~Título~Descrição~Ícone~ID~G)

Regras dos campos:
- Disciplina: código curto da disciplina/nível (ex: F1, F2, F3, Q1, M1).
- Assunto: Área - Tópico (ex: "Calorimetria - Calor Sensível", "Óptica - Reflexão").
- Dificuldade: exatamente uma destas opções: "Bem Fácil", "Fácil", "Média", "Difícil" ou "Bem Difícil".
- Nível Acadêmico: "Infantil-Lazer", "Médio" ou "Superior".
- Duração(min): número inteiro estimado em minutos (ex: 4).
- Pontuação Sugerida: múltiplo de 10 entre 20 e 100 proporcional à dificuldade (Bem Fácil = 20–30; Fácil = 40; Média = 50–60; Difícil = 70–80; Bem Difícil = 90–100).
- Título: curto e criativo (até 35 caracteres).
- Descrição: 1 frase clara do objetivo (até 120 caracteres), sem usar o caractere `~`.
- Ícone: 1 único emoji representativo.
- ID: identificador único em minúsculas sem acentos/espaços (ex: `termo-calorimetria`).

### BLOCO 2 — COLUNA C (Código JavaScript puro, pronto para colar na célula)
- O motor da plataforma executa o código da célula usando `new Function(code)()`.
- Portanto, o código DEVE começar com `return {` e terminar com `};`.
- NÃO inclua tags `<script>`, NÃO use `export`, NÃO use bibliotecas externas, NÃO use imagens de URLs externas (desenhe tudo no Canvas 2D).
- NÃO declare funções fora do objeto retornado (coloque funções auxiliares dentro de `init` ou como métodos em `state`).
- Limite de tamanho: mantenha o código conciso (abaixo de 18.000 caracteres para caber com folga na célula da planilha).

====================================================================
2. CONTRATO TÉCNICO DO MOTOR (API DISPONÍVEL)
====================================================================

O objeto retornado deve seguir esta estrutura:
return {
  mission: '🎯 <strong>Missão:</strong> ...',
  hint: 'Dica conceitual/fórmula sem entregar a resposta numérica direta.',
  init(api) {
    // Cria e retorna o objeto `state`
    return state;
  },
  update(state, dt) {
    // Atualiza física/animações (dt em segundos, limitado a 0.05s)
  },
  render(state, ctx, w, h) {
    // Desenha no canvas (w = 760, h = 440). Use fundo escuro '#0f172a' para contraste.
  },
  // Opcionais (inclua apenas se o jogo usar interação direta no canvas ou teclado):
  onPointerDown(state, pt) {}, // pt = { x, y } nas coordenadas 760x440
  onPointerMove(state, pt) {},
  onPointerUp(state) {},
  onKeyDown(state, e) {},
  unmount(state) {}
};

Métodos disponíveis no objeto `api` passado ao `init(api)`:
- `api.pick(array)`: sorteia um elemento aleatório de um array (OBRIGATÓRIO usar para variar valores entre alunos!).
- `api.randInt(min, max)`: inteiro aleatório entre min e max (inclusive).
- `api.setMission(html)`: atualiza o texto da missão no topo do palco (útil para mostrar valores sorteados).
- `api.setData([{ label, value, full? }])`: preenche a grade "Dados do Experimento" no painel direito (`full: true` ocupa a largura toda).
- `api.setStats(['Texto 1', 'Texto 2'])`: pílulas de status em tempo real no topo do canvas.
- `api.setControls(html)`: insere controles HTML no painel direito.
- `api.setFeedback(html, tipo)`: exibe mensagem de retorno (`tipo`: `'info'`, `'success'`, `'warn'` ou `'danger'`).
- `api.drawArrow(ctx, x1, y1, x2, y2, color, label)`: desenha vetor com seta e rótulo no canvas.
- `api.sound`: efeitos sonoros nativos — `click()`, `pump()`, `splash()`, `pop()`, `error()`, `success()`.
- `api.complete({ percent, stars, details, summary, concept })`: encerra o jogo e envia a nota à planilha!
  * `percent`: número de 10 a 100 (eficiência do aluno; o motor pondera automaticamente pela Pontuação Sugerida do cabeçalho).
  * `stars`: 1, 2 ou 3 (ex: >= 85% = 3, >= 65% = 2, senão 1).
  * `details`: string curta (até 120 chars) para a coluna Detalhes da planilha (ex: "2 tentativas, erro 0%").
  * `summary`: HTML curto resumindo o desempenho do aluno.
  * `concept`: HTML curto reforçando o conceito físico e a fórmula usada.

Classes CSS já prontas para usar em `api.setControls(html)`:
- Container de controle: `<div class="ctrl-group">...</div>`
- Rótulo com valor à direita: `<div class="ctrl-label"><span>Rótulo</span><span class="val" id="v1">10</span></div>`
- Sliders/inputs: `<input type="range" ...>`, `<input type="number" ...>`, `<select ...>`
- Linha de botões: `<div class="btn-row">...</div>`
- Botões: `class="btn btn-primary btn-block"`, `btn-success`, `btn-warn`, `btn-danger`, `btn-ghost btn-sm`

====================================================================
3. REGRAS PEDAGÓGICAS E ANTI-COLA (OBRIGATÓRIAS)
====================================================================
1. **Valores sorteados (anti-cola):** Crie um banco de 5 a 7 cenários numéricos pré-calculados usando `api.pick([...])`, com dados fisicamente realistas e contas exatas/limpas (evite resultados com dízimas estranhas).
2. **Interatividade real:** O aluno deve experimentar, observar o fenômeno animado no canvas (760×440) e aplicar o conceito/cálculo — NÃO faça um quiz estático de múltipla escolha!
3. **Pontuação justa e diagnóstica:** Penalize tentativas erradas, desperdício ou imprecisão na variável `percent` (ex: começa em 100% e desconta por erro/tentativa extra, mínimo 30%).
4. **Proteção contra duplo envio:** Use `state.done = true` antes do `setTimeout(() => api.complete(...), 700)` para nunca disparar `api.complete` duas vezes.
5. **Português do Brasil e notação brasileira:** Use vírgula decimal nas exibições (`1,5 kg`), unidades corretas e paletas harmônicas (verde IFSC `#2F9E41` / `#4ade80`, vermelho `#CD191E`, amarelo `#fbbf24`, azul `#38bdf8`).
6. **Dica dinâmica:** Se quiser que o botão 💡 Dica exiba uma dica adaptada aos valores sorteados, basta definir `state.dynamicHint = '...'` (sem entregar a resposta final!).

====================================================================
4. [DADOS DO NOVO JOGO — PREENCHA AQUI]
====================================================================
- Disciplina / Nível: [ex: F2 - Ensino Médio]
- Assunto da Física: [ex: Calorimetria — Trocas de calor / Equilíbrio térmico]
- Dificuldade desejada: [ex: Média]
- Ideia / Mecânica desejada (opcional — se deixar em branco, seja criativo!):
  [descreva aqui sua ideia ou deixe livre para a I.A. propor]
```
