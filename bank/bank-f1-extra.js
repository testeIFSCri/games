/* LabFísica IFSC — 11 Jogos Extras de Física 1 (Mecânica e Fluidos — ordem curricular) */
window.LABFISICA_BANK_F1_EXTRA = [
  // =========================================================================
  // 1D3 Extra: Gráficos do MRU (Progressivo vs Retrógrado + Área v × t)
  // =========================================================================
  {
    orderKey: '1D3_2',
    header: '(G~F1~1D3 MRU - Gráficos S×t e v×t~Fácil~Médio~4~40~Leitor de Gráficos do MRU~Classifique o movimento (progressivo ou retrógrado) pelo gráfico e calcule o deslocamento ΔS pela área v × t!~📉~f1-mru-graficos~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Analise o gráfico <strong>v × t</strong> de um móvel em MRU: classifique se o movimento é <strong>progressivo</strong> ou <strong>retrógrado</strong> e calcule o deslocamento <strong>ΔS</strong> pela área sob o gráfico!',
  hint: 'Se v > 0 (acima do eixo t), o movimento é PROGRESSIVO. Se v < 0 (abaixo do eixo t), é RETRÓGRADO. O deslocamento é a área do retângulo com sinal: ΔS = v · Δt!',
  init(api) {
    const cfg = api.pick([
      { v: 12,  t: 5, tipo: 'progressivo', dsAns: 60 },
      { v: -15, t: 4, tipo: 'retrogrado',  dsAns: -60 },
      { v: 20,  t: 6, tipo: 'progressivo', dsAns: 120 },
      { v: -10, t: 7, tipo: 'retrogrado',  dsAns: -70 },
      { v: -8,  t: 5, tipo: 'retrogrado',  dsAns: -40 }
    ]);
    const state = { api, cfg, errors: 0, done: false };
    api.setData([
      { label: 'Velocidade constante (v)', value: (cfg.v > 0 ? '+' : '') + cfg.v + ' m/s' },
      { label: 'Intervalo de tempo (Δt)', value: '0 até ' + cfg.t + ' s' },
      { label: 'Propriedade gráfica', value: 'Área (v × t) = ΔS', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Classificação do movimento</span></div><select id="gm-tp"><option value="progressivo">Progressivo (v > 0, afasta-se no sentido +)</option><option value="retrogrado">Retrógrado (v < 0, sentido contrário)</option></select></div><div class="ctrl-group"><div class="ctrl-label"><span>Deslocamento ΔS pela área (m, com sinal!)</span></div><input type="number" id="gm-ds" placeholder="Ex: 60 ou -40"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-gm-ok">📉 Validar Gráfico</button></div>');
    document.getElementById('btn-gm-ok').onclick = () => {
      if (state.done) return;
      const tp = document.getElementById('gm-tp').value, ds = Number(document.getElementById('gm-ds').value);
      if (tp === cfg.tipo && ds === cfg.dsAns) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Correto!</strong> Movimento ' + cfg.tipo + ' com ΔS = ' + cfg.dsAns + ' m!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (ΔS=' + cfg.dsAns + ' m)',
            summary: 'Você classificou o movimento como <strong>' + cfg.tipo + '</strong> e calculou <strong>ΔS = ' + cfg.dsAns + ' m</strong> pela área.',
            concept: 'No gráfico <code>v × t</code> do MRU, a reta é horizontal: acima do eixo indica movimento progressivo (ΔS &gt; 0) e abaixo indica retrógrado (ΔS &lt; 0).'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (tp !== cfg.tipo ? 'Olhe o sinal de v para classificar! ' : 'Classificação certa! ') + (ds !== cfg.dsAns ? 'Calcule ΔS = v · Δt respeitando o sinal!' : 'ΔS certo!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const ox = 120, oy = 220, gw = 520, gh = 160;
    const xEnd = ox + (state.cfg.t / 8) * gw;
    const yV = oy - (state.cfg.v / 24) * gh;
    ctx.fillStyle = state.cfg.v > 0 ? 'rgba(47,158,65,0.3)' : 'rgba(205,25,30,0.3)';
    ctx.fillRect(ox, Math.min(oy, yV), xEnd - ox, Math.abs(oy - yV));
    ctx.strokeStyle = state.cfg.v > 0 ? '#4ade80' : '#f87171'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(ox, yV); ctx.lineTo(xEnd, yV); ctx.stroke();
    state.api.drawArrow(ctx, ox, oy, ox + gw + 30, oy, '#cbd5e1', 't (s)');
    state.api.drawArrow(ctx, ox, oy + gh + 10, ox, oy - gh - 20, '#cbd5e1', 'v (m/s)');
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText((state.cfg.v > 0 ? '+' : '') + state.cfg.v, ox - 45, yV + 5);
    ctx.fillText(state.cfg.t + ' s', xEnd - 10, oy + (state.cfg.v > 0 ? 20 : -10));
    ctx.fillText('Área = ΔS', (ox + xEnd) / 2 - 30, (oy + yV) / 2 + 5);
  }
};`
  },

  // =========================================================================
  // 1D5 Extra 1: Função Horária da Velocidade & Área do Trapézio (v × t MRUV)
  // =========================================================================
  {
    orderKey: '1D5_1',
    header: '(G~F1~1D5 MRUV - Função Horária v=v₀+at e Gráfico v×t~Média~Médio~5~60~Pista de Arrancada (MRUV)~Calcule a velocidade final (v = v₀ + a·t) e o deslocamento pela área do trapézio no gráfico v × t!~🏎️~f1-mruv-graficovt~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um carro de corrida parte com velocidade <strong>v₀</strong> e aceleração constante <strong>a</strong> durante <strong>t</strong> segundos. Calcule a <strong>velocidade final (v)</strong> e o <strong>deslocamento (ΔS)</strong> pela área do trapézio!',
  hint: 'Use v = v₀ + a·t ("voatê"). Depois calcule a área do trapézio: ΔS = ((v₀ + v) · t) / 2 — ou use S = S₀ + v₀t + ½at² ("sovetão")!',
  init(api) {
    const cfg = api.pick([
      { v0: 10, a: 4, t: 5, vAns: 30, dsAns: 100 }, // (10+30)*5/2 = 100
      { v0: 6,  a: 3, t: 6, vAns: 24, dsAns: 90 },  // (6+24)*6/2 = 90
      { v0: 12, a: 2, t: 8, vAns: 28, dsAns: 160 }, // (12+28)*8/2 = 160
      { v0: 8,  a: 5, t: 4, vAns: 28, dsAns: 72 },  // (8+28)*4/2 = 72
      { v0: 4,  a: 4, t: 5, vAns: 24, dsAns: 70 }   // (4+24)*5/2 = 70
    ]);
    const state = { api, cfg, carProg: 0, running: false, errors: 0, done: false };
    api.setData([
      { label: 'Velocidade inicial (v₀)', value: cfg.v0 + ' m/s' },
      { label: 'Aceleração constante (a)', value: '+' + cfg.a + ' m/s²' },
      { label: 'Tempo de arrancada (t)', value: cfg.t + ' s' },
      { label: 'Equações', value: 'v = v₀ + a·t  |  ΔS = Área' }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Velocidade final v (m/s)</span></div><input type="number" id="mv-v" placeholder="v₀ + a·t"></div><div class="ctrl-group"><div class="ctrl-label"><span>Deslocamento ΔS (m)</span></div><input type="number" id="mv-ds" placeholder="Área do trapézio"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-mv-go">🏎️ Dar Largada!</button></div>');
    document.getElementById('btn-mv-go').onclick = () => {
      if (state.done) return;
      const vv = Number(document.getElementById('mv-v').value), vds = Number(document.getElementById('mv-ds').value);
      if (vv === cfg.vAns && vds === cfg.dsAns) {
        state.running = true; state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🏁 <strong>Arrancada perfeita!</strong> v = ' + cfg.vAns + ' m/s e ΔS = ' + cfg.dsAns + ' m!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (v=' + cfg.vAns + ', ΔS=' + cfg.dsAns + ')',
            summary: 'Velocidade final <strong>' + cfg.vAns + ' m/s</strong> e distância percorrida <strong>' + cfg.dsAns + ' m</strong>.',
            concept: 'No MRUV, o gráfico <code>v × t</code> é uma reta inclinada (inclinação = a) e a área do trapézio sob a reta dá exatamente o deslocamento <code>ΔS = v₀t + ½at²</code>!'
          });
        }, 1000);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (vv !== cfg.vAns ? 'Revise v = v₀ + a·t. ' : 'v certa! ') + (vds !== cfg.dsAns ? 'Revise ΔS = (v₀ + v)·t / 2.' : 'ΔS certo!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { if (state.running && state.carProg < 1) state.carProg = Math.min(1, state.carProg + dt * 0.9); },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const ox = 100, oy = 250, gw = 540, gh = 190;
    const xEnd = ox + gw * 0.85;
    const y0 = oy - (state.cfg.v0 / 36) * gh, y1 = oy - (state.cfg.vAns / 36) * gh;
    ctx.fillStyle = 'rgba(56,189,248,0.26)';
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, y0); ctx.lineTo(xEnd, y1); ctx.lineTo(xEnd, oy); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ox, y0); ctx.lineTo(xEnd, y1); ctx.stroke();
    state.api.drawArrow(ctx, ox, oy, ox + gw + 25, oy, '#cbd5e1', 't (s)');
    state.api.drawArrow(ctx, ox, oy, ox, oy - gh - 20, '#cbd5e1', 'v (m/s)');
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('v₀=' + state.cfg.v0, ox - 55, y0 + 5);
    ctx.fillText('v=?', xEnd + 8, y1 + 5);
    ctx.fillText(state.cfg.t + ' s', xEnd - 12, oy + 20);
    // Race track below
    ctx.fillStyle = '#334155'; ctx.fillRect(60, 325, 640, 46);
    const cx = 90 + (state.carProg * state.carProg) * 560;
    ctx.fillStyle = '#CD191E'; ctx.beginPath(); ctx.roundRect(cx - 24, 336, 48, 22, 6); ctx.fill();
    ctx.fillStyle = '#fde047'; ctx.fillRect(cx + 12, 340, 10, 12);
  }
};`
  },

  // =========================================================================
  // 1D5 Extra 2: Atividade Prática da Régua (Tempo de Reação — Slide 25 1D5!)
  // =========================================================================
  {
    orderKey: '1D5_4',
    header: '(G~F1~1D5 MRUV - Teste do Tempo de Reação da Régua~Bem Fácil~Médio~3~40~Reflexo na Régua (Queda Livre)~Segure a régua em queda livre (atividade prática da aula!) e calcule seu tempo de reação usando h = ½·g·t²!~📏~f1-regua-reacao~G)',
    code: `return {
  mission: '🎯 <strong>Missão (2 etapas):</strong> 1) Clique em <strong>Soltar Régua</strong> e aperte <strong>SEGURAR (ou Espaço)</strong> assim que ela começar a cair! 2) Calcule seu tempo de reação usando a distância <strong>h</strong> medida (g = 10 m/s²)!',
  hint: 'Converta a distância h de cm para metros (÷ 100) e aplique h = ½·g·t² ⇒ t = √(2·h / 10) = √(0,2 · h_metros)!',
  init(api) {
    const state = { api, phase: 'ready', waitTimer: 0, fallT: 0, caughtCm: 0, errors: 0, done: false };
    function updateUI() {
      if (state.phase === 'ready' || state.phase === 'waiting' || state.phase === 'falling') {
        api.setStats([state.phase === 'falling' ? '⚡ CAINDO! SEGURE!' : 'Aguardando...', 'g = 10 m/s²']);
        api.setData([
          { label: 'Atividade prática (Slide 1D5)', value: 'Medir reflexo humano pela queda livre', full: true },
          { label: 'Fórmula', value: 't = √(2·h / g)   (h em metros!)', full: true }
        ]);
        api.setControls('<div class="ctrl-group btn-row"><button class="btn btn-warn btn-block" id="btn-rel-rul" ' + (state.phase !== 'ready' ? 'disabled' : '') + '>📏 Preparar e Soltar Régua</button><button class="btn btn-success btn-block" id="btn-catch-rul" style="padding:14px;font-size:1.05rem;">✋ SEGURAR AGORA! (Espaço)</button></div>');
        document.getElementById('btn-rel-rul').onclick = () => {
          state.phase = 'waiting'; state.waitTimer = 0.9 + Math.random() * 1.8; state.fallT = 0; api.sound.click();
          api.setFeedback('👀 Fique atento! A régua vai cair a qualquer momento...', 'info');
          updateUI();
        };
        document.getElementById('btn-catch-rul').onclick = catchRuler;
      } else if (state.phase === 'calc') {
        const hM = state.caughtCm / 100;
        const tAns = Math.sqrt((2 * hM) / 10);
        state.tAns = tAns;
        api.setStats(['Distância: ' + state.caughtCm + ' cm', 'Erros: ' + state.errors]);
        api.setData([
          { label: 'Distância caída (h)', value: state.caughtCm + ' cm (' + hM.toFixed(2).replace('.', ',') + ' m)' },
          { label: 'Gravidade (g)', value: '10 m/s²' },
          { label: 'Equação', value: 't = √(2·h / g)', full: true }
        ]);
        api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Seu tempo de reação t (em segundos, ex: 0,20)</span></div><input type="number" id="rg-t" step="0.01" placeholder="Ex: 0.22"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-rg-ok">✅ Validar Tempo de Reação</button></div>');
        document.getElementById('btn-rg-ok').onclick = () => {
          if (state.done) return;
          const v = parseFloat(String(document.getElementById('rg-t').value).replace(',', '.'));
          if (isNaN(v)) return;
          if (Math.abs(v - state.tAns) <= 0.025) {
            state.done = true; api.sound.success();
            const pct = Math.max(45, 100 - state.errors * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
            api.setFeedback('🎉 <strong>Cálculo exato!</strong> Seu tempo de reação foi <strong>' + state.tAns.toFixed(2).replace('.', ',') + ' s</strong> (' + Math.round(state.tAns * 1000) + ' ms)!', 'success');
            setTimeout(() => {
              api.complete({
                percent: pct, stars, details: 'h=' + state.caughtCm + ' cm → t=' + state.tAns.toFixed(2) + ' s',
                summary: 'Você segurou a régua em <strong>' + state.caughtCm + ' cm</strong> e calculou seu reflexo: <strong>' + state.tAns.toFixed(2).replace('.', ',') + ' s</strong>!',
                concept: 'Como a queda livre acelera com <code>g = 10 m/s²</code>, uma simples régua vira um cronômetro de precisão: <code>t = √(2h/g)</code>!'
              });
            }, 750);
          } else {
            state.errors++; api.sound.error();
            api.setFeedback('❌ Revise: converta ' + state.caughtCm + ' cm para metros (' + (state.caughtCm / 100).toFixed(2).replace('.', ',') + ' m), multiplique por 0,2 e tire a raiz quadrada!', 'danger');
            api.setStats(['Distância: ' + state.caughtCm + ' cm', 'Erros: ' + state.errors]);
          }
        };
      }
    }
    function catchRuler() {
      if (state.phase === 'waiting') {
        api.sound.error(); state.phase = 'ready';
        api.setFeedback('⚠️ Queimou a largada! Espere a régua começar a cair antes de segurar.', 'warn');
        updateUI();
      } else if (state.phase === 'falling') {
        const cm = Math.max(5, Math.min(45, Math.round(0.5 * 10 * state.fallT * state.fallT * 100)));
        state.caughtCm = cm; state.phase = 'calc'; api.sound.pump();
        api.setFeedback('✋ <strong>Segurou em ' + cm + ' cm!</strong> Agora calcule seu tempo de reação em segundos!', 'success');
        updateUI();
      }
    }
    state.catchRuler = catchRuler;
    updateUI();
    return state;
  },
  onKeyDown(state, e) { if (e.code === 'Space') { e.preventDefault(); state.catchRuler(); } },
  update(state, dt) {
    if (state.phase === 'waiting') {
      state.waitTimer -= dt;
      if (state.waitTimer <= 0) { state.phase = 'falling'; state.api.setStats(['⚡ CAINDO! SEGURE!', 'g = 10 m/s²']); }
    } else if (state.phase === 'falling') {
      state.fallT += dt;
      if (0.5 * 10 * state.fallT * state.fallT * 100 >= 45) {
        state.caughtCm = 45; state.phase = 'calc'; state.api.sound.error();
        state.api.setFeedback('😅 Escapou quase tudo! Vamos usar h = 45 cm para calcular o tempo de queda.', 'warn');
        state.api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Tempo de queda para 45 cm (s)</span></div><input type="number" id="rg-t" step="0.01" placeholder="Ex: 0.30"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-rg-ok">✅ Validar Tempo</button></div>');
        // rebind via fallback simple check
        state.tAns = Math.sqrt((2 * 0.45) / 10);
        document.getElementById('btn-rg-ok').onclick = () => {
          if (state.done) return;
          const v = parseFloat(String(document.getElementById('rg-t').value).replace(',', '.'));
          if (Math.abs(v - state.tAns) <= 0.025) {
            state.done = true; state.api.sound.success();
            state.api.complete({ percent: 80, stars: 2, details: 'h=45 cm → t=0,30 s', summary: 'Tempo de queda calculado corretamente: <strong>0,30 s</strong>!', concept: 'Queda livre: <code>t = √(2h/g)</code>.' });
          } else { state.errors++; state.api.sound.error(); state.api.setFeedback('❌ Para h = 0,45 m: t = √(0,9 / 10) = √0,09!', 'danger'); }
        };
      }
    }
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const dropCm = state.phase === 'falling' ? (0.5 * 10 * state.fallT * state.fallT * 100) : (state.phase === 'calc' ? state.caughtCm : 0);
    const pxPerCm = 6.2;
    const handY = 330;
    const rulerBottomY = handY + dropCm * pxPerCm;
    // Ruler (50 cm tall)
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(352, rulerBottomY - 50 * pxPerCm, 56, 50 * pxPerCm);
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2; ctx.strokeRect(352, rulerBottomY - 50 * pxPerCm, 56, 50 * pxPerCm);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px Segoe UI';
    for (let cm = 0; cm <= 50; cm += 5) {
      const y = rulerBottomY - cm * pxPerCm;
      ctx.fillRect(352, y, 16, 2);
      ctx.fillText(cm + ' cm', 372, y + 4);
    }
    // Catching fingers mark at handY
    ctx.fillStyle = '#2F9E41'; ctx.fillRect(280, handY - 12, 70, 24); ctx.fillRect(410, handY - 12, 70, 24);
    ctx.strokeStyle = '#4ade80'; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(260, handY); ctx.lineTo(500, handY); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText('MÃO (0 cm)', 175, handY + 5);
  }
};`
  },

  // =========================================================================
  // 1D8 Extra: Transmissão de Movimento Circular (Polias Ligadas por Correia)
  // =========================================================================
  {
    orderKey: '1D8_2',
    header: '(G~F1~1D8 Movimento Circular - Transmissão por Correia~Média~Médio~5~60~Transmissão de Polias (RPM)~Ajuste o raio da polia movida (f₁·R₁ = f₂·R₂) para atingir exatamente a rotação alvo em RPM!~⚙️~f1-mcu-polias~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um motor gira a polia 1 (raio <strong>R₁</strong>, frequência <strong>f₁</strong>) ligada por uma correia à polia 2. Ajuste o raio <strong>R₂</strong> para a polia 2 girar exatamente a <strong>f₂_alvo RPM</strong>!',
  hint: 'Polias ligadas por correia possuem a MESMA velocidade linear tangencial (v₁ = v₂), logo f₁ · R₁ = f₂ · R₂! Quanto MAIOR o raio, MENOR a rotação!',
  init(api) {
    const cfg = api.pick([
      { r1: 10, f1: 600, f2Target: 300, r2Ans: 20 },
      { r1: 12, f1: 500, f2Target: 200, r2Ans: 30 },
      { r1: 15, f1: 400, f2Target: 600, r2Ans: 10 },
      { r1: 8,  f1: 900, f2Target: 300, r2Ans: 24 },
      { r1: 20, f1: 300, f2Target: 400, r2Ans: 15 }
    ]);
    const state = { api, cfg, r2: 12, a1: 0, a2: 0, tries: 0, done: false };
    api.setData([
      { label: 'Polia motora (1)', value: 'R₁ = ' + cfg.r1 + ' cm | f₁ = ' + cfg.f1 + ' RPM' },
      { label: 'Rotação alvo (polia 2)', value: cfg.f2Target + ' RPM' },
      { label: 'Acoplamento por correia', value: 'v₁ = v₂  ⇒  f₁ · R₁ = f₂ · R₂', full: true }
    ]);
    api.setStats(['R₂ = 12 cm', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Raio da polia movida (R₂)</span><span class="val" id="pl-r2">12 cm</span></div><input type="range" id="pl-sl" min="6" max="36" step="1" value="12"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-pl-ok">⚙️ Medir Rotação da Polia 2</button></div>');
    document.getElementById('pl-sl').oninput = e => { state.r2 = Number(e.target.value); document.getElementById('pl-r2').textContent = state.r2 + ' cm'; };
    document.getElementById('btn-pl-ok').onclick = () => {
      if (state.done) return;
      state.tries++;
      const f2 = (cfg.f1 * cfg.r1) / state.r2;
      if (Math.abs(f2 - cfg.f2Target) <= 4) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Transmissão calibrada!</strong> Com R₂ = ' + state.r2 + ' cm, a polia 2 gira a <strong>' + f2.toFixed(0) + ' RPM</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'R₂=' + state.r2 + ' cm, ' + state.tries + ' tent.',
            summary: 'Você escolheu <strong>R₂ = ' + state.r2 + ' cm</strong> para obter <strong>' + cfg.f2Target + ' RPM</strong> (' + state.tries + ' tentativa(s)).',
            concept: 'Em transmissões por correia ou corrente (como na bicicleta!), <code>f₁·R₁ = f₂·R₂</code> e ambas giram no mesmo sentido!'
          });
        }, 700);
      } else {
        api.sound.error();
        api.setFeedback('❌ Com R₂ = ' + state.r2 + ' cm, a polia 2 girou a <strong>' + f2.toFixed(0) + ' RPM</strong> (alvo: ' + cfg.f2Target + ' RPM).', 'warn');
      }
      api.setStats(['R₂ = ' + state.r2 + ' cm', 'f₂ = ' + f2.toFixed(0) + ' RPM', 'Tent: ' + state.tries]);
    };
    return state;
  },
  update(state, dt) {
    const f2 = (state.cfg.f1 * state.cfg.r1) / state.r2;
    state.a1 += dt * (state.cfg.f1 / 120);
    state.a2 += dt * (f2 / 120);
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const x1 = 220, x2 = 540, cy = 220;
    const rad1 = state.cfg.r1 * 3.2, rad2 = state.r2 * 3.2;
    // Belt lines
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x1, cy - rad1); ctx.lineTo(x2, cy - rad2); ctx.moveTo(x1, cy + rad1); ctx.lineTo(x2, cy + rad2); ctx.stroke();
    // Draw pulleys
    [[x1, rad1, state.a1, '#38bdf8', 'Polia 1 (' + state.cfg.r1 + 'cm)'], [x2, rad2, state.a2, '#2F9E41', 'Polia 2 (' + state.r2 + 'cm)']].forEach(([x, r, ang, col, lbl]) => {
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(x, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.stroke();
      for (let k = 0; k < 4; k++) { const a = ang + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.stroke(); }
      ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 13px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText(lbl, x, cy + Math.max(rad1, rad2) + 32);
    });
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // 1E0 Extra: Regra do Paralelogramo / Lei dos Cossenos (Ângulo 60° ou 120°)
  // =========================================================================
  {
    orderKey: '1E0_2',
    header: '(G~F1~1E0 Vetores - Regra do Paralelogramo (60° e 120°)~Média~Médio~5~60~Rebocadores no Porto (Paralelogramo)~Calcule a resultante de dois vetores formando 60° ou 120° usando a Lei dos Cossenos!~🚢~f1-vetores-paralelogramo~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Dois rebocadores puxam um navio formando um ângulo <strong>θ</strong> entre si. Calcule o <strong>módulo da força resultante (R)</strong> pela Regra do Paralelogramo (Lei dos Cossenos)!',
  hint: 'Lei dos Cossenos para soma de vetores: R² = A² + B² + 2·A·B·cos(θ). Dica especial: quando A = B e θ = 120° (cos 120° = −0,5), R = A! Para 60°, cos 60° = +0,5.',
  init(api) {
    const cfg = api.pick([
      { A: 30, B: 50, ang: 60,  cos: 0.5,  rAns: 70 }, // 900+2500+1500 = 4900 => 70
      { A: 50, B: 80, ang: 120, cos: -0.5, rAns: 70 }, // 2500+6400-4000 = 4900 => 70
      { A: 40, B: 40, ang: 120, cos: -0.5, rAns: 40 }, // 1600+1600-1600 = 1600 => 40
      { A: 60, B: 100, ang: 60, cos: 0.5,  rAns: 140 },// 3600+10000+6000 = 19600 => 140
      { A: 30, B: 80, ang: 120, cos: -0.5, rAns: 70 }  // 900+6400-2400 = 4900 => 70
    ]);
    const state = { api, cfg, errors: 0, done: false };
    api.setData([
      { label: 'Rebocador A', value: cfg.A + ' kN' },
      { label: 'Rebocador B', value: cfg.B + ' kN' },
      { label: 'Ângulo entre A e B', value: cfg.ang + '° (cos = ' + cfg.cos.toString().replace('.', ',') + ')' },
      { label: 'Lei dos Cossenos', value: 'R = √(A² + B² + 2·A·B·cosθ)' }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Força resultante R (em kN)</span></div><input type="number" id="pa-r" placeholder="Ex: 70"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-pa-ok">🚢 Validar Resultante</button></div>');
    document.getElementById('btn-pa-ok').onclick = () => {
      if (state.done) return;
      const v = Number(document.getElementById('pa-r').value);
      if (Math.abs(v - cfg.rAns) <= 0.5) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Perfeito!</strong> Resultante R = <strong>' + cfg.rAns + ' kN</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (R=' + cfg.rAns + ' kN)',
            summary: 'Você aplicou a Regra do Paralelogramo (θ = ' + cfg.ang + '°) encontrando <strong>R = ' + cfg.rAns + ' kN</strong>.',
            concept: 'Quando dois vetores formam um ângulo θ qualquer, a soma é a diagonal do paralelogramo: <code>R² = A² + B² + 2·A·B·cosθ</code>!'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ Revise: R² = ' + cfg.A + '² + ' + cfg.B + '² + 2·' + cfg.A + '·' + cfg.B + '·(' + cfg.cos + '), e tire a raiz quadrada!', 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#075985'; ctx.fillRect(0, 0, w, h);
    const ox = 250, oy = 250, sc = 2.1;
    const half = (state.cfg.ang / 2) * Math.PI / 180;
    const ax = Math.cos(-half) * state.cfg.A * sc, ay = Math.sin(-half) * state.cfg.A * sc;
    const bx = Math.cos(half) * state.cfg.B * sc, by = Math.sin(half) * state.cfg.B * sc;
    // Parallelogram dashed lines
    ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ox + ax, oy + ay); ctx.lineTo(ox + ax + bx, oy + ay + by); ctx.lineTo(ox + bx, oy + by); ctx.stroke(); ctx.restore();
    // Ship hull at origin
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.ellipse(ox - 20, oy, 42, 18, 0, 0, Math.PI * 2); ctx.fill();
    state.api.drawArrow(ctx, ox, oy, ox + ax, oy + ay, '#38bdf8', 'A=' + state.cfg.A);
    state.api.drawArrow(ctx, ox, oy, ox + bx, oy + by, '#fbbf24', 'B=' + state.cfg.B);
    state.api.drawArrow(ctx, ox, oy, ox + ax + bx, oy + ay + by, '#4ade80', 'R = ?');
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText('θ = ' + state.cfg.ang + '°', ox + 40, oy + 5);
  }
};`
  },

  // =========================================================================
  // 1E1 Extra: Lei de Hooke (Força Elástica F = k·x)
  // =========================================================================
  {
    orderKey: '1E1_2',
    header: '(G~F1~1E1 Forças - Lei de Hooke e Força Elástica~Fácil~Médio~4~40~Dinamômetro de Mola (Hooke)~Pendure a massa de teste para descobrir a constante k da mola (F = k·x) e acerte a massa que estica até a marca alvo!~🌀~f1-lei-hooke~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Uma mola de constante elástica <strong>k</strong> conhecida (ou medida com o peso de teste) deve ser esticada exatamente até a linha verde <strong>x_alvo</strong>. Escolha a <strong>massa (kg)</strong> correta para pendurar!',
  hint: 'Na mola em equilíbrio vertical, a Força Elástica iguala o Peso: k · x = m · g ⇒ m = (k · x) / g (lembre de converter x de cm para metros!).',
  init(api) {
    const cfg = api.pick([
      { k: 200, xTargetCm: 25, mAns: 5 },  // 200 * 0.25 / 10 = 5 kg
      { k: 250, xTargetCm: 20, mAns: 5 },  // 250 * 0.20 / 10 = 5 kg
      { k: 300, xTargetCm: 30, mAns: 9 },  // 300 * 0.30 / 10 = 9 kg
      { k: 400, xTargetCm: 15, mAns: 6 },  // 400 * 0.15 / 10 = 6 kg
      { k: 200, xTargetCm: 35, mAns: 7 }   // 200 * 0.35 / 10 = 7 kg
    ]);
    const state = { api, cfg, m: 2, curXCm: 10, tries: 0, done: false };
    api.setData([
      { label: 'Constante elástica (k)', value: cfg.k + ' N/m' },
      { label: 'Deformação alvo (x)', value: cfg.xTargetCm + ' cm (' + (cfg.xTargetCm / 100).toFixed(2).replace('.', ',') + ' m)' },
      { label: 'Lei de Hooke', value: 'F_el = k · x = m · g (g = 10 m/s²)', full: true }
    ]);
    api.setStats(['Massa: 2,0 kg', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Massa pendurada (m)</span><span class="val" id="hk-m">2,0 kg</span></div><input type="range" id="hk-sl" min="1" max="12" step="0.5" value="2"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-hk-ok">🌀 Validar Equilíbrio na Marca</button></div>');
    document.getElementById('hk-sl').oninput = e => { state.m = parseFloat(e.target.value); document.getElementById('hk-m').textContent = state.m.toFixed(1).replace('.', ',') + ' kg'; api.setStats(['Massa: ' + state.m.toFixed(1) + ' kg', 'Tent: ' + state.tries]); };
    document.getElementById('btn-hk-ok').onclick = () => {
      if (state.done) return;
      state.tries++;
      const xCm = ((state.m * 10) / cfg.k) * 100;
      if (Math.abs(xCm - cfg.xTargetCm) <= 0.8) {
        state.done = true; api.sound.success();
        const pct = Math.max(45, 100 - (state.tries - 1) * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Na linha exata!</strong> x = ' + xCm.toFixed(1) + ' cm com m = ' + state.m + ' kg!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'm=' + state.m + ' kg, ' + state.tries + ' tent.',
            summary: 'Com <strong>' + state.m + ' kg</strong> (P = ' + (state.m * 10) + ' N), a mola esticou exatamente <strong>' + cfg.xTargetCm + ' cm</strong>!',
            concept: 'Pela Lei de Hooke (<code>F = k·x</code>), a deformação elástica da mola é diretamente proporcional à força aplicada.'
          });
        }, 700);
      } else {
        api.sound.error();
        api.setFeedback('❌ Com ' + state.m + ' kg, a mola esticou <strong>' + xCm.toFixed(1).replace('.', ',') + ' cm</strong> (alvo: ' + cfg.xTargetCm + ' cm).', 'warn');
      }
    };
    return state;
  },
  update(state, dt) {
    const targetCm = ((state.m * 10) / state.cfg.k) * 100;
    state.curXCm += (targetCm - state.curXCm) * Math.min(1, dt * 8);
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#475569'; ctx.fillRect(280, 30, 200, 16);
    const y0 = 140, pxPerCm = 4.6;
    const yCur = y0 + state.curXCm * pxPerCm, yTgt = y0 + state.cfg.xTargetCm * pxPerCm;
    // Reference 0 cm and Target line
    ctx.save(); ctx.setLineDash([5, 5]);
    ctx.strokeStyle = '#94a3b8'; ctx.beginPath(); ctx.moveTo(220, y0); ctx.lineTo(540, y0); ctx.stroke();
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(220, yTgt); ctx.lineTo(540, yTgt); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('x = 0 cm (relaxada)', 550, y0 + 4);
    ctx.fillStyle = '#4ade80'; ctx.fillText('ALVO: x = ' + state.cfg.xTargetCm + ' cm', 550, yTgt + 4);
    // Spring zigzag from y=46 to yCur
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(380, 46);
    const coils = 12;
    for (let i = 1; i <= coils; i++) {
      const yy = 46 + (i / coils) * (yCur - 46);
      const xx = i === coils ? 380 : 380 + (i % 2 === 0 ? -20 : 20);
      ctx.lineTo(xx, yy);
    }
    ctx.stroke();
    // Hanging weight
    ctx.fillStyle = '#f59e0b'; ctx.fillRect(352, yCur, 56, 48);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 14px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText(state.m + ' kg', 380, yCur + 29); ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // 1E3 Extra: Força Centrípeta em Curvas (Velocidade Máxima Sem Derrapar)
  // =========================================================================
  {
    orderKey: '1E3_2',
    header: '(G~F1~1E3 Leis de Newton - Força Centrípeta na Curva~Difícil~Médio~5~70~Curva no Limite (F_cp)~Calcule a velocidade máxima segura na curva (F_cp = f_at ⇒ v = √(μ·g·R)) sem o carro derrapar!~🏎️~f1-newton-curva~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um carro contorna uma curva plana de raio <strong>R</strong> e coeficiente de atrito <strong>μ</strong>. Ajuste a <em>maior velocidade segura</em> (em m/s) para fazer a curva sem derrapar!',
  hint: 'Na curva plana, o atrito lateral fornece a força centrípeta: m·v²/R = μ·m·g ⇒ v_máx = √(μ · g · R)!',
  init(api) {
    const cfg = api.pick([
      { R: 50,  mu: 0.8, vMax: 20 }, // sqrt(0.8*10*50) = sqrt(400) = 20 m/s
      { R: 90,  mu: 0.4, vMax: 19 }, // clean exact: R=45, mu=0.5 => 15
      { R: 45,  mu: 0.5, vMax: 15 },
      { R: 80,  mu: 0.5, vMax: 20 },
      { R: 125, mu: 0.5, vMax: 25 },
      { R: 32,  mu: 0.8, vMax: 16 }
    ].filter(c => Math.abs(Math.sqrt(c.mu * 10 * c.R) - c.vMax) < 0.1));
    const state = { api, cfg, vCar: 10, ang: 0, skidded: false, running: false, tries: 0, done: false };
    api.setData([
      { label: 'Raio da curva (R)', value: cfg.R + ' m' },
      { label: 'Coef. de atrito pneus (μ)', value: cfg.mu.toString().replace('.', ',') },
      { label: 'Gravidade (g)', value: '10 m/s²' },
      { label: 'Condição limite', value: 'm·v² / R ≤ μ·m·g' }
    ]);
    api.setStats(['v = 10 m/s', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Velocidade na curva (v)</span><span class="val" id="cv-v">10 m/s</span></div><input type="range" id="cv-sl" min="6" max="32" step="1" value="10"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-cv-go">🏎️ Entrar na Curva!</button></div>');
    document.getElementById('cv-sl').oninput = e => { state.vCar = Number(e.target.value); document.getElementById('cv-v').textContent = state.vCar + ' m/s'; state.skidded = false; state.ang = 0; };
    document.getElementById('btn-cv-go').onclick = () => {
      if (state.running || state.done) return;
      state.tries++; state.ang = 0; state.skidded = false; state.running = true; api.sound.pump();
    };
    state.onFinish = () => {
      state.running = false;
      if (state.vCar > cfg.vMax) {
        state.skidded = true; api.sound.pop();
        api.setFeedback('💥 <strong>DERRAPOU PELA TANGENTE!</strong> A ' + state.vCar + ' m/s a força centrípeta necessária superou o atrito máximo (v_máx = ' + cfg.vMax + ' m/s). Reduza a velocidade!', 'danger');
      } else {
        state.done = true; api.sound.success();
        const diff = cfg.vMax - state.vCar;
        const pct = Math.max(40, Math.round(100 - diff * 5 - (state.tries - 1) * 14)), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🏁 <strong>Curva perfeita!</strong> v = ' + state.vCar + ' m/s (limite máximo: ' + cfg.vMax + ' m/s)!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'v=' + state.vCar + ' m/s (máx: ' + cfg.vMax + '), ' + state.tries + ' tent.',
            summary: 'Você fez a curva a <strong>' + state.vCar + ' m/s</strong> (máximo seguro: ' + cfg.vMax + ' m/s) em ' + state.tries + ' tentativa(s).',
            concept: 'Em curvas planas, o atrito lateral é a força centrípeta: <code>v_máx = √(μ·g·R)</code>. Sem atrito suficiente, pela 1ª Lei (inércia) o carro sai pela tangente!'
          });
        }, 700);
      }
      api.setStats(['v = ' + state.vCar + ' m/s', 'Tentativas: ' + state.tries]);
    };
    return state;
  },
  update(state, dt) {
    if (!state.running) return;
    state.ang += dt * 2.2;
    if (state.ang >= Math.PI) { state.ang = Math.PI; state.onFinish(); }
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#14532d'; ctx.fillRect(0, 0, w, h);
    const cx = 380, cy = 290, rPx = 155;
    // Semi-circular road
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 62; ctx.beginPath(); ctx.arc(cx, cy, rPx, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.arc(cx, cy, rPx, Math.PI, 0); ctx.stroke(); ctx.setLineDash([]);
    const a = Math.PI - state.ang;
    let px = cx + Math.cos(a) * rPx, py = cy - Math.sin(a) * rPx;
    if (state.skidded) { px += 55; py -= 55; }
    ctx.fillStyle = state.skidded ? '#ef4444' : '#38bdf8';
    ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.fill();
    if (!state.skidded) state.api.drawArrow(ctx, px, py, px + (cx - px) * 0.35, py + (cy - py) * 0.35, '#4ade80', 'F_cp = f_at');
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText('R = ' + state.cfg.R + ' m  |  μ = ' + state.cfg.mu, 28, 38);
  }
};`
  },

  // =========================================================================
  // 1F1 Extra: Centro de Massa (x_CM = Σ(m_i · x_i) / Σm_i)
  // =========================================================================
  {
    orderKey: '1F1_1',
    header: '(G~F1~1F1 Estática - Centro de Massa~Média~Médio~4~50~Equilibrista do Centro de Massa~Calcule o ponto exato do Centro de Massa (x_CM) de uma haste com pesos para equilibrá-la sobre um único pino!~🎯~f1-centro-massa~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Uma barra leve carrega duas massas <strong>m₁</strong> (em x₁) e <strong>m₂</strong> (em x₂). Posicione o pino exatamente no <strong>Centro de Massa (x_CM)</strong> para equilibrar o conjunto!',
  hint: 'Centro de Massa: x_CM = (m₁·x₁ + m₂·x₂) / (m₁ + m₂). O CM fica sempre mais próximo da massa maior!',
  init(api) {
    const cfg = api.pick([
      { m1: 2, x1: 1, m2: 6, x2: 5, xAns: 4.0 },  // (2+30)/8 = 4
      { m1: 3, x1: 2, m2: 1, x2: 6, xAns: 3.0 },  // (6+6)/4 = 3
      { m1: 4, x1: 1, m2: 4, x2: 7, xAns: 4.0 },  // (4+28)/8 = 4
      { m1: 6, x1: 2, m2: 2, x2: 6, xAns: 3.0 },  // (12+12)/8 = 3
      { m1: 2, x1: 0, m2: 3, x2: 5, xAns: 3.0 }   // (0+15)/5 = 3
    ]);
    const state = { api, cfg, pinX: 2.0, tries: 0, done: false };
    api.setData([
      { label: 'Massa 1', value: cfg.m1 + ' kg em x₁ = ' + cfg.x1 + ' m' },
      { label: 'Massa 2', value: cfg.m2 + ' kg em x₂ = ' + cfg.x2 + ' m' },
      { label: 'Fórmula do CM', value: 'x_CM = (m₁·x₁ + m₂·x₂) / (m₁ + m₂)', full: true }
    ]);
    api.setStats(['Pino em: 2,0 m', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Posição do pino de apoio (x)</span><span class="val" id="cm-x">2,0 m</span></div><input type="range" id="cm-sl" min="0" max="7" step="0.5" value="2"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-cm-ok">⚖️ Apoiar Barra no Pino</button></div>');
    document.getElementById('cm-sl').oninput = e => { state.pinX = parseFloat(e.target.value); document.getElementById('cm-x').textContent = state.pinX.toFixed(1).replace('.', ',') + ' m'; api.setStats(['Pino: ' + state.pinX.toFixed(1) + ' m', 'Tent: ' + state.tries]); };
    document.getElementById('btn-cm-ok').onclick = () => {
      if (state.done) return;
      state.tries++;
      if (Math.abs(state.pinX - cfg.xAns) <= 0.1) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 16), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Equilibrado no Centro de Massa!</strong> x_CM = <strong>' + cfg.xAns.toFixed(1).replace('.', ',') + ' m</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'x_CM=' + cfg.xAns + ' m, ' + state.tries + ' tent.',
            summary: 'Você encontrou o centro de massa em <strong>' + cfg.xAns.toFixed(1).replace('.', ',') + ' m</strong> (' + state.tries + ' tentativa(s)).',
            concept: 'O Centro de Massa (<code>x_CM = Σm_i·x_i / Σm_i</code>) é o ponto onde toda a massa do corpo pode ser considerada concentrada para fins de equilíbrio!'
          });
        }, 700);
      } else {
        api.sound.error();
        api.setFeedback('❌ Tombou! O Centro de Massa fica mais para a ' + (state.pinX < cfg.xAns ? 'DIREITA' : 'ESQUERDA') + '.', 'warn');
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const toX = m => 100 + m * 80, barY = 230;
    // Bar
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(80, barY - 6, 600, 12);
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center';
    for (let m = 0; m <= 7; m++) { ctx.fillRect(toX(m), barY - 6, 2, 16); ctx.fillText(m + ' m', toX(m), barY + 26); }
    // Masses
    [[state.cfg.x1, state.cfg.m1, '#38bdf8'], [state.cfg.x2, state.cfg.m2, '#fbbf24']].forEach(([xm, mm, col]) => {
      const r = 16 + mm * 3;
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(toX(xm), barY - r - 6, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.fillText(mm + 'kg', toX(xm), barY - r - 2);
    });
    // Support pin
    const px = toX(state.pinX);
    ctx.fillStyle = '#2F9E41'; ctx.beginPath(); ctx.moveTo(px, barY + 6); ctx.lineTo(px - 18, 340); ctx.lineTo(px + 18, 340); ctx.closePath(); ctx.fill();
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // 1G2/1G3 Extra: Energia Potencial Elástica + Dissipação por Atrito
  // =========================================================================
  {
    orderKey: '1G3_2',
    header: '(G~F1~1G3 Energia - Potencial Elástica e Atrito~Difícil~Médio~6~80~Lançador de Mola (Energia + Atrito)~Comprima a mola (E_el = ½·k·x²) na medida exata para o bloco deslizar sobre a pista com atrito e parar no alvo!~🎯~f1-energia-elastica-atrito~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Uma mola (constante <strong>k</strong>) dispara um bloco de massa <strong>m</strong> sobre uma pista com atrito <strong>μ</strong>. Calcule a compressão <strong>x</strong> exata para o bloco parar exatamente sobre a bandeira a distância <strong>d</strong>!',
  hint: 'Toda energia elástica da mola é dissipada pelo trabalho do atrito: ½·k·x² = μ·m·g·d ⇒ x = √(2·μ·m·g·d / k)!',
  init(api) {
    const cfg = api.pick([
      { k: 200, m: 2, mu: 0.5, dTarget: 4, xAns: 0.63 }, // clean exact below!
      { k: 400, m: 2, mu: 0.5, dTarget: 5, xAns: 0.5 }
    ].filter(c => Math.abs(Math.sqrt(2 * c.mu * c.m * 10 * c.dTarget / c.k) - c.xAns) < 0.01).concat([
      { k: 500, m: 2, mu: 0.5, dTarget: 4,  xAns: 0.4 }, // 2*0.5*20*4 / 500 = 80/500 = 0.16 => sqrt = 0.4 m
      { k: 200, m: 2, mu: 0.4, dTarget: 4.5, xAns: 0.6 }, // 2*0.4*20*4.5 / 200 = 72/200 = 0.36 => 0.6 m
      { k: 400, m: 4, mu: 0.5, dTarget: 4.5, xAns: 0.6 }, // 180/400 = wait 2*0.5*40*4.5 = 180 -> /500 = 0.36!
      { k: 800, m: 4, mu: 0.5, dTarget: 5,   xAns: 0.5 }  // 2*0.5*40*5 / 800 = 200/800 = 0.25 => 0.5 m
    ]).filter(c => Math.abs(Math.sqrt(2 * c.mu * c.m * 10 * c.dTarget / c.k) - c.xAns) < 0.01));
    const state = { api, cfg, xComp: 0.2, blockD: 0, running: false, tries: 0, done: false };
    api.setData([
      { label: 'Constante da mola (k)', value: cfg.k + ' N/m' },
      { label: 'Bloco e atrito', value: 'm = ' + cfg.m + ' kg | μ = ' + cfg.mu.toString().replace('.', ',') },
      { label: 'Distância do alvo (d)', value: cfg.dTarget.toString().replace('.', ',') + ' m' },
      { label: 'Balanço energético', value: '½·k·x² = μ·m·g·d' }
    ]);
    api.setStats(['x = 0,20 m', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Compressão da mola (x)</span><span class="val" id="el-x">0,20 m</span></div><input type="range" id="el-sl" min="0.1" max="0.9" step="0.05" value="0.2"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-el-fire">🚀 Soltar Mola!</button></div>');
    document.getElementById('el-sl').oninput = e => { state.xComp = parseFloat(e.target.value); document.getElementById('el-x').textContent = state.xComp.toFixed(2).replace('.', ',') + ' m'; if (!state.running) state.blockD = 0; };
    document.getElementById('btn-el-fire').onclick = () => {
      if (state.running || state.done) return;
      state.tries++; state.blockD = 0;
      state.dMax = (0.5 * cfg.k * state.xComp * state.xComp) / (cfg.mu * cfg.m * 10);
      state.running = true; api.sound.pump();
    };
    state.onStop = () => {
      state.running = false;
      if (Math.abs(state.dMax - cfg.dTarget) <= 0.35) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 15), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎯 <strong>NA BANDEIRA!</strong> Com x = ' + state.xComp.toFixed(2).replace('.', ',') + ' m o bloco parou em ' + state.dMax.toFixed(2).replace('.', ',') + ' m!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'x=' + state.xComp.toFixed(2) + ' m, ' + state.tries + ' tent.',
            summary: 'Você converteu energia potencial elástica em trabalho do atrito com <strong>x = ' + state.xComp.toFixed(2).replace('.', ',') + ' m</strong>.',
            concept: 'Em sistemas dissipativos, a variação de energia mecânica é igual ao trabalho das forças não-conservativas: <code>½kx² = μ·m·g·d</code>!'
          });
        }, 700);
      } else {
        api.sound.error();
        api.setFeedback('❌ Parou em <strong>' + state.dMax.toFixed(2).replace('.', ',') + ' m</strong> (alvo: ' + cfg.dTarget + ' m).', 'warn');
      }
      api.setStats(['x = ' + state.xComp.toFixed(2) + ' m', 'Parou: ' + state.dMax.toFixed(1) + ' m', 'Tent: ' + state.tries]);
    };
    return state;
  },
  update(state, dt) {
    if (!state.running) return;
    state.blockD += dt * 4.5;
    if (state.blockD >= state.dMax) { state.blockD = state.dMax; state.onStop(); }
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#334155'; ctx.fillRect(40, 290, 680, 60);
    ctx.fillStyle = '#64748b'; ctx.fillRect(40, 210, 22, 80);
    const startX = 160, pxPerM = 75;
    // Target flag
    const fx = startX + state.cfg.dTarget * pxPerM;
    ctx.fillStyle = '#2F9E41'; ctx.fillRect(fx - 20, 286, 40, 8);
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText('ALVO ' + state.cfg.dTarget + ' m', fx - 28, 372);
    // Spring
    const spEnd = state.running || state.done ? startX : (startX - state.xComp * 90);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(62, 260);
    for (let i = 1; i <= 10; i++) ctx.lineTo(62 + (i / 10) * (spEnd - 62), 260 + (i % 2 === 0 ? -14 : 14));
    ctx.stroke();
    // Block
    const bx = Math.min(680, (state.running || state.done ? startX + state.blockD * pxPerM : spEnd));
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(bx, 236, 46, 54);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText(state.cfg.m + 'kg', bx + 8, 268);
  }
};`
  },

  // =========================================================================
  // 1G4 Extra: Potência Instantânea (P = F · v)
  // =========================================================================
  {
    orderKey: '1G4_2',
    header: '(G~F1~1G4 Potência - Potência Instantânea P = F·v~Fácil~Médio~4~40~Dinamômetro Automotivo (P = F·v)~Ajuste a força de tração do motor para manter a velocidade constante na estrada sob resistência do ar!~🚘~f1-potencia-instantanea~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um carro viaja em velocidade constante <strong>v</strong> vencendo uma força de resistência do ar <strong>F_ar</strong>. Calcule a <strong>potência instantânea (P = F · v)</strong> do motor em <strong>kW</strong>!',
  hint: 'Em velocidade constante (MRU), a força do motor iguala a resistência do ar (F = F_ar). Converta v para m/s (÷ 3,6), multiplique P = F · v (Watts) e divida por 1000 para kW!',
  init(api) {
    const cfg = api.pick([
      { vKmh: 72,  vMs: 20, F: 1500, pKw: 30 },
      { vKmh: 108, vMs: 30, F: 2000, pKw: 60 },
      { vKmh: 90,  vMs: 25, F: 1200, pKw: 30 },
      { vKmh: 108, vMs: 30, F: 1500, pKw: 45 },
      { vKmh: 72,  vMs: 20, F: 2500, pKw: 50 }
    ]);
    const state = { api, cfg, roadOffset: 0, errors: 0, done: false };
    api.setData([
      { label: 'Velocidade constante (v)', value: cfg.vKmh + ' km/h' },
      { label: 'Resistência do ar (F_ar)', value: cfg.F + ' N' },
      { label: 'Potência instantânea', value: 'P = F · v (com v em m/s)', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Potência desenvolvida pelo motor (kW)</span></div><input type="number" id="pi-kw" placeholder="Ex: 30"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-pi-ok">🚘 Validar Potência</button></div>');
    document.getElementById('btn-pi-ok').onclick = () => {
      if (state.done) return;
      const v = Number(document.getElementById('pi-kw').value);
      if (Math.abs(v - cfg.pKw) <= 0.5) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Perfeito!</strong> v = ' + cfg.vMs + ' m/s → P = ' + cfg.F + ' × ' + cfg.vMs + ' = <strong>' + cfg.pKw + ' kW</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (P=' + cfg.pKw + ' kW)',
            summary: 'Com v = ' + cfg.vMs + ' m/s e F = ' + cfg.F + ' N, a potência instantânea é <strong>' + cfg.pKw + ' kW</strong>.',
            concept: 'Substituindo <code>τ = F·ΔS</code> em <code>P = τ/Δt</code>, obtemos a potência instantânea: <code>P = F · v</code>!'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ Revise: converta ' + cfg.vKmh + ' km/h para m/s (÷ 3,6), multiplique por ' + cfg.F + ' N e divida por 1000!', 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { state.roadOffset = (state.roadOffset + dt * 260) % 60; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, 290, w, 90);
    ctx.fillStyle = '#fbbf24';
    for (let x = -state.roadOffset; x < w; x += 60) ctx.fillRect(x, 332, 30, 6);
    // Car
    ctx.fillStyle = '#2F9E41'; ctx.beginPath(); ctx.roundRect(280, 240, 200, 42, 10); ctx.fill();
    ctx.fillStyle = '#166534'; ctx.fillRect(320, 208, 110, 34);
    [325, 435].forEach(wx => { ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(wx, 286, 18, 0, Math.PI * 2); ctx.fill(); });
    state.api.drawArrow(ctx, 485, 260, 610, 260, '#4ade80', 'F_motor = ' + state.cfg.F + ' N');
    state.api.drawArrow(ctx, 275, 260, 150, 260, '#f87171', 'F_ar = ' + state.cfg.F + ' N');
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 20px Segoe UI'; ctx.fillText('v = ' + state.cfg.vKmh + ' km/h (constante)', 255, 130);
  }
};`
  },

  // =========================================================================
  // 1H1 Extra: Pressão Hidrostática & Tubo em U (Líquidos Imiscíveis)
  // =========================================================================
  {
    orderKey: '1H1_0',
    header: '(G~F1~1H1 Hidrostática - Tubo em U e Pressão Hidrostática~Média~Médio~5~60~Tubo em U (Líquidos Imiscíveis)~Use a igualdade de pressões na mesma horizontal (ρ₁·h₁ = ρ₂·h₂) para descobrir a densidade desconhecida do óleo!~🧪~f1-tubo-em-u~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um tubo em U contém água (<strong>ρ_água = 1,00 g/cm³</strong>) e um óleo desconhecido imiscível. Medindo as alturas <strong>h_água</strong> e <strong>h_óleo</strong> acima da linha de separação, descubra a <strong>densidade do óleo</strong>!',
  hint: 'Pontos no mesmo líquido na mesma altura têm a mesma pressão: ρ_água · g · h_água = ρ_óleo · g · h_óleo ⇒ ρ_óleo = ρ_água · (h_água / h_óleo)!',
  init(api) {
    const cfg = api.pick([
      { hW: 16, hO: 20, rhoAns: 0.80 },
      { hW: 15, hO: 20, rhoAns: 0.75 },
      { hW: 18, hO: 20, rhoAns: 0.90 },
      { hW: 14, hO: 20, rhoAns: 0.70 },
      { hW: 17, hO: 20, rhoAns: 0.85 }
    ]);
    const state = { api, cfg, errors: 0, done: false };
    api.setData([
      { label: 'Densidade da água', value: '1,00 g/cm³' },
      { label: 'Coluna de água (h_água)', value: cfg.hW + ' cm' },
      { label: 'Coluna de óleo (h_óleo)', value: cfg.hO + ' cm' },
      { label: 'Teorema de Stevin', value: 'ρ₁ · h₁ = ρ₂ · h₂' }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Densidade do óleo (em g/cm³, ex: 0,80)</span></div><input type="number" id="tu-r" step="0.01" placeholder="Ex: 0.80"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-tu-ok">🧪 Conferir Densidade</button></div>');
    document.getElementById('btn-tu-ok').onclick = () => {
      if (state.done) return;
      const v = parseFloat(String(document.getElementById('tu-r').value).replace(',', '.'));
      if (Math.abs(v - cfg.rhoAns) <= 0.015) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Correto!</strong> ρ_óleo = 1,00 × (' + cfg.hW + ' / ' + cfg.hO + ') = <strong>' + cfg.rhoAns.toFixed(2).replace('.', ',') + ' g/cm³</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (ρ=' + cfg.rhoAns.toFixed(2) + ' g/cm³)',
            summary: 'Você determinou a densidade do óleo (<strong>' + cfg.rhoAns.toFixed(2).replace('.', ',') + ' g/cm³</strong>) pelo equilíbrio hidrostático no tubo em U.',
            concept: 'A pressão hidrostática (<code>p = ρ·g·h</code>) depende apenas da profundidade e da densidade! Por isso o líquido menos denso fica com coluna mais alta.'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ Revise: ρ_óleo = 1,00 × h_água / h_óleo = ' + cfg.hW + ' / ' + cfg.hO + '.', 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const xL = 260, xR = 500, botY = 360, sepY = 270, pxPerCm = 8.5;
    const oilTop = sepY - state.cfg.hO * pxPerCm, waterTop = sepY - state.cfg.hW * pxPerCm;
    // Outer U-tube
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 44; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(xL, 65); ctx.lineTo(xL, botY); ctx.lineTo(xR, botY); ctx.lineTo(xR, 65); ctx.stroke();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 34; ctx.stroke();
    // Water (bottom + right arm up to waterTop)
    ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 34;
    ctx.beginPath(); ctx.moveTo(xL, sepY); ctx.lineTo(xL, botY); ctx.lineTo(xR, botY); ctx.lineTo(xR, waterTop); ctx.stroke();
    // Oil (left arm from oilTop to sepY)
    ctx.strokeStyle = '#eab308'; ctx.lineWidth = 34;
    ctx.beginPath(); ctx.moveTo(xL, oilTop); ctx.lineTo(xL, sepY); ctx.stroke();
    // Reference separation line
    ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = '#f87171'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(180, sepY); ctx.lineTo(580, sepY); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText('Óleo: h = ' + state.cfg.hO + ' cm', 85, (oilTop + sepY) / 2);
    ctx.fillStyle = '#38bdf8'; ctx.fillText('Água: h = ' + state.cfg.hW + ' cm', 540, (waterTop + sepY) / 2);
    ctx.fillStyle = '#fca5a5'; ctx.font = '12px Segoe UI'; ctx.fillText('Mesma pressão (linha de referência)', 285, sepY + 18);
  }
};`
  }
];
