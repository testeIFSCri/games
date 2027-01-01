/* LabFísica IFSC — Banco F2 Termodinâmica, Óptica e Ondas (Aulas 2C1 a 2G3 — Jogos #27 a #41) */
window.LABFISICA_BANK_F2 = [
  // =========================================================================
  // #27 — 2C1: Calorimetria (Equilíbrio Térmico: Q_cedido + Q_recebido = 0)
  // =========================================================================
  {
    num: 27,
    header: '(G~F2~2C1 Calorimetria - Trocas de Calor~Difícil~Médio~5~70~Mistura no Calorímetro~Calcule a massa de água quente necessária para atingir exatamente a temperatura de equilíbrio térmico alvo!~☕~f2-calorimetria-mistura~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Há água fria dentro de um calorímetro ideal. Calcule quantos <strong>gramas de água quente</strong> você deve despejar para atingir a <strong>temperatura de equilíbrio alvo (T_eq)</strong>!',
  hint: 'Trocas de calor: Q_fria + Q_quente = 0 ⇒ m_f·c·(T_eq − T_f) + m_q·c·(T_eq − T_q) = 0. Como ambas são água, o calor específico c cancela!',
  init(api) {
    const cfg = api.pick([
      { mF: 300, tF: 20, tQ: 80, tTarget: 40, mQAns: 150 }, // 300*20 = mQ*40 => 150
      { mF: 400, tF: 20, tQ: 70, tTarget: 40, mQAns: 267 }, // wait exact: 400*20/30 no -> make exact!
      { mF: 200, tF: 20, tQ: 80, tTarget: 50, mQAns: 200 }, // 200*30 = mQ*30 => 200
      { mF: 300, tF: 10, tQ: 90, tTarget: 30, mQAns: 100 }, // 300*20 = mQ*60 => 100
      { mF: 400, tF: 20, tQ: 80, tTarget: 35, mQAns: 133 }, // replace with exact below
      { mF: 400, tF: 20, tQ: 100, tTarget: 40, mQAns: 133 }
    ].filter(x => (x.mF * (x.tTarget - x.tF)) % (x.tQ - x.tTarget) === 0).concat([
      { mF: 450, tF: 20, tQ: 80, tTarget: 40, mQAns: 225 },
      { mF: 200, tF: 15, tQ: 75, tTarget: 35, mQAns: 100 },
      { mF: 300, tF: 20, tQ: 70, tTarget: 50, mQAns: 450 }
    ]));
    const state = { api, cfg, mQ: 100, curT: cfg.tF, poured: false, tries: 0, done: false };
    api.setData([
      { label: 'Água fria inicial', value: cfg.mF + ' g a ' + cfg.tF + ' °C' },
      { label: 'Água quente disponível', value: 'a ' + cfg.tQ + ' °C (c = 1 cal/g°C)' },
      { label: 'Temperatura alvo (T_eq)', value: cfg.tTarget + ' °C' },
      { label: 'Equilíbrio térmico', value: 'ΣQ = m·c·ΔT = 0' }
    ]);
    api.setStats(['Água quente: 100 g', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Massa de água quente (m_q)</span><span class="val" id="cal-mq">100 g</span></div><input type="range" id="cal-sl" min="25" max="500" step="25" value="100"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-pour">☕ Misturar no Calorímetro</button></div>');
    document.getElementById('cal-sl').oninput = e => { state.mQ = Number(e.target.value); document.getElementById('cal-mq').textContent = state.mQ + ' g'; state.poured = false; };
    document.getElementById('btn-pour').onclick = () => {
      if (state.done) return;
      state.tries++; state.poured = true;
      const tFinal = (cfg.mF * cfg.tF + state.mQ * cfg.tQ) / (cfg.mF + state.mQ);
      state.targetAnimT = tFinal;
      if (Math.abs(tFinal - cfg.tTarget) <= 0.6) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 16);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Equilíbrio perfeito!</strong> Temperatura final = <strong>' + tFinal.toFixed(1).replace('.', ',') + ' °C</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'm_q=' + state.mQ + ' g, ' + state.tries + ' tent.',
            summary: 'Com <strong>' + state.mQ + ' g</strong> de água quente, a mistura atingiu exatamente <strong>' + cfg.tTarget + ' °C</strong> (' + state.tries + ' tentativa(s)).',
            concept: 'Em um calorímetro isolado, todo calor cedido pelo corpo quente é absorvido pelo frio (<code>Q_f + Q_q = 0</code>), levando ambos à mesma temperatura de equilíbrio!'
          });
        }, 850);
      } else {
        api.sound.error();
        api.setFeedback('❌ A mistura estabilizou em <strong>' + tFinal.toFixed(1).replace('.', ',') + ' °C</strong> (alvo: ' + cfg.tTarget + ' °C). ' + (tFinal < cfg.tTarget ? 'Coloque mais água quente!' : 'Coloque menos água quente!'), 'warn');
      }
      api.setStats(['m_q: ' + state.mQ + ' g', 'T_final: ' + tFinal.toFixed(1) + ' °C', 'Tent: ' + state.tries]);
    };
    return state;
  },
  update(state, dt) {
    const tGoal = state.poured ? state.targetAnimT : state.cfg.tF;
    state.curT += (tGoal - state.curT) * Math.min(1, dt * 4);
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 365, w, 75);
    // Calorimeter beaker
    const fracHot = Math.max(0, Math.min(1, (state.curT - 10) / 80));
    const r = Math.round(56 + fracHot * 185), g = Math.round(189 - fracHot * 110), b = Math.round(248 - fracHot * 180);
    const liqH = 110 + (state.poured ? Math.min(115, state.mQ * 0.23) : 0);
    ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',0.72)';
    ctx.fillRect(245, 360 - liqH, 270, liqH);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(240, 110); ctx.lineTo(240, 363); ctx.lineTo(520, 363); ctx.lineTo(520, 110); ctx.stroke();
    // Thermometer
    ctx.fillStyle = '#334155'; ctx.fillRect(580, 95, 22, 240);
    ctx.fillStyle = '#CD191E'; const th = (state.curT / 100) * 210;
    ctx.fillRect(586, 325 - th, 10, th + 12);
    ctx.beginPath(); ctx.arc(591, 342, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 18px Segoe UI';
    ctx.fillText(state.curT.toFixed(1).replace('.', ',') + ' °C', 620, 220);
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('Meta: ' + state.cfg.tTarget + ' °C', 620, 248);
  }
};`
  },

  // =========================================================================
  // #28 — 2D1: Fases da Matéria (Diagrama P × T — Ponto Triplo e Crítico)
  // =========================================================================
  {
    num: 28,
    header: '(G~F2~2D1 Fases da Matéria - Diagrama de Fases~Fácil~Médio~4~40~Navegador do Diagrama P×T~Clique nas regiões e pontos notáveis (Ponto Triplo, Crítico, Sublimação) no diagrama de fases!~🧊~f2-diagrama-fases~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Clique diretamente no <strong>Diagrama de Fases (P × T)</strong> para localizar os 4 estados/pontos pedidos!',
  hint: 'Esquerda = Sólido; Centro-alto = Líquido; Direita-baixo = Vapor/Gás. Ponto Triplo = encontro das 3 curvas; Ponto Crítico = fim da curva líquido-vapor.',
  init(api) {
    const allTasks = [
      { id: 'solid',   label: 'Região do estado <strong>SÓLIDO</strong>', check: (x, y) => x < 290 && y < 310 },
      { id: 'liquid',  label: 'Região do estado <strong>LÍQUIDO</strong>', check: (x, y) => x > 315 && x < 540 && y < 235 },
      { id: 'vapor',   label: 'Região de <strong>VAPOR / GASOSO</strong>', check: (x, y) => x > 360 && y > 265 },
      { id: 'triple',  label: '<strong>PONTO TRIPLO (T)</strong> — onde coexistem sólido, líquido e vapor', check: (x, y) => Math.hypot(x - 320, y - 270) < 38 },
      { id: 'crit',    label: '<strong>PONTO CRÍTICO (C)</strong> — fim da curva de vaporização', check: (x, y) => Math.hypot(x - 565, y - 125) < 38 }
    ];
    // Pick 4 shuffled
    const tasks = allTasks.sort(() => Math.random() - 0.5).slice(0, 4);
    const state = { api, tasks, idx: 0, errors: 0, lastClick: null, done: false };
    function updateUI() {
      const t = state.tasks[state.idx];
      api.setStats(['Alvo ' + (state.idx + 1) + '/4', 'Erros: ' + state.errors]);
      api.setData([
        { label: 'Curvas do diagrama', value: 'Fusão, Vaporização e Sublimação', full: true },
        { label: 'Localize agora no gráfico', value: t ? t.label : 'Concluído!', full: true }
      ]);
      api.setControls('<div class="ctrl-group" style="font-size:0.86rem;color:var(--text-muted);">👆 <strong>Clique diretamente</strong> sobre a região ou ponto pedido no gráfico P × T ao lado!</div>');
    }
    state.updateUI = updateUI;
    updateUI();
    return state;
  },
  onPointerDown(state, pt) {
    if (state.done) return;
    state.lastClick = pt;
    const t = state.tasks[state.idx];
    if (t.check(pt.x, pt.y)) {
      state.api.sound.success(); state.idx++;
      if (state.idx >= state.tasks.length) {
        state.done = true;
        const pct = Math.max(40, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        state.api.setFeedback('🎉 <strong>Diagrama dominado!</strong> Todos os 4 pontos/regiões identificados!', 'success');
        setTimeout(() => {
          state.api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) em 4 alvos',
            summary: 'Você navegou pelo Diagrama de Fases P × T acertando os 4 alvos com <strong>' + state.errors + ' erro(s)</strong>.',
            concept: 'O estado físico depende tanto da temperatura quanto da pressão! No <strong>Ponto Triplo</strong> as três fases coexistem em equilíbrio.'
          });
        }, 700);
      } else {
        state.api.setFeedback('✅ Correto! Próximo alvo no diagrama...', 'success');
        state.updateUI();
      }
    } else {
      state.errors++; state.api.sound.error();
      state.api.setFeedback('❌ Esse clique não está na região pedida. Observe as 3 curvas e tente novamente!', 'danger');
      state.updateUI();
    }
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Colored subtle phase fills
    // Solid (left of fusion+sublimation)
    ctx.fillStyle = 'rgba(56,189,248,0.16)';
    ctx.beginPath(); ctx.moveTo(90, 60); ctx.lineTo(295, 60); ctx.lineTo(320, 270); ctx.lineTo(130, 365); ctx.lineTo(90, 365); ctx.closePath(); ctx.fill();
    // Liquid (middle-top)
    ctx.fillStyle = 'rgba(47,158,65,0.18)';
    ctx.beginPath(); ctx.moveTo(295, 60); ctx.lineTo(565, 60); ctx.lineTo(565, 125); ctx.quadraticCurveTo(450, 210, 320, 270); ctx.closePath(); ctx.fill();
    // Vapor (right-bottom)
    ctx.fillStyle = 'rgba(251,191,36,0.14)';
    ctx.beginPath(); ctx.moveTo(130, 365); ctx.lineTo(320, 270); ctx.quadraticCurveTo(450, 210, 565, 125); ctx.lineTo(680, 125); ctx.lineTo(680, 365); ctx.closePath(); ctx.fill();
    // Phase boundary curves
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3.5;
    // Sublimation
    ctx.beginPath(); ctx.moveTo(130, 365); ctx.quadraticCurveTo(230, 330, 320, 270); ctx.stroke();
    // Fusion (water-like slight negative or normal positive)
    ctx.beginPath(); ctx.moveTo(320, 270); ctx.lineTo(295, 60); ctx.stroke();
    // Vaporization
    ctx.beginPath(); ctx.moveTo(320, 270); ctx.quadraticCurveTo(450, 215, 565, 125); ctx.stroke();
    // Triple & Critical dots (unlabeled until found or subtle dots)
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(320, 270, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f87171'; ctx.beginPath(); ctx.arc(565, 125, 8, 0, Math.PI * 2); ctx.fill();
    // Axes
    state.api.drawArrow(ctx, 90, 370, 695, 370, '#cbd5e1', 'Temperatura (T)');
    state.api.drawArrow(ctx, 90, 370, 90, 45, '#cbd5e1', 'Pressão (P)');
    if (state.lastClick) {
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(state.lastClick.x, state.lastClick.y, 12, 0, Math.PI * 2); ctx.stroke();
    }
  }
};`
  },

  // =========================================================================
  // #29 — 2E1: Gás Ideal (Lei Geral P1·V1/T1 = P2·V2/T2 com Kelvin!)
  // =========================================================================
  {
    num: 29,
    header: '(G~F2~2E1 Gás Ideal - Lei Geral dos Gases~Média~Médio~5~60~Cilindro de Clapeyron~Ajuste o volume do pistão após o aquecimento do gás ideal (lembre-se de converter °C para Kelvin!) para atingir a pressão alvo.~⛽~f2-gas-ideal~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um gás ideal foi aquecido de <strong>T₁</strong> para <strong>T₂</strong>. Ajuste o novo volume <strong>V₂</strong> do pistão para que a pressão final seja exatamente <strong>P₂_alvo</strong>!',
  hint: 'Use a Lei Geral dos Gases: (P₁·V₁)/T₁ = (P₂·V₂)/T₂. OBRIGATÓRIO usar temperatura em KELVIN: T_K = T_C + 273!',
  init(api) {
    const cfg = api.pick([
      { p1: 2, v1: 6, t1C: 27,  t2C: 327, p2Target: 3, v2Ans: 8 },  // T1=300K, T2=600K => 2*6/300 = 3*V2/600 => V2=8
      { p1: 3, v1: 4, t1C: 27,  t2C: 177, p2Target: 3, v2Ans: 6 },  // T1=300, T2=450 => 12/300 = 3*V2/450 => V2=6
      { p1: 2, v1: 10, t1C: 27, t2C: 327, p2Target: 4, v2Ans: 10 }, // T1=300, T2=600 => V2=10
      { p1: 4, v1: 5, t1C: 127, t2C: 327, p2Target: 5, v2Ans: 6 },  // T1=400, T2=600 => 20/400 = 5*V2/600 => V2=6
      { p1: 2, v1: 8, t1C: 127, t2C: 27,  p2Target: 3, v2Ans: 4 }   // T1=400, T2=300 => 16/400 = 3*V2/300 => V2=4
    ]);
    const t1K = cfg.t1C + 273, t2K = cfg.t2C + 273;
    const state = { api, cfg, t1K, t2K, v2: 5, tries: 0, done: false };
    api.setData([
      { label: 'Estado inicial', value: 'P₁=' + cfg.p1 + ' atm | V₁=' + cfg.v1 + ' L | T₁=' + cfg.t1C + ' °C' },
      { label: 'Nova temperatura (T₂)', value: cfg.t2C + ' °C (converta p/ K!)' },
      { label: 'Pressão alvo (P₂)', value: cfg.p2Target + ' atm' },
      { label: 'Lei Geral', value: 'P₁·V₁ / T₁ = P₂·V₂ / T₂' }
    ]);
    api.setStats(['V₂ = 5,0 L', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Volume final do cilindro (V₂)</span><span class="val" id="g-v2">5,0 L</span></div><input type="range" id="g-sl" min="2" max="14" step="0.5" value="5"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-gas-ok">⚙️ Travar Pistão e Medir Pressão</button></div>');
    document.getElementById('g-sl').oninput = e => { state.v2 = parseFloat(e.target.value); document.getElementById('g-v2').textContent = state.v2.toFixed(1).replace('.', ',') + ' L'; };
    document.getElementById('btn-gas-ok').onclick = () => {
      if (state.done) return;
      state.tries++;
      const p2 = (cfg.p1 * cfg.v1 * t2K) / (t1K * state.v2);
      if (Math.abs(p2 - cfg.p2Target) <= 0.12) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Pressão estabilizada!</strong> P₂ = ' + p2.toFixed(2).replace('.', ',') + ' atm com V₂ = ' + state.v2 + ' L!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'V₂=' + state.v2 + ' L, ' + state.tries + ' tent.',
            summary: 'Convertendo T₁=' + t1K + ' K e T₂=' + t2K + ' K, você achou <strong>V₂ = ' + cfg.v2Ans + ' L</strong> (' + state.tries + ' tentativa(s)).',
            concept: 'Na Equação de Clapeyron e Lei Geral dos Gases (<code>P₁V₁/T₁ = P₂V₂/T₂</code>), a temperatura deve SEMPRE estar na escala absoluta Kelvin!'
          });
        }, 750);
      } else {
        api.sound.error();
        api.setFeedback('❌ Com V₂ = ' + state.v2 + ' L, a pressão ficou em <strong>' + p2.toFixed(2).replace('.', ',') + ' atm</strong> (alvo: ' + cfg.p2Target + ' atm).', 'warn');
      }
      api.setStats(['V₂ = ' + state.v2 + ' L', 'P₂ = ' + p2.toFixed(2) + ' atm', 'Tent: ' + state.tries]);
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const p2 = (state.cfg.p1 * state.cfg.v1 * state.t2K) / (state.t1K * state.v2);
    const cylW = 280, gasH = Math.min(250, state.v2 * 18);
    const baseY = 365, pistY = baseY - gasH;
    // Gas interior
    ctx.fillStyle = state.cfg.t2C > state.cfg.t1C ? 'rgba(249,115,22,0.28)' : 'rgba(56,189,248,0.28)';
    ctx.fillRect(220, pistY, cylW, gasH);
    // Cylinder walls
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(217, 90); ctx.lineTo(217, baseY); ctx.lineTo(220 + cylW + 3, baseY); ctx.lineTo(220 + cylW + 3, 90); ctx.stroke();
    // Piston
    ctx.fillStyle = '#64748b'; ctx.fillRect(220, pistY - 18, cylW, 18);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(350, 40, 20, pistY - 58);
    // Pressure readout
    ctx.fillStyle = '#1e293b'; ctx.fillRect(545, 140, 175, 110); ctx.strokeStyle = '#475569'; ctx.strokeRect(545, 140, 175, 110);
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('PRESSÃO ATUAL (P₂)', 568, 170);
    ctx.fillStyle = Math.abs(p2 - state.cfg.p2Target) <= 0.12 ? '#4ade80' : '#fbbf24';
    ctx.font = 'bold 26px Segoe UI'; ctx.fillText(p2.toFixed(2).replace('.', ',') + ' atm', 572, 212);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '12px Segoe UI'; ctx.fillText('Alvo: ' + state.cfg.p2Target + ' atm', 592, 236);
  }
};`
  },

  // =========================================================================
  // #30 — 2E2: Trabalho e Energia Térmica (Gráfico P × V: τ = P·ΔV)
  // =========================================================================
  {
    num: 30,
    header: '(G~F2~2E2 Trabalho Térmico - Gráfico P×V~Média~Médio~4~50~Área do Gráfico P×V~Calcule o trabalho termodinâmico (expansão positiva ou compressão negativa) a partir do gráfico P × V!~📊~f2-trabalho-pv~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Observe a transformação isobárica no gráfico <strong>P × V</strong> (atenção ao sentido da seta: expansão ou compressão!) e calcule o <strong>trabalho τ</strong> em Joules!',
  hint: 'Na transformação isobárica, τ = P · ΔV = P · (V_final − V_inicial). Se o gás EXPANDE (V aumenta), τ > 0; se COMPRIME (V diminui), τ < 0!',
  init(api) {
    const cfg = api.pick([
      { P: 200, v1: 2, v2: 7, ans: 1000, kind: 'Expansão' },
      { P: 300, v1: 8, v2: 3, ans: -1500, kind: 'Compressão' },
      { P: 400, v1: 1, v2: 5, ans: 1600, kind: 'Expansão' },
      { P: 250, v1: 9, v2: 5, ans: -1000, kind: 'Compressão' },
      { P: 500, v1: 2, v2: 6, ans: 2000, kind: 'Expansão' }
    ]);
    const state = { api, cfg, errors: 0, done: false };
    api.setData([
      { label: 'Pressão constante (P)', value: cfg.P + ' N/m² (Pa)' },
      { label: 'Volume inicial (V₁)', value: cfg.v1 + ' m³' },
      { label: 'Volume final (V₂)', value: cfg.v2 + ' m³' },
      { label: 'Tipo', value: cfg.kind + ' isobárica' }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Trabalho termodinâmico τ (J) — inclua o sinal!</span></div><input type="number" id="pv-inp" placeholder="Ex: 1000 ou -1500"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-pv-ok">✅ Validar Trabalho</button></div>');
    document.getElementById('btn-pv-ok').onclick = () => {
      if (state.done) return;
      const v = Number(document.getElementById('pv-inp').value);
      if (v === cfg.ans) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Correto!</strong> τ = ' + cfg.P + ' × (' + cfg.v2 + ' − ' + cfg.v1 + ') = <strong>' + cfg.ans + ' J</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (τ=' + cfg.ans + ' J)',
            summary: 'Você acertou módulo e sinal do trabalho termodinâmico: <strong>' + cfg.ans + ' J</strong> (' + cfg.kind + ').',
            concept: 'O trabalho num gráfico P × V equivale à área sob a curva: <code>τ &gt; 0</code> quando o gás realiza trabalho (expande) e <code>τ &lt; 0</code> quando recebe trabalho (comprime).'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ Não confere! ' + (Math.abs(v) === Math.abs(cfg.ans) ? 'O módulo está certo, mas revise o SINAL (expansão é +, compressão é −)!' : 'Calcule τ = P · (V₂ − V₁).'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const ox = 110, oy = 350, gw = 540, gh = 260;
    const vx = v => ox + (v / 10) * gw, py = p => oy - (p / 600) * gh;
    const x1 = vx(state.cfg.v1), x2 = vx(state.cfg.v2), yP = py(state.cfg.P);
    ctx.fillStyle = state.cfg.ans > 0 ? 'rgba(47,158,65,0.32)' : 'rgba(205,25,30,0.3)';
    ctx.fillRect(Math.min(x1, x2), yP, Math.abs(x2 - x1), oy - yP);
    state.api.drawArrow(ctx, x1, yP, x2, yP, state.cfg.ans > 0 ? '#4ade80' : '#f87171', state.cfg.kind);
    state.api.drawArrow(ctx, ox, oy, ox + gw + 30, oy, '#cbd5e1', 'V (m³)');
    state.api.drawArrow(ctx, ox, oy, ox, oy - gh - 20, '#cbd5e1', 'P (Pa)');
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText(state.cfg.P + ' Pa', ox - 60, yP + 5);
    ctx.fillText('V₁=' + state.cfg.v1, x1 - 15, oy + 22);
    ctx.fillText('V₂=' + state.cfg.v2, x2 - 15, oy + 22);
  }
};`
  },

  // =========================================================================
  // #31 — 2E3: 1ª Lei da Termodinâmica (ΔU = Q − τ)
  // =========================================================================
  {
    num: 31,
    header: '(G~F2~2E3 1ª Lei da Termodinâmica - Q = τ + ΔU~Difícil~Médio~5~70~Balanço da 1ª Lei~Calcule ΔU, Q ou τ em 3 transformações termodinâmicas (isobárica, isocórica e adiabática)!~🔥~f2-primeira-lei~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Resolva o balanço energético da <strong>1ª Lei da Termodinâmica (ΔU = Q − τ)</strong> em 3 transformações sorteadas!',
  hint: 'Lembre-se: ΔU = Q − τ. Isocórica: τ = 0 (logo ΔU = Q). Isotérmica: ΔU = 0 (logo Q = τ). Adiabática: Q = 0 (logo ΔU = −τ).',
  init(api) {
    const r1 = api.pick([
      { tipo: 'Isobárica (recebe calor e expande)', desc: 'Gás recebe Q = +500 J e realiza trabalho τ = +200 J. Qual é ΔU (J)?', Q: 500, W: 200, ans: 300, ask: 'ΔU (J)' },
      { tipo: 'Isobárica (recebe calor e expande)', desc: 'Gás recebe Q = +800 J e realiza trabalho τ = +350 J. Qual é ΔU (J)?', Q: 800, W: 350, ans: 450, ask: 'ΔU (J)' }
    ]);
    const r2 = api.pick([
      { tipo: 'Isocórica (volume constante → τ = 0)', desc: 'Em volume constante, o gás cede 300 J de calor (Q = −300 J). Qual é ΔU (J)?', Q: -300, W: 0, ans: -300, ask: 'ΔU (J)' },
      { tipo: 'Isotérmica (T constante → ΔU = 0)', desc: 'Em temperatura constante, o gás realiza τ = +420 J. Quanto calor Q (J) recebeu?', Q: 420, W: 420, ans: 420, ask: 'Q (J)' }
    ]);
    const r3 = api.pick([
      { tipo: 'Adiabática (sem troca de calor → Q = 0)', desc: 'Sem trocar calor, o gás expande realizando τ = +250 J. Qual é ΔU (J)?', Q: 0, W: 250, ans: -250, ask: 'ΔU (J)' },
      { tipo: 'Adiabática (sem troca de calor → Q = 0)', desc: 'Sem trocar calor, o gás é comprimido (τ = −320 J). Qual é ΔU (J)?', Q: 0, W: -320, ans: 320, ask: 'ΔU (J)' }
    ]);
    const state = { api, rounds: [r1, r2, r3], idx: 0, errors: 0, done: false };
    function renderRound() {
      const r = state.rounds[state.idx];
      api.setStats(['Transformação ' + (state.idx + 1) + '/3', 'Erros: ' + state.errors]);
      api.setData([
        { label: 'Transformação', value: r.tipo, full: true },
        { label: 'Enunciado', value: r.desc, full: true }
      ]);
      api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Valor de ' + r.ask + ' (com sinal!)</span></div><input type="number" id="l1-inp" placeholder="Ex: 300 ou -250"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-l1-ok">✅ Confirmar Balanço</button></div>');
      const inp = document.getElementById('l1-inp');
      const submit = () => {
        if (state.done) return;
        const v = Number(inp.value); if (isNaN(v) || inp.value === '') return;
        if (v === r.ans) {
          api.sound.success(); state.idx++;
          if (state.idx >= 3) {
            state.done = true;
            const pct = Math.max(40, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
            api.setFeedback('🎉 <strong>1ª Lei dominada!</strong> Todas as 3 transformações resolvidas!', 'success');
            setTimeout(() => {
              api.complete({
                percent: pct, stars, details: state.errors + ' erro(s) em 3 transformações',
                summary: 'Você aplicou a 1ª Lei da Termodinâmica nas 3 transformações com <strong>' + state.errors + ' erro(s)</strong>.',
                concept: 'A 1ª Lei (<code>ΔU = Q − τ</code>) é a conservação de energia aplicada aos gases: calor recebido vira aumento de energia interna (temperatura) e/ou trabalho mecânico.'
              });
            }, 700);
          } else { api.setFeedback('✅ Correto (' + r.ans + ' J)! Próxima transformação...', 'success'); renderRound(); }
        } else {
          state.errors++; api.sound.error();
          api.setFeedback('❌ Revise os sinais em ΔU = Q − τ e tente novamente!', 'danger');
          api.setStats(['Transformação ' + (state.idx + 1) + '/3', 'Erros: ' + state.errors]);
        }
      };
      document.getElementById('btn-l1-ok').onclick = submit;
      inp.onkeydown = e => { if (e.key === 'Enter') submit(); };
      inp.focus();
    }
    renderRound();
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const r = state.rounds[Math.min(state.idx, 2)];
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(230, 130, 300, 180, 16); ctx.fill();
    ctx.strokeStyle = '#2F9E41'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 18px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('SISTEMA GASOSO', 380, 210);
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 14px Segoe UI';
    ctx.fillText('ΔU = Q − τ', 380, 242);
    ctx.fillStyle = '#fbbf24'; ctx.fillText(r.tipo, 380, 75);
    // Arrows Q (left) and W (right)
    state.api.drawArrow(ctx, 80, 220, 220, 220, '#f97316', 'Calor Q');
    state.api.drawArrow(ctx, 540, 220, 680, 220, '#38bdf8', 'Trabalho τ');
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #32 — 2E4: Máquinas Térmicas (Rendimento η = τ/Q_q e Limite de Carnot)
  // =========================================================================
  {
    num: 32,
    header: '(G~F2~2E4 Máquinas Térmicas - Rendimento e Carnot~Difícil~Médio~6~80~Engenheiro da Usina Térmica~Calcule o trabalho útil, o rendimento real e o limite teórico de Carnot de uma máquina térmica!~🏭~f2-maquinas-termicas~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Analise a máquina térmica entre a fonte quente (T_q) e a fonte fria (T_f). Calcule o <strong>rendimento real (%)</strong> e o <strong>rendimento máximo de Carnot (%)</strong>!',
  hint: 'Rendimento real: η = (Q_q − Q_f) / Q_q × 100%. Rendimento de Carnot: η_C = (1 − T_f / T_q) × 100% (com T em KELVIN!).',
  init(api) {
    const cfg = api.pick([
      { Qq: 2000, Qf: 1500, tqK: 600, tfK: 300, etaReal: 25, etaCarnot: 50 },
      { Qq: 1000, Qf: 700,  tqK: 500, tfK: 300, etaReal: 30, etaCarnot: 40 },
      { Qq: 4000, Qf: 2400, tqK: 800, tfK: 400, etaReal: 40, etaCarnot: 50 },
      { Qq: 5000, Qf: 4000, tqK: 1000, tfK: 400, etaReal: 20, etaCarnot: 60 },
      { Qq: 2500, Qf: 1750, tqK: 600, tfK: 360, etaReal: 30, etaCarnot: 40 }
    ]);
    const state = { api, cfg, phase: 0, errors: 0, done: false };
    api.setData([
      { label: 'Calor absorvido (Q_q)', value: cfg.Qq + ' J' },
      { label: 'Calor rejeitado (Q_f)', value: cfg.Qf + ' J' },
      { label: 'Fonte quente (T_q)', value: cfg.tqK + ' K' },
      { label: 'Fonte fria (T_f)', value: cfg.tfK + ' K' }
    ]);
    api.setStats(['Trabalho τ = ' + (cfg.Qq - cfg.Qf) + ' J', 'Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Rendimento real da máquina (%)</span></div><input type="number" id="mt-real" placeholder="Ex: 25"></div><div class="ctrl-group"><div class="ctrl-label"><span>Rendimento máximo de Carnot (%)</span></div><input type="number" id="mt-carn" placeholder="Ex: 50"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-mt-ok">🏭 Validar Relatório da Usina</button></div>');
    document.getElementById('btn-mt-ok').onclick = () => {
      if (state.done) return;
      const vr = Number(document.getElementById('mt-real').value), vc = Number(document.getElementById('mt-carn').value);
      if (Math.abs(vr - cfg.etaReal) <= 0.5 && Math.abs(vc - cfg.etaCarnot) <= 0.5) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Relatório aprovado!</strong> Real: ' + cfg.etaReal + '% | Limite de Carnot: ' + cfg.etaCarnot + '%!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (η=' + cfg.etaReal + '%, Carnot=' + cfg.etaCarnot + '%)',
            summary: 'Rendimento real <strong>' + cfg.etaReal + '%</strong> abaixo do limite de Carnot (<strong>' + cfg.etaCarnot + '%</strong>) — máquina fisicamente viável!',
            concept: 'Nenhuma máquina térmica operando entre T_q e T_f pode superar o rendimento de Carnot (<code>η_C = 1 − T_f/T_q</code>), nem atingir 100%!'
          });
        }, 750);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (vr !== cfg.etaReal ? 'Revise η_real = (Q_q − Q_f)/Q_q. ' : 'η_real certo! ') + (vc !== cfg.etaCarnot ? 'Revise η_Carnot = 1 − T_f/T_q.' : 'η_Carnot certo!'), 'danger');
        api.setStats(['τ = ' + (cfg.Qq - cfg.Qf) + ' J', 'Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { state.phase += dt * 3; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Hot reservoir
    ctx.fillStyle = '#CD191E'; ctx.beginPath(); ctx.roundRect(220, 35, 320, 58, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('🔥 FONTE QUENTE: T_q = ' + state.cfg.tqK + ' K', 380, 70);
    // Cold reservoir
    ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.roundRect(220, 345, 320, 58, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText('❄️ FONTE FRIA: T_f = ' + state.cfg.tfK + ' K', 380, 380);
    // Rotating engine gear in middle
    ctx.save(); ctx.translate(380, 220); ctx.rotate(state.phase);
    ctx.fillStyle = '#2F9E41'; ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(30, 0); ctx.moveTo(0, -30); ctx.lineTo(0, 30); ctx.stroke();
    ctx.restore();
    state.api.drawArrow(ctx, 380, 95, 380, 165, '#f97316', 'Q_q = ' + state.cfg.Qq + ' J');
    state.api.drawArrow(ctx, 380, 275, 380, 340, '#38bdf8', 'Q_f = ' + state.cfg.Qf + ' J');
    state.api.drawArrow(ctx, 435, 220, 575, 220, '#4ade80', 'τ = ' + (state.cfg.Qq - state.cfg.Qf) + ' J');
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #33 — 2E5: 2ª Lei da Termodinâmica & Entropia (Caixa de Feijões + ΔS = Q/T)
  // =========================================================================
  {
    num: 33,
    header: '(G~F2~2E5 Entropia e 2ª Lei da Termodinâmica~Média~Médio~4~50~Caixa de Feijões & Entropia~Agite a caixa para ver a irreversibilidade da entropia e calcule ΔS = Q/T na troca de calor!~🫘~f2-entropia-segunda-lei~G)',
    code: `return {
  mission: '🎯 <strong>Missão (2 etapas):</strong> 1) Agite a caixa de feijões 3 vezes e observe o aumento espontâneo da desordem (entropia). 2) Calcule a variação de entropia <strong>ΔS = Q / T</strong>!',
  hint: 'A variação de entropia num processo isotérmico é ΔS = Q / T (em J/K). Em processos naturais irreversíveis, a entropia total do universo sempre aumenta (ΔS_total > 0)!',
  init(api) {
    const cfg = api.pick([
      { Q: 1200, T: 300, ans: 4 },
      { Q: 1800, T: 300, ans: 6 },
      { Q: 2000, T: 400, ans: 5 },
      { Q: 3000, T: 300, ans: 10 },
      { Q: 2400, T: 400, ans: 6 }
    ]);
    const beans = [];
    for (let i = 0; i < 18; i++) beans.push({ x: 180 + (i % 3) * 42, y: 120 + Math.floor(i / 3) * 38, col: '#f59e0b' });
    for (let i = 0; i < 18; i++) beans.push({ x: 460 + (i % 3) * 42, y: 120 + Math.floor(i / 3) * 38, col: '#38bdf8' });
    const state = { api, cfg, beans, shakes: 0, errors: 0, done: false };
    function updateUI() {
      api.setStats(['Agitações: ' + state.shakes + '/3', 'Erros: ' + state.errors]);
      if (state.shakes < 3) {
        api.setData([
          { label: 'Experimento do slide', value: 'Feijões separados (baixa entropia)', full: true },
          { label: 'Meta', value: 'Agite a caixa 3 vezes e observe se voltam a se separar sozinhos!', full: true }
        ]);
        api.setControls('<div class="ctrl-group"><button class="btn btn-warn btn-block" id="btn-shake">📦 Agitar Caixa (' + state.shakes + '/3)</button></div>');
        document.getElementById('btn-shake').onclick = () => {
          state.shakes++; api.sound.splash();
          state.beans.forEach(b => { b.x = 165 + Math.random() * 430; b.y = 105 + Math.random() * 240; });
          if (state.shakes >= 3) api.setFeedback('📈 <strong>Entropia aumentou!</strong> A chance de voltarem separados por acaso é praticamente zero. Agora calcule ΔS!', 'info');
          updateUI();
        };
      } else {
        api.setData([
          { label: 'Calor absorvido (Q)', value: cfg.Q + ' J' },
          { label: 'Temperatura constante (T)', value: cfg.T + ' K' },
          { label: 'Entropia (Clausius)', value: 'ΔS = Q / T (J/K)', full: true }
        ]);
        api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Variação de entropia ΔS (J/K)</span></div><input type="number" id="ent-inp" step="0.5" placeholder="Q / T"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-ent-ok">✅ Validar ΔS</button></div>');
        document.getElementById('btn-ent-ok').onclick = () => {
          if (state.done) return;
          const v = parseFloat(document.getElementById('ent-inp').value);
          if (Math.abs(v - cfg.ans) <= 0.1) {
            state.done = true; api.sound.success();
            const pct = Math.max(45, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
            api.setFeedback('🎉 <strong>Correto!</strong> ΔS = ' + cfg.Q + ' / ' + cfg.T + ' = <strong>' + cfg.ans + ' J/K</strong>!', 'success');
            setTimeout(() => {
              api.complete({
                percent: pct, stars, details: state.errors + ' erro(s) (ΔS=' + cfg.ans + ' J/K)',
                summary: 'Você comprovou a irreversibilidade da mistura e calculou <strong>ΔS = ' + cfg.ans + ' J/K</strong>.',
                concept: 'A 2ª Lei define a "seta do tempo": sistemas isolados evoluem espontaneamente para estados de maior probabilidade e maior entropia (<code>ΔS ≥ 0</code>).'
              });
            }, 700);
          } else {
            state.errors++; api.sound.error();
            api.setFeedback('❌ Revise a divisão ΔS = Q / T (' + cfg.Q + ' / ' + cfg.T + ').', 'danger');
            api.setStats(['Agitações: 3/3', 'Erros: ' + state.errors]);
          }
        };
      }
    }
    updateUI();
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(140, 85, 480, 280);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 5; ctx.strokeRect(140, 85, 480, 280);
    if (state.shakes === 0) {
      ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath(); ctx.moveTo(380, 85); ctx.lineTo(380, 365); ctx.stroke(); ctx.restore();
    }
    state.beans.forEach(b => {
      ctx.fillStyle = b.col; ctx.beginPath(); ctx.ellipse(b.x, b.y, 12, 8, 0.3, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 14px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText(state.shakes === 0 ? 'Estado Ordenado (Baixa Entropia)' : 'Estado Misturado (Alta Entropia — Irreversível!)', 380, 58);
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #34 — 2F1: Luz e Cores (Reflexão Seletiva e Absorção)
  // =========================================================================
  {
    num: 34,
    header: '(G~F2~2F1 Luz e Suas Interações - Cores por Reflexão~Fácil~Médio~4~40~Palco das Cores (Luz RGB)~Ilumine objetos coloridos com diferentes holofotes e descubra qual cor o observador enxerga!~🌈~f2-luz-cores~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um objeto de cor conhecida é iluminado por um holofote monocromático ou composto. Acerte <strong>qual cor ele aparenta ter</strong> em 4 cenários!',
  hint: 'Um pigmento só reflete as frequências da sua própria cor (Branco reflete todas; Preto absorve todas; Amarelo reflete Vermelho + Verde). Se a luz não contém a cor do objeto, ele aparece PRETO!',
  init(api) {
    const bank = [
      { light: 'Vermelha', lCol: '#ef4444', obj: 'Camisa Verde', oCol: '#22c55e', ans: 'Preto' },
      { light: 'Verde', lCol: '#22c55e', obj: 'Banana Amarela (R+G)', oCol: '#eab308', ans: 'Verde' },
      { light: 'Azul', lCol: '#3b82f6', obj: 'Bola Branca', oCol: '#f8fafc', ans: 'Azul' },
      { light: 'Amarela (R+G)', lCol: '#eab308', obj: 'Maçã Vermelha', oCol: '#ef4444', ans: 'Vermelho' },
      { light: 'Azul', lCol: '#3b82f6', obj: 'Tomate Vermelho', oCol: '#ef4444', ans: 'Preto' },
      { light: 'Branca (RGB)', lCol: '#ffffff', obj: 'Folha Verde', oCol: '#22c55e', ans: 'Verde' },
      { light: 'Vermelha', lCol: '#ef4444', obj: 'Flor Amarela (R+G)', oCol: '#eab308', ans: 'Vermelho' }
    ].sort(() => Math.random() - 0.5).slice(0, 4);
    const state = { api, rounds: bank, idx: 0, errors: 0, done: false };
    const opts = ['Vermelho', 'Verde', 'Azul', 'Amarelo', 'Branco', 'Preto'];
    function renderRound() {
      const r = state.rounds[state.idx];
      api.setStats(['Cena ' + (state.idx + 1) + '/4', 'Erros: ' + state.errors]);
      api.setData([
        { label: 'Cor da luz do holofote', value: r.light },
        { label: 'Cor real do objeto (à luz branca)', value: r.obj }
      ]);
      api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Cor enxergada pelo observador:</span></div><div class="btn-row">' + opts.map(o => '<button class="btn btn-ghost btn-sm col-opt" data-c="' + o + '">' + o + '</button>').join('') + '</div></div>');
      document.querySelectorAll('.col-opt').forEach(btn => {
        btn.onclick = () => {
          if (state.done) return;
          const pick = btn.dataset.c;
          if (pick === r.ans) {
            api.sound.success(); state.idx++;
            if (state.idx >= 4) {
              state.done = true;
              const pct = Math.max(40, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
              api.setFeedback('🌈 <strong>Show de iluminação perfeito!</strong>', 'success');
              setTimeout(() => {
                api.complete({
                  percent: pct, stars, details: state.errors + ' erro(s) em 4 cenas',
                  summary: 'Você acertou a reflexão seletiva da luz nos 4 cenários com <strong>' + state.errors + ' erro(s)</strong>.',
                  concept: 'A cor de um corpo não é propriedade fixa: depende da luz incidente e das frequências que o material consegue refletir (o restante é absorvido)!'
                });
              }, 700);
            } else { api.setFeedback('✅ Correto (' + pick + ')! Próxima cena...', 'success'); renderRound(); }
          } else {
            state.errors++; api.sound.error();
            api.setFeedback('❌ Não fica ' + pick + '! Pense em qual cor existe NA LUZ e também PODE SER REFLETIDA pelo objeto.', 'danger');
            api.setStats(['Cena ' + (state.idx + 1) + '/4', 'Erros: ' + state.errors]);
          }
        };
      });
    }
    renderRound();
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const r = state.rounds[Math.min(state.idx, 3)];
    // Spotlight cone
    ctx.fillStyle = r.lCol; ctx.globalAlpha = 0.22;
    ctx.beginPath(); ctx.moveTo(380, 50); ctx.lineTo(200, 360); ctx.lineTo(560, 360); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    // Lamp housing
    ctx.fillStyle = '#475569'; ctx.fillRect(350, 22, 60, 32);
    ctx.fillStyle = r.lCol; ctx.beginPath(); ctx.arc(380, 54, 16, 0, Math.PI); ctx.fill();
    // Stage floor
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 355, w, 85);
    // Object silhouette (question mark so we don't spoil the seen color!)
    ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(380, 295, 58, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = r.oCol; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 28px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('?', 380, 305);
    ctx.font = 'bold 14px Segoe UI'; ctx.fillText('Luz: ' + r.light + '  →  ' + r.obj, 380, 402);
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #35 — 2F2: Espelhos (Lei da Reflexão + Associação de Espelhos Planos)
  // =========================================================================
  {
    num: 35,
    header: '(G~F2~2F2 Espelhos - Reflexão e Associação de Espelhos~Média~Médio~5~60~Laser no Labirinto de Espelhos~Gire o espelho plano (θ_i = θ_r) para guiar o laser até o sensor e calcule o nº de imagens na associação!~🪞~f2-espelhos-laser~G)',
    code: `return {
  mission: '🎯 <strong>Missão (2 etapas):</strong> 1) Ajuste a inclinação do espelho plano (Lei da Reflexão: θ_i = θ_r) para o laser acertar o sensor. 2) Calcule quantas imagens se formam em dois espelhos planos!',
  hint: 'Etapa 1: O ângulo de incidência é igual ao de reflexão (θ_i = θ_r). Etapa 2: N = (360° / α) − 1.',
  init(api) {
    const targetAng = api.pick([25, 35, 45, 55, 65]); // mirror tilt angle in deg -> reflected beam goes at 2*targetAng from horizontal
    const assocCfg = api.pick([
      { alpha: 60, nAns: 5 },
      { alpha: 90, nAns: 3 },
      { alpha: 45, nAns: 7 },
      { alpha: 72, nAns: 4 },
      { alpha: 30, nAns: 11 }
    ]);
    const state = { api, targetAng, assocCfg, mirrorAng: 15, stage: 1, errors: 0, done: false };
    function renderStage() {
      if (state.stage === 1) {
        api.setStats(['Etapa 1/2: Reflexão', 'Espelho: ' + state.mirrorAng + '°']);
        api.setData([
          { label: '1ª/2ª Lei da Reflexão', value: 'θ_incidência = θ_reflexão', full: true },
          { label: 'Objetivo', value: 'Alinhe o feixe refletido exatamente no detector verde!', full: true }
        ]);
        api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Inclinação do espelho</span><span class="val" id="esp-a">' + state.mirrorAng + '°</span></div><input type="range" id="esp-sl" min="10" max="80" step="1" value="' + state.mirrorAng + '"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-esp-fire">🔴 Disparar Pulso de Laser</button></div>');
        document.getElementById('esp-sl').oninput = e => { state.mirrorAng = Number(e.target.value); document.getElementById('esp-a').textContent = state.mirrorAng + '°'; api.setStats(['Etapa 1/2: Reflexão', 'Espelho: ' + state.mirrorAng + '°']); };
        document.getElementById('btn-esp-fire').onclick = () => {
          if (Math.abs(state.mirrorAng - targetAng) <= 2) {
            api.sound.success(); state.stage = 2;
            api.setFeedback('🎯 <strong>Sensor ativado!</strong> Agora etapa 2: associação de dois espelhos planos!', 'success');
            renderStage();
          } else {
            state.errors++; api.sound.error();
            api.setFeedback('❌ O feixe passou fora do detector! Ajuste mais o ângulo do espelho.', 'warn');
          }
        };
      } else {
        api.setStats(['Etapa 2/2: Associação', 'Erros: ' + state.errors]);
        api.setData([
          { label: 'Ângulo entre os 2 espelhos (α)', value: assocCfg.alpha + '°' },
          { label: 'Fórmula', value: 'N = (360° / α) − 1' }
        ]);
        api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Número de imagens formadas (N)</span></div><input type="number" id="esp-n" placeholder="Digite N..."></div><div class="ctrl-group"><button class="btn btn-success btn-block" id="btn-esp-n">✅ Confirmar Imagens</button></div>');
        document.getElementById('btn-esp-n').onclick = () => {
          if (state.done) return;
          const v = Number(document.getElementById('esp-n').value);
          if (v === assocCfg.nAns) {
            state.done = true; api.sound.success();
            const pct = Math.max(40, 100 - state.errors * 14), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
            api.setFeedback('🎉 <strong>Perfeito!</strong> Com α = ' + assocCfg.alpha + '°, formam-se <strong>' + assocCfg.nAns + ' imagens</strong>!', 'success');
            setTimeout(() => {
              api.complete({
                percent: pct, stars, details: state.errors + ' erro(s) (α=' + assocCfg.alpha + '°, N=' + assocCfg.nAns + ')',
                summary: 'Você guiou o laser pela Lei da Reflexão e calculou <strong>' + assocCfg.nAns + ' imagens</strong> para α = ' + assocCfg.alpha + '°.',
                concept: 'Na reflexão, <code>θ_i = θ_r</code> em relação à reta Normal. Na associação de espelhos planos, <code>N = (360°/α) − 1</code>.'
              });
            }, 700);
          } else {
            state.errors++; api.sound.error();
            api.setFeedback('❌ Revise: divida 360° por ' + assocCfg.alpha + '° e subtraia 1 (o objeto real)!', 'danger');
          }
        };
      }
    }
    renderStage();
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const mx = 360, my = 290;
    // Incoming laser from left (60, my) -> (mx, my)
    ctx.fillStyle = '#475569'; ctx.fillRect(30, my - 12, 46, 24);
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(76, my); ctx.lineTo(mx, my); ctx.stroke();
    // Mirror tilted by mirrorAng (0° = horizontal, 45° reflects straight up)
    const mRad = -state.mirrorAng * Math.PI / 180;
    ctx.save(); ctx.translate(mx, my); ctx.rotate(mRad);
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-55, 0); ctx.lineTo(55, 0); ctx.stroke(); ctx.restore();
    // Reflected ray angle from +X axis is -(180 - 2*mirrorAng)? Wait: incoming is +0 rad (going right). Mirror angle is -mirrorAng (slanted up-right). Normal is -mirrorAng - 90deg. Reflected direction = -2*mirrorAng!
    const refRad = -2 * state.mirrorAng * Math.PI / 180;
    const tgtRad = -2 * state.targetAng * Math.PI / 180;
    const tx = mx + Math.cos(tgtRad) * 210, ty = my + Math.sin(tgtRad) * 210;
    // Sensor target
    ctx.fillStyle = '#2F9E41'; ctx.beginPath(); ctx.arc(tx, ty, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#bbf7d0'; ctx.lineWidth = 3; ctx.stroke();
    // Reflected beam
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(refRad) * 260, my + Math.sin(refRad) * 260); ctx.stroke();
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 12px Segoe UI';
    ctx.fillText('LASER', 32, my - 18); ctx.fillText('SENSOR', tx + 22, ty + 4);
  }
};`
  },

  // =========================================================================
  // #36 — 2F3: Refração (Lei de Snell-Descartes e Reflexão Total)
  // =========================================================================
  {
    num: 36,
    header: '(G~F2~2F3 Refração - Lei de Snell e Reflexão Total~Difícil~Médio~5~70~Fibra Óptica & Lei de Snell~Encontre o ângulo limite exato para produzir reflexão total da luz saindo do bloco para o ar!~💎~f2-refracao-snell~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um raio laser tenta sair de um meio mais refringente (índice <strong>n₁</strong>) para o ar (<strong>n₂ = 1,0</strong>). Ajuste o ângulo de incidência <strong>θ₁</strong> no <em>menor valor</em> que produz <strong>Reflexão Total</strong>!',
  hint: 'Lei de Snell no ângulo limite (θ₂ = 90°): n₁ · sen(L) = n₂ · sen(90°) ⇒ sen(L) = n₂ / n₁. Qualquer ângulo θ₁ ≥ L sofre Reflexão Total!',
  init(api) {
    const cfg = api.pick([
      { meio: 'Diamante (n₁ = 2,0)', n1: 2.0, limDeg: 30 },  // sen(30°)=0.5
      { meio: 'Vidro especial (n₁ = 1,41)', n1: 1.414, limDeg: 45 }, // sen(45°)=0.707
      { meio: 'Acrílico (n₁ = 1,50)', n1: 1.5, limDeg: 42 }, // asin(2/3)=41.8°
      { meio: 'Água (n₁ = 1,33)', n1: 1.333, limDeg: 49 }    // asin(3/4)=48.6°
    ]);
    const state = { api, cfg, theta1: 15, tries: 0, done: false };
    api.setData([
      { label: 'Meio de origem (n₁)', value: cfg.meio },
      { label: 'Meio externo (ar)', value: 'n₂ = 1,00' },
      { label: 'Ângulo limite', value: 'sen(L) = n₂ / n₁', full: true }
    ]);
    api.setStats(['θ₁ = 15°', 'Refratando', 'Tent: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Ângulo de incidência (θ₁)</span><span class="val" id="sn-a">15°</span></div><input type="range" id="sn-sl" min="5" max="75" step="1" value="15"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-sn-ok">💎 Travar Ângulo Limite</button></div>');
    document.getElementById('sn-sl').oninput = e => {
      state.theta1 = Number(e.target.value);
      document.getElementById('sn-a').textContent = state.theta1 + '°';
      const sin2 = cfg.n1 * Math.sin(state.theta1 * Math.PI / 180);
      api.setStats(['θ₁ = ' + state.theta1 + '°', sin2 >= 1 ? '⚡ REFLEXÃO TOTAL' : 'Refratando', 'Tent: ' + state.tries]);
    };
    document.getElementById('btn-sn-ok').onclick = () => {
      if (state.done) return;
      state.tries++;
      const sin2 = cfg.n1 * Math.sin(state.theta1 * Math.PI / 180);
      if (sin2 < 1) {
        api.sound.error();
        api.setFeedback('❌ Ainda está escapando (refratando) para o ar! Aumente θ₁ até atingir o ângulo limite.', 'warn');
      } else {
        state.done = true; api.sound.success();
        const extra = Math.max(0, state.theta1 - (cfg.limDeg + 2));
        const pct = Math.max(45, Math.round(100 - extra * 2 - (state.tries - 1) * 14));
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('💎 <strong>REFLEXÃO TOTAL!</strong> Ângulo escolhido: ' + state.theta1 + '° (limite teórico: ~' + cfg.limDeg + '°)!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'θ₁=' + state.theta1 + '° (lim: ' + cfg.limDeg + '°), ' + state.tries + ' tent.',
            summary: 'Você encontrou a reflexão total em <strong>' + state.theta1 + '°</strong> (ângulo limite ≈ ' + cfg.limDeg + '°).',
            concept: 'É assim que funcionam as <strong>fibras ópticas</strong>: a luz viaja confinada no núcleo mais refringente sofrendo sucessivas reflexões totais (<code>θ₁ ≥ arcsen(n₂/n₁)</code>)!'
          });
        }, 750);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, 220); // Air top
    ctx.fillStyle = '#0c4a6e'; ctx.fillRect(0, 220, w, 220); // Denser medium bottom
    const cx = 380, cy = 220;
    // Normal line
    ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.moveTo(cx, 35); ctx.lineTo(cx, 405); ctx.stroke(); ctx.restore();
    // Incident ray from bottom-left to center
    const r1 = state.theta1 * Math.PI / 180;
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - Math.sin(r1) * 180, cy + Math.cos(r1) * 180); ctx.lineTo(cx, cy); ctx.stroke();
    const sin2 = state.cfg.n1 * Math.sin(r1);
    if (sin2 >= 1) {
      // Total internal reflection (down-right)
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(r1) * 180, cy + Math.cos(r1) * 180); ctx.stroke();
      ctx.fillStyle = '#4ade80'; ctx.font = 'bold 16px Segoe UI'; ctx.fillText('⚡ REFLEXÃO TOTAL INTERNA!', 440, 120);
    } else {
      const r2 = Math.asin(sin2);
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(r2) * 180, cy - Math.cos(r2) * 180); ctx.stroke();
      ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText('θ₂ = ' + Math.round(r2 * 180 / Math.PI) + '° (refratado)', 440, 120);
    }
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('AR (n₂ = 1,0)', 24, 42); ctx.fillText(state.cfg.meio, 24, 250);
  }
};`
  },

  // =========================================================================
  // #37 — 2F4: Lentes Esféricas (Equação de Gauss: 1/f = 1/p + 1/p')
  // =========================================================================
  {
    num: 37,
    header: '(G~F2~2F4 Lentes - Equação de Gauss e Raios Notáveis~Difícil~Médio~6~80~Projetor de Lentes (Gauss)~Posicione o objeto diante da lente convergente (1/f = 1/p + 1/p′) para focalizar a imagem nítida na tela!~🔍~f2-lentes-gauss~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Posicione o objeto à distância exata <strong>p</strong> diante da lente convergente (foco <strong>f</strong>) para projetar uma imagem nítida exatamente sobre o anteparo em <strong>p′</strong>!',
  hint: 'Equação de Gauss: 1/f = 1/p + 1/p′ ⇒ 1/p = 1/f − 1/p′. Lembre-se: p precisa ser maior que o foco f para formar imagem real projetável na tela!',
  init(api) {
    const cfg = api.pick([
      { f: 20, pPrime: 60, pAns: 30 },  // 1/30 + 1/60 = 3/60 = 1/20
      { f: 20, pPrime: 40, pAns: 40 },  // 1/40 + 1/40 = 1/20
      { f: 15, pPrime: 30, pAns: 30 },  // 1/30 + 1/30 = 1/15
      { f: 24, pPrime: 40, pAns: 60 },  // 1/60 + 1/40 = 5/120 = 1/24
      { f: 12, pPrime: 36, pAns: 18 }   // 1/18 + 1/36 = 3/36 = 1/12
    ]);
    const state = { api, cfg, p: 50, tries: 0, done: false };
    api.setData([
      { label: 'Distância focal (f)', value: '+' + cfg.f + ' cm (convergente)' },
      { label: 'Posição da tela (p′)', value: cfg.pPrime + ' cm' },
      { label: 'Equação de Gauss', value: '1/f = 1/p + 1/p′', full: true }
    ]);
    api.setStats(['p = 50 cm', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Posição do objeto (p)</span><span class="val" id="ln-p">50 cm</span></div><input type="range" id="ln-sl" min="15" max="80" step="1" value="50"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-ln-ok">📸 Checar Foco na Tela</button></div>');
    document.getElementById('ln-sl').oninput = e => { state.p = Number(e.target.value); document.getElementById('ln-p').textContent = state.p + ' cm'; api.setStats(['p = ' + state.p + ' cm', 'Tentativas: ' + state.tries]); };
    document.getElementById('btn-ln-ok').onclick = () => {
      if (state.done) return;
      state.tries++;
      if (state.p <= cfg.f) {
        api.sound.error(); api.setFeedback('❌ Com p ≤ f, a imagem é virtual (não projeta na tela!). Afaste o objeto além do foco!', 'danger'); return;
      }
      const pImg = (cfg.f * state.p) / (state.p - cfg.f);
      if (Math.abs(state.p - cfg.pAns) <= 1.5) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 15), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>FOCO NÍTIDO!</strong> Imagem real e invertida projetada em p′ = ' + pImg.toFixed(1) + ' cm!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'p=' + state.p + ' cm (exato: ' + cfg.pAns + ' cm), ' + state.tries + ' tent.',
            summary: 'Você focalizou o projetor com <strong>p = ' + state.p + ' cm</strong> (f = ' + cfg.f + ' cm, p′ = ' + cfg.pPrime + ' cm).',
            concept: 'Pela Equação de Gauss (<code>1/f = 1/p + 1/p′</code>), lentes convergentes formam imagens reais e invertidas sempre que o objeto está além do foco (p &gt; f).'
          });
        }, 750);
      } else {
        api.sound.error();
        api.setFeedback('❌ Fora de foco! Com p = ' + state.p + ' cm, a imagem forma-se em <strong>' + pImg.toFixed(1) + ' cm</strong> (a tela está em ' + cfg.pPrime + ' cm).', 'warn');
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const lx = 380, cy = 225, sc = 4.2;
    // Principal axis
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(20, cy); ctx.lineTo(740, cy); ctx.stroke();
    // Converging lens
    ctx.fillStyle = 'rgba(56,189,248,0.35)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(lx, cy, 12, 130, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Foci
    [lx - state.cfg.f * sc, lx + state.cfg.f * sc].forEach(fx => { ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(fx, cy, 5, 0, Math.PI * 2); ctx.fill(); });
    // Screen at pPrime
    const scrX = lx + state.cfg.pPrime * sc;
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(scrX, 95); ctx.lineTo(scrX, 355); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('TELA (' + state.cfg.pPrime + ' cm)', scrX - 35, 84);
    // Object arrow
    const ox = lx - state.p * sc, oh = 55;
    state.api.drawArrow(ctx, ox, cy, ox, cy - oh, '#4ade80', 'Obj');
    // Notable rays if p > f
    if (state.p > state.cfg.f) {
      const pImg = (state.cfg.f * state.p) / (state.p - state.cfg.f);
      const ix = lx + pImg * sc, ih = oh * (pImg / state.p);
      ctx.strokeStyle = 'rgba(251,191,36,0.75)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ox, cy - oh); ctx.lineTo(lx, cy - oh); ctx.lineTo(ix, cy + ih); ctx.stroke();
      ctx.strokeStyle = 'rgba(56,189,248,0.75)';
      ctx.beginPath(); ctx.moveTo(ox, cy - oh); ctx.lineTo(ix, cy + ih); ctx.stroke();
      state.api.drawArrow(ctx, ix, cy, ix, cy + Math.min(130, ih), '#f87171', 'Img');
    }
  }
};`
  },

  // =========================================================================
  // #38 — 2F5: Visão e Instrumentos Ópticos (Miopia, Hipermetropia e Grau V=1/f)
  // =========================================================================
  {
    num: 38,
    header: '(G~F2~2F5 Visão - Miopia, Hipermetropia e Dioptrias~Média~Médio~4~60~Oftalmologista de Plantão~Diagnostique o defeito visual pela posição da imagem na retina e receite a lente correta em graus (V = 1/f)!~👓~f2-visao-oftalmo~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Examine <strong>3 pacientes</strong>: observe onde a imagem se forma em relação à retina e escolha o tipo de lente + grau exato em dioptrias (<strong>V = 1 / f</strong>, com f em metros)!',
  hint: 'Imagem ANTES da retina = Miopia (corrigir com lente DIVERGENTE, grau negativo). Imagem ATRÁS da retina = Hipermetropia (lente CONVERGENTE, grau positivo). Converta f de cm para metros!',
  init(api) {
    const cases = [
      { name: 'Ana', defect: 'Miopia', focusPos: 'before', fCm: -50, ansDi: -2.0, lens: 'Divergente' },
      { name: 'Bruno', defect: 'Hipermetropia', focusPos: 'after', fCm: 25, ansDi: 4.0, lens: 'Convergente' },
      { name: 'Carla', defect: 'Miopia', focusPos: 'before', fCm: -25, ansDi: -4.0, lens: 'Divergente' },
      { name: 'Diego', defect: 'Hipermetropia', focusPos: 'after', fCm: 50, ansDi: 2.0, lens: 'Convergente' },
      { name: 'Eva', defect: 'Miopia', focusPos: 'before', fCm: -40, ansDi: -2.5, lens: 'Divergente' }
    ].sort(() => Math.random() - 0.5).slice(0, 3);
    const state = { api, cases, idx: 0, errors: 0, done: false };
    function renderCase() {
      const c = state.cases[state.idx];
      api.setStats(['Paciente ' + (state.idx + 1) + '/3: ' + c.name, 'Erros: ' + state.errors]);
      api.setData([
        { label: 'Paciente', value: c.name },
        { label: 'Distância focal necessária', value: '|f| = ' + Math.abs(c.fCm) + ' cm' },
        { label: 'Fórmula da Convergência', value: 'V = 1 / f (f em metros → dioptrias)', full: true }
      ]);
      api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Tipo de lente corretiva</span></div><select id="of-tipo"><option value="Divergente">Divergente (Miopia)</option><option value="Convergente">Convergente (Hipermetropia)</option></select></div><div class="ctrl-group"><div class="ctrl-label"><span>Grau da receita em dioptrias (com sinal + ou −)</span></div><input type="number" id="of-grau" step="0.5" placeholder="Ex: -2 ou 4"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-of-ok">👓 Receitar Óculos</button></div>');
      document.getElementById('btn-of-ok').onclick = () => {
        if (state.done) return;
        const tipo = document.getElementById('of-tipo').value;
        const grau = parseFloat(document.getElementById('of-grau').value);
        if (tipo === c.lens && Math.abs(grau - c.ansDi) <= 0.1) {
          api.sound.success(); state.idx++;
          if (state.idx >= 3) {
            state.done = true;
            const pct = Math.max(40, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
            api.setFeedback('🎉 <strong>Todos os 3 pacientes enxergando perfeitamente!</strong>', 'success');
            setTimeout(() => {
              api.complete({
                percent: pct, stars, details: state.errors + ' erro(s) em 3 pacientes',
                summary: 'Você diagnosticou os 3 pacientes e receitou as lentes corretas com <strong>' + state.errors + ' erro(s)</strong>.',
                concept: 'Miopia (foco antes da retina) corrige-se com lente divergente (<code>V &lt; 0</code>); hipermetropia (foco atrás da retina) com lente convergente (<code>V &gt; 0</code>), sendo <code>V = 1/f(m)</code>.'
              });
            }, 700);
          } else { api.setFeedback('✅ Receita certa para ' + c.name + ' (' + c.lens + ' ' + c.ansDi + ' di)! Próximo paciente...', 'success'); renderCase(); }
        } else {
          state.errors++; api.sound.error();
          api.setFeedback('❌ Receita incorreta! Observe onde os raios se cruzam em relação à retina e converta |f| = ' + Math.abs(c.fCm) + ' cm para metros!', 'danger');
          api.setStats(['Paciente ' + (state.idx + 1) + '/3: ' + c.name, 'Erros: ' + state.errors]);
        }
      };
    }
    renderCase();
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const c = state.cases[Math.min(state.idx, 2)];
    const ex = 430, ey = 220, er = 115;
    // Eyeball
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 5; ctx.stroke();
    // Retina arc (right inner wall)
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(ex, ey, er - 5, -0.7, 0.7); ctx.stroke();
    // Eye lens (cristalino)
    ctx.fillStyle = 'rgba(56,189,248,0.5)'; ctx.beginPath(); ctx.ellipse(ex - 85, ey, 14, 48, 0, 0, Math.PI * 2); ctx.fill();
    // Parallel light rays entering from left
    const focusX = c.focusPos === 'before' ? (ex + 52) : (ex + 165);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
    [-34, 34].forEach(dy => {
      ctx.beginPath(); ctx.moveTo(80, ey + dy); ctx.lineTo(ex - 85, ey + dy); ctx.lineTo(focusX, ey); ctx.stroke();
    });
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(focusX, ey, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText('RETINA', ex + 125, ey - 55);
    ctx.fillStyle = '#fca5a5'; ctx.fillText('Foco atual', focusX - 28, ey + 26);
  }
};`
  },

  // =========================================================================
  // #39 — 2G1: Descrição das Ondas (v = λ · f no Osciloscópio)
  // =========================================================================
  {
    num: 39,
    header: '(G~F2~2G1 Ondas - Velocidade, Frequência e λ~Fácil~Médio~4~50~Osciloscópio de Ondas (v = λf)~Ajuste a frequência e o comprimento de onda na tela para igualar a onda fantasma e calcular sua velocidade!~〰️~f2-ondas-osciloscopio~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Sintonize a onda verde até sobrepor exatamente a onda tracejada (mesmo <strong>λ</strong> e mesma <strong>f</strong>) e informe a <strong>velocidade de propagação (v = λ · f)</strong>!',
  hint: 'Observe na régua horizontal a distância entre duas cristas consecutivas (λ) e conte as oscilações por segundo (f). Depois multiplique: v = λ · f!',
  init(api) {
    const cfg = api.pick([
      { lam: 4, f: 3, vAns: 12 },
      { lam: 5, f: 4, vAns: 20 },
      { lam: 6, f: 2, vAns: 12 },
      { lam: 3, f: 5, vAns: 15 },
      { lam: 4, f: 5, vAns: 20 }
    ]);
    const state = { api, cfg, lam: 2, f: 2, t: 0, errors: 0, done: false };
    api.setData([
      { label: 'Onda alvo (tracejada)', value: 'λ = ' + cfg.lam + ' m | f = ' + cfg.f + ' Hz' },
      { label: 'Equação fundamental', value: 'v = λ · f' }
    ]);
    api.setStats(['λ = 2 m', 'f = 2 Hz']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Comprimento de onda (λ)</span><span class="val" id="on-l">2 m</span></div><input type="range" id="on-lsl" min="2" max="8" step="1" value="2"></div><div class="ctrl-group"><div class="ctrl-label"><span>Frequência (f)</span><span class="val" id="on-f">2 Hz</span></div><input type="range" id="on-fsl" min="1" max="6" step="1" value="2"></div><div class="ctrl-group"><div class="ctrl-label"><span>Velocidade calculada v = λ·f (m/s)</span></div><input type="number" id="on-v" placeholder="Ex: 12"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-on-ok">📡 Travar Sintonia</button></div>');
    document.getElementById('on-lsl').oninput = e => { state.lam = Number(e.target.value); document.getElementById('on-l').textContent = state.lam + ' m'; api.setStats(['λ = ' + state.lam + ' m', 'f = ' + state.f + ' Hz']); };
    document.getElementById('on-fsl').oninput = e => { state.f = Number(e.target.value); document.getElementById('on-f').textContent = state.f + ' Hz'; api.setStats(['λ = ' + state.lam + ' m', 'f = ' + state.f + ' Hz']); };
    document.getElementById('btn-on-ok').onclick = () => {
      if (state.done) return;
      const vv = Number(document.getElementById('on-v').value);
      if (state.lam === cfg.lam && state.f === cfg.f && vv === cfg.vAns) {
        state.done = true; api.sound.success();
        const pct = Math.max(45, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Sintonia travada!</strong> v = ' + cfg.lam + ' × ' + cfg.f + ' = <strong>' + cfg.vAns + ' m/s</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (v=' + cfg.vAns + ' m/s)',
            summary: 'Onda sintonizada com λ = ' + cfg.lam + ' m, f = ' + cfg.f + ' Hz e velocidade <strong>' + cfg.vAns + ' m/s</strong>.',
            concept: 'A equação fundamental da ondulatória <code>v = λ · f</code> liga a distância entre duas cristas (λ) ao número de ciclos por segundo (f).'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (state.lam !== cfg.lam || state.f !== cfg.f ? 'Ajuste os sliders até a onda verde coincidir com a tracejada. ' : '') + (vv !== cfg.vAns ? 'Revise v = λ · f.' : ''), 'warn');
      }
    };
    return state;
  },
  update(state, dt) { state.t += dt; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1;
    for (let x = 40; x < w; x += 45) { ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x, 400); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.moveTo(40, 220); ctx.lineTo(720, 220); ctx.stroke();
    const pxPerM = 45;
    // Ghost target wave
    ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.beginPath();
    for (let x = 40; x <= 720; x += 4) {
      const xm = (x - 40) / pxPerM;
      const y = 220 - Math.sin(2 * Math.PI * (xm / state.cfg.lam - state.cfg.f * state.t * 0.35)) * 95;
      if (x === 40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke(); ctx.restore();
    // User wave
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3.5; ctx.beginPath();
    for (let x = 40; x <= 720; x += 4) {
      const xm = (x - 40) / pxPerM;
      const y = 220 - Math.sin(2 * Math.PI * (xm / state.lam - state.f * state.t * 0.35)) * 95;
      if (x === 40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
};`
  },

  // =========================================================================
  // #40 — 2G2: Interações Ondulatórias (Interferência Construtiva & Destrutiva)
  // =========================================================================
  {
    num: 40,
    header: '(G~F2~2G2 Interações Ondulatórias - Interferência~Média~Médio~4~60~Cancelador de Ruído (Interferência)~Ajuste a fase da onda secundária para primeiro cancelar o ruído (destrutiva) e depois amplificar o sinal (construtiva)!~🎧~f2-interferencia~G)',
    code: `return {
  mission: '🎯 <strong>Missão (2 etapas):</strong> 1) Ajuste a diferença de fase para produzir <strong>Interferência Destrutiva total</strong> (cancelar o ruído!). 2) Depois gere <strong>Interferência Construtiva máxima</strong>!',
  hint: 'Quando duas ondas iguais estão em OPOSIÇÃO de fase (180°), crista soma com vale e o resultado zera (destrutiva). Em fase (0° ou 360°), as amplitudes se somam (construtiva)!',
  init(api) {
    const startPhase = api.pick([60, 90, 120, 240, 270]);
    const state = { api, phaseDeg: startPhase, stage: 1, t: 0, errors: 0, done: false };
    function updateUI() {
      const ampRes = Math.abs(2 * Math.cos((state.phaseDeg * Math.PI) / 360));
      api.setStats(['Etapa ' + state.stage + '/2', 'Fase: ' + state.phaseDeg + '°', 'Amplitude res.: ' + ampRes.toFixed(2) + 'A']);
      api.setData([
        { label: 'Etapa atual', value: state.stage === 1 ? '1) Cancelar ruído (Amplitude = 0)' : '2) Amplificar sinal (Amplitude = 2A)', full: true },
        { label: 'Princípio da Superposição', value: 'y_res = y₁ + y₂', full: true }
      ]);
    }
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Diferença de fase (Δφ)</span><span class="val" id="in-ph">' + startPhase + '°</span></div><input type="range" id="in-sl" min="0" max="360" step="10" value="' + startPhase + '"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-in-ok">🎧 Aplicar Fase no Fone</button></div>');
    document.getElementById('in-sl').oninput = e => { state.phaseDeg = Number(e.target.value); document.getElementById('in-ph').textContent = state.phaseDeg + '°'; updateUI(); };
    document.getElementById('btn-in-ok').onclick = () => {
      if (state.done) return;
      if (state.stage === 1) {
        if (Math.abs(state.phaseDeg - 180) <= 10) {
          api.sound.success(); state.stage = 2;
          api.setFeedback('🔇 <strong>Ruído cancelado!</strong> Em 180° (oposição de fase) ocorre interferência destrutiva. Agora etapa 2: amplifique o sinal ao máximo!', 'success');
          updateUI();
        } else {
          state.errors++; api.sound.error();
          api.setFeedback('❌ Ainda há ruído! Alinhe a crista da onda azul com o vale da onda laranja.', 'warn');
        }
      } else {
        if (state.phaseDeg <= 10 || state.phaseDeg >= 350) {
          state.done = true; api.sound.success();
          const pct = Math.max(45, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
          api.setFeedback('🔊 <strong>Sinal dobrado!</strong> Interferência construtiva máxima (0° / 360°)!', 'success');
          setTimeout(() => {
            api.complete({
              percent: pct, stars, details: state.errors + ' erro(s)',
              summary: 'Você dominou interferência destrutiva (cancelamento de ruído em 180°) e construtiva (0°/360°) com ' + state.errors + ' erro(s).',
              concept: 'Fones com cancelamento ativo de ruído criam uma onda sonora invertida em 180° para gerar <strong>interferência destrutiva</strong> com o barulho externo!'
            });
          }, 700);
        } else {
          state.errors++; api.sound.error();
          api.setFeedback('❌ Para construtiva máxima, as cristas precisam ficar exatamente juntas (em fase)!', 'warn');
        }
      }
    };
    updateUI();
    return state;
  },
  update(state, dt) { state.t += dt; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const phRad = state.phaseDeg * Math.PI / 180;
    // Top: individual waves (orange + blue)
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 12px Segoe UI';
    ctx.fillText('Ondas individuais (y₁ e y₂)', 30, 32);
    ctx.fillText('ONDA RESULTANTE (y₁ + y₂)', 30, 240);
    [125, 330].forEach(cy => { ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.moveTo(30, cy); ctx.lineTo(730, cy); ctx.stroke(); });
    // y1
    ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let x = 30; x <= 730; x += 4) { const y = 125 - Math.sin((x / 38) - state.t * 3) * 45; if (x === 30) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
    // y2
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let x = 30; x <= 730; x += 4) { const y = 125 - Math.sin((x / 38) - state.t * 3 + phRad) * 45; if (x === 30) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
    // Resultant
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 4; ctx.beginPath();
    for (let x = 30; x <= 730; x += 4) {
      const y1 = Math.sin((x / 38) - state.t * 3), y2 = Math.sin((x / 38) - state.t * 3 + phRad);
      const y = 330 - (y1 + y2) * 45;
      if (x === 30) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
};`
  },

  // =========================================================================
  // #41 — 2G3: Acústica (Ondas Estacionárias em Cordas Vibrantes — Harmônicos)
  // =========================================================================
  {
    num: 41,
    header: '(G~F2~2G3 Acústica - Cordas Vibrantes e Harmônicos~Difícil~Médio~5~70~Afinador de Harmônicos~Ajuste o comprimento da corda e o harmônico (fₙ = n·v / 2L) para atingir exatamente a frequência musical alvo!~🎸~f2-acustica-cordas~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Uma corda tem velocidade de onda <strong>v</strong> conhecida. Ajuste o <strong>comprimento L</strong> e o <strong>harmônico n</strong> para produzir exatamente a <strong>frequência alvo (f_alvo)</strong>!',
  hint: 'Em uma corda presa nas duas pontas: fₙ = (n · v) / (2 · L). Observe os ventres (n = número de fusos/ventres na corda)!',
  init(api) {
    const cfg = api.pick([
      { v: 240, fTarget: 300, hintL: 0.8, hintN: 2 }, // 2*240 / 1.6 = 300 (or n=1,L=0.4)
      { v: 200, fTarget: 250, hintL: 0.8, hintN: 2 }, // 2*200 / 1.6 = 250 (or n=1,L=0.4)
      { v: 300, fTarget: 450, hintL: 1.0, hintN: 3 }, // 3*300 / 2.0 = 450
      { v: 320, fTarget: 400, hintL: 0.8, hintN: 2 }, // 2*320 / 1.6 = 400
      { v: 360, fTarget: 450, hintL: 0.8, hintN: 2 }  // 2*360 / 1.6 = 450
    ]);
    const state = { api, cfg, L: 1.0, n: 1, t: 0, tries: 0, done: false };
    function curFreq() { return (state.n * cfg.v) / (2 * state.L); }
    function updateUI() {
      const f = curFreq();
      api.setStats(['f = ' + f.toFixed(0) + ' Hz', 'Meta: ' + cfg.fTarget + ' Hz', 'Tent: ' + state.tries]);
      api.setData([
        { label: 'Velocidade na corda (v)', value: cfg.v + ' m/s' },
        { label: 'Frequência alvo', value: cfg.fTarget + ' Hz' },
        { label: 'Equação de cordas', value: 'fₙ = (n · v) / (2 · L)', full: true }
      ]);
    }
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Comprimento da corda (L)</span><span class="val" id="ac-l">1,0 m</span></div><input type="range" id="ac-lsl" min="0.4" max="1.2" step="0.1" value="1.0"></div><div class="ctrl-group"><div class="ctrl-label"><span>Harmônico (nº de ventres n)</span><span class="val" id="ac-n">1</span></div><input type="range" id="ac-nsl" min="1" max="4" step="1" value="1"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-ac-play">🎸 Tocar Corda e Conferir Afinação</button></div>');
    document.getElementById('ac-lsl').oninput = e => { state.L = parseFloat(e.target.value); document.getElementById('ac-l').textContent = state.L.toFixed(1).replace('.', ',') + ' m'; updateUI(); };
    document.getElementById('ac-nsl').oninput = e => { state.n = Number(e.target.value); document.getElementById('ac-n').textContent = state.n; updateUI(); };
    document.getElementById('btn-ac-play').onclick = () => {
      if (state.done) return;
      state.tries++;
      const f = curFreq();
      if (Math.abs(f - cfg.fTarget) <= 3) {
        state.done = true; api.sound.success();
        const pct = Math.max(45, 100 - (state.tries - 1) * 15), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎵 <strong>AFINAÇÃO PERFEITA!</strong> f = ' + f.toFixed(0) + ' Hz (n=' + state.n + ', L=' + state.L.toFixed(1) + ' m)!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'n=' + state.n + ', L=' + state.L.toFixed(1) + 'm, ' + state.tries + ' tent.',
            summary: 'Você afinou a corda em <strong>' + cfg.fTarget + ' Hz</strong> usando o ' + state.n + 'º harmônico com L = ' + state.L.toFixed(1).replace('.', ',') + ' m.',
            concept: 'Em cordas vibrantes (violão, piano), formam-se ondas estacionárias com nós nas extremidades e frequências múltiplas: <code>fₙ = n·v/(2L)</code>.'
          });
        }, 750);
      } else {
        api.sound.error();
        api.setFeedback('❌ Nota obtida: <strong>' + f.toFixed(0) + ' Hz</strong> (alvo: ' + cfg.fTarget + ' Hz). ' + (f < cfg.fTarget ? 'Deixe mais agudo (diminua L ou aumente n)!' : 'Deixe mais grave (aumente L ou diminua n)!'), 'warn');
        updateUI();
      }
    };
    updateUI();
    return state;
  },
  update(state, dt) { state.t += dt; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const lenPx = state.L * 500, x0 = (w - lenPx) / 2, x1 = x0 + lenPx, cy = 220;
    // Bridges
    ctx.fillStyle = '#b45309'; ctx.fillRect(x0 - 12, cy - 35, 12, 70); ctx.fillRect(x1, cy - 35, 12, 70);
    // Standing wave envelope (faint) + animated string
    const osc = Math.cos(state.t * 14);
    ctx.strokeStyle = 'rgba(74,222,128,0.28)'; ctx.lineWidth = 2;
    [-1, 1].forEach(s => {
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) { const u = i / 100, x = x0 + u * lenPx, y = cy + s * Math.sin(state.n * Math.PI * u) * 65; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke();
    });
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4; ctx.beginPath();
    for (let i = 0; i <= 100; i++) { const u = i / 100, x = x0 + u * lenPx, y = cy + osc * Math.sin(state.n * Math.PI * u) * 65; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
    // Node dots
    for (let k = 0; k <= state.n; k++) { ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(x0 + (k / state.n) * lenPx, cy, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 14px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('L = ' + state.L.toFixed(1).replace('.', ',') + ' m   |   ' + state.n + 'º Harmônico (' + state.n + ' ventre(s))', 380, 355);
    ctx.textAlign = 'left';
  }
};`
  }
];
