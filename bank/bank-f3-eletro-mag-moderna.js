/* LabFísica IFSC — Banco F3 Eletricidade, Magnetismo e Física Moderna (Aulas 3A1 a 3F3 — Jogos #42 a #55) */
window.LABFISICA_BANK_F3 = [
  // =========================================================================
  // #42 — 3A1: Introdução à Eletrostática (Eletrização por Contato)
  // =========================================================================
  {
    num: 42,
    header: '(G~F3~3A1 Eletrostática - Eletrização por Contato~Fácil~Médio~4~40~Esferas em Contato~Preveja a carga elétrica final de esferas condutoras idênticas após contatos sucessivos (conservação de carga)!~⚡~f3-eletrostatica-contato~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Três esferas condutoras idênticas (A, B, C) tocam-se na sequência: <strong>1º) A toca B</strong> e se separam; <strong>2º) B toca C</strong> e se separam. Qual a carga final de <strong>C</strong>?',
  hint: 'Quando duas esferas condutoras idênticas se tocam, a carga total se divide igualmente: Q_nova = (Q₁ + Q₂) / 2! Faça passo a passo: primeiro A com B, depois o novo B com C.',
  init(api) {
    const cfg = api.pick([
      { qA: 12, qB: -4, qC: 0,  qAB: 4,  ansC: 2 },   // (12-4)/2=4; (4+0)/2=2
      { qA: 16, qB: 0,  qC: -4, qAB: 8,  ansC: 2 },   // (16+0)/2=8; (8-4)/2=2
      { qA: -10, qB: 2, qC: -8, qAB: -4, ansC: -6 },  // (-10+2)/2=-4; (-4-8)/2=-6
      { qA: 20, qB: -8, qC: 6,  qAB: 6,  ansC: 6 },   // (20-8)/2=6; (6+6)/2=6
      { qA: 8,  qB: 4,  qC: -2, qAB: 6,  ansC: 2 }    // (8+4)/2=6; (6-2)/2=2
    ]);
    const state = { api, cfg, step: 0, errors: 0, done: false };
    api.setData([
      { label: 'Esfera A inicial', value: (cfg.qA >= 0 ? '+' : '') + cfg.qA + ' μC' },
      { label: 'Esfera B inicial', value: (cfg.qB >= 0 ? '+' : '') + cfg.qB + ' μC' },
      { label: 'Esfera C inicial', value: (cfg.qC >= 0 ? '+' : '') + cfg.qC + ' μC' },
      { label: 'Sequência de toques', value: '1º A↔B  →  2º B↔C' }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Carga final da esfera C (em μC, com sinal!)</span></div><input type="number" id="el-c" step="1" placeholder="Ex: 2 ou -6"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-el-go">⚡ Simular Contatos</button></div>');
    document.getElementById('btn-el-go').onclick = () => {
      if (state.done) return;
      const v = Number(document.getElementById('el-c').value);
      if (document.getElementById('el-c').value === '' || isNaN(v)) return;
      if (v === cfg.ansC) {
        state.step = 2; state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Correto!</strong> 1º toque A↔B deixa ambas com ' + cfg.qAB + ' μC; 2º toque B↔C deixa C com <strong>' + cfg.ansC + ' μC</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (Q_C=' + cfg.ansC + ' μC)',
            summary: 'Você aplicou a conservação de carga nos 2 contatos sucessivos obtendo <strong>Q_C = ' + cfg.ansC + ' μC</strong>.',
            concept: 'Na eletrização por contato entre condutores idênticos, a carga total se conserva e se reparte igualmente: <code>Q′ = (Q₁ + Q₂) / 2</code>.'
          });
        }, 900);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ Não confere! Calcule primeiro a média de A e B: (' + cfg.qA + ' + ' + cfg.qB + ')/2, e depois faça a média desse resultado com C (' + cfg.qC + ')!', 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const qA = state.step >= 1 ? state.cfg.qAB : state.cfg.qA;
    const qB = state.step === 0 ? state.cfg.qB : (state.step === 1 ? state.cfg.qAB : state.cfg.ansC);
    const qC = state.step >= 2 ? state.cfg.ansC : state.cfg.qC;
    const spheres = [
      { x: 180, name: 'A', q: qA },
      { x: 380, name: 'B', q: qB },
      { x: 580, name: 'C', q: qC }
    ];
    spheres.forEach(s => {
      // Insulating stand
      ctx.fillStyle = '#64748b'; ctx.fillRect(s.x - 6, 250, 12, 120); ctx.fillRect(s.x - 32, 365, 64, 14);
      // Metal sphere
      const col = s.q > 0 ? '#ef4444' : (s.q < 0 ? '#38bdf8' : '#94a3b8');
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(s.x, 200, 52, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 18px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(s.name, s.x, 192);
      ctx.font = 'bold 15px Segoe UI'; ctx.fillText((s.q > 0 ? '+' : '') + s.q + ' μC', s.x, 218);
    });
    state.api.drawArrow(ctx, 240, 120, 320, 120, '#fbbf24', '1º toque');
    state.api.drawArrow(ctx, 440, 120, 520, 120, '#4ade80', '2º toque');
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #43 — 3A2: Lei de Coulomb (F = k·|Q1·Q2| / d² — Inverso do Quadrado)
  // =========================================================================
  {
    num: 43,
    header: '(G~F3~3A2 Lei de Coulomb - Força Elétrica~Difícil~Médio~5~70~Balança de Coulomb~Ajuste a distância entre duas cargas elétricas (F = k·|Q₁·Q₂|/d²) para atingir exatamente a força alvo!~🧲~f3-lei-coulomb~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Duas cargas estão separadas por <strong>d₁</strong> com força <strong>F₁</strong>. Arraste a carga B para a nova distância <strong>d₂</strong> que produz exatamente a força <strong>F₂_alvo</strong>!',
  hint: 'A Lei de Coulomb varia com o inverso do QUADRADO da distância: F ∝ 1/d². Se dobrar a distância, a força cai 4×; se reduzir à metade, a força multiplica por 4!',
  init(api) {
    const cfg = api.pick([
      { d1: 2, F1: 36, F2Target: 9,  d2Ans: 4 },  // F/4 => 2*d1 = 4 m
      { d1: 4, F1: 10, F2Target: 40, d2Ans: 2 },  // 4*F => d1/2 = 2 m
      { d1: 2, F1: 45, F2Target: 5,  d2Ans: 6 },  // F/9 => 3*d1 = 6 m
      { d1: 6, F1: 4,  F2Target: 36, d2Ans: 2 },  // 9*F => d1/3 = 2 m
      { d1: 3, F1: 20, F2Target: 5,  d2Ans: 6 },  // F/4 => 2*d1 = 6 m
      { d1: 6, F1: 5,  F2Target: 20, d2Ans: 3 }   // 4*F => d1/2 = 3 m
    ]);
    const kQQ = cfg.F1 * cfg.d1 * cfg.d1;
    const state = { api, cfg, kQQ, d: cfg.d1, tries: 0, done: false };
    api.setData([
      { label: 'Situação inicial', value: 'd₁ = ' + cfg.d1 + ' m  →  F₁ = ' + cfg.F1 + ' N' },
      { label: 'Força alvo (F₂)', value: cfg.F2Target + ' N' },
      { label: 'Lei de Coulomb', value: 'F = k·|Q₁·Q₂| / d²', full: true }
    ]);
    api.setStats(['d = ' + cfg.d1 + ' m', 'F = ' + cfg.F1 + ' N', 'Tent: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Distância entre as cargas (d)</span><span class="val" id="cb-d">' + cfg.d1 + ' m</span></div><input type="range" id="cb-sl" min="1" max="8" step="0.5" value="' + cfg.d1 + '"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-cb-ok">⚡ Medir Força Elétrica</button></div>');
    document.getElementById('cb-sl').oninput = e => {
      state.d = parseFloat(e.target.value);
      document.getElementById('cb-d').textContent = state.d.toFixed(1).replace('.', ',') + ' m';
      api.setStats(['d = ' + state.d.toFixed(1) + ' m', 'Tent: ' + state.tries]);
    };
    document.getElementById('btn-cb-ok').onclick = () => {
      if (state.done) return;
      state.tries++;
      const F = state.kQQ / (state.d * state.d);
      if (Math.abs(F - cfg.F2Target) <= 0.4) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Na mosca!</strong> Em d = ' + state.d + ' m a força elétrica é exatamente <strong>' + F.toFixed(1) + ' N</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'd=' + state.d + ' m, ' + state.tries + ' tent.',
            summary: 'Você encontrou <strong>d₂ = ' + cfg.d2Ans + ' m</strong> para F₂ = ' + cfg.F2Target + ' N em ' + state.tries + ' tentativa(s).',
            concept: 'Pela Lei de Coulomb (<code>F = k|Q₁Q₂|/d²</code>), a força é inversamente proporcional ao <strong>quadrado</strong> da distância!'
          });
        }, 750);
      } else {
        api.sound.error();
        api.setFeedback('❌ Em d = ' + state.d + ' m a força medida foi <strong>' + F.toFixed(1).replace('.', ',') + ' N</strong> (alvo: ' + cfg.F2Target + ' N).', 'warn');
        api.setStats(['d = ' + state.d + ' m', 'F = ' + F.toFixed(1) + ' N', 'Tent: ' + state.tries]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const x1 = 150, x2 = 150 + state.d * 65, cy = 220;
    const F = state.kQQ / (state.d * state.d);
    const arrowLen = Math.min(115, Math.max(22, F * 2.2));
    // Ruler
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, 315); ctx.lineTo(x2, 315); ctx.stroke();
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 14px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('d = ' + state.d.toFixed(1).replace('.', ',') + ' m', (x1 + x2) / 2, 340);
    // Charge 1 (+) and Charge 2 (+) repelling
    ctx.fillStyle = '#CD191E'; ctx.beginPath(); ctx.arc(x1, cy, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#CD191E'; ctx.beginPath(); ctx.arc(x2, cy, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Segoe UI'; ctx.fillText('+Q₁', x1, cy + 7); ctx.fillText('+Q₂', x2, cy + 7);
    state.api.drawArrow(ctx, x1 - 30, cy, x1 - 30 - arrowLen, cy, '#fbbf24', 'F');
    state.api.drawArrow(ctx, x2 + 30, cy, x2 + 30 + arrowLen, cy, '#fbbf24', 'F');
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #44 — 3A3/3A4: Campo Elétrico e Potencial Elétrico (E = F/q e W = q·U)
  // =========================================================================
  {
    num: 44,
    header: '(G~F3~3A3 Campo e Potencial Elétrico - Trabalho W=q·U~Difícil~Médio~5~70~Acelerador de Partículas (E e V)~Calcule a força elétrica no campo uniforme e o trabalho realizado pela DDP para acelerar o próton até o detector!~⚛️~f3-campo-potencial~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Uma carga positiva <strong>q</strong> atravessa duas placas paralelas com campo uniforme <strong>E</strong> e diferença de potencial <strong>U = V_A − V_B</strong>. Calcule a <strong>força elétrica (F)</strong> e o <strong>trabalho (W)</strong>!',
  hint: 'Em campo elétrico uniforme: F = q · E  e  W = q · U (onde U = E · d)! Atenção às potências de 10 (1 μC = 10⁻⁶ C e 1 mC = 10⁻³ C).',
  init(api) {
    const cfg = api.pick([
      { qUc: 2,  E: 500,  U: 100, fMn: 1.0, wMj: 0.2 }, // F = 2e-6*500 = 1e-3 N = 1 mN; W = 2e-6*100 = 0.2 mJ -> use clean integers in mC or uJ!
      { qMc: 2,  E: 400,  U: 200, fAns: 0.8, wAns: 0.4 }
    ].slice(0, 0).concat([
      // Clean integer answers in μN and μJ using q in μC!
      { qUc: 2, E: 500, U: 100, fUn: 1000, wUj: 200, dCm: 20 },
      { qUc: 4, E: 250, U: 50,  fUn: 1000, wUj: 200, dCm: 20 },
      { qUc: 5, E: 300, U: 60,  fUn: 1500, wUj: 300, dCm: 20 },
      { qUc: 3, E: 400, U: 80,  fUn: 1200, wUj: 240, dCm: 20 },
      { qUc: 6, E: 200, U: 40,  fUn: 1200, wUj: 240, dCm: 20 }
    ]));
    const state = { api, cfg, px: 160, fired: false, errors: 0, done: false };
    api.setData([
      { label: 'Carga de prova (q)', value: '+' + cfg.qUc + ' μC' },
      { label: 'Campo elétrico (E)', value: cfg.E + ' N/C (→)' },
      { label: 'DDP entre placas (U)', value: cfg.U + ' V (d = ' + cfg.dCm + ' cm)' },
      { label: 'Fórmulas', value: 'F = q·E  |  W = q·U' }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Força elétrica F (em μN)</span></div><input type="number" id="cp-f" placeholder="q(μC) × E(N/C)"></div><div class="ctrl-group"><div class="ctrl-label"><span>Trabalho elétrico W (em μJ)</span></div><input type="number" id="cp-w" placeholder="q(μC) × U(V)"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-cp-go">⚡ Acelerar Partícula</button></div>');
    document.getElementById('btn-cp-go').onclick = () => {
      if (state.done) return;
      const vf = Number(document.getElementById('cp-f').value), vw = Number(document.getElementById('cp-w').value);
      if (vf === cfg.fUn && vw === cfg.wUj) {
        state.fired = true; state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Partícula acelerada!</strong> F = ' + cfg.fUn + ' μN e W = ' + cfg.wUj + ' μJ!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (F=' + cfg.fUn + ' μN, W=' + cfg.wUj + ' μJ)',
            summary: 'Você calculou a força (<strong>' + cfg.fUn + ' μN</strong>) e o trabalho (<strong>' + cfg.wUj + ' μJ</strong>) no campo elétrico uniforme.',
            concept: 'No campo elétrico uniforme, as linhas de campo são paralelas e perpendiculares às superfícies equipotenciais: <code>F = q·E</code>, <code>U = E·d</code> e <code>W = q·U</code>.'
          });
        }, 900);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (vf !== cfg.fUn ? 'Revise F = q·E (' + cfg.qUc + ' × ' + cfg.E + '). ' : 'F certa! ') + (vw !== cfg.wUj ? 'Revise W = q·U (' + cfg.qUc + ' × ' + cfg.U + ').' : 'W certo!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { if (state.fired && state.px < 590) state.px += dt * 360; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Positive plate left, Negative plate right
    ctx.fillStyle = '#CD191E'; ctx.fillRect(110, 60, 22, 320);
    ctx.fillStyle = '#0284c7'; ctx.fillRect(628, 60, 22, 320);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 16px Segoe UI';
    for (let y = 95; y <= 355; y += 52) {
      ctx.fillText('+', 116, y); ctx.fillText('−', 634, y);
      state.api.drawArrow(ctx, 165, y - 5, 595, y - 5, 'rgba(251,191,36,0.3)', y === 95 ? 'E' : '');
    }
    // Equipotential vertical dashed lines
    ctx.save(); ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(74,222,128,0.35)';
    [250, 380, 510].forEach(ex => { ctx.beginPath(); ctx.moveTo(ex, 65); ctx.lineTo(ex, 375); ctx.stroke(); });
    ctx.restore();
    // Moving test charge
    ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(state.px, 220, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#052e16'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText('+q', state.px - 9, 225);
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('V_A (Maior potencial)', 75, 45); ctx.fillText('V_B (Menor potencial)', 565, 45);
  }
};`
  },

  // =========================================================================
  // #45 — 3B1: Corrente Elétrica e Potência (i = P/U e Conta de Energia kWh)
  // =========================================================================
  {
    num: 45,
    header: '(G~F3~3B1 Corrente e Potência Elétrica - Disjuntor e kWh~Fácil~Médio~4~50~Quadro de Luz da Casa~Calcule a corrente elétrica (P = U·i) para escolher o disjuntor certo e o gasto mensal em kWh!~💡~f3-corrente-potencia~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um aparelho de potência <strong>P</strong> é ligado na tomada de tensão <strong>U</strong>. Calcule a <strong>corrente elétrica (i)</strong> e o <strong>consumo mensal (em kWh)</strong>!',
  hint: 'Corrente elétrica: i = P / U (em Ampères). Energia mensal: E(kWh) = P(em kW) × horas_por_dia × 30 dias!',
  init(api) {
    const cfg = api.pick([
      { app: 'Chuveiro Elétrico', P: 4400, U: 220, hDay: 1,  iAns: 20, kwhAns: 132 }, // 4.4 * 1 * 30 = 132
      { app: 'Chuveiro Elétrico', P: 5500, U: 220, hDay: 1,  iAns: 25, kwhAns: 165 }, // 5.5 * 30 = 165
      { app: 'Ferro de Passar',   P: 1100, U: 110, hDay: 2,  iAns: 10, kwhAns: 66 },  // 1.1 * 60 = 66
      { app: 'Aquecedor',         P: 2200, U: 220, hDay: 2,  iAns: 10, kwhAns: 132 }, // 2.2 * 60 = 132
      { app: 'Ar-Condicionado',   P: 1100, U: 220, hDay: 4,  iAns: 5,  kwhAns: 132 }  // 1.1 * 120 = 132
    ]);
    const state = { api, cfg, errors: 0, on: false, done: false };
    api.setData([
      { label: 'Aparelho', value: cfg.app },
      { label: 'Potência (P)', value: cfg.P + ' W (' + (cfg.P / 1000).toFixed(1).replace('.', ',') + ' kW)' },
      { label: 'Tensão da rede (U)', value: cfg.U + ' V' },
      { label: 'Uso diário (30 dias)', value: cfg.hDay + ' h/dia' }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Corrente elétrica i = P/U (Ampères)</span></div><input type="number" id="cp-i" placeholder="Ex: 20"></div><div class="ctrl-group"><div class="ctrl-label"><span>Consumo em 30 dias (kWh)</span></div><input type="number" id="cp-k" placeholder="kW × h/dia × 30"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-disj">⚡ Ligar Disjuntor</button></div>');
    document.getElementById('btn-disj').onclick = () => {
      if (state.done) return;
      const vi = parseFloat(document.getElementById('cp-i').value), vk = parseFloat(document.getElementById('cp-k').value);
      if (Math.abs(vi - cfg.iAns) <= 0.2 && Math.abs(vk - cfg.kwhAns) <= 1) {
        state.on = true; state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Disjuntor ligado com segurança!</strong> i = ' + cfg.iAns + ' A e consumo = ' + cfg.kwhAns + ' kWh/mês!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (i=' + cfg.iAns + ' A, ' + cfg.kwhAns + ' kWh)',
            summary: 'Para o ' + cfg.app + ', você calculou <strong>i = ' + cfg.iAns + ' A</strong> e <strong>' + cfg.kwhAns + ' kWh/mês</strong>.',
            concept: 'A potência elétrica obedece a <code>P = U·i</code>, e a energia cobrada na conta de luz é <code>E = P(kW) · Δt(h)</code> em kWh!'
          });
        }, 750);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (Math.abs(vi - cfg.iAns) > 0.2 ? 'Revise i = P / U. ' : 'Corrente certa! ') + (Math.abs(vk - cfg.kwhAns) > 1 ? 'Revise E = P(kW) × horas × 30.' : 'Consumo certo!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Breaker panel
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(140, 75, 480, 290, 14); ctx.fill();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 16px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('QUADRO DE DISTRIBUIÇÃO — ' + state.cfg.U + ' V', 380, 118);
    // Switch lever
    ctx.fillStyle = '#334155'; ctx.fillRect(325, 150, 110, 110);
    ctx.fillStyle = state.on ? '#2F9E41' : '#CD191E';
    ctx.fillRect(345, state.on ? 162 : 212, 70, 38);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText(state.on ? 'ON' : 'OFF', 380, state.on ? 186 : 236);
    // Appliance label
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 18px Segoe UI';
    ctx.fillText('⚡ ' + state.cfg.app + ' (' + state.cfg.P + ' W)', 380, 315);
    ctx.fillStyle = '#94a3b8'; ctx.font = '13px Segoe UI';
    ctx.fillText('Uso: ' + state.cfg.hDay + ' h/dia durante 30 dias', 380, 342);
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #46 — 3B2: Resistência e Circuitos Elétricos (Ohm + Série & Paralelo)
  // =========================================================================
  {
    num: 46,
    header: '(G~F3~3B2 Circuitos Elétricos - Lei de Ohm, Série e Paralelo~Difícil~Médio~6~80~Montador de Circuitos (Ohm)~Combine resistores em série ou paralelo (U = R·i) para fornecer a corrente nominal exata à lâmpada sem queimá-la!~🔌~f3-circuitos-ohm~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Uma fonte de tensão <strong>U</strong> alimenta um circuito com dois resistores <strong>R₁</strong> e <strong>R₂</strong>. Escolha o tipo de associação (<strong>Série</strong> ou <strong>Paralelo</strong>) e o valor de <strong>R₂</strong> para atingir exatamente a <strong>corrente alvo (i)</strong>!',
  hint: 'Primeiro ache a resistência equivalente necessária: R_eq = U / i. Em SÉRIE: R_eq = R₁ + R₂ (aumenta R). Em PARALELO: R_eq = (R₁·R₂)/(R₁ + R₂) (diminui R)!',
  init(api) {
    const cfg = api.pick([
      { U: 24, iTarget: 2, reqTarget: 12, R1: 8,  mode: 'serie',    R2Ans: 4 },  // 8 + 4 = 12
      { U: 36, iTarget: 3, reqTarget: 12, R1: 20, mode: 'paralelo', R2Ans: 30 }, // 20*30/50 = 12
      { U: 24, iTarget: 4, reqTarget: 6,  R1: 10, mode: 'paralelo', R2Ans: 15 }, // 10*15/25 = 6
      { U: 30, iTarget: 2, reqTarget: 15, R1: 9,  mode: 'serie',    R2Ans: 6 },  // 9 + 6 = 15
      { U: 20, iTarget: 5, reqTarget: 4,  R1: 12, mode: 'paralelo', R2Ans: 6 }   // 12*6/18 = 4
    ]);
    const state = { api, cfg, mode: 'serie', R2: 10, tries: 0, lit: false, done: false };
    api.setData([
      { label: 'Tensão da fonte (U)', value: cfg.U + ' V' },
      { label: 'Corrente nominal alvo (i)', value: cfg.iTarget + ' A' },
      { label: 'Resistor fixo (R₁)', value: cfg.R1 + ' Ω' },
      { label: 'Lei de Ohm', value: 'U = R_eq · i' }
    ]);
    api.setStats(['Associação: Série', 'R₂ = 10 Ω', 'Tent: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Tipo de associação</span></div><select id="cir-m"><option value="serie">Série (R_eq = R₁ + R₂)</option><option value="paralelo">Paralelo (1/R_eq = 1/R₁ + 1/R₂)</option></select></div><div class="ctrl-group"><div class="ctrl-label"><span>Valor do resistor R₂ (Ω)</span><span class="val" id="cir-r2">10 Ω</span></div><input type="range" id="cir-sl" min="2" max="40" step="1" value="10"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-cir-go">💡 Fechar Chave do Circuito</button></div>');
    document.getElementById('cir-m').onchange = e => { state.mode = e.target.value; state.lit = false; api.setStats(['Modo: ' + state.mode, 'R₂ = ' + state.R2 + ' Ω', 'Tent: ' + state.tries]); };
    document.getElementById('cir-sl').oninput = e => { state.R2 = Number(e.target.value); state.lit = false; document.getElementById('cir-r2').textContent = state.R2 + ' Ω'; api.setStats(['Modo: ' + state.mode, 'R₂ = ' + state.R2 + ' Ω', 'Tent: ' + state.tries]); };
    document.getElementById('btn-cir-go').onclick = () => {
      if (state.done) return;
      state.tries++;
      const req = state.mode === 'serie' ? (cfg.R1 + state.R2) : ((cfg.R1 * state.R2) / (cfg.R1 + state.R2));
      const iReal = cfg.U / req;
      if (Math.abs(iReal - cfg.iTarget) <= 0.08) {
        state.lit = true; state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 15), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('💡 <strong>CIRCUITO PERFEITO!</strong> R_eq = ' + req.toFixed(1) + ' Ω → i = <strong>' + iReal.toFixed(2) + ' A</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.mode + ', R₂=' + state.R2 + ' Ω, ' + state.tries + ' tent.',
            summary: 'Você montou o circuito em <strong>' + state.mode + '</strong> com R₂ = ' + state.R2 + ' Ω atingindo <strong>i = ' + cfg.iTarget + ' A</strong>.',
            concept: 'Em série as resistências somam (aumenta R_eq); em paralelo o inverso soma (R_eq fica sempre menor que o menor resistor)!'
          });
        }, 750);
      } else {
        api.sound.error();
        api.setFeedback((iReal > cfg.iTarget ? '🔥 <strong>Corrente alta demais!</strong>' : '🔅 <strong>Corrente fraca!</strong>') + ' R_eq = ' + req.toFixed(1) + ' Ω → i = <strong>' + iReal.toFixed(2) + ' A</strong> (alvo: ' + cfg.iTarget + ' A).', 'warn');
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = state.lit ? '#4ade80' : '#94a3b8'; ctx.lineWidth = 4;
    // Outer circuit rectangle
    ctx.strokeRect(150, 100, 460, 240);
    // Battery on left
    ctx.fillStyle = '#0f172a'; ctx.fillRect(130, 185, 40, 70);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(125, 205); ctx.lineTo(175, 205); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(138, 232); ctx.lineTo(162, 232); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText(state.cfg.U + ' V', 78, 224);
    // Resistors on top branch
    if (state.mode === 'serie') {
      ctx.fillStyle = '#1e293b'; ctx.fillRect(240, 82, 100, 36); ctx.strokeStyle = '#38bdf8'; ctx.strokeRect(240, 82, 100, 36);
      ctx.fillRect(420, 82, 100, 36); ctx.strokeStyle = '#4ade80'; ctx.strokeRect(420, 82, 100, 36);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText('R₁=' + state.cfg.R1 + 'Ω', 262, 105); ctx.fillText('R₂=' + state.R2 + 'Ω', 442, 105);
    } else {
      // Parallel branch box
      ctx.strokeStyle = state.lit ? '#4ade80' : '#94a3b8'; ctx.lineWidth = 4;
      ctx.strokeRect(260, 65, 240, 95);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(264, 96, 232, 10);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(330, 48, 100, 34); ctx.strokeStyle = '#38bdf8'; ctx.strokeRect(330, 48, 100, 34);
      ctx.fillRect(330, 143, 100, 34); ctx.strokeStyle = '#4ade80'; ctx.strokeRect(330, 143, 100, 34);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText('R₁=' + state.cfg.R1 + 'Ω', 352, 70); ctx.fillText('R₂=' + state.R2 + 'Ω', 352, 165);
    }
    // Lamp on bottom
    ctx.fillStyle = state.lit ? '#fde047' : '#334155';
    ctx.beginPath(); ctx.arc(380, 340, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = state.lit ? '#0f172a' : '#cbd5e1'; ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText(state.cfg.iTarget + ' A', 380, 345); ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #47 — 3B3: Geradores e Receptores (Lei de Pouillet)
  // =========================================================================
  {
    num: 47,
    header: '(G~F3~3B3 Geradores e Receptores - Lei de Pouillet~Difícil~Médio~5~70~Circuito Real (Lei de Pouillet)~Calcule a corrente elétrica e a tensão útil (U = ε − r·i) de um circuito com gerador real e motor receptor!~🔋~f3-geradores-pouillet~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um gerador real (<strong>ε, r</strong>) alimenta um motor receptor (<strong>ε′, r′</strong>) e um resistor <strong>R</strong> em série. Calcule a <strong>corrente (i)</strong> pela Lei de Pouillet e a <strong>tensão útil do gerador (U)</strong>!',
  hint: 'Lei de Pouillet: i = (ε − ε′) / (R + r + r′). Tensão nos terminais do gerador: U = ε − r · i!',
  init(api) {
    const cfg = api.pick([
      { E: 24, r: 2, Ep: 6,  rp: 1, R: 6, iAns: 2, UAns: 20 }, // (24-6)/(2+1+6)=18/9=2A; U=24-4=20V
      { E: 30, r: 1, Ep: 10, rp: 1, R: 8, iAns: 2, UAns: 28 }, // 20/10=2A; U=28V
      { E: 36, r: 2, Ep: 12, rp: 2, R: 4, iAns: 3, UAns: 30 }, // 24/8=3A; U=30V
      { E: 20, r: 1, Ep: 8,  rp: 1, R: 2, iAns: 3, UAns: 17 }, // 12/4=3A; U=17V
      { E: 40, r: 2, Ep: 10, rp: 3, R: 5, iAns: 3, UAns: 34 }  // 30/10=3A; U=34V
    ]);
    const state = { api, cfg, angle: 0, errors: 0, done: false };
    api.setData([
      { label: 'Gerador real', value: 'ε = ' + cfg.E + ' V | r = ' + cfg.r + ' Ω' },
      { label: 'Receptor (motor)', value: 'ε′ = ' + cfg.Ep + ' V | r′ = ' + cfg.rp + ' Ω' },
      { label: 'Resistor externo (R)', value: cfg.R + ' Ω' },
      { label: 'Lei de Pouillet', value: 'i = (ε − ε′) / ΣR' }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Corrente elétrica do circuito i (A)</span></div><input type="number" id="po-i" step="0.5" placeholder="Ex: 2"></div><div class="ctrl-group"><div class="ctrl-label"><span>DDP útil do gerador U = ε − r·i (V)</span></div><input type="number" id="po-u" step="1" placeholder="Ex: 20"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-po-ok">🔋 Acionar Motor</button></div>');
    document.getElementById('btn-po-ok').onclick = () => {
      if (state.done) return;
      const vi = parseFloat(document.getElementById('po-i').value), vu = parseFloat(document.getElementById('po-u').value);
      if (Math.abs(vi - cfg.iAns) <= 0.1 && Math.abs(vu - cfg.UAns) <= 0.5) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Motor funcionando!</strong> i = ' + cfg.iAns + ' A e U_gerador = ' + cfg.UAns + ' V!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (i=' + cfg.iAns + 'A, U=' + cfg.UAns + 'V)',
            summary: 'Pela Lei de Pouillet você determinou <strong>i = ' + cfg.iAns + ' A</strong> e <strong>U = ' + cfg.UAns + ' V</strong>.',
            concept: 'Geradores reais perdem parte da tensão em sua resistência interna (<code>U = ε − r·i</code>), enquanto receptores consomem energia (<code>U′ = ε′ + r′·i</code>).'
          });
        }, 800);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (Math.abs(vi - cfg.iAns) > 0.1 ? 'Revise i = (ε − ε′)/(R+r+r′). ' : 'Corrente certa! ') + (Math.abs(vu - cfg.UAns) > 0.5 ? 'Revise U = ε − r·i.' : 'Tensão U certa!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { if (state.done) state.angle += dt * 8; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = state.done ? '#4ade80' : '#94a3b8'; ctx.lineWidth = 4;
    ctx.strokeRect(140, 100, 480, 240);
    // Generator left
    ctx.fillStyle = '#1e293b'; ctx.fillRect(85, 165, 110, 110); ctx.strokeStyle = '#fbbf24'; ctx.strokeRect(85, 165, 110, 110);
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 13px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('GERADOR', 140, 198); ctx.fillStyle = '#fff'; ctx.fillText('ε=' + state.cfg.E + 'V', 140, 222); ctx.fillText('r=' + state.cfg.r + 'Ω', 140, 246);
    // Resistor top
    ctx.fillStyle = '#1e293b'; ctx.fillRect(320, 76, 120, 46); ctx.strokeStyle = '#38bdf8'; ctx.strokeRect(320, 76, 120, 46);
    ctx.fillStyle = '#fff'; ctx.fillText('R = ' + state.cfg.R + ' Ω', 380, 104);
    // Receptor motor right
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(620, 220, 52, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4ade80'; ctx.stroke();
    ctx.save(); ctx.translate(620, 220); ctx.rotate(state.angle);
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-25, 0); ctx.lineTo(25, 0); ctx.moveTo(0, -25); ctx.lineTo(0, 25); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#e2e8f0'; ctx.fillText('MOTOR (ε′=' + state.cfg.Ep + 'V, r′=' + state.cfg.rp + 'Ω)', 610, 305);
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #48 — 3C1: Capacitores (Associação + Energia E = ½·C·U²)
  // =========================================================================
  {
    num: 48,
    header: '(G~F3~3C1 Capacitores - Associação e Energia Armazenada~Média~Médio~5~60~Flash de Câmera (Capacitores)~Associe capacitores em paralelo ou série (atenção: é o inverso dos resistores!) e calcule a energia E = ½·C·U²!~📸~f3-capacitores-flash~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Para disparar o flash, você precisa de uma capacitância equivalente <strong>C_eq</strong> usando dois capacitores de <strong>C</strong>. Escolha a associação correta e calcule a energia armazenada <strong>E = ½ · C_eq · U²</strong>!',
  hint: 'Capacitores são o INVERSO dos resistores! Em PARALELO: C_eq = C₁ + C₂. Em SÉRIE: C_eq = (C₁·C₂)/(C₁ + C₂). Energia: E = ½ · C_eq · U² (se C está em mF, E sai em mJ)!',
  init(api) {
    const cfg = api.pick([
      { C: 4, modeAns: 'paralelo', cEq: 8, U: 10, eMj: 400 },  // 8mF, U=10V => 0.5*8*100 = 400 mJ
      { C: 6, modeAns: 'serie',    cEq: 3, U: 10, eMj: 150 },  // 3mF, U=10V => 0.5*3*100 = 150 mJ
      { C: 5, modeAns: 'paralelo', cEq: 10, U: 20, eMj: 2000 },// 10mF, U=20V => 0.5*10*400 = 2000 mJ
      { C: 8, modeAns: 'serie',    cEq: 4, U: 10, eMj: 200 },  // 4mF, U=10V => 200 mJ
      { C: 10, modeAns: 'serie',   cEq: 5, U: 20, eMj: 1000 }  // 5mF, U=20V => 1000 mJ
    ]);
    const state = { api, cfg, flashAlpha: 0, errors: 0, done: false };
    api.setData([
      { label: 'Dois capacitores iguais', value: 'C₁ = C₂ = ' + cfg.C + ' mF' },
      { label: 'Capacitância alvo (C_eq)', value: cfg.cEq + ' mF' },
      { label: 'Tensão de carga (U)', value: cfg.U + ' V' },
      { label: 'Energia armazenada', value: 'E = ½ · C_eq · U² (mJ)' }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Associação para obter ' + cfg.cEq + ' mF</span></div><select id="cap-m"><option value="paralelo">Paralelo (C_eq = C₁ + C₂)</option><option value="serie">Série (1/C_eq = 1/C₁ + 1/C₂)</option></select></div><div class="ctrl-group"><div class="ctrl-label"><span>Energia do flash E (em mJ)</span></div><input type="number" id="cap-e" placeholder="½ · C_eq · U²"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-cap-go">📸 Disparar Flash!</button></div>');
    document.getElementById('btn-cap-go').onclick = () => {
      if (state.done) return;
      const m = document.getElementById('cap-m').value, ve = Number(document.getElementById('cap-e').value);
      if (m === cfg.modeAns && Math.abs(ve - cfg.eMj) <= 2) {
        state.flashAlpha = 1; state.done = true; api.sound.pop();
        const pct = Math.max(40, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('📸 <strong>FLASH DISPARADO!</strong> ' + m.toUpperCase() + ' → C_eq = ' + cfg.cEq + ' mF e E = ' + cfg.eMj + ' mJ!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (' + cfg.modeAns + ', E=' + cfg.eMj + ' mJ)',
            summary: 'Você escolheu <strong>' + cfg.modeAns + '</strong> e calculou <strong>E = ' + cfg.eMj + ' mJ</strong>.',
            concept: 'Capacitores armazenam energia no campo elétrico (<code>E = ½CU²</code>). Em paralelo somam-se as áreas das placas (<code>C_eq = C₁ + C₂</code>)!'
          });
        }, 800);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (m !== cfg.modeAns ? 'Revise a associação (em capacitores, paralelo SOMA e série DIMINUI!). ' : 'Associação certa! ') + (Math.abs(ve - cfg.eMj) > 2 ? 'Revise E = ½ · C_eq · U².' : 'Energia certa!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { if (state.flashAlpha > 0) state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.8); },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Capacitor plates symbol
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(340, 120); ctx.lineTo(340, 320); ctx.moveTo(420, 120); ctx.lineTo(420, 320); ctx.stroke();
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(140, 220); ctx.lineTo(340, 220); ctx.moveTo(420, 220); ctx.lineTo(620, 220); ctx.stroke();
    ctx.fillStyle = '#f87171'; ctx.font = 'bold 20px Segoe UI';
    [150, 200, 250, 300].forEach(y => { ctx.fillText('+', 314, y); ctx.fillStyle = '#38bdf8'; ctx.fillText('−', 432, y); ctx.fillStyle = '#f87171'; });
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 15px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('C_eq alvo = ' + state.cfg.cEq + ' mF  |  U = ' + state.cfg.U + ' V', 380, 375);
    if (state.flashAlpha > 0) { ctx.fillStyle = 'rgba(255,255,255,' + state.flashAlpha + ')'; ctx.fillRect(0, 0, w, h); }
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #49 — 3D1: Magnetismo na Matéria (Inseparabilidade dos Polos & Bússolas)
  // =========================================================================
  {
    num: 49,
    header: '(G~F3~3D1 Magnetismo - Polos Magnéticos e Bússolas~Fácil~Médio~4~40~Detetive de Ímãs e Bússolas~Quebre o ímã (inseparabilidade dos polos) e decifre a polaridade oculta usando as agulhas das bússolas!~🧭~f3-magnetismo-bussolas~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Observe para onde apontam as <strong>pontas vermelhas (Norte)</strong> das bússolas ao redor de uma barra magnética misteriosa e identifique qual extremidade é o <strong>Polo Norte</strong> e o que ocorre ao quebrá-la ao meio!',
  hint: 'Polos opostos se atraem (a ponta Norte da bússola aponta para o Polo SUL do ímã, seguindo as linhas de campo que saem do N e entram no S). Ao quebrar um ímã, NUNCA se isolam os polos — surgem dois novos ímãs!',
  init(api) {
    const northOnRight = api.pick([true, false]);
    const state = { api, northOnRight, broken: false, errors: 0, done: false };
    api.setData([
      { label: 'Regra das bússolas', value: 'Ponta vermelha = Norte da agulha (atraída pelo Sul!)', full: true },
      { label: 'Linhas de campo', value: 'Saem do Norte (N) → Entram no Sul (S)', full: true }
    ]);
    api.setStats(['Ímã inteiro', 'Erros: 0']);
    api.setControls('<div class="ctrl-group"><button class="btn btn-warn btn-block" id="btn-break-mag">🔨 Quebrar Ímã ao Meio (Testar!)</button></div><div class="ctrl-group"><div class="ctrl-label"><span>Onde está o Polo NORTE da barra?</span></div><select id="mg-pol"><option value="esq">Na ponta Esquerda (A)</option><option value="dir">Na ponta Direita (B)</option></select></div><div class="ctrl-group"><div class="ctrl-label"><span>Ao quebrar o ímã ao meio, obtemos:</span></div><select id="mg-brk"><option value="dois">Dois novos ímãs completos (cada um com N e S)</option><option value="iso">Um polo Norte isolado e um polo Sul isolado</option></select></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-mg-ok">🧭 Confirmar Diagnóstico</button></div>');
    document.getElementById('btn-break-mag').onclick = () => { state.broken = !state.broken; api.sound.pop(); api.setStats([state.broken ? 'Ímã quebrado em 2!' : 'Ímã inteiro', 'Erros: ' + state.errors]); };
    document.getElementById('btn-mg-ok').onclick = () => {
      if (state.done) return;
      const pol = document.getElementById('mg-pol').value, brk = document.getElementById('mg-brk').value;
      const rightPol = northOnRight ? 'dir' : 'esq';
      if (pol === rightPol && brk === 'dois') {
        state.done = true; api.sound.success();
        const pct = Math.max(45, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Diagnóstico perfeito!</strong> Polos magnéticos são inseparáveis e a ponta Norte da bússola aponta sempre para o Sul!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s)',
            summary: 'Você identificou corretamente o Polo Norte (' + (northOnRight ? 'Direita' : 'Esquerda') + ') e o princípio da inseparabilidade dos polos!',
            concept: 'Não existem monopolos magnéticos na natureza: ao partir um ímã, cada pedaço forma novos polos N e S. As linhas de indução saem do N e entram no S.'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (pol !== rightPol ? 'Observe as pontas vermelhas (N) das bússolas: elas fogem do Norte e apontam para o Sul! ' : 'Polo certo! ') + (brk !== 'dois' ? 'Revise a inseparabilidade dos polos (clique em Quebrar Ímã!).' : ''), 'danger');
        api.setStats([state.broken ? 'Ímã quebrado' : 'Ímã inteiro', 'Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Mystery bar magnet (or broken into 2!)
    const drawBar = (x, bw, lblL, lblR) => {
      ctx.fillStyle = '#475569'; ctx.fillRect(x, 185, bw, 70);
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3; ctx.strokeRect(x, 185, bw, 70);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(lblL, x + 28, 227); ctx.fillText(lblR, x + bw - 28, 227);
    };
    if (!state.broken) drawBar(240, 280, 'A (?)', 'B (?)');
    else { drawBar(210, 140, 'A', '?'); drawBar(410, 140, '?', 'B'); }
    // Compasses around magnet (red tip = North needle, points along B field: away from N, toward S)
    const dir = state.northOnRight ? 1 : -1; // +1 means N is right, so field outside goes right->left on top/bottom, right at right end, right at left end!
    // Wait: at right end near N, field points RIGHT (+1); at left end near S, field points RIGHT (+1); above/below center, field points LEFT (-1)!
    const compasses = [
      { x: 145, y: 220, ang: dir > 0 ? 0 : Math.PI },
      { x: 615, y: 220, ang: dir > 0 ? 0 : Math.PI },
      { x: 380, y: 105, ang: dir > 0 ? Math.PI : 0 },
      { x: 380, y: 335, ang: dir > 0 ? Math.PI : 0 }
    ];
    compasses.forEach(c => {
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(c.x, c.y, 26, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.ang);
      ctx.fillStyle = '#CD191E'; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(0, -6); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(0, -6); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = '#fca5a5'; ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('Ponta vermelha = Polo Norte (N) da bússola', 380, 410);
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #50 — 3E1: Campo Magnético por Correntes (Fio Retilíneo & Regra Mão Direita)
  // =========================================================================
  {
    num: 50,
    header: '(G~F3~3E1 Eletromagnetismo - Campo Magnético de Fio e Solenoide~Média~Médio~5~60~Eletroímã & Mão Direita~Ajuste a corrente de um fio/solenoide e aplique a Regra da Mão Direita (⊙ saindo / ⊗ entrando)!~🧲~f3-campo-corrente~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um fio retilíneo longo conduz corrente <strong>i</strong>. Calcule o módulo do campo magnético <strong>B = (μ₀·i)/(2π·d)</strong> no ponto P (com μ₀ = 4π×10⁻⁷ T·m/A) e indique se B está <strong>saindo (⊙)</strong> ou <strong>entrando (⊗)</strong> na tela!',
  hint: 'Como μ₀ / (2π) = 2×10⁻⁷, fica fácil: B = (2×10⁻⁷ · i) / d (com d em metros!). Pela Regra da Mão Direita: polegar na corrente, dedos curvam no sentido de B!',
  init(api) {
    const cfg = api.pick([
      { dir: 'up',   side: 'right', i: 10, dCm: 10, bUt: 20, symAns: 'in' },  // 2e-7 * 10 / 0.1 = 20 uT; up + right = INTO page
      { dir: 'up',   side: 'left',  i: 15, dCm: 10, bUt: 30, symAns: 'out' }, // 2e-7 * 15 / 0.1 = 30 uT; up + left = OUT of page
      { dir: 'down', side: 'right', i: 20, dCm: 20, bUt: 20, symAns: 'out' }, // 2e-7 * 20 / 0.2 = 20 uT; down + right = OUT
      { dir: 'down', side: 'left',  i: 25, dCm: 10, bUt: 50, symAns: 'in' },  // 2e-7 * 25 / 0.1 = 50 uT; down + left = IN
      { dir: 'up',   side: 'right', i: 30, dCm: 20, bUt: 30, symAns: 'in' }
    ]);
    const state = { api, cfg, errors: 0, done: false };
    api.setData([
      { label: 'Corrente no fio (i)', value: cfg.i + ' A (' + (cfg.dir === 'up' ? '↑ para cima' : '↓ para baixo') + ')' },
      { label: 'Distância do ponto P (d)', value: cfg.dCm + ' cm (' + (cfg.dCm / 100).toFixed(1).replace('.', ',') + ' m)' },
      { label: 'Constante', value: 'μ₀/(2π) = 2 × 10⁻⁷ T·m/A', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Módulo de B no ponto P (em μT = 10⁻⁶ T)</span></div><input type="number" id="em-b" placeholder="Ex: 20"></div><div class="ctrl-group"><div class="ctrl-label"><span>Sentido de B no ponto P (Mão Direita)</span></div><select id="em-dir"><option value="in">⊗ Entrando na tela</option><option value="out">⊙ Saindo da tela</option></select></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-em-ok">🧲 Validar Campo Magnético</button></div>');
    document.getElementById('btn-em-ok').onclick = () => {
      if (state.done) return;
      const vb = Number(document.getElementById('em-b').value), vd = document.getElementById('em-dir').value;
      if (Math.abs(vb - cfg.bUt) <= 0.5 && vd === cfg.symAns) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Perfeito!</strong> B = ' + cfg.bUt + ' μT (' + (cfg.symAns === 'in' ? '⊗ entrando' : '⊙ saindo') + ')!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (B=' + cfg.bUt + ' μT, ' + cfg.symAns + ')',
            summary: 'Você aplicou a Regra da Mão Direita e calculou <strong>B = ' + cfg.bUt + ' μT</strong>.',
            concept: 'Oersted descobriu que correntes elétricas geram campos magnéticos circulares ao redor do fio: <code>B = μ₀·i / (2π·d)</code>.'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (Math.abs(vb - cfg.bUt) > 0.5 ? 'Revise B = (2×10⁻⁷ · i)/d em μT (1 μT = 10⁻⁶ T). ' : 'Módulo B certo! ') + (vd !== cfg.symAns ? 'Revise o sentido usando a Regra da Mão Direita (polegar na corrente)!' : 'Sentido certo!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Vertical conductor wire in center
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(380, 40); ctx.lineTo(380, 400); ctx.stroke();
    if (state.cfg.dir === 'up') state.api.drawArrow(ctx, 380, 290, 380, 140, '#fef08a', 'i = ' + state.cfg.i + ' A');
    else state.api.drawArrow(ctx, 380, 140, 380, 290, '#fef08a', 'i = ' + state.cfg.i + ' A');
    // Point P
    const px = state.cfg.side === 'right' ? 540 : 220;
    ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = '#38bdf8';
    ctx.beginPath(); ctx.moveTo(380, 220); ctx.lineTo(px, 220); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(px, 220, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#052e16'; ctx.font = 'bold 15px Segoe UI'; ctx.fillText('P', px - 5, 225);
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('d = ' + state.cfg.dCm + ' cm', (380 + px) / 2 - 28, 208);
  }
};`
  },

  // =========================================================================
  // #51 — 3E2: Força Magnética de Lorentz (Espectrômetro de Massa R = mv/qB)
  // =========================================================================
  {
    num: 51,
    header: '(G~F3~3E2 Força Magnética - Lorentz e Trajetória Circular~Difícil~Médio~6~80~Espectrômetro de Massa~Ajuste o campo magnético B para curvar o íon em arco circular (R = m·v / q·B) exatamente até o detector!~🎯~f3-forca-magnetica~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um íon entra perpendicularmente em um campo magnético uniforme <strong>B (⊗)</strong> e descreve um semicírculo de raio <strong>R = (m·v)/(q·B)</strong>. Ajuste <strong>B</strong> para atingir o detector a distância <strong>2R</strong>!',
  hint: 'Como a força magnética atua como força centrípeta (qvB = mv²/R), temos R = (m·v)/(q·B) ⇒ B = (m·v)/(q·R). Atenção: o detector fica a um DIÂMETRO (2R) do ponto de entrada!',
  init(api) {
    // Simplified clean units: m·v/q = C_val (T·m), so R = C_val / B
    const cfg = api.pick([
      { mvOverQ: 4.0, rTarget: 2.0, bAns: 2.0 }, // D = 4 m
      { mvOverQ: 6.0, rTarget: 2.0, bAns: 3.0 },
      { mvOverQ: 6.0, rTarget: 1.5, bAns: 4.0 },
      { mvOverQ: 5.0, rTarget: 2.5, bAns: 2.0 },
      { mvOverQ: 4.5, rTarget: 1.5, bAns: 3.0 }
    ]);
    const state = { api, cfg, B: 1.0, prog: 0, fired: false, tries: 0, done: false };
    api.setData([
      { label: 'Razão (m · v) / q', value: cfg.mvOverQ.toFixed(1).replace('.', ',') + ' T·m' },
      { label: 'Posição do detector (2R)', value: (cfg.rTarget * 2).toFixed(1).replace('.', ',') + ' m (R = ' + cfg.rTarget.toFixed(1).replace('.', ',') + ' m)' },
      { label: 'Raio da trajetória', value: 'R = (m · v) / (q · B)', full: true }
    ]);
    api.setStats(['B = 1,0 T', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Campo Magnético (B)</span><span class="val" id="fm-b">1,0 T</span></div><input type="range" id="fm-sl" min="0.5" max="5.0" step="0.25" value="1.0"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-fm-go">⚛️ Disparar Íon Positivo</button></div>');
    document.getElementById('fm-sl').oninput = e => { state.B = parseFloat(e.target.value); document.getElementById('fm-b').textContent = state.B.toFixed(2).replace('.', ',') + ' T'; if (!state.fired) state.prog = 0; };
    document.getElementById('btn-fm-go').onclick = () => {
      if (state.fired || state.done) return;
      state.tries++; state.prog = 0; state.fired = true; api.sound.pump();
    };
    state.onArrive = () => {
      state.fired = false;
      const rGot = cfg.mvOverQ / state.B;
      if (Math.abs(rGot - cfg.rTarget) <= 0.12) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 15), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎯 <strong>ÍON DETECTADO!</strong> Raio = ' + rGot.toFixed(2).replace('.', ',') + ' m (2R = ' + (2 * rGot).toFixed(2).replace('.', ',') + ' m)!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'B=' + state.B.toFixed(2) + ' T, ' + state.tries + ' tent.',
            summary: 'Com <strong>B = ' + state.B.toFixed(2).replace('.', ',') + ' T</strong>, o íon descreveu o semicírculo de raio R = ' + cfg.rTarget + ' m até o detector!',
            concept: 'A força de Lorentz (<code>F = qvB·senθ</code>) é sempre perpendicular à velocidade, por isso não muda o módulo de v — apenas curva a carga em um círculo de raio <code>R = mv/(qB)</code>!'
          });
        }, 750);
      } else {
        api.sound.error();
        api.setFeedback('❌ Bateu em 2R = <strong>' + (2 * rGot).toFixed(2).replace('.', ',') + ' m</strong> (detector está em ' + (2 * cfg.rTarget).toFixed(1).replace('.', ',') + ' m). ' + (rGot > cfg.rTarget ? 'Aumente B para fechar a curva!' : 'Diminua B para abrir a curva!'), 'warn');
      }
      api.setStats(['B = ' + state.B.toFixed(2) + ' T', 'R obtido = ' + rGot.toFixed(2) + ' m', 'Tent: ' + state.tries]);
    };
    return state;
  },
  update(state, dt) {
    if (!state.fired) return;
    state.prog += dt * 1.1;
    if (state.prog >= 1) { state.prog = 1; state.onArrive(); }
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Magnetic field region (⊗ symbols)
    ctx.fillStyle = 'rgba(56,189,248,0.1)'; ctx.fillRect(140, 35, 580, 360);
    ctx.strokeStyle = '#38bdf8'; ctx.strokeRect(140, 35, 580, 360);
    ctx.fillStyle = 'rgba(56,189,248,0.35)'; ctx.font = '14px Segoe UI';
    for (let x = 180; x <= 690; x += 65) for (let y = 70; y <= 365; y += 65) ctx.fillText('⊗', x, y);
    // Entry point at bottom-left of field (x=140, y=355) going right? Let's enter at (x=140, y=340) going UP (or enter from left wall horizontally -> curves UP for +q in ⊗!).
    // Even cleaner: enter vertically UP at (x=180, y=395) -> +q in B(⊗) curves LEFT, or enter DOWN at (x=180, y=35) -> curves RIGHT? Let's use entry horizontally RIGHT at (140, 350) -> v×B for +q, v=right, B=into => F=UP -> semicircle curving UP hitting left wall at y = 350 - 2R!
    const pxPerM = 58, entryX = 140, entryY = 365;
    const detY = entryY - 2 * state.cfg.rTarget * pxPerM;
    ctx.fillStyle = '#2F9E41'; ctx.fillRect(entryX - 16, detY - 14, 18, 28);
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('DETECTOR', 25, detY + 4);
    ctx.fillStyle = '#fbbf24'; ctx.fillText('ENTRADA +q →', 25, entryY + 4);
    // Semicircle path
    const rPx = (state.cfg.mvOverQ / state.B) * pxPerM;
    const cy = entryY - rPx;
    if (state.fired || state.done || state.prog > 0) {
      const endA = Math.PI / 2 - state.prog * Math.PI;
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(entryX, cy, rPx, Math.PI / 2, endA, true); ctx.stroke();
      const ix = entryX + Math.cos(endA) * rPx, iy = cy + Math.sin(endA) * rPx;
      ctx.fillStyle = '#f87171'; ctx.beginPath(); ctx.arc(ix, iy, 8, 0, Math.PI * 2); ctx.fill();
    }
  }
};`
  },

  // =========================================================================
  // #52 — 3E3: Indução Eletromagnética (Lei de Faraday & Lenz)
  // =========================================================================
  {
    num: 52,
    header: '(G~F3~3E3 Indução Eletromagnética - Lei de Faraday e Lenz~Difícil~Médio~5~70~Gerador de Faraday~Mova o ímã através da bobina para acender a lâmpada e calcule a força eletromotriz induzida ε = N·|ΔΦ/Δt|!~⚡~f3-faraday-inducao~G)',
    code: `return {
  mission: '🎯 <strong>Missão (2 etapas):</strong> 1) Arraste o ímã rapidamente para dentro e fora da bobina para gerar corrente induzida e carregar o capacitor! 2) Calcule a f.e.m. induzida <strong>ε = N · |ΔΦ / Δt|</strong>!',
  hint: 'Só existe corrente induzida quando o fluxo magnético VARIA (ímã em movimento!). Pela Lei de Faraday: |ε| = N · |ΔΦ / Δt| (em Volts).',
  init(api) {
    const cfg = api.pick([
      { N: 50,  dPhi: 0.4, dt: 0.2, ansE: 100 }, // 50 * 2 = 100 V
      { N: 100, dPhi: 0.3, dt: 0.5, ansE: 60 },  // 100 * 0.6 = 60 V
      { N: 200, dPhi: 0.2, dt: 0.5, ansE: 80 },  // 200 * 0.4 = 80 V
      { N: 40,  dPhi: 0.6, dt: 0.2, ansE: 120 }, // 40 * 3 = 120 V
      { N: 80,  dPhi: 0.5, dt: 0.4, ansE: 100 }  // 80 * 1.25 = 100 V
    ]);
    const state = { api, cfg, stage: 1, magX: 160, lastMagX: 160, charge: 0, glow: 0, errors: 0, done: false };
    function renderStage() {
      if (state.stage === 1) {
        api.setStats(['Etapa 1/2: Indução', 'Energia: ' + Math.round(state.charge) + '%']);
        api.setData([
          { label: 'Experimento de Faraday', value: 'Ímã parado = 0 V! Mova o ímã pela bobina!', full: true }
        ]);
        api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Mova o ímã rapidamente (vai e vem!)</span></div><input type="range" id="fa-sl" min="110" max="500" step="2" value="160"></div>');
        document.getElementById('fa-sl').oninput = e => {
          state.magX = Number(e.target.value);
          const vel = Math.abs(state.magX - state.lastMagX);
          state.lastMagX = state.magX;
          if (state.magX > 260 && state.magX < 490) {
            state.glow = Math.min(1, vel / 18);
            state.charge = Math.min(100, state.charge + vel * 0.14);
          }
          api.setStats(['Etapa 1/2: Indução', 'Energia: ' + Math.round(state.charge) + '%']);
          if (state.charge >= 100 && state.stage === 1) {
            api.sound.success(); state.stage = 2;
            api.setFeedback('💡 <strong>Lâmpada acesa por indução!</strong> Agora etapa 2: calcule a tensão induzida pela Lei de Faraday!', 'success');
            renderStage();
          }
        };
      } else {
        api.setStats(['Etapa 2/2: Lei de Faraday', 'Erros: ' + state.errors]);
        api.setData([
          { label: 'Nº de espiras (N)', value: cfg.N + ' espiras' },
          { label: 'Variação de fluxo (ΔΦ)', value: cfg.dPhi.toFixed(1).replace('.', ',') + ' Wb' },
          { label: 'Intervalo de tempo (Δt)', value: cfg.dt.toFixed(1).replace('.', ',') + ' s' },
          { label: 'Lei de Faraday', value: '|ε| = N · |ΔΦ / Δt|' }
        ]);
        api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Tensão induzida |ε| (Volts)</span></div><input type="number" id="fa-e" placeholder="Digite em V..."></div><div class="ctrl-group"><button class="btn btn-success btn-block" id="btn-fa-ok">⚡ Validar Lei de Faraday</button></div>');
        document.getElementById('btn-fa-ok').onclick = () => {
          if (state.done) return;
          const v = Number(document.getElementById('fa-e').value);
          if (Math.abs(v - cfg.ansE) <= 1) {
            state.done = true; api.sound.success();
            const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
            api.setFeedback('🎉 <strong>Perfeito!</strong> |ε| = ' + cfg.N + ' × (' + cfg.dPhi + ' / ' + cfg.dt + ') = <strong>' + cfg.ansE + ' V</strong>!', 'success');
            setTimeout(() => {
              api.complete({
                percent: pct, stars, details: state.errors + ' erro(s) (ε=' + cfg.ansE + ' V)',
                summary: 'Você gerou corrente induzida movendo o ímã e calculou <strong>|ε| = ' + cfg.ansE + ' V</strong>.',
                concept: 'A Lei de Faraday (<code>ε = −N·ΔΦ/Δt</code>) é a base de todas as usinas elétricas (hidrelétricas, eólicas, alternadores)!'
              });
            }, 750);
          } else {
            state.errors++; api.sound.error();
            api.setFeedback('❌ Revise: multiplique N (' + cfg.N + ') por ΔΦ/Δt (' + cfg.dPhi + '/' + cfg.dt + ').', 'danger');
            api.setStats(['Etapa 2/2: Lei de Faraday', 'Erros: ' + state.errors]);
          }
        };
      }
    }
    renderStage();
    return state;
  },
  update(state, dt) { state.glow = Math.max(0, state.glow - dt * 2.2); },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Coil (solenoid loops)
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.ellipse(340 + i * 26, 250, 16, 62, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // Wires up to light bulb
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(340, 188); ctx.lineTo(340, 95); ctx.lineTo(405, 95); ctx.moveTo(470, 188); ctx.lineTo(470, 95); ctx.lineTo(405, 95); ctx.stroke();
    // Bulb
    const bAlpha = state.stage === 2 ? 1 : state.glow;
    if (bAlpha > 0.05) {
      ctx.fillStyle = 'rgba(253,224,71,' + (bAlpha * 0.45) + ')';
      ctx.beginPath(); ctx.arc(405, 95, 48, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = bAlpha > 0.1 ? '#fde047' : '#334155';
    ctx.beginPath(); ctx.arc(405, 95, 22, 0, Math.PI * 2); ctx.fill();
    // Movable bar magnet
    ctx.fillStyle = '#CD191E'; ctx.fillRect(state.magX - 55, 228, 55, 44);
    ctx.fillStyle = '#0284c7'; ctx.fillRect(state.magX, 228, 55, 44);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 16px Segoe UI';
    ctx.fillText('N', state.magX - 34, 256); ctx.fillText('S', state.magX + 22, 256);
    // Energy progress bar
    ctx.fillStyle = '#1e293b'; ctx.fillRect(180, 365, 400, 20);
    ctx.fillStyle = '#2F9E41'; ctx.fillRect(180, 365, state.charge * 4, 20);
    ctx.strokeStyle = '#64748b'; ctx.strokeRect(180, 365, 400, 20);
  }
};`
  },

  // =========================================================================
  // #53 — 3F1: Ondas Eletromagnéticas (Espectro EM e c = λ·f)
  // =========================================================================
  {
    num: 53,
    header: '(G~F3~3F1 Ondas Eletromagnéticas - Espectro e c = λf~Fácil~Médio~4~50~Sintonia do Espectro EM~Identifique radiações ionizantes/não-ionizantes no espectro eletromagnético e calcule o comprimento de onda de rádio FM (c = λ·f)!~📡~f3-espectro-em~G)',
    code: `return {
  mission: '🎯 <strong>Missão (2 etapas):</strong> 1) Clique na região correta do <strong>Espectro Eletromagnético</strong>. 2) Calcule o comprimento de onda <strong>λ = c / f</strong> de uma emissora de rádio FM!',
  hint: 'Todas as ondas eletromagnéticas viajam no vácuo a c = 3 × 10⁸ m/s! Use λ = c / f (lembre: 1 MHz = 10⁶ Hz). Radiações ionizantes: UV extremo, Raios-X e Raios Gama.',
  init(api) {
    const specQ = api.pick([
      { ask: 'Clique na faixa usada em <strong>exames médicos de ossos (ionizante)</strong>:', ansId: 'rx' },
      { ask: 'Clique na faixa usada em <strong>fornos domésticos e Wi-Fi</strong>:', ansId: 'micro' },
      { ask: 'Clique na faixa usada em <strong>controles remotos e câmeras térmicas</strong>:', ansId: 'iv' },
      { ask: 'Clique na faixa de <strong>maior frequência e energia (nuclear)</strong>:', ansId: 'gama' }
    ]);
    const fmCfg = api.pick([
      { fMhz: 100, lamAns: 3.0 }, // 3e8 / 1e8 = 3 m
      { fMhz: 75,  lamAns: 4.0 }, // 3e8 / 7.5e7 = 4 m
      { fMhz: 150, lamAns: 2.0 }, // 3e8 / 1.5e8 = 2 m
      { fMhz: 60,  lamAns: 5.0 }, // 3e8 / 6e7 = 5 m
      { fMhz: 120, lamAns: 2.5 }  // 3e8 / 1.2e8 = 2.5 m
    ]);
    const bands = [
      { id: 'radio', name: 'Rádio', col: '#ef4444' },
      { id: 'micro', name: 'Micro-ondas', col: '#f97316' },
      { id: 'iv',    name: 'Infravermelho', col: '#eab308' },
      { id: 'vis',   name: 'Luz Visível', col: '#22c55e' },
      { id: 'uv',    name: 'Ultravioleta', col: '#3b82f6' },
      { id: 'rx',    name: 'Raios-X', col: '#8b5cf6' },
      { id: 'gama',  name: 'Raios Gama', col: '#ec4899' }
    ];
    const state = { api, specQ, fmCfg, bands, stage: 1, errors: 0, done: false };
    function renderStage() {
      if (state.stage === 1) {
        api.setStats(['Etapa 1/2: Espectro', 'Erros: ' + state.errors]);
        api.setData([{ label: 'Desafio no espectro', value: specQ.ask, full: true }]);
        api.setControls('<div class="ctrl-group" style="font-size:0.86rem;color:var(--text-muted);">👆 <strong>Clique diretamente</strong> sobre a faixa correspondente no espectro desenhado ao lado!</div>');
      } else {
        api.setStats(['Etapa 2/2: Sintonia FM', 'Erros: ' + state.errors]);
        api.setData([
          { label: 'Frequência da rádio (f)', value: fmCfg.fMhz + ' MHz (' + fmCfg.fMhz + ' × 10⁶ Hz)' },
          { label: 'Velocidade da luz (c)', value: '3 × 10⁸ m/s' },
          { label: 'Fórmula', value: 'c = λ · f', full: true }
        ]);
        api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Comprimento de onda λ (metros)</span></div><input type="number" id="fm-l" step="0.1" placeholder="Ex: 3,0"></div><div class="ctrl-group"><button class="btn btn-success btn-block" id="btn-fm-ok">📡 Sintonizar Antena</button></div>');
        document.getElementById('btn-fm-ok').onclick = () => {
          if (state.done) return;
          const v = parseFloat(String(document.getElementById('fm-l').value).replace(',', '.'));
          if (Math.abs(v - fmCfg.lamAns) <= 0.1) {
            state.done = true; api.sound.success();
            const pct = Math.max(40, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
            api.setFeedback('🎉 <strong>Antena sintonizada!</strong> λ = 3×10⁸ / (' + fmCfg.fMhz + '×10⁶) = <strong>' + fmCfg.lamAns.toFixed(1).replace('.', ',') + ' m</strong>!', 'success');
            setTimeout(() => {
              api.complete({
                percent: pct, stars, details: state.errors + ' erro(s) (λ=' + fmCfg.lamAns + ' m)',
                summary: 'Você identificou a faixa do espectro EM e calculou <strong>λ = ' + fmCfg.lamAns.toFixed(1).replace('.', ',') + ' m</strong> para ' + fmCfg.fMhz + ' MHz!',
                concept: 'Ondas de rádio, luz visível e raios-X são todas ondas eletromagnéticas que viajam a <code>c = 3×10⁸ m/s</code> no vácuo — só diferem na frequência e no comprimento de onda!'
              });
            }, 700);
          } else {
            state.errors++; api.sound.error();
            api.setFeedback('❌ Revise λ = (3 × 10⁸) / (' + fmCfg.fMhz + ' × 10⁶) = 300 / ' + fmCfg.fMhz + '!', 'danger');
            api.setStats(['Etapa 2/2: Sintonia FM', 'Erros: ' + state.errors]);
          }
        };
      }
    }
    state.renderStage = renderStage;
    renderStage();
    return state;
  },
  onPointerDown(state, pt) {
    if (state.stage !== 1 || state.done) return;
    if (pt.y < 140 || pt.y > 300 || pt.x < 30 || pt.x > 730) return;
    const idx = Math.floor((pt.x - 30) / 100);
    const chosen = state.bands[idx];
    if (!chosen) return;
    if (chosen.id === state.specQ.ansId) {
      state.api.sound.success(); state.stage = 2;
      state.api.setFeedback('✅ <strong>Acertou (' + chosen.name + ')!</strong> Agora etapa 2: calcule λ da rádio FM!', 'success');
      state.renderStage();
    } else {
      state.errors++; state.api.sound.error();
      state.api.setFeedback('❌ Você clicou em ' + chosen.name + '. Tente outra faixa do espectro!', 'warn');
      state.api.setStats(['Etapa 1/2: Espectro', 'Erros: ' + state.errors]);
    }
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('← Menor frequência (λ grande) — Não-ionizante', 30, 80);
    ctx.fillText('Maior frequência (λ pequeno) — Ionizante →', 440, 80);
    state.bands.forEach((b, i) => {
      const x = 30 + i * 100;
      ctx.fillStyle = b.col; ctx.globalAlpha = 0.82; ctx.fillRect(x + 2, 140, 96, 155); ctx.globalAlpha = 1;
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 2, 140, 96, 155);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(b.name, x + 50, 224);
    });
    // Wavelength visual shrinking left -> right
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let x = 30; x <= 730; x += 2) {
      const u = (x - 30) / 700;
      const y = 355 + Math.sin(u * u * 75) * 26;
      if (x === 30) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #54 — 3F2: Relatividade Restrita (Dilatação Temporal — Paradoxo dos Gêmeos)
  // =========================================================================
  {
    num: 54,
    header: '(G~F3~3F2 Relatividade - Dilatação Temporal e Paradoxo dos Gêmeos~Difícil~Médio~6~80~Paradoxo dos Gêmeos (Einstein)~Calcule o tempo passado na Terra (Δt = γ·Δt₀) durante uma viagem espacial em velocidade relativística!~🚀~f3-relatividade-gemeos~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Gêmeos de 20 anos se separam: um fica na Terra e o outro viaja numa nave a velocidade relativística <strong>v</strong> por <strong>Δt₀</strong> anos (no relógio da nave). Calcule quantos anos se passaram na Terra (<strong>Δt</strong>)!',
  hint: 'Dilatação temporal: Δt = γ · Δt₀, onde o fator de Lorentz é γ = 1 / √(1 − v²/c²). Para v = 0,6c → γ = 1,25; para v = 0,8c → γ = 5/3 ≈ 1,67; para v = 0,866c → γ = 2,0!',
  init(api) {
    const cfg = api.pick([
      { vLabel: '0,60 c', gamma: 1.25, dtShip: 8,  dtEarth: 10 }, // 8 * 1.25 = 10
      { vLabel: '0,60 c', gamma: 1.25, dtShip: 12, dtEarth: 15 }, // 12 * 1.25 = 15
      { vLabel: '0,80 c', gamma: 5/3,  dtShip: 9,  dtEarth: 15 }, // 9 * 5/3 = 15
      { vLabel: '0,80 c', gamma: 5/3,  dtShip: 12, dtEarth: 20 }, // 12 * 5/3 = 20
      { vLabel: '0,866 c', gamma: 2.0, dtShip: 10, dtEarth: 20 }, // 10 * 2 = 20
      { vLabel: '0,866 c', gamma: 2.0, dtShip: 7,  dtEarth: 14 }  // 7 * 2 = 14
    ]);
    const state = { api, cfg, prog: 0, running: false, errors: 0, done: false };
    api.setData([
      { label: 'Velocidade da nave (v)', value: cfg.vLabel },
      { label: 'Tempo na nave (Δt₀)', value: cfg.dtShip + ' anos' },
      { label: 'Fator de Lorentz (γ)', value: 'γ = 1 / √(1 − v²/c²)' },
      { label: 'Dilatação temporal', value: 'Δt_Terra = γ · Δt₀' }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Tempo decorrido na Terra Δt (anos)</span></div><input type="number" id="rel-dt" step="0.5" placeholder="Ex: 15"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-rel-go">🚀 Iniciar Viagem Interestelar</button></div>');
    document.getElementById('btn-rel-go').onclick = () => {
      if (state.done) return;
      const v = parseFloat(document.getElementById('rel-dt').value);
      if (Math.abs(v - cfg.dtEarth) <= 0.4) {
        state.running = true; state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Retorno confirmado!</strong> Na nave passaram ' + cfg.dtShip + ' anos, mas na Terra já se passaram <strong>' + cfg.dtEarth + ' anos</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (v=' + cfg.vLabel + ', Δt=' + cfg.dtEarth + ' anos)',
            summary: 'O astronauta voltou com <strong>' + (20 + cfg.dtShip) + ' anos</strong> enquanto seu irmão na Terra já tinha <strong>' + (20 + cfg.dtEarth) + ' anos</strong>!',
            concept: 'Como a velocidade da luz <code>c</code> é igual em todos os referenciais inerciais, o tempo passa mais devagar em alta velocidade: <code>Δt = γ·Δt₀</code>!'
          });
        }, 1100);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ Não confere! Calcule primeiro γ = 1 / √(1 − (v/c)²) e multiplique por Δt₀ = ' + cfg.dtShip + ' anos!', 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { if (state.running && state.prog < 1) state.prog = Math.min(1, state.prog + dt * 0.85); },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 83) % w, (i * 47) % h, 2, 2);
    // Earth left
    ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.arc(130, 220, 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2F9E41'; ctx.beginPath(); ctx.arc(122, 208, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 14px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('TERRA', 130, 295);
    const curEarth = Math.round(state.prog * state.cfg.dtEarth);
    const curShip = Math.round(state.prog * state.cfg.dtShip);
    ctx.fillStyle = '#fbbf24'; ctx.fillText('Relógio Terra: +' + curEarth + ' anos', 130, 320);
    // Distant star right
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(640, 220, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2e8f0'; ctx.fillText('ESTRELA', 640, 270);
    // Spaceship going & returning
    const u = state.prog < 0.5 ? state.prog * 2 : (1 - (state.prog - 0.5) * 2);
    const sx = 200 + u * 390;
    ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.roundRect(sx - 26, 206, 52, 28, 10); ctx.fill();
    ctx.fillStyle = '#CD191E'; ctx.fillRect(sx - 8, 212, 16, 16);
    ctx.fillStyle = '#4ade80'; ctx.fillText('Nave (' + state.cfg.vLabel + '): +' + curShip + ' anos', 380, 140);
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #55 — 3F3: Introdução à Quântica (Efeito Fotoelétrico — E = hf e Ec = hf − φ)
  // =========================================================================
  {
    num: 55,
    header: '(G~F3~3F3 Física Quântica - Efeito Fotoelétrico~Bem Difícil~Médio~7~90~Laboratório Fotoelétrico (Einstein)~Ajuste a energia dos fótons acima da função trabalho (φ) do metal para ejetar fotoelétrons e calcule Ec = hf − φ!~⚛️~f3-quantica-fotoeletrico~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Ilumine a placa metálica (função trabalho <strong>φ</strong>) com fótons de energia <strong>E = h·f</strong>. Escolha a <em>menor cor/radiação</em> capaz de arrancar elétrons e calcule a <strong>energia cinética máxima (E_c)</strong> em eV!',
  hint: 'Einstein (1905): um elétron só é ejetado se a energia do fóton for maior que a função trabalho (E_fóton > φ), independente da intensidade da luz! A energia que sobra vira energia cinética: E_c = E_fóton − φ.',
  init(api) {
    const photons = [
      { name: 'Vermelho (1,8 eV)', E: 1.8, col: '#ef4444' },
      { name: 'Verde (2,3 eV)',    E: 2.3, col: '#22c55e' },
      { name: 'Azul (2,8 eV)',     E: 2.8, col: '#3b82f6' },
      { name: 'Violeta (3,2 eV)',  E: 3.2, col: '#a855f7' },
      { name: 'UV-A (4,0 eV)',     E: 4.0, col: '#c084fc' },
      { name: 'UV-C (5,0 eV)',     E: 5.0, col: '#e879f9' }
    ];
    const cfg = api.pick([
      { metal: 'Césio (φ = 2,1 eV)',  phi: 2.1, minIdx: 1, ecAns: 0.2 },  // Verde 2.3 - 2.1 = 0.2
      { metal: 'Sódio (φ = 2,4 eV)',  phi: 2.4, minIdx: 2, ecAns: 0.4 },  // Azul 2.8 - 2.4 = 0.4
      { metal: 'Cálcio (φ = 2,9 eV)', phi: 2.9, minIdx: 3, ecAns: 0.3 },  // Violeta 3.2 - 2.9 = 0.3
      { metal: 'Magnésio (φ = 3,7 eV)', phi: 3.7, minIdx: 4, ecAns: 0.3 },// UV-A 4.0 - 3.7 = 0.3
      { metal: 'Zinco (φ = 4,3 eV)',  phi: 4.3, minIdx: 5, ecAns: 0.7 }   // UV-C 5.0 - 4.3 = 0.7
    ]);
    const state = { api, cfg, photons, selIdx: 0, electrons: [], errors: 0, done: false };
    function updateUI() {
      const ph = photons[state.selIdx];
      const emits = ph.E > cfg.phi;
      api.setStats(['Fóton: ' + ph.E.toFixed(1) + ' eV', emits ? '⚡ EJETANDO ELÉTRONS!' : '❌ Sem emissão', 'Erros: ' + state.errors]);
      api.setData([
        { label: 'Metal da placa', value: cfg.metal },
        { label: 'Fóton selecionado', value: ph.name },
        { label: 'Equação de Einstein', value: 'E_c,máx = E_fóton − φ', full: true }
      ]);
    }
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Frequência / Cor da luz (E = h·f)</span><span class="val" id="qf-l">' + photons[0].name + '</span></div><input type="range" id="qf-sl" min="0" max="5" step="1" value="0"></div><div class="ctrl-group"><div class="ctrl-label"><span>Energia cinética máxima E_c com a menor luz que ejeta (eV)</span></div><input type="number" id="qf-ec" step="0.1" placeholder="Ex: 0,4"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-qf-ok">⚛️ Validar Efeito Fotoelétrico</button></div>');
    document.getElementById('qf-sl').oninput = e => {
      state.selIdx = Number(e.target.value);
      document.getElementById('qf-l').textContent = photons[state.selIdx].name;
      updateUI();
    };
    document.getElementById('btn-qf-ok').onclick = () => {
      if (state.done) return;
      const ph = photons[state.selIdx];
      const vec = parseFloat(String(document.getElementById('qf-ec').value).replace(',', '.'));
      if (ph.E <= cfg.phi) {
        state.errors++; api.sound.error();
        api.setFeedback('❌ Com ' + ph.name + ' (E ≤ φ = ' + cfg.phi + ' eV) nenhum elétron escapa, por mais intensa que seja a luz! Aumente a frequência!', 'danger');
        updateUI(); return;
      }
      const ecForSelected = ph.E - cfg.phi;
      if (state.selIdx === cfg.minIdx && Math.abs(vec - cfg.ecAns) <= 0.06) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Prêmio Nobel!</strong> Menor frequência: ' + ph.name + ' → E_c = ' + ph.E + ' − ' + cfg.phi + ' = <strong>' + cfg.ecAns.toFixed(1).replace('.', ',') + ' eV</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (' + ph.name + ', Ec=' + cfg.ecAns + ' eV)',
            summary: 'Você encontrou o limiar fotoelétrico (' + ph.name + ') e calculou <strong>E_c = ' + cfg.ecAns.toFixed(1).replace('.', ',') + ' eV</strong>!',
            concept: 'O efeito fotoelétrico provou que a luz é quantizada em pacotes (fótons) de energia <code>E = h·f</code>. Se <code>hf &lt; φ</code>, nenhum elétron é arrancado!'
          });
        }, 800);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (state.selIdx !== cfg.minIdx ? 'Essa luz ejeta elétrons, mas existe uma frequência MENOR que já vence φ = ' + cfg.phi + ' eV! ' : 'Cor certa! ') + (Math.abs(vec - ecForSelected) > 0.06 ? 'Revise E_c = E_fóton − φ.' : ''), 'warn');
        updateUI();
      }
    };
    updateUI();
    return state;
  },
  update(state, dt) {
    const ph = state.photons[state.selIdx];
    if (ph.E > state.cfg.phi && Math.random() < dt * 7) {
      const spd = 120 + (ph.E - state.cfg.phi) * 140;
      state.electrons.push({ x: 170, y: 140 + Math.random() * 170, vx: spd });
    }
    state.electrons.forEach(e => { e.x += e.vx * dt; });
    state.electrons = state.electrons.filter(e => e.x < 600);
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const ph = state.photons[state.selIdx];
    // Vacuum tube
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(120, 100, 520, 240, 90); ctx.stroke();
    // Metal cathode plate (left) & collector anode (right)
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(145, 130, 22, 180);
    ctx.fillStyle = '#475569'; ctx.fillRect(595, 130, 22, 180);
    // Light beam hitting cathode
    ctx.fillStyle = ph.col; ctx.globalAlpha = 0.3;
    ctx.beginPath(); ctx.moveTo(370, 25); ctx.lineTo(167, 140); ctx.lineTo(167, 300); ctx.lineTo(420, 25); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    // Ejected photoelectrons flying to anode
    state.electrons.forEach(e => {
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(e.x, e.y, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 10px Segoe UI'; ctx.fillText('e⁻', e.x - 5, e.y + 3);
    });
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 14px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText(state.cfg.metal + '   |   Fóton: ' + ph.name, 380, 395);
    ctx.textAlign = 'left';
  }
};`
  }
];
