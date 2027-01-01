/* LabFísica IFSC — 11 Jogos Extras de Física 2 (Termologia, Óptica e Ondas — ordem curricular) */
window.LABFISICA_BANK_F2_EXTRA = [
  // =========================================================================
  // 2C1 Extra 1: Calor Latente & Curva de Aquecimento (Q = mcΔT + mLf)
  // =========================================================================
  {
    orderKey: '2C1_2',
    header: '(G~F2~2C1 Calorimetria - Calor Latente e Curva de Aquecimento~Média~Médio~5~60~Fusão do Gelo no Laboratório~Calcule o calor total (sensível + latente) para derreter um bloco de gelo a 0 °C e aquecer a água líquida até a temperatura alvo!~🧊~f2-calor-latente~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um bloco de gelo de massa <strong>m</strong> já está a <strong>0 °C</strong>. Forneça a quantidade exata de calor <strong>Q<sub>total</sub></strong> (em kcal) para derretê-lo completamente (calor latente) e aquecer a água resultante até <strong>T<sub>f</sub></strong>!',
  hint: 'Duas etapas! 1) Fusão a 0 °C (patamar horizontal): Q₁ = m · Lf (com Lf = 80 cal/g). 2) Aquecimento da água líquida: Q₂ = m · c · ΔT (com c = 1 cal/g°C). Some Q = Q₁ + Q₂ e divida por 1000 para passar de cal para kcal!',
  init(api) {
    const cfg = api.pick([
      { m: 200, tf: 20, q1: 16, q2: 4,  qAns: 20 }, // 200*80=16000; 200*1*20=4000 -> 20 kcal
      { m: 500, tf: 40, q1: 40, q2: 20, qAns: 60 }, // 500*80=40000; 500*1*40=20000 -> 60 kcal
      { m: 250, tf: 40, q1: 20, q2: 10, qAns: 30 }, // 250*80=20000; 250*1*40=10000 -> 30 kcal
      { m: 400, tf: 20, q1: 32, q2: 8,  qAns: 40 }, // 400*80=32000; 400*1*20=8000 -> 40 kcal
      { m: 300, tf: 50, q1: 24, q2: 15, qAns: 39 }  // 300*80=24000; 300*1*50=15000 -> 39 kcal
    ]);
    const state = { api, cfg, qInput: 0, animQ: 0, running: false, errors: 0, done: false };
    api.setData([
      { label: 'Massa de gelo a 0 °C (m)', value: cfg.m + ' g' },
      { label: 'Temperatura final (T_f)', value: cfg.tf + ' °C' },
      { label: 'Calor latente de fusão (L_f)', value: '80 cal/g' },
      { label: 'Calor específico da água (c)', value: '1,0 cal/(g·°C)' },
      { label: 'Fórmulas', value: 'Q = m·L_f + m·c·ΔT  (1 kcal = 1000 cal)', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Calor total Q a fornecer (kcal)</span></div><input type="number" id="cl-q" step="1" placeholder="Ex: 30"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-cl-run">🔥 Ligar Aquecedor</button></div>');
    document.getElementById('btn-cl-run').onclick = () => {
      if (state.done || state.running) return;
      const val = Number(document.getElementById('cl-q').value);
      if (!val || val <= 0) { api.setFeedback('Informe o calor total em kcal.', 'warn'); return; }
      state.qInput = val; state.animQ = 0; state.running = true; api.sound.pump();
    };
    return state;
  },
  update(state, dt) {
    if (!state.running) return;
    const speed = Math.max(state.qInput, state.cfg.qAns) * 0.7;
    state.animQ = Math.min(state.qInput, state.animQ + speed * dt);
    if (state.animQ >= state.qInput) {
      state.running = false;
      const cfg = state.cfg;
      if (Math.abs(state.qInput - cfg.qAns) <= 0.5) {
        state.done = true; state.api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        state.api.setFeedback('🎉 <strong>Perfeito!</strong> Q₁ = ' + cfg.q1 + ' kcal (fusão) + Q₂ = ' + cfg.q2 + ' kcal (água) = <strong>' + cfg.qAns + ' kcal</strong>!', 'success');
        setTimeout(() => {
          state.api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (Q=' + cfg.qAns + ' kcal)',
            summary: 'Você derreteu <strong>' + cfg.m + ' g</strong> de gelo e aqueceu até <strong>' + cfg.tf + ' °C</strong> com <strong>' + cfg.qAns + ' kcal</strong>.',
            concept: 'Na mudança de fase, a temperatura fica constante (patamar na curva de aquecimento): o calor é <strong>latente</strong> (<code>Q = m·L</code>). Depois, o calor volta a ser <strong>sensível</strong> (<code>Q = m·c·ΔT</code>).'
          });
        }, 700);
      } else {
        state.errors++; state.api.sound.error();
        const msg = state.qInput < cfg.q1 ? '❄️ Nem derreteu todo o gelo! Só a fusão exige ' + cfg.q1 + ' kcal.' : (state.qInput < cfg.qAns ? '🌡️ Derreteu o gelo, mas a água não chegou a ' + cfg.tf + ' °C!' : '🔥 Calor demais! A água passou de ' + cfg.tf + ' °C!');
        state.api.setFeedback('❌ ' + msg, 'danger');
        state.api.setStats(['Erros: ' + state.errors]);
      }
    }
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    // Béquer à esquerda
    const bx = 55, by = 130, bw = 155, bh = 210;
    const meltFrac = Math.min(1, state.animQ / cfg.q1);
    const curT = state.animQ <= cfg.q1 ? 0 : ((state.animQ - cfg.q1) / cfg.q2) * cfg.tf;
    ctx.fillStyle = 'rgba(56,189,248,0.45)';
    ctx.fillRect(bx + 6, by + bh - 12 - meltFrac * 110, bw - 12, meltFrac * 110 + 6);
    if (meltFrac < 0.99) {
      const iceS = (1 - meltFrac) * 78 + 12;
      ctx.fillStyle = '#bae6fd'; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
      ctx.fillRect(bx + bw / 2 - iceS / 2, by + bh - 20 - iceS - meltFrac * 35, iceS, iceS);
      ctx.strokeRect(bx + bw / 2 - iceS / 2, by + bh - 20 - iceS - meltFrac * 35, iceS, iceS);
    }
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by); ctx.stroke();
    // Chama
    if (state.running || state.animQ > 0) {
      ctx.fillStyle = '#f97316';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.arc(bx + 32 + i * 30, by + bh + 22, 11, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 14px Segoe UI';
    ctx.fillText('T atual: ' + curT.toFixed(1).replace('.', ',') + ' °C', bx + 20, by - 14);
    ctx.fillStyle = '#94a3b8'; ctx.font = '12px Segoe UI';
    ctx.fillText('Q = ' + state.animQ.toFixed(1).replace('.', ',') + ' kcal', bx + 32, by + bh + 52);

    // Curva de Aquecimento T x Q à direita
    const gx = 280, gy = 340, gw = 430, gh = 240;
    state.api.drawArrow(ctx, gx, gy, gx + gw + 15, gy, '#cbd5e1', 'Q (kcal)');
    state.api.drawArrow(ctx, gx, gy + 15, gx, gy - gh - 15, '#cbd5e1', 'T (°C)');
    const maxQ = Math.max(cfg.qAns * 1.25, state.qInput * 1.1, 10);
    const maxT = Math.max(cfg.tf * 1.35, curT * 1.15, 20);
    const x1 = gx + (cfg.q1 / maxQ) * gw;
    const x2 = gx + (cfg.qAns / maxQ) * gw;
    const yTarget = gy - (cfg.tf / maxT) * gh;
    // Linha tracejada da temperatura alvo
    ctx.strokeStyle = 'rgba(74,222,128,0.45)'; ctx.setLineDash([6, 4]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(gx, yTarget); ctx.lineTo(gx + gw, yTarget); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 12px Segoe UI';
    ctx.fillText('Alvo: ' + cfg.tf + ' °C', gx + gw - 85, yTarget - 8);
    // Curva percorrida
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(gx, gy);
    if (state.animQ <= cfg.q1) {
      ctx.lineTo(gx + (state.animQ / maxQ) * gw, gy);
    } else {
      ctx.lineTo(x1, gy);
      const xCur = gx + (state.animQ / maxQ) * gw;
      const yCur = gy - (curT / maxT) * gh;
      ctx.lineTo(xCur, yCur);
    }
    ctx.stroke();
    // Legendas didáticas
    ctx.fillStyle = '#93c5fd'; ctx.font = '12px Segoe UI';
    ctx.fillText('Patamar de Fusão (0 °C)', gx + 10, gy + 24);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('Q₁ (fusão)', x1 - 26, gy + 40);
    if (state.done) {
      ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(x2, yTarget, 6, 0, Math.PI * 2); ctx.fill();
    }
  }
};`
  },

  // =========================================================================
  // 2C1 Extra 2: Propagação de Calor & Garrafa Térmica (Slide 26 da 2C1)
  // =========================================================================
  {
    orderKey: '2C1_3',
    header: '(G~F2~2C1 Propagação de Calor - Condução, Convecção e Irradiação~Fácil~Médio~4~40~Engenheiro da Garrafa Térmica~Combine cada elemento da garrafa térmica (vácuo, espelho, tampa) e fenômenos do cotidiano ao mecanismo de propagação de calor!~☕~f2-propagacao-calor~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Projete uma <strong>garrafa térmica perfeita</strong> escolhendo qual mecanismo de propagação de calor cada barreira bloqueia e resolva o desafio da <strong>brisa costeira</strong>!',
  hint: 'Condução exige contato entre partículas (sólidos). Convecção exige circulação de fluidos (ar/água). Irradiação ocorre por ondas eletromagnéticas (infravermelho), mesmo no vácuo — espelhos a refletem!',
  init(api) {
    const cfg = api.pick([
      {
        fenomeno: 'Brisa Marítima (durante o dia, ar frio do mar sopra para a areia quente)',
        fenAns: 'conveccao',
        b1: 'Vácuo entre as paredes duplas de vidro', b1Ans: 'conducao_conveccao',
        b2: 'Paredes internas espelhadas (prateadas)', b2Ans: 'irradiacao',
        b3: 'Tampa de plástico/cortiça bem vedada', b3Ans: 'conveccao'
      },
      {
        fenomeno: 'Aquecimento da Terra pela energia vinda do Sol através do espaço',
        fenAns: 'irradiacao',
        b1: 'Vácuo entre as paredes duplas de vidro', b1Ans: 'conducao_conveccao',
        b2: 'Paredes internas espelhadas (prateadas)', b2Ans: 'irradiacao',
        b3: 'Apoio de cortiça/plástico no fundo do vidro', b3Ans: 'conducao'
      },
      {
        fenomeno: 'Cabo de metal de uma panela esquentando mesmo fora da chama',
        fenAns: 'conducao',
        b1: 'Vácuo entre as paredes duplas de vidro', b1Ans: 'conducao_conveccao',
        b2: 'Paredes internas espelhadas (prateadas)', b2Ans: 'irradiacao',
        b3: 'Tampa de plástico bem vedada no gargalo', b3Ans: 'conveccao'
      },
      {
        fenomeno: 'Ar-condicionado instalado no alto da parede para resfriar o ambiente',
        fenAns: 'conveccao',
        b1: 'Vácuo entre as paredes duplas de vidro', b1Ans: 'conducao_conveccao',
        b2: 'Paredes internas espelhadas (prateadas)', b2Ans: 'irradiacao',
        b3: 'Apoio isolante de plástico no fundo da ampola', b3Ans: 'conducao'
      }
    ]);
    const state = { api, cfg, okCount: 0, errors: 0, done: false };
    api.setData([
      { label: 'Desafio da Garrafa', value: 'Bloquear as 3 vias de troca de calor', full: true },
      { label: 'Fenômeno extra', value: cfg.fenomeno, full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>1) ' + cfg.b1 + ' evita:</span></div><select id="gt-b1"><option value="irradiacao">Apenas Irradiação</option><option value="conducao_conveccao">Condução e Convecção (sem matéria)</option><option value="conducao">Apenas Condução</option></select></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>2) ' + cfg.b2 + ' evitam:</span></div><select id="gt-b2"><option value="conducao">Condução</option><option value="conveccao">Convecção</option><option value="irradiacao">Irradiação (refletem infravermelho)</option></select></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>3) ' + cfg.b3 + ' evita:</span></div><select id="gt-b3"><option value="conducao">Condução</option><option value="conveccao">Convecção</option><option value="irradiacao">Irradiação</option></select></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>4) Fenômeno extra ocorre por:</span></div><select id="gt-fen"><option value="conducao">Condução</option><option value="conveccao">Convecção</option><option value="irradiacao">Irradiação</option></select></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-gt-ok">☕ Testar Isolamento Térmico</button></div>'
    );
    document.getElementById('btn-gt-ok').onclick = () => {
      if (state.done) return;
      const a1 = document.getElementById('gt-b1').value === cfg.b1Ans;
      const a2 = document.getElementById('gt-b2').value === cfg.b2Ans;
      const a3 = document.getElementById('gt-b3').value === cfg.b3Ans;
      const a4 = document.getElementById('gt-fen').value === cfg.fenAns;
      state.okCount = (a1 ? 1 : 0) + (a2 ? 1 : 0) + (a3 ? 1 : 0) + (a4 ? 1 : 0);
      if (state.okCount === 4) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Isolamento nota 10!</strong> Café quentinho por horas: todas as 3 formas de propagação foram dominadas!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (4/4 corretos)',
            summary: 'Você identificou corretamente as barreiras térmicas da garrafa e o fenômeno de propagação de calor.',
            concept: '<strong>Condução</strong> ocorre de molécula a molécula; <strong>Convecção</strong> por diferença de densidade em fluidos; <strong>Irradiação</strong> por ondas eletromagnéticas (única que atravessa o vácuo).'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        const bad = [!a1 ? '1' : '', !a2 ? '2' : '', !a3 ? '3' : '', !a4 ? '4' : ''].filter(Boolean).join(', ');
        api.setFeedback('❌ Você acertou ' + state.okCount + '/4. Revise o(s) item(ns): <strong>' + bad + '</strong>!', 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Desenho em corte da Garrafa Térmica (Frasco de Dewar)
    const cx = 250, topY = 75, botY = 385;
    // Tampa isolante
    ctx.fillStyle = '#b45309'; ctx.fillRect(cx - 42, topY - 18, 84, 38);
    // Casca externa
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 5;
    ctx.strokeRect(cx - 95, topY + 20, 190, botY - topY - 20);
    // Região de VÁCUO (escura entre paredes)
    ctx.fillStyle = '#020617';
    ctx.fillRect(cx - 90, topY + 25, 180, botY - topY - 30);
    // Parede dupla espelhada (prateada)
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 4;
    ctx.strokeRect(cx - 68, topY + 38, 136, botY - topY - 62);
    // Café quente dentro
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - 64, topY + 95, 128, botY - topY - 122);
    // Raios infravermelhos refletidos nas paredes espelhadas
    ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(cx, 230); ctx.lineTo(cx + 62, 195); ctx.lineTo(cx + 10, 165); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, 270); ctx.lineTo(cx - 62, 240); ctx.lineTo(cx - 12, 210); ctx.stroke();
    ctx.setLineDash([]);
    // Apoio isolante no fundo
    ctx.fillStyle = '#d97706'; ctx.fillRect(cx - 34, botY - 24, 68, 18);

    // Chamadas explicativas à direita
    const labels = [
      { y: 95,  tx: cx + 45, text: '1. Tampa vedada (bloqueia ar/vapor)' },
      { y: 175, tx: cx + 95, text: '2. Vácuo entre paredes (sem matéria)' },
      { y: 255, tx: cx + 68, text: '3. Paredes espelhadas (refletem calor)' },
      { y: 365, tx: cx + 36, text: '4. Apoio isolante (evita contato)' }
    ];
    ctx.font = 'bold 13px Segoe UI';
    labels.forEach(lb => {
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(lb.tx, lb.y); ctx.lineTo(415, lb.y); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.fillText(lb.text, 425, lb.y + 4);
    });
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 15px Segoe UI';
    ctx.fillText('☕ 85 °C', cx - 30, 315);
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('Garrafa Térmica (Frasco de Dewar)', 125, 415);
  }
};`
  },

  // =========================================================================
  // 2E1 Extra: Equação de Clapeyron (PV = nRT) & Transformações Particulares
  // =========================================================================
  {
    orderKey: '2E1_2',
    header: '(G~F2~2E1 Gases Ideais - Equação de Clapeyron PV=nRT~Média~Médio~5~60~Equação de Clapeyron (PV = nRT)~Calcule a pressão de um gás ideal usando PV = nRT e identifique a transformação particular!~🎈~f2-clapeyron~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um cilindro contém <strong>n</strong> mols de gás ideal à temperatura <strong>T</strong> (em °C — lembre de converter para Kelvin!). Calcule a <strong>pressão P</strong> (em atm) usando <strong>P·V = n·R·T</strong> e identifique a transformação descrita!',
  hint: 'Converta T para Kelvin: T(K) = T(°C) + 273. Depois aplique P = (n · R · T) / V com R = 0,082 atm·L/(mol·K) ou o valor exato dado nos dados! Isotérmica = T cte (Boyle); Isobárica = P cte (Charles); Isocórica = V cte (Gay-Lussac).',
  init(api) {
    const cfg = api.pick([
      { n: 2,  tC: 27,  tK: 300, V: 12, R: 0.08, pAns: 4,  desc: 'Comprimido mantendo temperatura constante (Lei de Boyle)', transf: 'isotermica' },
      { n: 5,  tC: 127, tK: 400, V: 32, R: 0.08, pAns: 5,  desc: 'Aquecido mantendo pressão constante (Lei de Charles)', transf: 'isobarica' },
      { n: 3,  tC: 227, tK: 500, V: 20, R: 0.08, pAns: 6,  desc: 'Aquecido em recipiente rígido de volume fixo (Gay-Lussac)', transf: 'isocorica' },
      { n: 4,  tC: 27,  tK: 300, V: 16, R: 0.08, pAns: 6,  desc: 'Expandido lentamente à temperatura constante (Lei de Boyle)', transf: 'isotermica' },
      { n: 5,  tC: 27,  tK: 300, V: 15, R: 0.08, pAns: 8,  desc: 'Aquecido em cilindro travado sem mover o êmbolo (V constante)', transf: 'isocorica' }
    ]);
    const state = { api, cfg, t: 0, errors: 0, done: false };
    api.setData([
      { label: 'Número de mols (n)', value: cfg.n + ' mol' },
      { label: 'Volume do cilindro (V)', value: cfg.V + ' L' },
      { label: 'Temperatura (T)', value: cfg.tC + ' °C  (→ K = °C + 273)' },
      { label: 'Constante dos gases (R)', value: '0,08 atm·L/(mol·K)' },
      { label: 'Transformação seguinte', value: cfg.desc, full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Pressão P do gás (atm)</span></div><input type="number" id="cl-p" step="0.5" placeholder="Ex: 5"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Nome da transformação seguinte</span></div><select id="cl-tr"><option value="isotermica">Isotérmica (T constante)</option><option value="isobarica">Isobárica (P constante)</option><option value="isocorica">Isocórica / Isométrica (V constante)</option></select></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-cl-ok">🎈 Conferir Estado do Gás</button></div>'
    );
    document.getElementById('btn-cl-ok').onclick = () => {
      if (state.done) return;
      const pVal = Number(document.getElementById('cl-p').value);
      const tr = document.getElementById('cl-tr').value;
      if (Math.abs(pVal - cfg.pAns) <= 0.15 && tr === cfg.transf) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Exato!</strong> T = ' + cfg.tK + ' K ⇒ P = (' + cfg.n + '·0,08·' + cfg.tK + ')/' + cfg.V + ' = <strong>' + cfg.pAns + ' atm</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (P=' + cfg.pAns + ' atm)',
            summary: 'Você converteu T para <strong>' + cfg.tK + ' K</strong>, calculou <strong>P = ' + cfg.pAns + ' atm</strong> e identificou a transformação.',
            concept: 'Na Equação de Clapeyron <code>P·V = n·R·T</code>, a temperatura deve estar sempre na escala absoluta <strong>Kelvin</strong> (<code>T_K = T_C + 273</code>).'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        const hintP = Math.abs(pVal - cfg.pAns) > 0.15 ? 'Confira P = nRT/V (usou T em Kelvin = ' + cfg.tK + ' K?). ' : 'Pressão certa! ';
        const hintTr = tr !== cfg.transf ? 'Revise qual grandeza fica constante na transformação!' : 'Transformação certa!';
        api.setFeedback('❌ ' + hintP + hintTr, 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { state.t += dt; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    // Cilindro com moléculas em agitação térmica
    const cx = 110, cy = 95, cw = 210, ch = 260;
    ctx.fillStyle = '#1e293b'; ctx.fillRect(cx, cy + 55, cw, ch - 55);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.strokeRect(cx, cy, cw, ch);
    // Êmbolo
    ctx.fillStyle = '#64748b'; ctx.fillRect(cx + 4, cy + 40, cw - 8, 22);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(cx + cw / 2 - 8, cy - 35, 16, 75);
    // Moléculas animadas
    const spd = Math.sqrt(cfg.tK / 300) * 1.8;
    for (let i = 0; i < cfg.n * 5; i++) {
      const mx = cx + 18 + ((Math.sin(state.t * spd * (1.3 + (i % 5) * 0.25) + i * 2.1) + 1) / 2) * (cw - 36);
      const my = cy + 78 + ((Math.cos(state.t * spd * (1.1 + (i % 4) * 0.3) + i * 1.7) + 1) / 2) * (ch - 96);
      ctx.fillStyle = cfg.tK >= 400 ? '#fb923c' : '#38bdf8';
      ctx.beginPath(); ctx.arc(mx, my, 5, 0, Math.PI * 2); ctx.fill();
    }
    // Manômetro ao lado
    const mx = 520, my = 215, r = 95;
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText('MANÔMETRO (atm)', mx - 64, my + r + 28);
    const showP = state.done ? cfg.pAns : (4 + Math.sin(state.t * 2) * 2.5);
    const ang = -Math.PI * 0.8 + (showP / 10) * Math.PI * 1.6;
    ctx.strokeStyle = state.done ? '#4ade80' : '#f59e0b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(ang) * (r - 18), my + Math.sin(ang) * (r - 18)); ctx.stroke();
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 20px Segoe UI';
    ctx.fillText(state.done ? cfg.pAns + ' atm' : '? atm', mx - 28, my + 48);
    ctx.fillStyle = '#94a3b8'; ctx.font = '13px Segoe UI';
    ctx.fillText('n = ' + cfg.n + ' mol | V = ' + cfg.V + ' L | T = ' + cfg.tC + ' °C', 110, 395);
  }
};`
  },

  // =========================================================================
  // 2E4 Extra: Trabalho em Ciclo Fechado P×V & Refrigerador (COP)
  // =========================================================================
  {
    orderKey: '2E4_2',
    header: '(G~F2~2E4 Termodinâmica - Ciclo Fechado P×V e Refrigerador~Difícil~Médio~5~80~Ciclo Termodinâmico e Geladeira~Calcule o trabalho líquido pela área interna de um ciclo fechado no gráfico P × V e o coeficiente de eficiência (COP) de um refrigerador!~❄️~f2-ciclo-refrigerador~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Em um ciclo fechado <strong>P × V</strong>, o trabalho líquido <strong>τ</strong> é a área interna do ciclo (positivo se horário = motor; negativo se anti-horário = refrigerador). Calcule <strong>τ</strong> (com sinal!) e o <strong>COP = Q<sub>f</sub> / |τ|</strong> de uma geladeira!',
  hint: 'Área do retângulo no gráfico P × V: |τ| = ΔP · ΔV. Sentido HORÁRIO → τ > 0 (máquina térmica). Sentido ANTI-HORÁRIO → τ < 0 (refrigerador). Para o refrigerador, COP = Q_f / |τ|!',
  init(api) {
    const cfg = api.pick([
      { p1: 200, p2: 600, v1: 1, v2: 4, dir: 'anti', tauAns: -1200, qf: 3600, copAns: 3 },   // 400*3 = -1200; 3600/1200=3
      { p1: 100, p2: 500, v1: 2, v2: 5, dir: 'horario', tauAns: 1200, qf: 4800, copAns: 4 }, // 400*3 = +1200; 4800/1200=4
      { p1: 200, p2: 700, v1: 1, v2: 3, dir: 'anti', tauAns: -1000, qf: 5000, copAns: 5 },   // 500*2 = -1000; 5000/1000=5
      { p1: 300, p2: 800, v1: 2, v2: 6, dir: 'horario', tauAns: 2000, qf: 6000, copAns: 3 }, // 500*4 = +2000; 6000/2000=3
      { p1: 150, p2: 550, v1: 1, v2: 5, dir: 'anti', tauAns: -1600, qf: 6400, copAns: 4 }    // 400*4 = -1600; 6400/1600=4
    ]);
    const state = { api, cfg, t: 0, errors: 0, done: false };
    api.setData([
      { label: 'Pressões no ciclo', value: cfg.p1 + ' Pa até ' + cfg.p2 + ' Pa' },
      { label: 'Volumes no ciclo', value: cfg.v1 + ' m³ até ' + cfg.v2 + ' m³' },
      { label: 'Sentido do ciclo', value: cfg.dir === 'horario' ? 'HORÁRIO (↻ Motor)' : 'ANTI-HORÁRIO (↺ Refrigerador)' },
      { label: 'Calor retirado do congelador (Q_f)', value: cfg.qf + ' J' },
      { label: 'Fórmulas', value: '|τ| = ΔP·ΔV  |  COP = Q_f / |τ|', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Trabalho líquido τ do ciclo (J, com sinal!)</span></div><input type="number" id="cr-tau" placeholder="Ex: -1200 ou 1200"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Eficiência do refrigerador (COP = Q_f / |τ|)</span></div><input type="number" id="cr-cop" step="0.5" placeholder="Ex: 3"></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-cr-ok">❄️ Validar Ciclo</button></div>'
    );
    document.getElementById('btn-cr-ok').onclick = () => {
      if (state.done) return;
      const tau = Number(document.getElementById('cr-tau').value);
      const cop = Number(document.getElementById('cr-cop').value);
      if (tau === cfg.tauAns && Math.abs(cop - cfg.copAns) <= 0.1) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Brilhante!</strong> τ = ' + cfg.tauAns + ' J e COP = ' + cfg.copAns + '!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (τ=' + cfg.tauAns + ' J, COP=' + cfg.copAns + ')',
            summary: 'Você calculou o trabalho do ciclo (<strong>' + cfg.tauAns + ' J</strong>) e o COP (<strong>' + cfg.copAns + '</strong>).',
            concept: 'Em um ciclo fechado, <code>ΔU = 0</code> e <code>Q = τ = ±Área</code>. Ciclos horários fornecem trabalho (motores); ciclos anti-horários consomem trabalho (geladeiras/ar-condicionado, cujo desempenho é medido pelo <code>COP = Q_f / |τ|</code>).'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (tau !== cfg.tauAns ? 'Confira ΔP·ΔV e o sinal (' + (cfg.dir === 'horario' ? 'horário = +' : 'anti-horário = −') + ')! ' : 'Trabalho certo! ') + (Math.abs(cop - cfg.copAns) > 0.1 ? 'Calcule COP = Q_f / |τ|!' : 'COP certo!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { state.t += dt; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    const ox = 120, oy = 355, gw = 500, gh = 260;
    state.api.drawArrow(ctx, ox, oy, ox + gw + 25, oy, '#cbd5e1', 'V (m³)');
    state.api.drawArrow(ctx, ox, oy + 15, ox, oy - gh - 25, '#cbd5e1', 'P (Pa)');
    const x1 = ox + (cfg.v1 / 7) * gw, x2 = ox + (cfg.v2 / 7) * gw;
    const y1 = oy - (cfg.p1 / 900) * gh, y2 = oy - (cfg.p2 / 900) * gh;
    ctx.fillStyle = cfg.dir === 'horario' ? 'rgba(249,115,22,0.28)' : 'rgba(56,189,248,0.28)';
    ctx.fillRect(x1, y2, x2 - x1, y1 - y2);
    ctx.strokeStyle = cfg.dir === 'horario' ? '#fb923c' : '#38bdf8'; ctx.lineWidth = 4;
    ctx.strokeRect(x1, y2, x2 - x1, y1 - y2);
    // Seta de sentido no topo e na base
    const midX = (x1 + x2) / 2, midY = (y1 + y2) / 2;
    if (cfg.dir === 'horario') {
      state.api.drawArrow(ctx, midX - 35, y2, midX + 35, y2, '#fb923c', '');
      state.api.drawArrow(ctx, midX + 35, y1, midX - 35, y1, '#fb923c', '');
    } else {
      state.api.drawArrow(ctx, midX + 35, y2, midX - 35, y2, '#38bdf8', '');
      state.api.drawArrow(ctx, midX - 35, y1, midX + 35, y1, '#38bdf8', '');
    }
    // Partícula percorrendo o ciclo
    const per = ((state.t * 0.5) % 1);
    const prog = cfg.dir === 'horario' ? per : (1 - per);
    let px = x1, py = y2;
    if (prog < 0.25) { px = x1 + (prog / 0.25) * (x2 - x1); py = y2; }
    else if (prog < 0.5) { px = x2; py = y2 + ((prog - 0.25) / 0.25) * (y1 - y2); }
    else if (prog < 0.75) { px = x2 - ((prog - 0.5) / 0.25) * (x2 - x1); py = y1; }
    else { px = x1; py = y1 - ((prog - 0.75) / 0.25) * (y1 - y2); }
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
    // Rótulos
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText(cfg.p2, ox - 42, y2 + 4); ctx.fillText(cfg.p1, ox - 42, y1 + 4);
    ctx.fillText(cfg.v1 + ' m³', x1 - 14, oy + 20); ctx.fillText(cfg.v2 + ' m³', x2 - 14, oy + 20);
    ctx.fillText('Área = |τ|', midX - 32, midY + 5);
  }
};`
  },

  // =========================================================================
  // 2F1 Extra: Câmara Escura de Orifício & Eclipses (Propagação Retilínea)
  // =========================================================================
  {
    orderKey: '2F1_2',
    header: '(G~F2~2F1 Óptica Geométrica - Câmara Escura e Eclipses~Fácil~Médio~4~50~Câmara Escura de Orifício~Use a propagação retilínea da luz (semelhança de triângulos i/o = p′/p) para projetar a imagem invertida na câmara escura e identifique o eclipse!~📷~f2-camara-escura~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Uma vela de altura <strong>o</strong> está a uma distância <strong>p</strong> do orifício de uma câmara escura de profundidade <strong>p′</strong>. Calcule a altura da imagem invertida <strong>i</strong> (cm) e identifique o tipo de eclipse!',
  hint: 'Por semelhança de triângulos (propagação retilínea da luz): i / o = p′ / p ⇒ i = (o · p′) / p. No eclipse SOLAR, a Lua fica entre o Sol e a Terra; no eclipse LUNAR, a Terra fica entre o Sol e a Lua!',
  init(api) {
    const cfg = api.pick([
      { o: 40, p: 100, pl: 25, iAns: 10, eclDesc: 'Lua alinhada ENTRE o Sol e a Terra (fase Lua Nova)', eclAns: 'solar' },
      { o: 60, p: 120, pl: 30, iAns: 15, eclDesc: 'Terra alinhada ENTRE o Sol e a Lua (fase Lua Cheia)', eclAns: 'lunar' },
      { o: 50, p: 200, pl: 40, iAns: 10, eclDesc: 'Sombra da Lua projetada sobre uma faixa da Terra', eclAns: 'solar' },
      { o: 80, p: 160, pl: 40, iAns: 20, eclDesc: 'Lua entra completamente no cone de umbra da Terra', eclAns: 'lunar' },
      { o: 45, p: 150, pl: 20, iAns: 6,  eclDesc: 'Disco lunar oculta o Sol durante o dia', eclAns: 'solar' }
    ]);
    const state = { api, cfg, errors: 0, done: false };
    api.setData([
      { label: 'Altura do objeto (o)', value: cfg.o + ' cm' },
      { label: 'Distância objeto–orifício (p)', value: cfg.p + ' cm' },
      { label: 'Profundidade da câmara (p′)', value: cfg.pl + ' cm' },
      { label: 'Alinhamento astronômico', value: cfg.eclDesc, full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Altura da imagem invertida i (cm)</span></div><input type="number" id="ce-i" step="0.5" placeholder="Ex: 10"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Tipo de eclipse descrito</span></div><select id="ce-ec"><option value="solar">Eclipse Solar (Sol – Lua – Terra)</option><option value="lunar">Eclipse Lunar (Sol – Terra – Lua)</option></select></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-ce-ok">📷 Projetar Imagem</button></div>'
    );
    document.getElementById('btn-ce-ok').onclick = () => {
      if (state.done) return;
      const iVal = Number(document.getElementById('ce-i').value);
      const ec = document.getElementById('ce-ec').value;
      if (Math.abs(iVal - cfg.iAns) <= 0.2 && ec === cfg.eclAns) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Imagem nítida!</strong> i = ' + cfg.iAns + ' cm (invertida) e eclipse ' + cfg.eclAns + '!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (i=' + cfg.iAns + ' cm)',
            summary: 'Você calculou <strong>i = ' + cfg.iAns + ' cm</strong> na câmara escura e identificou o eclipse <strong>' + cfg.eclAns + '</strong>.',
            concept: 'Tanto a formação de imagem invertida na câmara escura (<code>i/o = p′/p</code>) quanto os eclipses são consequências diretas do <strong>princípio da propagação retilínea da luz</strong>.'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (Math.abs(iVal - cfg.iAns) > 0.2 ? 'Use i = (o · p′) / p! ' : 'Altura i certa! ') + (ec !== cfg.eclAns ? 'Revise a ordem Sol–Lua–Terra!' : 'Eclipse certo!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    const midY = 215, pinX = 430, backX = 630, objX = 140;
    const oH = 120, iH = (cfg.iAns / cfg.o) * oH * 1.6;
    // Caixa da câmara escura
    ctx.fillStyle = '#1e293b'; ctx.fillRect(pinX, 95, backX - pinX, 240);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.strokeRect(pinX, 95, backX - pinX, 240);
    // Orifício
    ctx.fillStyle = '#0f172a'; ctx.fillRect(pinX - 3, midY - 7, 6, 14);
    // Objeto (vela)
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(objX - 8, midY - oH / 2 + 25, 16, oH - 25);
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.ellipse(objX, midY - oH / 2 + 12, 9, 16, 0, 0, Math.PI * 2); ctx.fill();
    // Raios retilíneos cruzando o orifício
    ctx.strokeStyle = 'rgba(253,224,71,0.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(objX, midY - oH / 2); ctx.lineTo(pinX, midY); ctx.lineTo(backX, midY + iH / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(objX, midY + oH / 2); ctx.lineTo(pinX, midY); ctx.lineTo(backX, midY - iH / 2); ctx.stroke();
    // Imagem invertida no anteparo
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(backX - 4, midY - iH / 2); ctx.lineTo(backX - 4, midY + iH / 2); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(backX - 4, midY + iH / 2, 5, 0, Math.PI * 2); ctx.fill();
    // Cotas
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('o = ' + cfg.o + ' cm', objX - 35, midY - oH / 2 - 14);
    ctx.fillText('p = ' + cfg.p + ' cm', (objX + pinX) / 2 - 35, 365);
    ctx.fillText('p′ = ' + cfg.pl + ' cm', (pinX + backX) / 2 - 35, 365);
    ctx.fillStyle = '#4ade80';
    ctx.fillText(state.done ? 'i = ' + cfg.iAns + ' cm' : 'i = ? cm', backX + 12, midY + 4);
  }
};`
  },

  // =========================================================================
  // 2F2 Extra: Espelhos Esféricos — Côncavo & Convexo (Raios Notáveis + Gauss)
  // =========================================================================
  {
    orderKey: '2F2_2',
    header: '(G~F2~2F2 Espelhos Esféricos - Côncavo, Convexo e Gauss~Média~Médio~5~70~Laboratório de Espelhos Esféricos~Posicione o objeto frente a um espelho côncavo ou convexo, observe os raios notáveis e determine a distância p′ e a classificação da imagem!~🪞~f2-espelhos-esfericos~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Analise um espelho esférico de distância focal <strong>f</strong> com o objeto na posição <strong>p</strong>. Calcule a abscissa da imagem <strong>p′</strong> pela Equação de Gauss (<strong>1/f = 1/p + 1/p′</strong>) e classifique a imagem!',
  hint: 'Espelho CÔNCAVO tem f > 0; espelho CONVEXO tem f < 0! Use p′ = (f · p) / (p − f). Se p′ > 0 a imagem é REAL e INVERTIDA; se p′ < 0 a imagem é VIRTUAL e DIREITA!',
  init(api) {
    const cfg = api.pick([
      { tipo: 'concavo', f: 20,  p: 60, pAns: 30,  cls: 'real_inv_menor' },  // (20*60)/40 = +30 (além de C)
      { tipo: 'concavo', f: 20,  p: 30, pAns: 60,  cls: 'real_inv_maior' },  // (20*30)/10 = +60 (entre C e F)
      { tipo: 'concavo', f: 30,  p: 15, pAns: -30, cls: 'virt_dir_maior' },  // (30*15)/-15 = -30 (entre F e V, maquiagem!)
      { tipo: 'convexo', f: -20, p: 20, pAns: -10, cls: 'virt_dir_menor' },  // (-20*20)/40 = -10 (retrovisor!)
      { tipo: 'convexo', f: -30, p: 60, pAns: -20, cls: 'virt_dir_menor' }   // (-30*60)/90 = -20
    ]);
    const state = { api, cfg, errors: 0, done: false };
    api.setData([
      { label: 'Tipo de espelho', value: cfg.tipo === 'concavo' ? 'Côncavo (f > 0)' : 'Convexo (f < 0)' },
      { label: 'Distância focal (f)', value: (cfg.f > 0 ? '+' : '') + cfg.f + ' cm' },
      { label: 'Posição do objeto (p)', value: cfg.p + ' cm' },
      { label: 'Equação de Gauss', value: '1/f = 1/p + 1/p′', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Posição da imagem p′ (cm, com sinal!)</span></div><input type="number" id="ee-pl" placeholder="Ex: 30 ou -10"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Natureza, Orientação e Tamanho</span></div><select id="ee-cls"><option value="real_inv_menor">Real, Invertida e Menor</option><option value="real_inv_maior">Real, Invertida e Maior</option><option value="virt_dir_maior">Virtual, Direita e Maior (espelho de aumento)</option><option value="virt_dir_menor">Virtual, Direita e Menor (retrovisor)</option></select></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-ee-ok">🪞 Verificar Imagem</button></div>'
    );
    document.getElementById('btn-ee-ok').onclick = () => {
      if (state.done) return;
      const pl = Number(document.getElementById('ee-pl').value);
      const cls = document.getElementById('ee-cls').value;
      if (pl === cfg.pAns && cls === cfg.cls) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Perfeito!</strong> p′ = ' + cfg.pAns + ' cm e classificação impecável!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (p′=' + cfg.pAns + ' cm)',
            summary: 'Você aplicou a Equação de Gauss no espelho <strong>' + cfg.tipo + '</strong> encontrando <strong>p′ = ' + cfg.pAns + ' cm</strong>.',
            concept: 'No espelho convexo (retrovisor), a imagem é sempre <strong>virtual, direita e menor</strong> (aumenta o campo visual). No côncavo, depende da posição do objeto em relação a C e F!'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (pl !== cfg.pAns ? 'Recalcule p′ = (f·p)/(p−f) respeitando o sinal de f! ' : 'p′ certo! ') + (cls !== cfg.cls ? 'Confira a classificação da imagem!' : 'Classificação certa!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    const vx = 430, axisY = 230, scale = 3.2;
    // Eixo principal
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(40, axisY); ctx.lineTo(w - 40, axisY); ctx.stroke();
    // Espelho curvo
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5;
    ctx.beginPath();
    if (cfg.tipo === 'concavo') ctx.arc(vx - 140, axisY, 140, -0.75, 0.75);
    else ctx.arc(vx + 140, axisY, 140, Math.PI - 0.75, Math.PI + 0.75);
    ctx.stroke();
    // Pontos V, F, C
    const fx = vx - cfg.f * scale, cxPt = vx - 2 * cfg.f * scale;
    const mark = (x, lb, col) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, axisY, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillText(lb, x - 5, axisY + 20);
    };
    ctx.font = 'bold 13px Segoe UI';
    mark(vx, 'V', '#f8fafc'); mark(fx, 'F', '#fbbf24'); mark(cxPt, 'C', '#f472b6');
    // Objeto
    const ox = vx - cfg.p * scale, oh = 65;
    state.api.drawArrow(ctx, ox, axisY, ox, axisY - oh, '#4ade80', 'Objeto');
    // Raios notáveis (paralelo -> foco)
    ctx.strokeStyle = 'rgba(251,191,36,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ox, axisY - oh); ctx.lineTo(vx, axisY - oh); ctx.stroke();
    if (cfg.f > 0) {
      ctx.beginPath(); ctx.moveTo(vx, axisY - oh); ctx.lineTo(fx - (vx - fx) * 1.1, axisY + oh * 1.1); ctx.stroke();
    } else {
      ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(vx, axisY - oh); ctx.lineTo(fx, axisY); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(vx, axisY - oh); ctx.lineTo(vx - 180, axisY - oh - (oh / (fx - vx)) * 180); ctx.stroke();
    }
    // Imagem se acertou
    if (state.done) {
      const ix = vx - cfg.pAns * scale;
      const ih = oh * (-cfg.pAns / cfg.p);
      state.api.drawArrow(ctx, ix, axisY, ix, axisY - ih, '#f97316', 'Imagem');
    }
    ctx.fillStyle = '#94a3b8'; ctx.font = '13px Segoe UI';
    ctx.fillText('Espelho ' + (cfg.tipo === 'concavo' ? 'Côncavo' : 'Convexo') + '  |  f = ' + cfg.f + ' cm  |  p = ' + cfg.p + ' cm', 40, 405);
  }
};`
  },

  // =========================================================================
  // 2F3 Extra: Profundidade Aparente — Pescador com Arpão (Slide 13 da 2F3)
  // =========================================================================
  {
    orderKey: '2F3_2',
    header: '(G~F2~2F3 Refração - Dioptro Plano e Profundidade Aparente~Média~Médio~4~60~Pescador com Arpão (Dioptro Plano)~A luz refrata ao sair da água e faz o peixe parecer mais raso! Calcule a profundidade real e mire o arpão no ponto certo!~🐟~f2-profundidade-aparente~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Você observa um peixe na água parecendo estar a uma profundidade aparente <strong>h′</strong>. Como a luz sofre refração ao passar da água para o ar, calcule a <strong>profundidade real h</strong> e dispare o arpão na mira correta!',
  hint: 'Na aproximação de pequenos ângulos (dioptro plano): h′ / h = n_ar / n_água. Logo, h = h′ · (n_água / n_ar). Como o peixe real está MAIS FUNDO que o aparente, o pescador precisa mirar ABAIXO da imagem que vê!',
  init(api) {
    const cfg = api.pick([
      { hApp: 60,  nAgua: 1.33, hReal: 80 },  // 60 * 4/3 = 80 cm
      { hApp: 90,  nAgua: 1.33, hReal: 120 }, // 90 * 4/3 = 120 cm
      { hApp: 45,  nAgua: 1.33, hReal: 60 },  // 45 * 4/3 = 60 cm
      { hApp: 75,  nAgua: 1.33, hReal: 100 }, // 75 * 4/3 = 100 cm
      { hApp: 120, nAgua: 1.33, hReal: 160 }  // 120 * 4/3 = 160 cm
    ]);
    const state = { api, cfg, spearProg: 0, targetH: 0, fired: false, errors: 0, done: false };
    api.setData([
      { label: 'Profundidade aparente vista (h′)', value: cfg.hApp + ' cm' },
      { label: 'Índice do ar (n_ar)', value: '1,00' },
      { label: 'Índice da água (n_água)', value: '4/3 (≈ 1,33)' },
      { label: 'Dioptro plano', value: 'h′ / h = n_obs / n_obj', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Profundidade real do peixe h (cm)</span></div><input type="number" id="pa-h" placeholder="Ex: 80"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Onde o pescador deve mirar o arpão?</span></div><select id="pa-mira"><option value="acima">Acima do peixe que enxerga</option><option value="exato">Exatamente onde enxerga o peixe</option><option value="abaixo">Abaixo do peixe que enxerga</option></select></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-pa-fire">🔱 Lançar Arpão</button></div>'
    );
    document.getElementById('btn-pa-fire').onclick = () => {
      if (state.done || state.fired) return;
      const hVal = Number(document.getElementById('pa-h').value);
      const mira = document.getElementById('pa-mira').value;
      if (!hVal || hVal <= 0) { api.setFeedback('Informe a profundidade real em cm.', 'warn'); return; }
      state.targetH = hVal; state.miraSel = mira; state.spearProg = 0; state.fired = true; api.sound.click();
    };
    return state;
  },
  update(state, dt) {
    if (!state.fired) return;
    state.spearProg = Math.min(1, state.spearProg + dt * 2.2);
    if (state.spearProg >= 1) {
      state.fired = false;
      const cfg = state.cfg;
      const hOk = Math.abs(state.targetH - cfg.hReal) <= 2;
      const mOk = state.miraSel === 'abaixo';
      if (hOk && mOk) {
        state.done = true; state.api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        state.api.setFeedback('🎉 <strong>Na mosca!</strong> Profundidade real h = ' + cfg.hReal + ' cm (abaixo da imagem aparente)!', 'success');
        setTimeout(() => {
          state.api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (h=' + cfg.hReal + ' cm)',
            summary: 'Você calculou <strong>h = ' + cfg.hReal + ' cm</strong> e mirou abaixo da imagem aparente.',
            concept: 'Ao passar da água (mais refringente) para o ar (menos refringente), o raio de luz se afasta da normal. O cérebro prolonga o raio em linha reta, fazendo a piscina ou o peixe parecerem <strong>mais rasos</strong> (<code>h′ = h · n_ar/n_água</code>).'
          });
        }, 700);
      } else {
        state.errors++; state.api.sound.error();
        state.api.setFeedback('❌ ' + (!hOk ? 'Calcule h = h′ · (4/3)! ' : 'Profundidade h certa! ') + (!mOk ? 'O peixe real está MAIS FUNDO — mire ABAIXO!' : 'Mira certa!'), 'danger');
        state.api.setStats(['Erros: ' + state.errors]);
      }
    }
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    const surfY = 175;
    // Água
    ctx.fillStyle = 'rgba(14,165,233,0.28)'; ctx.fillRect(0, surfY, w, h - surfY);
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, surfY); ctx.lineTo(w, surfY); ctx.stroke();
    // Olho do pescador no ar
    const eyeX = 150, eyeY = 80;
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(eyeX, eyeY, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(eyeX + 4, eyeY, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('Pescador (n = 1)', eyeX - 38, eyeY - 18);
    // Peixe aparente (translúcido) e peixe real (mais fundo)
    const fx = 500, scale = 1.35;
    const yApp = surfY + cfg.hApp * scale;
    const yReal = surfY + cfg.hReal * scale;
    const drawFish = (x, y, col, label) => {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(x, y, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 22, y); ctx.lineTo(x + 38, y - 12); ctx.lineTo(x + 38, y + 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText(label, x + 46, y + 4);
    };
    drawFish(fx, yApp, 'rgba(148,163,184,0.45)', 'Imagem aparente (h′ = ' + cfg.hApp + ' cm)');
    drawFish(fx, yReal, '#fb923c', 'Peixe REAL (h = ' + (state.done ? cfg.hReal + ' cm' : '? cm') + ')');
    // Raio refratado + prolongamento
    const hitX = 335;
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(fx, yReal); ctx.lineTo(hitX, surfY); ctx.lineTo(eyeX, eyeY); ctx.stroke();
    ctx.strokeStyle = 'rgba(253,224,71,0.45)'; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(hitX, surfY); ctx.lineTo(fx, yApp); ctx.stroke(); ctx.setLineDash([]);
    // Arpão lançado
    if (state.spearProg > 0) {
      const ty = surfY + Math.min(240, state.targetH * scale);
      const sx = eyeX + (fx - eyeX) * state.spearProg;
      const sy = eyeY + (ty - eyeY) * state.spearProg;
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(eyeX, eyeY + 12); ctx.lineTo(sx, sy); ctx.stroke();
    }
  }
};`
  },

  // =========================================================================
  // 2F5 Extra: Instrumentos Ópticos (Lupa, Microscópio, Luneta, Telescópio)
  // =========================================================================
  {
    orderKey: '2F5_2',
    header: '(G~F2~2F5 Instrumentos Ópticos - Lupa, Microscópio e Telescópio~Fácil~Médio~4~50~Montador de Instrumentos Ópticos~Associe cada instrumento óptico ao seu arranjo de lentes/espelhos e calcule o aumento angular de uma luneta astronômica!~🔭~f2-instrumentos-opticos~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> No observatório do IFSC, calcule o <strong>aumento angular (G = f<sub>obj</sub> / f<sub>oc</sub>)</strong> da luneta astronômica de Kepler e identifique corretamente os componentes de cada instrumento óptico!',
  hint: 'Na luneta astronômica (Kepler), o aumento angular é G = f_objetiva / f_ocular (quanto maior a objetiva e menor a ocular, maior o zoom!). Lupa = 1 lente convergente (objeto entre F e O); Telescópio de Newton = espelho côncavo + espelho plano + ocular.',
  init(api) {
    const cfg = api.pick([
      { fObj: 120, fOc: 3, gAns: 40, instQ: 'Usa um grande espelho côncavo primário e um espelho plano a 45°', instAns: 'newton' },
      { fObj: 100, fOc: 2, gAns: 50, instQ: 'Uma única lente convergente com o objeto posicionado entre o foco e o centro óptico', instAns: 'lupa' },
      { fObj: 90,  fOc: 3, gAns: 30, instQ: 'Duas lentes convergentes (objetiva de foco bem curto + ocular) para ver células', instAns: 'microscopio' },
      { fObj: 150, fOc: 5, gAns: 30, instQ: 'Objetiva convergente de grande distância focal + ocular convergente de foco curto', instAns: 'luneta' },
      { fObj: 80,  fOc: 4, gAns: 20, instQ: 'Telescópio refletor criado por Isaac Newton para evitar aberração cromática', instAns: 'newton' }
    ]);
    const state = { api, cfg, errors: 0, done: false };
    api.setData([
      { label: 'Distância focal da objetiva (f_obj)', value: cfg.fObj + ' cm' },
      { label: 'Distância focal da ocular (f_oc)', value: cfg.fOc + ' cm' },
      { label: 'Aumento da luneta', value: 'G = f_obj / f_oc' },
      { label: 'Identifique o instrumento', value: cfg.instQ, full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Aumento angular G da luneta (×)</span></div><input type="number" id="io-g" placeholder="Ex: 40"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Instrumento descrito nos dados</span></div><select id="io-inst"><option value="lupa">Lupa (microscópio simples)</option><option value="microscopio">Microscópio Composto</option><option value="luneta">Luneta Astronômica (Kepler)</option><option value="newton">Telescópio Refletor de Newton</option></select></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-io-ok">🔭 Calibrar Observatório</button></div>'
    );
    document.getElementById('btn-io-ok').onclick = () => {
      if (state.done) return;
      const g = Number(document.getElementById('io-g').value);
      const inst = document.getElementById('io-inst').value;
      if (g === cfg.gAns && inst === cfg.instAns) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Calibrado!</strong> Aumento G = ' + cfg.gAns + '× e instrumento identificado!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (G=' + cfg.gAns + '×)',
            summary: 'Você calculou o aumento da luneta (<strong>' + cfg.gAns + '×</strong>) e identificou o instrumento óptico.',
            concept: 'Instrumentos ópticos combinam lentes e espelhos para ampliar o ângulo visual: na luneta, <code>G = f_obj / f_oc</code> e o comprimento do tubo é aproximadamente <code>L = f_obj + f_oc</code>.'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (g !== cfg.gAns ? 'Divida f_obj por f_oc! ' : 'Aumento G certo! ') + (inst !== cfg.instAns ? 'Revise qual instrumento usa esse arranjo!' : 'Instrumento certo!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    // Estrelas ao fundo
    ctx.fillStyle = '#e2e8f0';
    for (let i = 0; i < 24; i++) ctx.fillRect((i * 89) % w, (i * 53) % 140, 2, 2);
    // Tubo da luneta
    const yMid = 245, objX = 180, focX = 480, ocX = 570;
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3;
    ctx.fillRect(objX, yMid - 72, ocX - objX, 144); ctx.strokeRect(objX, yMid - 72, ocX - objX, 144);
    // Lente objetiva (grande)
    ctx.fillStyle = 'rgba(56,189,248,0.45)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(objX, yMid, 12, 68, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Lente ocular (pequena)
    ctx.beginPath(); ctx.ellipse(ocX, yMid, 8, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Raios paralelos entrando do infinito -> foco comum -> saem paralelos
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
    [-45, 45].forEach(dy => {
      ctx.beginPath(); ctx.moveTo(40, yMid + dy); ctx.lineTo(objX, yMid + dy); ctx.lineTo(focX, yMid);
      ctx.lineTo(ocX, yMid - dy * 0.3); ctx.lineTo(680, yMid - dy * 0.3); ctx.stroke();
    });
    // Olho do observador
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(705, yMid, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(699, yMid, 5, 0, Math.PI * 2); ctx.fill();
    // Rótulos
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('Objetiva (f = ' + cfg.fObj + ' cm)', objX - 55, yMid - 86);
    ctx.fillText('Ocular (f = ' + cfg.fOc + ' cm)', ocX - 45, yMid - 86);
    ctx.fillStyle = '#4ade80'; ctx.fillText('Foco comum', focX - 38, yMid + 98);
    ctx.fillStyle = '#cbd5e1'; ctx.fillText('Comprimento do tubo ≈ f_obj + f_oc = ' + (cfg.fObj + cfg.fOc) + ' cm', 220, 405);
  }
};`
  },

  // =========================================================================
  // 2G1 Extra: Classificação das Ondas & Fórmula de Taylor (v = √(T/μ))
  // =========================================================================
  {
    orderKey: '2G1_2',
    header: '(G~F2~2G1 Ondulatória - Classificação e Fórmula de Taylor~Média~Médio~4~60~Afinador da Corda (Fórmula de Taylor)~Ajuste a tração T na corda de um instrumento usando a Fórmula de Taylor v = √(T/μ) e classifique o tipo de onda!~🎸~f2-formula-taylor~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Uma corda de violão tem densidade linear <strong>μ</strong>. Ajuste a <strong>tração T</strong> (N) na tarraxa para que o pulso viaje com velocidade exata <strong>v<sub>alvo</sub></strong> (Fórmula de Taylor: <strong>v = √(T / μ)</strong>) e classifique a onda!',
  hint: 'Eleve a Fórmula de Taylor ao quadrado: v² = T / μ ⇒ T = μ · v². Onda na corda precisa de meio material (Mecânica) e vibra perpendicularmente à propagação (Transversal). Som no ar é Mecânica Longitudinal; Luz é Eletromagnética Transversal!',
  init(api) {
    const cfg = api.pick([
      { mu: 0.01,  vTarget: 50, tAns: 25,  ondaTxt: 'Onda vibrando numa corda de violão', nat: 'mec_trans' },
      { mu: 0.02,  vTarget: 40, tAns: 32,  ondaTxt: 'Onda sonora propagando-se no ar', nat: 'mec_long' },
      { mu: 0.01,  vTarget: 60, tAns: 36,  ondaTxt: 'Sinal de Wi-Fi / luz no vácuo', nat: 'em_trans' },
      { mu: 0.005, vTarget: 80, tAns: 32,  ondaTxt: 'Onda sonora em um auditório', nat: 'mec_long' },
      { mu: 0.02,  vTarget: 50, tAns: 50,  ondaTxt: 'Pulso sacudido verticalmente em uma corda tensa', nat: 'mec_trans' }
    ]);
    const state = { api, cfg, tSlider: 10, phase: 0, errors: 0, done: false };
    api.setData([
      { label: 'Densidade linear da corda (μ)', value: cfg.mu.toString().replace('.', ',') + ' kg/m' },
      { label: 'Velocidade desejada (v_alvo)', value: cfg.vTarget + ' m/s' },
      { label: 'Fórmula de Taylor', value: 'v = √(T / μ)' },
      { label: 'Classifique esta onda', value: cfg.ondaTxt, full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Tração T na tarraxa (N)</span><strong id="ty-t-v">10 N</strong></div><input type="range" id="ty-t" min="4" max="64" step="1" value="10"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Classificação da onda descrita</span></div><select id="ty-nat"><option value="mec_trans">Mecânica e Transversal</option><option value="mec_long">Mecânica e Longitudinal</option><option value="em_trans">Eletromagnética e Transversal</option></select></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-ty-ok">🎸 Dedilhar Corda</button></div>'
    );
    document.getElementById('ty-t').oninput = (e) => {
      state.tSlider = Number(e.target.value);
      document.getElementById('ty-t-v').textContent = state.tSlider + ' N';
    };
    document.getElementById('btn-ty-ok').onclick = () => {
      if (state.done) return;
      const nat = document.getElementById('ty-nat').value;
      const vNow = Math.sqrt(state.tSlider / cfg.mu);
      if (state.tSlider === cfg.tAns && nat === cfg.nat) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Afinada!</strong> T = ' + cfg.tAns + ' N gera v = ' + cfg.vTarget + ' m/s!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (T=' + cfg.tAns + ' N)',
            summary: 'Você ajustou a tração para <strong>' + cfg.tAns + ' N</strong> (v = ' + cfg.vTarget + ' m/s) e classificou a onda corretamente.',
            concept: 'Pela <strong>Fórmula de Taylor</strong> (<code>v = √(T/μ)</code>), esticar mais a corda aumenta a velocidade da onda; cordas mais grossas (maior μ) produzem ondas mais lentas (sons mais graves).'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (state.tSlider !== cfg.tAns ? 'Com T = ' + state.tSlider + ' N, v = ' + vNow.toFixed(1).replace('.', ',') + ' m/s (use T = μ·v²)! ' : 'Tração certa! ') + (nat !== cfg.nat ? 'Revise a classificação da onda!' : 'Classificação certa!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) {
    const v = Math.sqrt(state.tSlider / state.cfg.mu);
    state.phase += dt * (v * 0.14);
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const vNow = Math.sqrt(state.tSlider / state.cfg.mu);
    const yMid = 225, x1 = 95, x2 = 665;
    // Cavaletes
    ctx.fillStyle = '#64748b'; ctx.fillRect(x1 - 14, yMid - 40, 14, 80); ctx.fillRect(x2, yMid - 40, 14, 80);
    // Corda vibrando
    ctx.strokeStyle = state.done ? '#4ade80' : '#fbbf24'; ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = x1; x <= x2; x += 4) {
      const u = (x - x1) / (x2 - x1);
      const y = yMid + Math.sin(u * Math.PI * 3 - state.phase) * 48 * Math.sin(u * Math.PI);
      if (x === x1) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    // Tarraxa / dinamômetro à direita
    state.api.drawArrow(ctx, x2 + 16, yMid, x2 + 75, yMid, '#f97316', 'T = ' + state.tSlider + ' N');
    // Painel de velocidade
    ctx.fillStyle = '#1e293b'; ctx.fillRect(205, 50, 350, 76);
    ctx.strokeStyle = Math.abs(vNow - state.cfg.vTarget) < 0.5 ? '#4ade80' : '#475569'; ctx.lineWidth = 2;
    ctx.strokeRect(205, 50, 350, 76);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 18px Segoe UI';
    ctx.fillText('v atual = ' + vNow.toFixed(1).replace('.', ',') + ' m/s   (Alvo: ' + state.cfg.vTarget + ' m/s)', 225, 95);
  }
};`
  },

  // =========================================================================
  // 2G2 Extra: Difração, Polarização e Ressonância (Quebrar a Taça!)
  // =========================================================================
  {
    orderKey: '2G2_2',
    header: '(G~F2~2G2 Fenômenos Ondulatórios - Ressonância, Difração e Polarização~Média~Médio~4~60~Ressonância na Taça de Cristal~Sintonize o gerador de som na frequência natural da taça para atingir ressonância e identifique difração e polarização!~🍷~f2-ressonancia-polarizacao~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Sintonize o alto-falante na <strong>frequência natural (f₀)</strong> da taça de cristal para provocar <strong>ressonância</strong> (calcule f₀ = v / λ com v = 340 m/s) e responda qual fenômeno ondulatório ocorre apenas em ondas transversais!',
  hint: 'Calcule f₀ = v / λ (atenção: converta λ de cm para metros dividindo por 100!). A POLARIZAÇÃO só ocorre em ondas transversais (como a luz), nunca no som (longitudinal). A DIFRAÇÃO é a capacidade da onda de contornar obstáculos quando a fenda tem tamanho próximo a λ!',
  init(api) {
    const cfg = api.pick([
      { lamCm: 50, fAns: 680, fenQ: 'Só ocorre em ondas TRANSVERSAIS (usada em óculos de sol e cinema 3D)', fenAns: 'polarizacao' },
      { lamCm: 40, fAns: 850, fenQ: 'Capacidade da onda contornar obstáculos ou fendas de largura próxima a λ', fenAns: 'difracao' },
      { lamCm: 68, fAns: 500, fenQ: 'Ocorre quando a frequência da fonte iguala a frequência natural do objeto', fenAns: 'ressonancia' },
      { lamCm: 85, fAns: 400, fenQ: 'Filtra planos de vibração da luz — impossível para ondas sonoras no ar', fenAns: 'polarizacao' },
      { lamCm: 34, fAns: 1000, fenQ: 'Permite ouvir alguém falando atrás de um muro ou porta entreaberta', fenAns: 'difracao' }
    ]);
    const state = { api, cfg, fSel: 300, t: 0, shattered: false, errors: 0, done: false };
    api.setData([
      { label: 'Velocidade do som no ar (v)', value: '340 m/s' },
      { label: 'Comprimento de onda natural (λ)', value: cfg.lamCm + ' cm  (= ' + (cfg.lamCm / 100).toFixed(2).replace('.', ',') + ' m)' },
      { label: 'Identifique o fenômeno', value: cfg.fenQ, full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Frequência do gerador (Hz)</span><strong id="rs-fv">300 Hz</strong></div><input type="range" id="rs-f" min="300" max="1100" step="10" value="300"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Fenômeno ondulatório descrito</span></div><select id="rs-fen"><option value="difracao">Difração</option><option value="polarizacao">Polarização</option><option value="ressonancia">Ressonância</option></select></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-rs-ok">🔊 Disparar Onda Sonora</button></div>'
    );
    document.getElementById('rs-f').oninput = (e) => {
      state.fSel = Number(e.target.value);
      document.getElementById('rs-fv').textContent = state.fSel + ' Hz';
    };
    document.getElementById('btn-rs-ok').onclick = () => {
      if (state.done) return;
      const fen = document.getElementById('rs-fen').value;
      if (state.fSel === cfg.fAns && fen === cfg.fenAns) {
        state.done = true; state.shattered = true; api.sound.pop();
        setTimeout(() => api.sound.success(), 200);
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>CRASH! Ressonância perfeita em ' + cfg.fAns + ' Hz!</strong> A taça estilhaçou!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (f₀=' + cfg.fAns + ' Hz)',
            summary: 'Você atingiu a frequência de ressonância (<strong>' + cfg.fAns + ' Hz</strong>) e identificou o fenômeno ondulatório.',
            concept: '<strong>Ressonância</strong> ocorre quando a frequência da fonte iguala a frequência natural do sistema, maximizando a amplitude. <strong>Polarização</strong> só existe em ondas transversais; <strong>Difração</strong> explica por que o som contorna esquinas.'
          });
        }, 850);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (state.fSel !== cfg.fAns ? 'Calcule f₀ = 340 / ' + (cfg.lamCm / 100).toFixed(2).replace('.', ',') + ' Hz! ' : 'Frequência f₀ certa! ') + (fen !== cfg.fenAns ? 'Revise o fenômeno descrito!' : 'Fenômeno certo!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { state.t += dt; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const diff = Math.abs(state.fSel - state.cfg.fAns);
    const amp = Math.max(2, 26 * Math.exp(-diff / 90));
    // Alto-falante à esquerda
    ctx.fillStyle = '#334155'; ctx.fillRect(70, 165, 80, 130);
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(110, 230, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
    for (let i = 1; i <= 4; i++) {
      const r = 45 + ((state.t * 140 + i * 55) % 240);
      ctx.globalAlpha = Math.max(0.1, 1 - r / 300);
      ctx.beginPath(); ctx.arc(150, 230, r, -0.55, 0.55); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Taça de cristal à direita
    const gx = 530, gy = 250;
    const wob = state.shattered ? 0 : Math.sin(state.t * 42) * amp * 0.5;
    if (!state.shattered) {
      ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(gx - 42 + wob, gy - 85); ctx.lineTo(gx - 35 - wob * 0.4, gy - 15);
      ctx.quadraticCurveTo(gx, gy + 15, gx + 35 + wob * 0.4, gy - 15);
      ctx.lineTo(gx + 42 - wob, gy - 85); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(gx, gy + 5); ctx.lineTo(gx, gy + 85); ctx.moveTo(gx - 36, gy + 85); ctx.lineTo(gx + 36, gy + 85); ctx.stroke();
    } else {
      ctx.fillStyle = '#bae6fd';
      for (let i = 0; i < 16; i++) {
        ctx.save(); ctx.translate(gx + Math.cos(i * 1.1) * (40 + i * 4), gy - 30 + Math.sin(i * 1.7) * 55);
        ctx.rotate(i); ctx.fillRect(-7, -3, 14, 6); ctx.restore();
      }
    }
    // Medidor de amplitude da vibração
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 14px Segoe UI';
    ctx.fillText('Gerador: ' + state.fSel + ' Hz', 60, 145);
    ctx.fillText(state.shattered ? '💥 RESSONÂNCIA!' : 'Vibração da taça: ' + Math.round((amp / 26) * 100) + '%', 455, 130);
  }
};`
  },

  // =========================================================================
  // 2G3 Extra: Efeito Doppler & Tubos Sonoros (Aberto vs Fechado)
  // =========================================================================
  {
    orderKey: '2G3_2',
    header: '(G~F2~2G3 Acústica - Efeito Doppler e Tubos Sonoros~Difícil~Médio~5~80~Sirene Doppler & Flauta Acústica~Calcule a frequência ouvida da ambulância pelo Efeito Doppler e a frequência fundamental de um tubo sonoro aberto ou fechado!~🚑~f2-doppler-tubos~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Uma ambulância com sirene de frequência <strong>f</strong> se aproxima ou se afasta de um observador parado (v<sub>som</sub> = 340 m/s). Calcule a <strong>frequência percebida f′</strong> pelo Efeito Doppler e a <strong>frequência fundamental f₁</strong> do tubo sonoro!',
  hint: 'Efeito Doppler (observador parado): f′ = f · v_som / (v_som − v_f) se APROXIMA (mais agudo!) ou f · v_som / (v_som + v_f) se AFASTA (mais grave!). Tubo ABERTO: f₁ = v / (2L). Tubo FECHADO: f₁ = v / (4L)!',
  init(api) {
    const cfg = api.pick([
      { f: 640, vf: 20, aproxima: true,  fpAns: 680, tubo: 'aberto',  L: 0.5,  f1Ans: 340 }, // 640*340/320 = 680; 340/(2*0.5)=340
      { f: 720, vf: 20, aproxima: false, fpAns: 680, tubo: 'fechado', L: 0.5,  f1Ans: 170 }, // 720*340/360 = 680; 340/(4*0.5)=170
      { f: 600, vf: 40, aproxima: true,  fpAns: 680, tubo: 'aberto',  L: 1.0,  f1Ans: 170 }, // 600*340/300 = 680; 340/2=170
      { f: 760, vf: 40, aproxima: false, fpAns: 680, tubo: 'fechado', L: 0.25, f1Ans: 340 }, // 760*340/380 = 680; 340/1=340
      { f: 450, vf: 40, aproxima: true,  fpAns: 510, tubo: 'fechado', L: 1.0,  f1Ans: 85 }   // 450*340/300 = 510; 340/4=85
    ]);
    const state = { api, cfg, t: 0, errors: 0, done: false };
    api.setData([
      { label: 'Sirene da ambulância (f)', value: cfg.f + ' Hz  (' + (cfg.aproxima ? 'APROXIMANDO-SE' : 'AFASTANDO-SE') + ')' },
      { label: 'Velocidade da ambulância (v_f)', value: cfg.vf + ' m/s  (v_som = 340 m/s)' },
      { label: 'Tubo sonoro (' + cfg.tubo.toUpperCase() + ')', value: 'Comprimento L = ' + cfg.L.toString().replace('.', ',') + ' m' },
      { label: 'Fórmulas', value: 'f′ = f·v/(v ∓ v_f)  |  Aberto: v/2L  |  Fechado: v/4L', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Frequência ouvida f′ — Doppler (Hz)</span></div><input type="number" id="dp-fp" placeholder="Ex: 680"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Frequência fundamental f₁ do tubo (Hz)</span></div><input type="number" id="dp-f1" placeholder="Ex: 170"></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-dp-ok">🚑 Verificar Acústica</button></div>'
    );
    document.getElementById('btn-dp-ok').onclick = () => {
      if (state.done) return;
      const fp = Number(document.getElementById('dp-fp').value);
      const f1 = Number(document.getElementById('dp-f1').value);
      if (Math.abs(fp - cfg.fpAns) <= 1 && Math.abs(f1 - cfg.f1Ans) <= 1) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Ouvido absoluto!</strong> Doppler f′ = ' + cfg.fpAns + ' Hz e tubo f₁ = ' + cfg.f1Ans + ' Hz!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (f′=' + cfg.fpAns + ' Hz, f₁=' + cfg.f1Ans + ' Hz)',
            summary: 'Você calculou <strong>f′ = ' + cfg.fpAns + ' Hz</strong> pelo Efeito Doppler e <strong>f₁ = ' + cfg.f1Ans + ' Hz</strong> no tubo ' + cfg.tubo + '.',
            concept: 'No <strong>Efeito Doppler</strong>, a aproximação comprime as frentes de onda (som mais agudo, f′ &gt; f) e o afastamento as espaça (som mais grave, f′ &lt; f). Tubos abertos têm todos os harmônicos (<code>n·v/2L</code>); fechados só os ímpares (<code>n·v/4L</code>).'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (Math.abs(fp - cfg.fpAns) > 1 ? 'Confira o sinal no denominador do Doppler (' + (cfg.aproxima ? 'aproxima: −v_f' : 'afasta: +v_f') + ')! ' : 'Doppler certo! ') + (Math.abs(f1 - cfg.f1Ans) > 1 ? 'No tubo ' + cfg.tubo + ' use ' + (cfg.tubo === 'aberto' ? 'v/(2L)' : 'v/(4L)') + '!' : 'Tubo certo!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { state.t += dt; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    // Parte superior: Ambulância + frentes de onda Doppler
    const ambX = cfg.aproxima ? 260 : 470, ambY = 125;
    const obsX = 630, obsY = 125;
    const dir = cfg.aproxima ? 1 : -1;
    for (let i = 0; i < 6; i++) {
      const age = ((state.t * 1.4 + i * 0.45) % 2.7);
      const r = age * 72;
      const cx = ambX - dir * age * 24;
      ctx.strokeStyle = 'rgba(56,189,248,' + Math.max(0.1, 1 - age / 2.7) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, ambY, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(ambX - 38, ambY - 18, 76, 36);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(ambX - 6, ambY - 12, 12, 24); ctx.fillRect(ambX - 12, ambY - 6, 24, 12);
    state.api.drawArrow(ctx, ambX, ambY - 34, ambX + dir * 70, ambY - 34, '#fbbf24', 'v_f = ' + cfg.vf + ' m/s');
    // Observador
    ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(obsX, obsY - 10, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(obsX - 7, obsY + 2, 14, 24);
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('Observador', obsX - 32, obsY + 42);

    // Parte inferior: Tubo Sonoro (Aberto ou Fechado)
    const tx = 170, ty = 295, tw = 420, th = 68;
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + tw, ty); ctx.moveTo(tx, ty + th); ctx.lineTo(tx + tw, ty + th);
    if (cfg.tubo === 'fechado') { ctx.moveTo(tx, ty); ctx.lineTo(tx, ty + th); }
    ctx.stroke();
    // Onda estacionária fundamental dentro do tubo
    ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 3;
    const osc = Math.sin(state.t * 9);
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      for (let x = 0; x <= tw; x += 6) {
        const u = x / tw;
        const env = cfg.tubo === 'aberto' ? Math.cos(u * Math.PI) : Math.sin(u * Math.PI * 0.5);
        const y = ty + th / 2 + sgn * env * 24 * osc;
        if (x === 0) ctx.moveTo(tx + x, y); else ctx.lineTo(tx + x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('Tubo ' + cfg.tubo.toUpperCase() + '  |  L = ' + cfg.L.toString().replace('.', ',') + ' m  (1º Harmônico)', 245, 398);
  }
};`
  }
];
