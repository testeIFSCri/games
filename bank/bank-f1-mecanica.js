/* LabFísica IFSC — Banco F1 Mecânica (Aulas 1B1 a 1G4 — Jogos #1 a #16) */
window.LABFISICA_BANK_F1 = [
  // =========================================================================
  // #1 — 1B1: Grandezas Físicas (SI, Prefixos & Conversão de Unidades)
  // =========================================================================
  {
    num: 1,
    header: '(G~F1~1B1 Grandezas Físicas - Conversão de Unidades~Fácil~Médio~4~40~Painel de Telemetria SI~Converta velocidades, massas e prefixos métricos para o Sistema Internacional e libere o lançamento do foguete.~🚀~f1-grandezas-si~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Calibre os <strong>4 sensores</strong> do foguete convertendo cada medida para a unidade pedida!',
  hint: 'Lembre-se: km/h ÷ 3,6 = m/s | m/s × 3,6 = km/h | 1 km = 1000 m | 1 kg = 1000 g | 1 kW = 1000 W | 1 min = 60 s.',
  init(api) {
    const r1 = api.pick([
      { q: 'Velocidade de decolagem: <strong>72 km/h</strong> → converta para <strong>m/s</strong>', val: '72 km/h', unit: 'm/s', ans: 20 },
      { q: 'Velocidade de cruzeiro: <strong>108 km/h</strong> → converta para <strong>m/s</strong>', val: '108 km/h', unit: 'm/s', ans: 30 },
      { q: 'Vento lateral: <strong>54 km/h</strong> → converta para <strong>m/s</strong>', val: '54 km/h', unit: 'm/s', ans: 15 },
      { q: 'Sonda em órbita: <strong>25 m/s</strong> → converta para <strong>km/h</strong>', val: '25 m/s', unit: 'km/h', ans: 90 }
    ]);
    const r2 = api.pick([
      { q: 'Altitude alvo: <strong>2,5 km</strong> → converta para <strong>metros (m)</strong>', val: '2,5 km', unit: 'm', ans: 2500 },
      { q: 'Espessura da fuselagem: <strong>450 mm</strong> → converta para <strong>cm</strong>', val: '450 mm', unit: 'cm', ans: 45 },
      { q: 'Distância da pista: <strong>1,8 km</strong> → converta para <strong>metros (m)</strong>', val: '1,8 km', unit: 'm', ans: 1800 }
    ]);
    const r3 = api.pick([
      { q: 'Massa do satélite: <strong>3.500 g</strong> → converta para <strong>kg</strong>', val: '3.500 g', unit: 'kg', ans: 3.5 },
      { q: 'Carga útil: <strong>2,4 t</strong> (toneladas) → converta para <strong>kg</strong>', val: '2,4 t', unit: 'kg', ans: 2400 },
      { q: 'Combustível auxiliar: <strong>4.200 g</strong> → converta para <strong>kg</strong>', val: '4.200 g', unit: 'kg', ans: 4.2 }
    ]);
    const r4 = api.pick([
      { q: 'Tempo de queima: <strong>3,5 min</strong> → converta para <strong>segundos (s)</strong>', val: '3,5 min', unit: 's', ans: 210 },
      { q: 'Potência do painel solar: <strong>1,5 kW</strong> → converta para <strong>Watts (W)</strong>', val: '1,5 kW', unit: 'W', ans: 1500 },
      { q: 'Tempo de transmissão: <strong>2,5 min</strong> → converta para <strong>segundos (s)</strong>', val: '2,5 min', unit: 's', ans: 150 }
    ]);
    const state = { api, rounds: [r1, r2, r3, r4], idx: 0, errors: 0, rocketY: 315, launched: false, done: false };
    function renderRound() {
      const r = state.rounds[state.idx];
      api.setStats(['Sensor ' + (state.idx + 1) + '/4', 'Erros: ' + state.errors]);
      api.setData([
        { label: 'Leitura original', value: r.val },
        { label: 'Unidade exigida', value: r.unit },
        { label: 'Conversão', value: r.q, full: true }
      ]);
      api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Valor convertido (' + r.unit + ')</span></div><input type="number" id="si-inp" step="any" placeholder="Digite o valor..."></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-si-ok">✅ Calibrar Sensor</button></div>');
      const inp = document.getElementById('si-inp');
      const submit = () => {
        if (state.done) return;
        const v = parseFloat(String(inp.value).replace(',', '.'));
        if (isNaN(v)) return;
        if (Math.abs(v - r.ans) <= Math.max(0.05, Math.abs(r.ans) * 0.01)) {
          api.sound.success(); state.idx++;
          if (state.idx >= state.rounds.length) {
            state.launched = true; state.done = true;
            const pct = Math.max(35, 100 - state.errors * 15);
            const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
            api.setFeedback('🚀 <strong>DECOLAGEM AUTORIZADA!</strong> Todos os 4 sensores calibrados no SI!', 'success');
            setTimeout(() => {
              api.complete({
                percent: pct, stars, details: state.errors + ' erro(s) em 4 conversões SI',
                summary: 'Você calibrou os 4 sensores do foguete com <strong>' + state.errors + ' erro(s)</strong>.',
                concept: 'Padronizar medidas no Sistema Internacional (m, kg, s) evita falhas graves de engenharia — lembre-se do fator <code>3,6</code> entre km/h e m/s e dos prefixos k (10³), c (10⁻²) e m (10⁻³).'
              });
            }, 950);
          } else {
            api.setFeedback('✅ Sensor calibrado (' + r.val + ' = ' + r.ans + ' ' + r.unit + ')! Próximo sensor...', 'success');
            renderRound();
          }
        } else {
          state.errors++; api.sound.error();
          api.setFeedback('❌ ' + v + ' ' + r.unit + ' não confere. Revise o fator de conversão e tente de novo!', 'danger');
          api.setStats(['Sensor ' + (state.idx + 1) + '/4', 'Erros: ' + state.errors]);
        }
      };
      document.getElementById('btn-si-ok').onclick = submit;
      inp.onkeydown = e => { if (e.key === 'Enter') submit(); };
      inp.focus();
    }
    renderRound();
    return state;
  },
  update(state, dt) { if (state.launched && state.rocketY > -60) state.rocketY -= dt * 240; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Stars
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 35; i++) ctx.fillRect((i * 97) % w, (i * 53) % 320, 2, 2);
    // Launchpad
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 380, w, 60);
    ctx.fillStyle = '#475569'; ctx.fillRect(320, 365, 120, 15);
    // Sensor progress lights
    for (let i = 0; i < 4; i++) {
      const done = i < state.idx;
      ctx.fillStyle = done ? '#2F9E41' : '#334155';
      ctx.beginPath(); ctx.roundRect(70 + i * 165, 30, 130, 36, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText((done ? '✅ ' : '⏳ ') + 'Sensor ' + (i + 1), 135 + i * 165, 53);
    }
    ctx.textAlign = 'left';
    // Rocket
    const rx = 380, ry = state.rocketY;
    if (state.launched) {
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.moveTo(rx - 18, ry + 50); ctx.lineTo(rx, ry + 115 + Math.random() * 25); ctx.lineTo(rx + 18, ry + 50); ctx.fill();
    }
    ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.roundRect(rx - 24, ry - 45, 48, 95, 10); ctx.fill();
    ctx.fillStyle = '#CD191E'; ctx.beginPath(); ctx.moveTo(rx - 24, ry - 45); ctx.lineTo(rx, ry - 88); ctx.lineTo(rx + 24, ry - 45); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2F9E41'; ctx.beginPath(); ctx.moveTo(rx - 24, ry + 15); ctx.lineTo(rx - 44, ry + 52); ctx.lineTo(rx - 24, ry + 50); ctx.fill();
    ctx.beginPath(); ctx.moveTo(rx + 24, ry + 15); ctx.lineTo(rx + 44, ry + 52); ctx.lineTo(rx + 24, ry + 50); ctx.fill();
    ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(rx, ry - 12, 12, 0, Math.PI * 2); ctx.fill();
  }
};`
  },

  // =========================================================================
  // #2 — 1D1: Definições Cinemáticas (Referencial, ΔS e Distância Percorrida)
  // =========================================================================
  {
    num: 2,
    header: '(G~F1~1D1 Definições Cinemáticas - Referencial e ΔS~Bem Fácil~Médio~3~30~Viagem na Rodovia (ΔS vs d)~Observe o trajeto com ida e volta na rodovia e diferencie variação de posição (ΔS) de distância percorrida.~🛣️~f1-cinematica-deltas~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Observe o carro indo de A → B → C na rodovia e calcule a <strong>variação de posição (ΔS)</strong> e a <strong>distância total percorrida (d)</strong>!',
  hint: 'ΔS = S_final − S_inicial (pode ser negativo se voltar!). Já a distância percorrida d soma todos os trechos percorridos em módulo.',
  init(api) {
    const cfg = api.pick([
      { sA: 10, sB: 70, sC: 30, dS: 20, dist: 100 },
      { sA: 20, sB: 90, sC: 50, dS: 30, dist: 110 },
      { sA: 40, sB: 100, sC: 20, dS: -20, dist: 140 },
      { sA: 15, sB: 65, sC: 5, dS: -10, dist: 110 },
      { sA: 30, sB: 80, sC: 60, dS: 30, dist: 70 }
    ]);
    const state = { api, cfg, prog: 0, errors: 0, done: false };
    api.setStats(['Saída: km ' + cfg.sA, 'Retorno em: km ' + cfg.sB, 'Fim: km ' + cfg.sC]);
    api.setData([
      { label: 'Posição inicial (A)', value: 'km ' + cfg.sA },
      { label: 'Ponto de retorno (B)', value: 'km ' + cfg.sB },
      { label: 'Posição final (C)', value: 'km ' + cfg.sC },
      { label: 'Trajeto', value: 'A → B → C' }
    ]);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Variação de posição ΔS = S_C − S_A (km)</span></div><input type="number" id="inp-ds" placeholder="Pode ser negativo!"></div><div class="ctrl-group"><div class="ctrl-label"><span>Distância total percorrida d (km)</span></div><input type="number" id="inp-dist" placeholder="Sempre positiva"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-check-1d1">✅ Conferir Cálculos</button></div>');
    document.getElementById('btn-check-1d1').onclick = () => {
      if (state.done) return;
      const vDs = Number(document.getElementById('inp-ds').value);
      const vDist = Number(document.getElementById('inp-dist').value);
      if (vDs === cfg.dS && vDist === cfg.dist) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Perfeito!</strong> ΔS = ' + cfg.dS + ' km e distância percorrida = ' + cfg.dist + ' km!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (ΔS=' + cfg.dS + ', d=' + cfg.dist + ')',
            summary: 'Você diferenciou corretamente ΔS (<strong>' + cfg.dS + ' km</strong>) da distância percorrida (<strong>' + cfg.dist + ' km</strong>).',
            concept: 'A variação de posição <code>ΔS = S_f − S_i</code> depende apenas do início e do fim (e pode ser negativa). A distância percorrida soma o comprimento de todo o caminho feito.'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        const msg = (vDs !== cfg.dS ? 'Revise ΔS = S_final − S_inicial. ' : 'ΔS está certo! ') + (vDist !== cfg.dist ? 'Revise a distância total (trecho A→B + trecho B→C).' : 'Distância está certa!');
        api.setFeedback('❌ ' + msg, 'danger');
      }
    };
    return state;
  },
  update(state, dt) { state.prog = (state.prog + dt * 0.28) % 1; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const toX = km => 70 + (km / 110) * 620;
    // Highway
    ctx.fillStyle = '#334155'; ctx.fillRect(40, 210, 680, 56);
    ctx.save(); ctx.setLineDash([14, 12]); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(40, 238); ctx.lineTo(720, 238); ctx.stroke(); ctx.restore();
    // Ruler ticks
    ctx.fillStyle = '#94a3b8'; ctx.font = '11px Segoe UI'; ctx.textAlign = 'center';
    for (let km = 0; km <= 110; km += 10) {
      const x = toX(km);
      ctx.fillRect(x, 266, 2, 8);
      ctx.fillText(km + ' km', x, 290);
    }
    const xA = toX(state.cfg.sA), xB = toX(state.cfg.sB), xC = toX(state.cfg.sC);
    // Trajectory arcs
    state.api.drawArrow(ctx, xA, 175, xB, 175, '#4ade80', 'Ida: A → B');
    state.api.drawArrow(ctx, xB, 130, xC, 130, '#38bdf8', 'Volta: B → C');
    // Markers
    [[xA, 'A (' + state.cfg.sA + ')', '#4ade80'], [xB, 'B (' + state.cfg.sB + ')', '#fbbf24'], [xC, 'C (' + state.cfg.sC + ')', '#f87171']].forEach(([x, lbl, col]) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, 238, 7, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 13px Segoe UI'; ctx.fillText(lbl, x, 325);
    });
    // Animated car
    const carX = state.prog < 0.5 ? xA + (xB - xA) * (state.prog * 2) : xB + (xC - xB) * ((state.prog - 0.5) * 2);
    ctx.fillStyle = '#CD191E'; ctx.beginPath(); ctx.roundRect(carX - 20, 222, 40, 20, 6); ctx.fill();
    ctx.fillStyle = '#bae6fd'; ctx.fillRect(carX - 10, 226, 20, 10);
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #3 — 1D2: Velocidade Média (v_m = ΔS / Δt com parada no trajeto)
  // =========================================================================
  {
    num: 3,
    header: '(G~F1~1D2 Velocidade Média - Viagem com Parada~Fácil~Médio~4~50~Expresso sem Atraso~Calcule a velocidade no 2º trecho para compensar a parada no posto e chegar na velocidade média exigida!~🚌~f1-velocidade-media~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um ônibus precisa completar a viagem com a velocidade média alvo. Após uma parada, ajuste a velocidade do <strong>2º trecho</strong> para chegar no horário exato!',
  hint: 'Calcule primeiro o tempo TOTAL permitido: Δt_total = d_total / v_média. Depois desconte o tempo do 1º trecho e o tempo parado para achar Δt₂ e v₂ = d₂ / Δt₂!',
  init(api) {
    const cfg = api.pick([
      { dTotal: 240, vTarget: 60, d1: 120, v1: 60, stopMin: 30, ansV2: 80 },  // tTot=4h, t1=2h, stop=0.5h => t2=1.5h, d2=120 => 80 km/h
      { dTotal: 300, vTarget: 60, d1: 120, v1: 60, stopMin: 60, ansV2: 90 },  // tTot=5h, t1=2h, stop=1h => t2=2h, d2=180 => 90 km/h
      { dTotal: 200, vTarget: 50, d1: 100, v1: 50, stopMin: 60, ansV2: 100 }, // tTot=4h, t1=2h, stop=1h => t2=1h, d2=100 => 100 km/h
      { dTotal: 360, vTarget: 60, d1: 180, v1: 90, stopMin: 60, ansV2: 60 },  // tTot=6h, t1=2h, stop=1h => t2=3h, d2=180 => 60 km/h
      { dTotal: 280, vTarget: 70, d1: 120, v1: 80, stopMin: 30, ansV2: 80 }   // tTot=4h, t1=1.5h, stop=0.5h => t2=2h, d2=160 => 80 km/h
    ]);
    const state = { api, cfg, v2: 60, simT: 0, running: false, tries: 0, done: false };
    const tTarget = cfg.dTotal / cfg.vTarget;
    api.setData([
      { label: 'Distância total', value: cfg.dTotal + ' km' },
      { label: 'Velocidade média alvo', value: cfg.vTarget + ' km/h (' + tTarget + ' h)' },
      { label: '1º trecho', value: cfg.d1 + ' km a ' + cfg.v1 + ' km/h' },
      { label: 'Parada no posto', value: cfg.stopMin + ' min' },
      { label: '2º trecho restante', value: (cfg.dTotal - cfg.d1) + ' km', full: true }
    ]);
    api.setStats(['v₂ escolhida: 60 km/h', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Velocidade no 2º trecho (v₂)</span><span class="val" id="v2-lbl">60 km/h</span></div><input type="range" id="v2-sl" min="40" max="120" step="5" value="60"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-go-bus">🚌 Simular Viagem</button></div>');
    const sl = document.getElementById('v2-sl');
    sl.oninput = () => { state.v2 = Number(sl.value); document.getElementById('v2-lbl').textContent = state.v2 + ' km/h'; api.setStats(['v₂ escolhida: ' + state.v2 + ' km/h', 'Tentativas: ' + state.tries]); };
    document.getElementById('btn-go-bus').onclick = () => {
      if (state.running || state.done) return;
      state.tries++; state.simT = 0; state.running = true; api.sound.pump();
    };
    state.finishSim = () => {
      state.running = false;
      const t1 = cfg.d1 / cfg.v1, tStop = cfg.stopMin / 60, t2 = (cfg.dTotal - cfg.d1) / state.v2;
      const tTot = t1 + tStop + t2;
      const vm = cfg.dTotal / tTot;
      if (Math.abs(state.v2 - cfg.ansV2) <= 1) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 18);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>No horário exato!</strong> Tempo total = ' + tTot.toFixed(2).replace('.', ',') + ' h → v_m = ' + vm.toFixed(1).replace('.', ',') + ' km/h!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.tries + ' tent. (v₂=' + state.v2 + ' km/h)',
            summary: 'Com <strong>v₂ = ' + state.v2 + ' km/h</strong>, a viagem durou <strong>' + tTot.toFixed(1).replace('.', ',') + ' h</strong> atingindo v_m = <strong>' + cfg.vTarget + ' km/h</strong>.',
            concept: 'Na velocidade média (<code>v_m = ΔS / Δt</code>), o tempo parado conta no <code>Δt</code> total! Por isso a média das velocidades não é a média aritmética simples.'
          });
        }, 750);
      } else {
        api.sound.error();
        api.setFeedback((vm < cfg.vTarget ? '🐢 <strong>Atrasou!</strong>' : '⚡ <strong>Chegou cedo demais!</strong>') + ' Com v₂ = ' + state.v2 + ' km/h, a velocidade média final foi <strong>' + vm.toFixed(1).replace('.', ',') + ' km/h</strong> (meta: ' + cfg.vTarget + ' km/h).', 'warn');
      }
      api.setStats(['v₂: ' + state.v2 + ' km/h', 'v_m obtida: ' + vm.toFixed(1) + ' km/h', 'Tentativas: ' + state.tries]);
    };
    return state;
  },
  update(state, dt) {
    if (!state.running) return;
    state.simT += dt * 0.6;
    if (state.simT >= 1) { state.simT = 1; state.finishSim(); }
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#334155'; ctx.fillRect(40, 230, 680, 56);
    const splitX = 60 + (state.cfg.d1 / state.cfg.dTotal) * 640;
    // Stop station
    ctx.fillStyle = '#f59e0b'; ctx.fillRect(splitX - 24, 165, 48, 52);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('PARADA', splitX, 188); ctx.fillText(state.cfg.stopMin + ' min', splitX, 204);
    // Cities
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText('ORIGEM (0 km)', 75, 315);
    ctx.fillStyle = '#38bdf8'; ctx.fillText('DESTINO (' + state.cfg.dTotal + ' km)', 670, 315);
    // Bus position
    let bx = 60;
    if (state.simT < 0.4) bx = 60 + (splitX - 60) * (state.simT / 0.4);
    else if (state.simT < 0.58) bx = splitX;
    else bx = splitX + (700 - splitX) * ((state.simT - 0.58) / 0.42);
    ctx.fillStyle = '#2F9E41'; ctx.beginPath(); ctx.roundRect(bx - 24, 240, 48, 24, 6); ctx.fill();
    ctx.fillStyle = '#fef08a'; ctx.fillRect(bx - 16, 245, 32, 9);
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 14px Segoe UI';
    ctx.fillText('Trecho 1: ' + state.cfg.v1 + ' km/h', (60 + splitX) / 2, 130);
    ctx.fillText('Trecho 2: ' + state.v2 + ' km/h', (splitX + 700) / 2, 130);
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #4 — 1D3: MRU (Função Horária S = S0 + v·t e Encontro de Móveis)
  // =========================================================================
  {
    num: 4,
    header: '(G~F1~1D3 MRU - Encontro de Móveis~Média~Médio~5~60~Encontro na Ferrovia (MRU)~Use S = S₀ + v·t para prever o instante e a posição exata de encontro entre dois trens em MRU!~🚆~f1-mru-encontro~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Dois trens seguem em MRU um em direção ao outro. Calcule o <strong>tempo t</strong> e a <strong>posição S</strong> do encontro para acionar o desvio no ponto certo!',
  hint: 'Monte as duas equações: S_A = S₀A + v_A·t e S_B = S₀B − v_B·t (sentido oposto tem velocidade negativa!). Iguale S_A = S_B para achar t, depois substitua para achar S.',
  init(api) {
    const cfg = api.pick([
      { s0A: 0,  vA: 20, s0B: 400, vB: -30, tAns: 8,  sAns: 160 },
      { s0A: 40, vA: 25, s0B: 400, vB: -15, tAns: 9,  sAns: 265 },
      { s0A: 20, vA: 30, s0B: 320, vB: -20, tAns: 6,  sAns: 200 },
      { s0A: 0,  vA: 15, s0B: 350, vB: -20, tAns: 10, sAns: 150 },
      { s0A: 60, vA: 10, s0B: 360, vB: -20, tAns: 10, sAns: 160 }
    ]);
    const state = { api, cfg, tSim: 0, playing: false, tries: 0, done: false };
    api.setData([
      { label: 'Trem A (progressivo)', value: 'S₀ = ' + cfg.s0A + ' m | v = +' + cfg.vA + ' m/s' },
      { label: 'Trem B (retrógrado)', value: 'S₀ = ' + cfg.s0B + ' m | v = ' + cfg.vB + ' m/s' },
      { label: 'Equação do MRU', value: 'S = S₀ + v · t', full: true }
    ]);
    api.setStats(['t = 0,0 s', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Instante do encontro t (s)</span></div><input type="number" id="mru-t" step="0.5" placeholder="Ex: 8"></div><div class="ctrl-group"><div class="ctrl-label"><span>Posição do desvio S (m)</span></div><input type="number" id="mru-s" step="1" placeholder="Ex: 160"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-mru-go">🚆 Acionar Desvio e Testar</button></div>');
    document.getElementById('btn-mru-go').onclick = () => {
      if (state.done) return;
      const vt = parseFloat(document.getElementById('mru-t').value);
      const vs = parseFloat(document.getElementById('mru-s').value);
      if (isNaN(vt) || isNaN(vs)) return;
      state.tries++; state.tSim = 0; state.playing = true; state.userS = vs; state.userT = vt;
      if (Math.abs(vt - cfg.tAns) <= 0.2 && Math.abs(vs - cfg.sAns) <= 2) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 16);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('✅ <strong>Desvio perfeito!</strong> Os trens se cruzam exatamente em t = ' + cfg.tAns + ' s na posição S = ' + cfg.sAns + ' m!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.tries + ' tent. (t=' + cfg.tAns + 's, S=' + cfg.sAns + 'm)',
            summary: 'Você evitou a colisão prevendo o encontro em <strong>t = ' + cfg.tAns + ' s</strong> e <strong>S = ' + cfg.sAns + ' m</strong> (' + state.tries + ' tentativa(s)).',
            concept: 'No MRU, a posição varia linearmente com o tempo (<code>S = S₀ + v·t</code>). O ponto de encontro corresponde ao cruzamento das duas retas no gráfico S × t!'
          });
        }, 1200);
      } else {
        api.sound.error();
        api.setFeedback('❌ Erro no desvio! ' + (Math.abs(vt - cfg.tAns) > 0.2 ? 'Revise o tempo t (iguale S_A = S_B). ' : 'Tempo t certo! ') + (Math.abs(vs - cfg.sAns) > 2 ? 'Revise a posição S.' : 'Posição S certa!'), 'danger');
      }
      api.setStats(['t = 0 s', 'Tentativas: ' + state.tries]);
    };
    return state;
  },
  update(state, dt) {
    if (!state.playing) return;
    state.tSim += dt * 3.2;
    if (state.tSim > state.cfg.tAns + 2) state.playing = false;
    state.api.setStats(['t = ' + Math.min(state.tSim, state.cfg.tAns).toFixed(1) + ' s', 'Tentativas: ' + state.tries]);
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Mini S x t graph on top half
    const gx = 90, gy = 30, gw = 580, gh = 185;
    ctx.fillStyle = '#162033'; ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.strokeRect(gx, gy, gw, gh);
    const maxT = state.cfg.tAns + 3, maxS = 440;
    const tx = t => gx + (t / maxT) * gw, sy = s => gy + gh - (s / maxS) * gh;
    // Lines A and B up to current tSim (or full preview faint)
    const tDraw = state.playing || state.done ? Math.min(state.tSim, maxT) : 0.2;
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx(0), sy(state.cfg.s0A)); ctx.lineTo(tx(tDraw), sy(state.cfg.s0A + state.cfg.vA * tDraw)); ctx.stroke();
    ctx.strokeStyle = '#38bdf8'; ctx.beginPath(); ctx.moveTo(tx(0), sy(state.cfg.s0B)); ctx.lineTo(tx(tDraw), sy(state.cfg.s0B + state.cfg.vB * tDraw)); ctx.stroke();
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 12px Segoe UI';
    ctx.fillText('Gráfico S (m) × t (s)', gx + 10, gy + 18);
    // Railway track below
    const rx = s => 70 + (s / 420) * 620;
    ctx.fillStyle = '#334155'; ctx.fillRect(50, 315, 660, 26);
    if (state.userS !== undefined) {
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(rx(state.userS) - 4, 295, 8, 64);
      ctx.fillText('Desvio: ' + state.userS + 'm', rx(state.userS) - 30, 286);
    }
    const curT = state.playing || state.done ? Math.min(state.tSim, state.cfg.tAns) : 0;
    const posA = state.cfg.s0A + state.cfg.vA * curT;
    const posB = state.cfg.s0B + state.cfg.vB * curT;
    ctx.fillStyle = '#2F9E41'; ctx.beginPath(); ctx.roundRect(rx(posA) - 22, 318, 44, 20, 5); ctx.fill();
    ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.roundRect(rx(posB) - 22, 318, 44, 20, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Segoe UI'; ctx.fillText('A', rx(posA) - 4, 332); ctx.fillText('B', rx(posB) - 4, 332);
    ctx.fillStyle = '#94a3b8'; ctx.fillText('0 m', rx(0) - 8, 368); ctx.fillText('200 m', rx(200) - 14, 368); ctx.fillText('400 m', rx(400) - 14, 368);
  }
};`
  },

  // =========================================================================
  // #5 — 1D5: MRUV (Equação de Torricelli — Frenagem de Emergência)
  // =========================================================================
  {
    num: 5,
    header: '(G~F1~1D5 MRUV - Equação de Torricelli~Difícil~Médio~5~70~Frenagem de Emergência~Calcule a desaceleração mínima pela Equação de Torricelli para o carro parar antes da barreira!~🛑~f1-mruv-frenagem~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Ajuste a <strong>desaceleração (|a|)</strong> dos freios para o carro parar <em>sem bater na barreira</em> e sem gastar freio além do necessário!',
  hint: 'Use Torricelli: v² = v₀² + 2·a·ΔS. Como o carro para (v = 0), temos |a| = v₀² / (2 · ΔS). Atenção: converta v₀ para m/s se estiver em km/h!',
  init(api) {
    const cfg = api.pick([
      { v0ms: 20, v0kmh: 72, dist: 50, aMin: 4.0 },   // 400 / 100 = 4.0
      { v0ms: 30, v0kmh: 108, dist: 90, aMin: 5.0 },  // 900 / 180 = 5.0
      { v0ms: 20, v0kmh: 72, dist: 40, aMin: 5.0 },   // 400 / 80 = 5.0
      { v0ms: 25, v0kmh: 90, dist: 62.5, aMin: 5.0 }, // 625 / 125 = 5.0
      { v0ms: 30, v0kmh: 108, dist: 75, aMin: 6.0 },  // 900 / 150 = 6.0
      { v0ms: 24, v0kmh: 86.4, dist: 48, aMin: 6.0 }  // 576 / 96 = 6.0
    ]);
    const state = { api, cfg, aBrake: 2.0, carDist: 0, vCur: cfg.v0ms, running: false, crashed: false, tries: 0, done: false };
    api.setData([
      { label: 'Velocidade inicial (v₀)', value: cfg.v0ms + ' m/s (' + cfg.v0kmh + ' km/h)' },
      { label: 'Distância até a barreira', value: cfg.dist + ' m' },
      { label: 'Velocidade final (v)', value: '0 m/s' },
      { label: 'Fórmula', value: 'v² = v₀² + 2·a·ΔS' }
    ]);
    api.setStats(['|a| = 2,0 m/s²', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Desaceleração dos freios (|a|)</span><span class="val" id="ab-lbl">2,0 m/s²</span></div><input type="range" id="ab-sl" min="1" max="10" step="0.5" value="2"></div><div class="ctrl-group"><button class="btn btn-danger btn-block" id="btn-brake">🛑 Pisar no Freio!</button></div>');
    const sl = document.getElementById('ab-sl');
    sl.oninput = () => { state.aBrake = parseFloat(sl.value); document.getElementById('ab-lbl').textContent = state.aBrake.toFixed(1).replace('.', ',') + ' m/s²'; if (!state.running) { state.carDist = 0; state.crashed = false; } };
    document.getElementById('btn-brake').onclick = () => {
      if (state.running || state.done) return;
      state.tries++; state.carDist = 0; state.vCur = cfg.v0ms; state.crashed = false; state.running = true; api.sound.pump();
    };
    state.onStop = () => {
      state.running = false;
      const dStop = (cfg.v0ms * cfg.v0ms) / (2 * state.aBrake);
      if (dStop > cfg.dist + 0.3) {
        state.crashed = true; api.sound.pop();
        api.setFeedback('💥 <strong>BATEU!</strong> Com |a| = ' + state.aBrake.toFixed(1) + ' m/s², o carro precisaria de <strong>' + dStop.toFixed(1) + ' m</strong> para parar (barreira está a ' + cfg.dist + ' m). Aumente a frenagem!', 'danger');
      } else {
        state.done = true; api.sound.success();
        const excess = Math.max(0, state.aBrake - cfg.aMin);
        const pct = Math.max(40, Math.round(100 - excess * 10 - (state.tries - 1) * 14));
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('✅ <strong>PAROU EM SEGURANÇA!</strong> Distância de frenagem: <strong>' + dStop.toFixed(1) + ' m</strong> (barreira em ' + cfg.dist + ' m).', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: '|a|=' + state.aBrake.toFixed(1) + ' m/s² (mín: ' + cfg.aMin + '), ' + state.tries + ' tent.',
            summary: 'Você freou com <strong>|a| = ' + state.aBrake.toFixed(1) + ' m/s²</strong> (mínimo exato: ' + cfg.aMin.toFixed(1) + ' m/s²) em ' + state.tries + ' tentativa(s).',
            concept: 'A Equação de Torricelli (<code>v² = v₀² + 2·a·ΔS</code>) relaciona velocidade, aceleração e distância sem precisar do tempo. Dobrar a velocidade quadruplica a distância de frenagem!'
          });
        }, 750);
      }
      api.setStats(['|a| = ' + state.aBrake.toFixed(1) + ' m/s²', 'Parou em: ' + dStop.toFixed(1) + ' m', 'Tentativas: ' + state.tries]);
    };
    return state;
  },
  update(state, dt) {
    if (!state.running) return;
    const stepDt = dt * 1.4;
    state.vCur = Math.max(0, state.vCur - state.aBrake * stepDt);
    state.carDist += state.vCur * stepDt;
    if (state.carDist >= state.cfg.dist) { state.carDist = state.cfg.dist; state.onStop(); }
    else if (state.vCur <= 0.05) { state.carDist = (state.cfg.v0ms * state.cfg.v0ms) / (2 * state.aBrake); state.onStop(); }
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#334155'; ctx.fillRect(30, 260, 700, 64);
    const barX = 630, startX = 90;
    const pxPerM = (barX - startX) / state.cfg.dist;
    // Barrier
    ctx.fillStyle = '#CD191E'; ctx.fillRect(barX, 220, 24, 104);
    ctx.fillStyle = '#fbbf24'; for (let y = 225; y < 318; y += 22) ctx.fillRect(barX, y, 24, 10);
    // Distance ruler
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(startX, 345); ctx.lineTo(barX, 345); ctx.stroke();
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 13px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('ΔS disponível = ' + state.cfg.dist + ' m', (startX + barX) / 2, 368);
    // Car
    const cx = Math.min(barX - 28, startX + state.carDist * pxPerM);
    ctx.fillStyle = state.crashed ? '#ef4444' : '#2F9E41';
    ctx.beginPath(); ctx.roundRect(cx - 28, 272, 56, 26, 7); ctx.fill();
    ctx.fillStyle = '#bae6fd'; ctx.fillRect(cx - 10, 276, 22, 12);
    // Speedometer readout
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 20px Segoe UI';
    ctx.fillText('v = ' + state.vCur.toFixed(1) + ' m/s', 380, 120);
    if (state.crashed) { ctx.fillStyle = '#f87171'; ctx.font = 'bold 28px Segoe UI'; ctx.fillText('💥 COLISÃO!', 380, 175); }
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #6 — 1D5: Queda Livre (h = g·t²/2 e v = g·t)
  // =========================================================================
  {
    num: 6,
    header: '(G~F1~1D5 MRUV - Queda Livre~Média~Médio~4~60~Resgate com Drone (Queda Livre)~Calcule o tempo de queda do pacote solto por um drone para acertar o caminhão em movimento!~📦~f1-queda-livre~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um drone paira a certa altura <strong>h</strong>. Calcule o tempo de queda livre (g = 10 m/s²) e defina a distância horizontal <strong>d</strong> em que o caminhão deve estar ao soltar o pacote!',
  hint: 'Primeiro ache o tempo de queda: h = ½·g·t² ⇒ t = √(2h/g). Enquanto o pacote cai durante esse tempo t, o caminhão percorre d = v_caminhão · t!',
  init(api) {
    const cfg = api.pick([
      { h: 20,  tFall: 2, vTruck: 15, dAns: 30 },
      { h: 45,  tFall: 3, vTruck: 10, dAns: 30 },
      { h: 45,  tFall: 3, vTruck: 20, dAns: 60 },
      { h: 80,  tFall: 4, vTruck: 15, dAns: 60 },
      { h: 80,  tFall: 4, vTruck: 10, dAns: 40 },
      { h: 125, tFall: 5, vTruck: 12, dAns: 60 }
    ]);
    const state = { api, cfg, dropDist: 20, tSim: 0, running: false, tries: 0, done: false };
    api.setData([
      { label: 'Altura do drone (h)', value: cfg.h + ' m' },
      { label: 'Gravidade (g)', value: '10 m/s²' },
      { label: 'Velocidade do caminhão', value: cfg.vTruck + ' m/s (MRU)' },
      { label: 'Fórmula queda livre', value: 'h = ½ · g · t²' }
    ]);
    api.setStats(['Distância d = 20 m', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Soltar quando caminhão estiver a d =</span><span class="val" id="ql-d">20 m</span></div><input type="range" id="ql-sl" min="10" max="90" step="2" value="20"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-drop-pkg">📦 Soltar Pacote Agora!</button></div>');
    const sl = document.getElementById('ql-sl');
    sl.oninput = () => { state.dropDist = Number(sl.value); document.getElementById('ql-d').textContent = state.dropDist + ' m'; if (!state.running) state.tSim = 0; api.setStats(['d = ' + state.dropDist + ' m', 'Tentativas: ' + state.tries]); };
    document.getElementById('btn-drop-pkg').onclick = () => {
      if (state.running || state.done) return;
      state.tries++; state.tSim = 0; state.running = true; api.sound.splash();
    };
    state.onLand = () => {
      state.running = false;
      const errM = Math.abs(state.dropDist - cfg.dAns);
      if (errM <= 2) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 15);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎯 <strong>NA CAÇAMBA!</strong> O pacote caiu em t = ' + cfg.tFall + ' s exatamente sobre o caminhão!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.tries + ' tent. (t=' + cfg.tFall + 's, d=' + cfg.dAns + 'm)',
            summary: 'Tempo de queda: <strong>' + cfg.tFall + ' s</strong> → distância ideal: <strong>' + cfg.dAns + ' m</strong> (' + state.tries + ' tentativa(s)).',
            concept: 'Na queda livre (<code>h = ½·g·t²</code>), o tempo de queda depende apenas da altura e de g — independe da massa do pacote!'
          });
        }, 750);
      } else {
        api.sound.error();
        api.setFeedback('❌ <strong>Errou a caçamba!</strong> O pacote caiu ' + (state.dropDist < cfg.dAns ? 'DEPOIS do caminhão passar' : 'ANTES do caminhão chegar') + '. Calcule t = √(2h/g) e d = v·t!', 'warn');
      }
    };
    return state;
  },
  update(state, dt) {
    if (!state.running) return;
    state.tSim += dt * 2.0;
    if (state.tSim >= state.cfg.tFall) { state.tSim = state.cfg.tFall; state.onLand(); }
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, 365, w, 75);
    const droneX = 540, droneY = 75, groundY = 360;
    // Drone
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(droneX - 30, droneY, 60, 12);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(droneX - 42, droneY - 8, 22, 5); ctx.fillRect(droneX + 20, droneY - 8, 22, 5);
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('h = ' + state.cfg.h + ' m', droneX + 45, 220);
    ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.moveTo(droneX, droneY + 14); ctx.lineTo(droneX, groundY); ctx.stroke(); ctx.restore();
    // Package falling: y = ½ g t²
    const fracY = Math.min(1, (0.5 * 10 * state.tSim * state.tSim) / state.cfg.h);
    const pkgY = droneY + 18 + fracY * (groundY - droneY - 38);
    ctx.fillStyle = '#f59e0b'; ctx.fillRect(droneX - 11, pkgY, 22, 22);
    ctx.strokeStyle = '#78350f'; ctx.strokeRect(droneX - 11, pkgY, 22, 22);
    // Truck moving right towards droneX
    const pxPerM = 4.6;
    const truckStart = droneX - state.dropDist * pxPerM;
    const truckX = truckStart + state.cfg.vTruck * state.tSim * pxPerM;
    ctx.fillStyle = '#2F9E41'; ctx.fillRect(truckX - 32, groundY - 26, 46, 20);
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(truckX + 14, groundY - 30, 18, 24);
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(truckX - 18, groundY - 2, 7, 0, Math.PI * 2); ctx.arc(truckX + 20, groundY - 2, 7, 0, Math.PI * 2); ctx.fill();
  }
};`
  },

  // =========================================================================
  // #7 — 1D7: Movimento de Projéteis (Lançamento Oblíquo)
  // =========================================================================
  {
    num: 7,
    header: '(G~F1~1D7 Movimento de Projéteis - Lançamento Oblíquo~Difícil~Médio~6~80~Canhão Balístico~Ajuste a velocidade e o ângulo de lançamento (A = v₀²·sen(2θ)/g) para acertar o alvo distante!~💣~f1-projeteis~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Ajuste a velocidade inicial <strong>v₀</strong> e o ângulo <strong>θ</strong> do canhão para acertar o alvo no solo (g = 10 m/s², sem resistência do ar)!',
  hint: 'O alcance horizontal é A = v₀² · sen(2θ) / g. Para θ = 45°, sen(90°) = 1 (alcance máximo: A = v₀² / 10). Para 30° ou 60°, sen(2θ) ≈ 0,866.',
  init(api) {
    const targetX = api.pick([90, 120, 140, 160, 180, 200]);
    const state = { api, targetX, v0: 30, ang: 45, firing: false, t: 0, ball: { x: 0, y: 0 }, trail: [], shots: 0, done: false };
    api.setData([
      { label: 'Distância do alvo (A)', value: targetX + ' m' },
      { label: 'Gravidade (g)', value: '10 m/s²' },
      { label: 'Alcance oblíquo', value: 'A = v₀² · sen(2θ) / g', full: true }
    ]);
    api.setStats(['Alvo: ' + targetX + ' m', 'Disparos: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Velocidade inicial (v₀)</span><span class="val" id="pr-v">30 m/s</span></div><input type="range" id="pr-vsl" min="15" max="55" step="1" value="30"></div><div class="ctrl-group"><div class="ctrl-label"><span>Ângulo (θ)</span><span class="val" id="pr-a">45°</span></div><input type="range" id="pr-asl" min="15" max="75" step="5" value="45"></div><div class="ctrl-group"><button class="btn btn-danger btn-block" id="btn-fire">🔥 Disparar Projétil</button></div>');
    const vsl = document.getElementById('pr-vsl'), asl = document.getElementById('pr-asl');
    vsl.oninput = () => { state.v0 = Number(vsl.value); document.getElementById('pr-v').textContent = state.v0 + ' m/s'; };
    asl.oninput = () => { state.ang = Number(asl.value); document.getElementById('pr-a').textContent = state.ang + '°'; };
    document.getElementById('btn-fire').onclick = () => {
      if (state.firing || state.done) return;
      state.shots++; state.t = 0; state.trail = []; state.firing = true; api.sound.pop();
      api.setStats(['Alvo: ' + targetX + ' m', 'Disparos: ' + state.shots]);
    };
    state.onHitGround = range => {
      state.firing = false;
      if (Math.abs(range - targetX) <= 6) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.shots - 1) * 14);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎯 <strong>ALVO ATINGIDO!</strong> Alcance obtido: <strong>' + range.toFixed(1) + ' m</strong> (alvo: ' + targetX + ' m).', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.shots + ' disparo(s) (v₀=' + state.v0 + ' m/s, θ=' + state.ang + '°)',
            summary: 'Você acertou o alvo a <strong>' + targetX + ' m</strong> usando v₀ = ' + state.v0 + ' m/s e θ = ' + state.ang + '° em <strong>' + state.shots + ' disparo(s)</strong>.',
            concept: 'No lançamento oblíquo, o movimento horizontal é MRU (<code>v_x = v₀cosθ</code>) e o vertical é MRUV (<code>v_y = v₀senθ − gt</code>). O alcance máximo para mesma altura ocorre em 45°!'
          });
        }, 700);
      } else {
        api.sound.error();
        api.setFeedback('❌ Caiu em <strong>' + range.toFixed(1) + ' m</strong> (' + (range < targetX ? 'curto demais' : 'passou do alvo') + ' — meta: ' + targetX + ' m).', 'warn');
      }
    };
    return state;
  },
  update(state, dt) {
    if (!state.firing) return;
    const rad = state.ang * Math.PI / 180;
    const vx = state.v0 * Math.cos(rad), vy = state.v0 * Math.sin(rad);
    state.t += dt * 2.2;
    const x = vx * state.t, y = vy * state.t - 5 * state.t * state.t;
    if (y <= 0 && state.t > 0.1) {
      const tTot = (2 * vy) / 10;
      state.ball = { x: vx * tTot, y: 0 };
      state.onHitGround(vx * tTot);
    } else {
      state.ball = { x, y };
      state.trail.push({ x, y });
    }
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#14532d'; ctx.fillRect(0, 365, w, 75);
    const ox = 65, oy = 365, scale = 2.6;
    // Target
    const tx = ox + state.targetX * scale;
    ctx.fillStyle = '#CD191E'; ctx.fillRect(tx - 16, oy - 8, 32, 10);
    ctx.fillStyle = '#fef08a'; ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('ALVO ' + state.targetX + 'm', tx, oy + 26);
    // Cannon barrel
    const rad = state.ang * Math.PI / 180;
    ctx.save(); ctx.translate(ox, oy - 10); ctx.rotate(-rad);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, -8, 44, 16); ctx.restore();
    ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.arc(ox, oy - 6, 14, 0, Math.PI * 2); ctx.fill();
    // Trail
    if (state.trail.length > 1) {
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5; ctx.beginPath();
      state.trail.forEach((p, i) => { const px = ox + p.x * scale, py = oy - p.y * scale; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
      ctx.stroke();
    }
    if (state.firing || state.done) {
      const bx = ox + state.ball.x * scale, by = oy - state.ball.y * scale;
      ctx.fillStyle = '#f87171'; ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #8 — 1D8: Movimento Circular (MCU — Período, Frequência, ω e a_c)
  // =========================================================================
  {
    num: 8,
    header: '(G~F1~1D8 Movimento Circular - MCU e Aceleração Centrípeta~Média~Médio~5~60~Gravidade Artificial (MCU)~Ajuste a velocidade angular (ω) da estação espacial giratória para gerar exatamente 1 g de gravidade artificial!~🛰️~f1-mcu-estacao~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Ajuste a velocidade angular <strong>ω (rad/s)</strong> da estação espacial de raio <strong>R</strong> para gerar gravidade artificial <strong>a_c = 10 m/s²</strong> (1 g)!',
  hint: 'Na estação giratória, a aceleração centrípeta simula a gravidade: a_c = ω² · R. Isole ω = √(a_c / R)!',
  init(api) {
    const cfg = api.pick([
      { R: 10,  wAns: 1.0, vAns: 10 },
      { R: 40,  wAns: 0.5, vAns: 20 },
      { R: 2.5, wAns: 2.0, vAns: 5 },
      { R: 160, wAns: 0.25, vAns: 40 },
      { R: 4.44, wAns: 1.5, vAns: 6.7 }
    ]);
    const state = { api, cfg, omega: 0.2, angle: 0, tries: 0, done: false };
    api.setData([
      { label: 'Raio da estação (R)', value: cfg.R.toString().replace('.', ',') + ' m' },
      { label: 'Aceleração alvo (a_c)', value: '10 m/s² (1 g)' },
      { label: 'Fórmulas MCU', value: 'a_c = ω²·R  |  v = ω·R', full: true }
    ]);
    api.setStats(['ω = 0,20 rad/s', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Velocidade angular (ω)</span><span class="val" id="mcu-w">0,20 rad/s</span></div><input type="range" id="mcu-sl" min="0.1" max="2.5" step="0.05" value="0.2"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-mcu-ok">🛰️ Estabilizar Rotação</button></div>');
    const sl = document.getElementById('mcu-sl');
    sl.oninput = () => {
      state.omega = parseFloat(sl.value);
      document.getElementById('mcu-w').textContent = state.omega.toFixed(2).replace('.', ',') + ' rad/s';
      api.setStats(['ω = ' + state.omega.toFixed(2).replace('.', ',') + ' rad/s', 'v = ' + (state.omega * cfg.R).toFixed(1) + ' m/s']);
    };
    document.getElementById('btn-mcu-ok').onclick = () => {
      if (state.done) return;
      state.tries++;
      const ac = state.omega * state.omega * cfg.R;
      if (Math.abs(ac - 10) <= 0.6) {
        state.done = true; api.sound.success();
        const pct = Math.max(45, 100 - (state.tries - 1) * 15);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Gravidade 1 g estabilizada!</strong> a_c = ' + ac.toFixed(2).replace('.', ',') + ' m/s²!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'ω=' + state.omega.toFixed(2) + ' rad/s, ' + state.tries + ' tent.',
            summary: 'Com <strong>ω = ' + state.omega.toFixed(2).replace('.', ',') + ' rad/s</strong> e R = ' + cfg.R + ' m, os astronautas sentem <strong>a_c ≈ 10 m/s²</strong>.',
            concept: 'No MCU, mesmo com velocidade escalar constante, existe aceleração centrípeta apontada para o centro: <code>a_c = v²/R = ω²·R</code>!'
          });
        }, 750);
      } else {
        api.sound.error();
        api.setFeedback('❌ Com ω = ' + state.omega.toFixed(2).replace('.', ',') + ' rad/s, a gravidade artificial ficou em <strong>' + ac.toFixed(1).replace('.', ',') + ' m/s²</strong> (alvo: 10 m/s²).', 'warn');
      }
    };
    return state;
  },
  update(state, dt) { state.angle += state.omega * dt * 2.2; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cx = 380, cy = 220, rPx = 140;
    // Outer ring
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, Math.PI * 2); ctx.stroke();
    // Spokes rotating
    for (let k = 0; k < 4; k++) {
      const a = state.angle + k * Math.PI / 2;
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * rPx, cy + Math.sin(a) * rPx); ctx.stroke();
    }
    // Hub
    ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
    // Astronaut pod + vectors
    const px = cx + Math.cos(state.angle) * rPx, py = cy + Math.sin(state.angle) * rPx;
    ctx.fillStyle = '#2F9E41'; ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.fill();
    // Centripetal vector inward
    state.api.drawArrow(ctx, px, py, px - Math.cos(state.angle) * 55, py - Math.sin(state.angle) * 55, '#4ade80', 'a_c');
    // Tangential velocity vector
    state.api.drawArrow(ctx, px, py, px - Math.sin(state.angle) * 55, py + Math.cos(state.angle) * 55, '#fbbf24', 'v');
    const ac = state.omega * state.omega * state.cfg.R;
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 14px Segoe UI';
    ctx.fillText('Gravidade sentida: ' + (ac / 10).toFixed(2).replace('.', ',') + ' g', 24, 38);
  }
};`
  },

  // =========================================================================
  // #9 — 1E0: Vetores (Soma Vetorial & Travessia do Rio)
  // =========================================================================
  {
    num: 9,
    header: '(G~F1~1E0 Vetores - Soma e Módulo Vetorial~Média~Médio~4~50~Travessia do Rio (Vetores)~Use o Teorema de Pitágoras e soma de vetores para cruzar o rio com correnteza até o píer certo!~🚤~f1-vetores-rio~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um barco cruza um rio perpendicularmente à correnteza. Calcule o <strong>módulo da velocidade resultante (v_R)</strong> e o ponto de chegada na margem oposta!',
  hint: 'Como v_barco e v_rio são perpendiculares, v_R = √(v_barco² + v_rio²). O tempo de travessia é t = L / v_barco, e o arrasto rio abaixo é d = v_rio · t!',
  init(api) {
    const cfg = api.pick([
      { L: 60,  vB: 3, vR: 4, vRes: 5,  drift: 80 },  // t=20s
      { L: 80,  vB: 4, vR: 3, vRes: 5,  drift: 60 },  // t=20s
      { L: 120, vB: 6, vR: 8, vRes: 10, drift: 160 }, // t=20s
      { L: 160, vB: 8, vR: 6, vRes: 10, drift: 120 }, // t=20s
      { L: 100, vB: 5, vR: 12, vRes: 13, drift: 240 } // t=20s
    ]);
    const state = { api, cfg, prog: 0, running: false, tries: 0, done: false };
    api.setData([
      { label: 'Largura do rio (L)', value: cfg.L + ' m' },
      { label: 'Velocidade do barco (⊥)', value: cfg.vB + ' m/s' },
      { label: 'Velocidade da correnteza', value: cfg.vR + ' m/s' },
      { label: 'Soma perpendicular', value: 'v_R = √(v_b² + v_r²)' }
    ]);
    api.setStats(['Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Velocidade resultante v_R (m/s)</span></div><input type="number" id="vec-vr" placeholder="Ex: 5"></div><div class="ctrl-group"><div class="ctrl-label"><span>Posição do píer rio abaixo (m)</span></div><input type="number" id="vec-dr" placeholder="Ex: 80"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-cross">🚤 Atravessar o Rio</button></div>');
    document.getElementById('btn-cross').onclick = () => {
      if (state.done) return;
      const vr = parseFloat(document.getElementById('vec-vr').value);
      const dr = parseFloat(document.getElementById('vec-dr').value);
      if (isNaN(vr) || isNaN(dr)) return;
      state.tries++; state.prog = 0; state.running = true; state.userDrift = dr; api.sound.splash();
      if (Math.abs(vr - cfg.vRes) <= 0.1 && Math.abs(dr - cfg.drift) <= 2) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 16);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Atracou no píer exato!</strong> v_R = ' + cfg.vRes + ' m/s e arrasto = ' + cfg.drift + ' m!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.tries + ' tent. (v_R=' + cfg.vRes + ' m/s, d=' + cfg.drift + ' m)',
            summary: 'Velocidade resultante <strong>' + cfg.vRes + ' m/s</strong> e chegada em <strong>' + cfg.drift + ' m</strong> rio abaixo (' + state.tries + ' tentativa(s)).',
            concept: 'Vetores perpendiculares se somam pelo Teorema de Pitágoras (<code>R = √(A²+B²)</code>), e o movimento em X e Y ocorre de forma independente!'
          });
        }, 1200);
      } else {
        api.sound.error();
        api.setFeedback('❌ ' + (Math.abs(vr - cfg.vRes) > 0.1 ? 'Revise v_R = √(v_b² + v_r²). ' : 'v_R certo! ') + (Math.abs(dr - cfg.drift) > 2 ? 'Revise o arrasto d = v_rio × (L / v_barco).' : 'Arrasto certo!'), 'danger');
      }
      api.setStats(['Tentativas: ' + state.tries]);
    };
    return state;
  },
  update(state, dt) { if (state.running) { state.prog += dt * 0.65; if (state.prog >= 1) { state.prog = 1; state.running = false; } } },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#14532d'; ctx.fillRect(0, 0, w, 95); ctx.fillRect(0, 345, w, 95);
    ctx.fillStyle = '#0369a1'; ctx.fillRect(0, 95, w, 250);
    // Current arrows
    for (let y = 140; y <= 300; y += 80) state.api.drawArrow(ctx, 80, y, 165, y, 'rgba(186,230,253,0.45)', 'v_rio');
    const sx = 170, sy = 345, dx = 360, ey = 95;
    // Pier at true drift
    ctx.fillStyle = '#b45309'; ctx.fillRect(sx + dx - 28, 72, 56, 26);
    ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('PÍER', sx + dx - 14, 65);
    // Boat moving along resultant
    const bx = sx + dx * state.prog, by = sy - (sy - ey) * state.prog;
    ctx.save(); ctx.setLineDash([6, 5]); ctx.strokeStyle = '#fbbf24'; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(bx, by); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(bx, by, 14, 22, 0.55, 0, Math.PI * 2); ctx.fill();
    state.api.drawArrow(ctx, sx, sy, sx, sy - 68, '#4ade80', 'v_b=' + state.cfg.vB);
    state.api.drawArrow(ctx, sx, sy, sx + 78, sy, '#38bdf8', 'v_r=' + state.cfg.vR);
    state.api.drawArrow(ctx, sx, sy, sx + 78, sy - 68, '#fbbf24', 'v_R');
  }
};`
  },

  // =========================================================================
  // #10 — 1E1: Forças (Peso, Polias Móveis e Atrito Estático)
  // =========================================================================
  {
    num: 10,
    header: '(G~F1~1E1 Forças - Polias e Atrito Estático~Média~Médio~5~60~Oficina de Polias e Atrito~Escolha o número mínimo de polias móveis (F = P/2ⁿ) e depois vença o atrito estático para mover o caixote!~⚙️~f1-forcas-polias-atrito~G)',
    code: `return {
  mission: '🎯 <strong>Missão (2 etapas):</strong> 1) Use o menor nº de polias móveis para erguer a carga sem passar da força do guincho. 2) Calcule a força mínima para vencer o atrito estático!',
  hint: 'Etapa 1: Cada polia móvel divide a força por 2 (F = P / 2ⁿ). Etapa 2: f_at,máx = μ_e · N = μ_e · m · g.',
  init(api) {
    const pCfg = api.pick([
      { peso: 1600, fMax: 250, minN: 3 }, // 1600/8 = 200 <= 250
      { peso: 800,  fMax: 220, minN: 2 }, // 800/4 = 200 <= 220
      { peso: 3200, fMax: 220, minN: 4 }, // 3200/16 = 200 <= 220
      { peso: 1200, fMax: 350, minN: 2 }  // 1200/4 = 300 <= 350
    ]);
    const aCfg = api.pick([
      { m: 40, mu: 0.5, fAns: 200 },
      { m: 50, mu: 0.4, fAns: 200 },
      { m: 60, mu: 0.3, fAns: 180 },
      { m: 30, mu: 0.6, fAns: 180 },
      { m: 80, mu: 0.25, fAns: 200 }
    ]);
    const state = { api, pCfg, aCfg, stage: 1, nPolias: 1, errors: 0, lift: 0, slide: 0, done: false };
    function renderStage() {
      if (state.stage === 1) {
        const fReq = pCfg.peso / Math.pow(2, state.nPolias);
        api.setStats(['Etapa 1/2: Polias', 'Polias móveis: ' + state.nPolias]);
        api.setData([
          { label: 'Peso da carga (P)', value: pCfg.peso + ' N' },
          { label: 'Força máx. do operário', value: pCfg.fMax + ' N' },
          { label: 'Fórmula polias móveis', value: 'F = P / 2ⁿ', full: true }
        ]);
        api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Polias móveis (n)</span><span class="val" id="pol-n">' + state.nPolias + '</span></div><input type="range" id="pol-sl" min="0" max="5" step="1" value="' + state.nPolias + '"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-pol-go">⬆️ Puxar Corda</button></div>');
        document.getElementById('pol-sl').oninput = e => { state.nPolias = Number(e.target.value); document.getElementById('pol-n').textContent = state.nPolias; api.setStats(['Etapa 1/2: Polias', 'Polias móveis: ' + state.nPolias]); };
        document.getElementById('btn-pol-go').onclick = () => {
          const fNeeded = pCfg.peso / Math.pow(2, state.nPolias);
          if (fNeeded > pCfg.fMax) {
            state.errors++; api.sound.error();
            api.setFeedback('💪 <strong>Pesado demais!</strong> Com ' + state.nPolias + ' polia(s), precisa de ' + fNeeded.toFixed(0) + ' N (máx: ' + pCfg.fMax + ' N).', 'danger');
          } else if (state.nPolias > pCfg.minN) {
            state.errors++; api.sound.error();
            api.setFeedback('⚠️ Funciona (' + fNeeded.toFixed(0) + ' N), mas você colocou polias extras sem necessidade! Tente o <strong>mínimo</strong>.', 'warn');
          } else {
            state.lift = 1; api.sound.success();
            api.setFeedback('✅ <strong>Exato!</strong> Com ' + state.nPolias + ' polias móveis a força caiu para ' + fNeeded + ' N! Agora etapa 2: Atrito Estático!', 'success');
            setTimeout(() => { state.stage = 2; renderStage(); }, 950);
          }
        };
      } else {
        api.setStats(['Etapa 2/2: Atrito Estático', 'Erros: ' + state.errors]);
        api.setData([
          { label: 'Massa do caixote (m)', value: aCfg.m + ' kg (g = 10 m/s²)' },
          { label: 'Coef. atrito estático (μₑ)', value: aCfg.mu.toString().replace('.', ',') },
          { label: 'Atrito estático máximo', value: 'f_at = μₑ · N', full: true }
        ]);
        api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Força mínima para iniciar o movimento (N)</span></div><input type="number" id="at-inp" placeholder="Digite em N..."></div><div class="ctrl-group"><button class="btn btn-success btn-block" id="btn-at-go">📦 Empurrar Caixote</button></div>');
        document.getElementById('btn-at-go').onclick = () => {
          if (state.done) return;
          const v = Number(document.getElementById('at-inp').value);
          if (Math.abs(v - aCfg.fAns) <= 2) {
            state.slide = 1; state.done = true; api.sound.success();
            const pct = Math.max(40, 100 - state.errors * 15);
            const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
            api.setFeedback('🎉 <strong>Moveu!</strong> f_at,máx = ' + aCfg.mu + ' × ' + (aCfg.m * 10) + ' = ' + aCfg.fAns + ' N!', 'success');
            setTimeout(() => {
              api.complete({
                percent: pct, stars, details: state.errors + ' erro(s) (n=' + pCfg.minN + ', f_at=' + aCfg.fAns + ' N)',
                summary: 'Você dimensionou <strong>' + pCfg.minN + ' polias móveis</strong> e venceu o atrito estático de <strong>' + aCfg.fAns + ' N</strong>.',
                concept: 'Polias móveis dividem o esforço por <code>2ⁿ</code>; já o atrito estático máximo vale <code>f_at = μₑ·N</code> e impede o início do deslizamento.'
              });
            }, 850);
          } else {
            state.errors++; api.sound.error();
            api.setFeedback('❌ ' + (v < aCfg.fAns ? 'Não se mexeu! Força menor que o atrito máximo.' : 'Força acima do mínimo exato!') + ' Calcule N = m·g e f_at = μₑ·N.', 'warn');
          }
        };
      }
    }
    renderStage();
    return state;
  },
  update(state, dt) {
    if (state.lift > 0 && state.lift < 45) state.lift += dt * 45;
    if (state.slide > 0 && state.slide < 140) state.slide += dt * 160;
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    if (state.stage === 1) {
      ctx.fillStyle = '#475569'; ctx.fillRect(180, 40, 400, 16);
      // Draw fixed + movable pulleys
      for (let i = 0; i < Math.max(1, state.nPolias); i++) {
        const px = 260 + i * 70, py = 120 + i * 25;
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(px - 18, 56); ctx.lineTo(px - 18, py); ctx.moveTo(px + 18, py); ctx.lineTo(px + 18, 56); ctx.stroke();
        ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(px, py, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
      }
      const boxY = 300 - state.lift;
      ctx.fillStyle = '#b45309'; ctx.fillRect(230, boxY, 90, 70);
      ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText(state.pCfg.peso + ' N', 250, boxY + 40);
      ctx.fillStyle = '#4ade80'; ctx.fillText('Polias móveis: ' + state.nPolias, 490, 320);
    } else {
      ctx.fillStyle = '#334155'; ctx.fillRect(0, 330, w, 110);
      const bx = 220 + state.slide;
      ctx.fillStyle = '#b45309'; ctx.fillRect(bx, 240, 110, 90);
      ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 16px Segoe UI'; ctx.fillText(state.aCfg.m + ' kg', bx + 32, 290);
      state.api.drawArrow(ctx, bx - 70, 285, bx - 4, 285, '#4ade80', 'F');
      state.api.drawArrow(ctx, bx + 110, 322, bx + 40, 322, '#f87171', 'f_at');
      state.api.drawArrow(ctx, bx + 55, 240, bx + 55, 175, '#38bdf8', 'N');
      state.api.drawArrow(ctx, bx + 55, 330, bx + 55, 395, '#fbbf24', 'P');
    }
  }
};`
  },

  // =========================================================================
  // #11 — 1E2: Força Resultante (Decomposição de Forças e Equilíbrio)
  // =========================================================================
  {
    num: 11,
    header: '(G~F1~1E2 Força Resultante - Decomposição Vetorial~Média~Médio~4~50~Equilíbrio de Forças~Decomponha a força inclinada (cos θ e sen θ) e encontre o módulo da força resultante no bloco!~🧭~f1-forca-resultante~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Uma força inclinada <strong>F</strong> (ângulo 37° ou 53°) e uma força oposta <strong>F₂</strong> atuam sobre um bloco. Calcule a <strong>resultante horizontal (F_Rx)</strong> e a <strong>componente vertical (F_y)</strong>!',
  hint: 'Decomponha F: F_x = F · cos(θ) e F_y = F · sen(θ). Depois some no eixo horizontal: F_Rx = F_x − F₂.',
  init(api) {
    // 3-4-5 triangle: cos(37°)=0.8, sen(37°)=0.6; cos(53°)=0.6, sen(53°)=0.8
    const cfg = api.pick([
      { F: 50,  ang: 37, cos: 0.8, sen: 0.6, F2: 15, ansRx: 25, ansFy: 30 },
      { F: 100, ang: 37, cos: 0.8, sen: 0.6, F2: 30, ansRx: 50, ansFy: 60 },
      { F: 50,  ang: 53, cos: 0.6, sen: 0.8, F2: 10, ansRx: 20, ansFy: 40 },
      { F: 100, ang: 53, cos: 0.6, sen: 0.8, F2: 25, ansRx: 35, ansFy: 80 },
      { F: 150, ang: 37, cos: 0.8, sen: 0.6, F2: 40, ansRx: 80, ansFy: 90 }
    ]);
    const state = { api, cfg, errors: 0, done: false };
    api.setData([
      { label: 'Força inclinada (F)', value: cfg.F + ' N a ' + cfg.ang + '°' },
      { label: 'Força oposta (F₂)', value: cfg.F2 + ' N (← esquerda)' },
      { label: 'Trigonometria dada', value: 'cos(' + cfg.ang + '°) = ' + cfg.cos.toString().replace('.', ',') + '  |  sen(' + cfg.ang + '°) = ' + cfg.sen.toString().replace('.', ','), full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Resultante horizontal F_Rx (N)</span></div><input type="number" id="fr-x" placeholder="F·cosθ − F₂"></div><div class="ctrl-group"><div class="ctrl-label"><span>Componente vertical F_y (N)</span></div><input type="number" id="fr-y" placeholder="F·senθ"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-fr-ok">✅ Validar Resultante</button></div>');
    document.getElementById('btn-fr-ok').onclick = () => {
      if (state.done) return;
      const vx = Number(document.getElementById('fr-x').value), vy = Number(document.getElementById('fr-y').value);
      if (vx === cfg.ansRx && vy === cfg.ansFy) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Correto!</strong> F_Rx = ' + cfg.ansRx + ' N (→) e F_y = ' + cfg.ansFy + ' N (↑)!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s)',
            summary: 'Você decompôs corretamente a força inclinada obtendo <strong>F_Rx = ' + cfg.ansRx + ' N</strong> e <strong>F_y = ' + cfg.ansFy + ' N</strong>.',
            concept: 'Decompor forças nos eixos X e Y (<code>F_x = F·cosθ</code>, <code>F_y = F·senθ</code>) transforma qualquer problema 2D em somas simples em cada eixo!'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (vx !== cfg.ansRx ? 'Revise F_Rx = F·cosθ − F₂. ' : 'F_Rx certo! ') + (vy !== cfg.ansFy ? 'Revise F_y = F·senθ.' : 'F_y certo!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 310, w, 130);
    const cx = 360, cy = 265;
    ctx.fillStyle = '#475569'; ctx.fillRect(cx - 50, cy - 45, 100, 90);
    ctx.strokeStyle = '#94a3b8'; ctx.strokeRect(cx - 50, cy - 45, 100, 90);
    const rad = state.cfg.ang * Math.PI / 180;
    const fx = Math.cos(rad) * 145, fy = Math.sin(rad) * 145;
    // Dashed projections
    ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.moveTo(cx + fx, cy - fy); ctx.lineTo(cx + fx, cy); ctx.moveTo(cx + fx, cy - fy); ctx.lineTo(cx, cy - fy); ctx.stroke(); ctx.restore();
    state.api.drawArrow(ctx, cx, cy, cx + fx, cy - fy, '#fbbf24', 'F = ' + state.cfg.F + ' N (' + state.cfg.ang + '°)');
    state.api.drawArrow(ctx, cx, cy, cx + fx, cy, '#4ade80', 'F_x');
    state.api.drawArrow(ctx, cx, cy, cx, cy - fy, '#38bdf8', 'F_y');
    state.api.drawArrow(ctx, cx - 50, cy, cx - 140, cy, '#f87171', 'F₂ = ' + state.cfg.F2 + ' N');
  }
};`
  },

  // =========================================================================
  // #12 — 1E3: Leis de Newton (2ª Lei F_R = m·a — Sistema de 2 Blocos + Polia)
  // =========================================================================
  {
    num: 12,
    header: '(G~F1~1E3 Leis de Newton - 2ª Lei e Tração~Difícil~Médio~6~80~Máquina de Atwood (Newton)~Calcule a aceleração do sistema e a tração no cabo para movimentar os blocos sem arrebentar a corda!~⚖️~f1-newton-blocos~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um bloco A sobre uma mesa sem atrito é puxado por um bloco suspenso B via polia. Calcule a <strong>aceleração (a)</strong> do conjunto e a <strong>tração (T)</strong> no fio!',
  hint: 'Sistema todo: P_B = (m_A + m_B) · a ⇒ a = (m_B · g) / (m_A + m_B). Para achar a tração T, olhe só para o bloco A na horizontal: T = m_A · a!',
  init(api) {
    const cfg = api.pick([
      { mA: 6, mB: 4, aAns: 4, TAns: 24 },
      { mA: 8, mB: 2, aAns: 2, TAns: 16 },
      { mA: 5, mB: 5, aAns: 5, TAns: 25 },
      { mA: 12, mB: 8, aAns: 4, TAns: 48 },
      { mA: 4, mB: 6, aAns: 6, TAns: 24 },
      { mA: 7, mB: 3, aAns: 3, TAns: 21 }
    ]);
    const state = { api, cfg, dist: 0, running: false, errors: 0, done: false };
    api.setData([
      { label: 'Bloco A (mesa lisa)', value: 'm_A = ' + cfg.mA + ' kg' },
      { label: 'Bloco B (suspenso)', value: 'm_B = ' + cfg.mB + ' kg' },
      { label: 'Gravidade (g)', value: '10 m/s²' },
      { label: '2ª Lei de Newton', value: 'F_R = m · a' }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Aceleração do sistema a (m/s²)</span></div><input type="number" id="nw-a" step="0.5" placeholder="Ex: 4"></div><div class="ctrl-group"><div class="ctrl-label"><span>Tração no fio T (N)</span></div><input type="number" id="nw-t" step="1" placeholder="Ex: 24"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-nw-go">▶️ Liberar Sistema</button></div>');
    document.getElementById('btn-nw-go').onclick = () => {
      if (state.done) return;
      const va = parseFloat(document.getElementById('nw-a').value), vt = parseFloat(document.getElementById('nw-t').value);
      if (isNaN(va) || isNaN(vt)) return;
      if (Math.abs(va - cfg.aAns) <= 0.1 && Math.abs(vt - cfg.TAns) <= 0.5) {
        state.running = true; state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 16);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Perfeito!</strong> a = ' + cfg.aAns + ' m/s² e tração T = ' + cfg.TAns + ' N!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (a=' + cfg.aAns + ', T=' + cfg.TAns + ')',
            summary: 'Você aplicou a 2ª Lei de Newton obtendo <strong>a = ' + cfg.aAns + ' m/s²</strong> e <strong>T = ' + cfg.TAns + ' N</strong>.',
            concept: 'Em blocos acoplados, a aceleração é comum (<code>a = F_R / m_total</code>) e a força interna de tração obedece à 3ª Lei (ação e reação: mesma intensidade em A e B)!'
          });
        }, 1000);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (Math.abs(va - cfg.aAns) > 0.1 ? 'Revise a = (m_B·g)/(m_A+m_B). ' : 'Aceleração certa! ') + (Math.abs(vt - cfg.TAns) > 0.5 ? 'Revise T = m_A·a.' : 'Tração certa!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { if (state.running && state.dist < 130) state.dist += dt * 110; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Table
    ctx.fillStyle = '#334155'; ctx.fillRect(80, 210, 410, 200);
    // Pulley at corner
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(500, 198, 18, 0, Math.PI * 2); ctx.fill();
    // Rope
    const ax = 180 + state.dist, by = 220 + state.dist;
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ax + 40, 180); ctx.lineTo(500, 180); ctx.moveTo(518, 198); ctx.lineTo(518, by); ctx.stroke();
    // Block A
    ctx.fillStyle = '#2F9E41'; ctx.fillRect(ax - 40, 150, 80, 60);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText('A: ' + state.cfg.mA + 'kg', ax - 28, 185);
    // Block B
    ctx.fillStyle = '#0284c7'; ctx.fillRect(488, by, 60, 56);
    ctx.fillStyle = '#fff'; ctx.fillText('B: ' + state.cfg.mB + 'kg', 494, by + 33);
    state.api.drawArrow(ctx, ax + 40, 180, ax + 95, 180, '#fbbf24', 'T');
    state.api.drawArrow(ctx, 518, by + 56, 518, by + 110, '#f87171', 'P_B');
  }
};`
  },

  // =========================================================================
  // #13 — 1F1: Estática de Corpos Extensos (Torque e Equilíbrio da Gangorra)
  // =========================================================================
  {
    num: 13,
    header: '(G~F1~1F1 Estática - Torque e Momento de Força~Difícil~Médio~5~70~Gangorra do Torque~Posicione o contrapeso na distância exata para zerar o torque resultante (Στ = 0) antes de soltar as travas!~⚖️~f1-estatica-torque~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Há dois pesos no lado esquerdo da gangorra. Posicione o <strong>contrapeso</strong> no lado direito para equilibrar a barra perfeitamente (<strong>Στ = 0</strong>)!',
  hint: 'Equilíbrio de rotação: soma dos torques à esquerda = soma dos torques à direita (m₁·d₁ + m₂·d₂ = m_dir · d_dir).',
  init(api) {
    const cfg = api.pick([
      { left: [{ m: 10, d: 3 }, { m: 5, d: 2 }], mRight: 10, dAns: 4 },  // 30+10 = 40 => 40/10 = 4m
      { left: [{ m: 6, d: 4 },  { m: 8, d: 2 }], mRight: 8,  dAns: 5 },  // 24+16 = 40 => 40/8 = 5m
      { left: [{ m: 12, d: 3 }, { m: 6, d: 2 }], mRight: 16, dAns: 3 },  // 36+12 = 48 => 48/16 = 3m
      { left: [{ m: 5, d: 5 },  { m: 5, d: 1 }], mRight: 10, dAns: 3 },  // 25+5 = 30 => 30/10 = 3m
      { left: [{ m: 8, d: 4 },  { m: 4, d: 3 }], mRight: 11, dAns: 4 }   // 32+12 = 44 => 44/11 = 4m
    ]);
    const state = { api, cfg, dRight: 1, tilt: 0, targetTilt: 0, unlocked: false, tries: 0, done: false };
    api.setData([
      { label: 'Lado esquerdo 1', value: cfg.left[0].m + ' kg a ' + cfg.left[0].d + ' m' },
      { label: 'Lado esquerdo 2', value: cfg.left[1].m + ' kg a ' + cfg.left[1].d + ' m' },
      { label: 'Contrapeso direito', value: cfg.mRight + ' kg' },
      { label: 'Condição de equilíbrio', value: 'Στ_esq = Στ_dir' }
    ]);
    api.setStats(['d_dir = 1,0 m', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Distância do contrapeso (d_dir)</span><span class="val" id="tq-d">1,0 m</span></div><input type="range" id="tq-sl" min="0.5" max="5.5" step="0.5" value="1"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-tq-go">🔓 Soltar Travas da Gangorra</button></div>');
    const sl = document.getElementById('tq-sl');
    sl.oninput = () => { state.dRight = parseFloat(sl.value); state.unlocked = false; state.targetTilt = 0; document.getElementById('tq-d').textContent = state.dRight.toFixed(1).replace('.', ',') + ' m'; api.setStats(['d_dir = ' + state.dRight.toFixed(1).replace('.', ',') + ' m', 'Tentativas: ' + state.tries]); };
    document.getElementById('btn-tq-go').onclick = () => {
      if (state.done) return;
      state.tries++; state.unlocked = true;
      const tLeft = (cfg.left[0].m * cfg.left[0].d + cfg.left[1].m * cfg.left[1].d) * 10;
      const tRight = cfg.mRight * state.dRight * 10;
      if (Math.abs(tLeft - tRight) <= 1) {
        state.targetTilt = 0; state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 16);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('⚖️ <strong>EQUILÍBRIO PERFEITO!</strong> τ_esq = τ_dir = ' + tLeft + ' N·m!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'd=' + state.dRight + ' m, ' + state.tries + ' tent.',
            summary: 'Você equilibrou a gangorra colocando ' + cfg.mRight + ' kg a <strong>' + cfg.dRight + ' m</strong> do pivô (' + state.tries + ' tentativa(s)).',
            concept: 'O torque (<code>τ = F·d</code>) depende tanto da força quanto da distância ao ponto de apoio (braço de alavanca). Para não girar, <code>Στ = 0</code>!'
          });
        }, 750);
      } else {
        state.targetTilt = tLeft > tRight ? -0.24 : 0.24;
        api.sound.error();
        api.setFeedback('❌ <strong>Tombou para a ' + (tLeft > tRight ? 'esquerda' : 'direita') + '!</strong> τ_esq = ' + tLeft + ' N·m vs τ_dir = ' + tRight + ' N·m.', 'warn');
      }
    };
    return state;
  },
  update(state, dt) { state.tilt += (state.targetTilt - state.tilt) * Math.min(1, dt * 6); },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 355, w, 85);
    // Fulcrum triangle
    ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.moveTo(380, 265); ctx.lineTo(345, 355); ctx.lineTo(415, 355); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(380, 265); ctx.rotate(state.tilt);
    // Plank
    ctx.fillStyle = '#d97706'; ctx.fillRect(-310, -8, 620, 16);
    // Meter marks
    ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 11px Segoe UI'; ctx.textAlign = 'center';
    for (let m = -5; m <= 5; m++) {
      if (m === 0) continue;
      ctx.fillRect(m * 55, -8, 2, 16);
      ctx.fillText(Math.abs(m) + 'm', m * 55, 24);
    }
    // Left weights
    state.cfg.left.forEach(item => {
      const x = -item.d * 55;
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(x - 18, -46, 36, 38);
      ctx.fillStyle = '#0f172a'; ctx.fillText(item.m + 'kg', x, -22);
    });
    // Right weight
    const rx = state.dRight * 55;
    ctx.fillStyle = '#2F9E41'; ctx.fillRect(rx - 20, -48, 40, 40);
    ctx.fillStyle = '#fff'; ctx.fillText(state.cfg.mRight + 'kg', rx, -24);
    ctx.restore();
    ctx.textAlign = 'left';
  }
};`
  },

  // =========================================================================
  // #14 — 1G1: Trabalho (Força Constante, Área F×d e Força Elástica)
  // =========================================================================
  {
    num: 14,
    header: '(G~F1~1G1 Trabalho - Área F×d e Força Elástica~Média~Médio~4~50~Gráfico do Trabalho (F×d)~Calcule o trabalho realizado a partir da área sob o gráfico Força × Deslocamento!~📈~f1-trabalho-grafico~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Uma força varia conforme o gráfico <strong>F × d</strong> (primeiro sobe linearmente como mola, depois fica constante). Calcule o <strong>trabalho total (τ)</strong> em Joules!',
  hint: 'O trabalho é numericamente igual à ÁREA sob a curva F × d: Área do triângulo (b·h/2) + Área do retângulo (b·h)!',
  init(api) {
    const cfg = api.pick([
      { d1: 4, d2: 10, Fmax: 30, ans: 240 }, // tri: 4*30/2=60; rect: 6*30=180 => 240
      { d1: 6, d2: 10, Fmax: 20, ans: 140 }, // tri: 60; rect: 80 => 140
      { d1: 4, d2: 8,  Fmax: 50, ans: 300 }, // tri: 100; rect: 200 => 300
      { d1: 5, d2: 11, Fmax: 40, ans: 340 }, // tri: 100; rect: 240 => 340
      { d1: 8, d2: 12, Fmax: 25, ans: 200 }  // tri: 100; rect: 100 => 200
    ]);
    const state = { api, cfg, fillProg: 0, errors: 0, done: false };
    api.setData([
      { label: 'Trecho 1 (0 → ' + cfg.d1 + ' m)', value: 'Triângulo (0 até ' + cfg.Fmax + ' N)' },
      { label: 'Trecho 2 (' + cfg.d1 + ' → ' + cfg.d2 + ' m)', value: 'Constante (' + cfg.Fmax + ' N)' },
      { label: 'Propriedade gráfica', value: 'τ = Área sob o gráfico F × d', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Trabalho total τ (Joules)</span></div><input type="number" id="tr-inp" placeholder="Digite em J..."></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-tr-ok">✅ Validar Trabalho</button></div>');
    document.getElementById('btn-tr-ok').onclick = () => {
      if (state.done) return;
      const v = Number(document.getElementById('tr-inp').value);
      if (Math.abs(v - cfg.ans) <= 1) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Exato!</strong> Área total = ' + cfg.ans + ' J!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (τ=' + cfg.ans + ' J)',
            summary: 'Você calculou o trabalho total pela área do gráfico: <strong>' + cfg.ans + ' J</strong>.',
            concept: 'Quando a força varia com a posição (como na força elástica), o trabalho corresponde exatamente à <code>área sob a curva F × d</code>.'
          });
        }, 850);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + v + ' J não confere. Some a área do triângulo (base ' + cfg.d1 + ', altura ' + cfg.Fmax + ') com a do retângulo (base ' + (cfg.d2 - cfg.d1) + ', altura ' + cfg.Fmax + ')!', 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { if (state.done && state.fillProg < 1) state.fillProg = Math.min(1, state.fillProg + dt * 1.8); },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const ox = 100, oy = 350, gw = 560, gh = 260;
    const tx = d => ox + (d / state.cfg.d2) * gw;
    const ty = f => oy - (f / (state.cfg.Fmax * 1.15)) * gh;
    // Shaded area
    ctx.fillStyle = state.done ? 'rgba(47,158,65,0.45)' : 'rgba(56,189,248,0.22)';
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(tx(state.cfg.d1), ty(state.cfg.Fmax)); ctx.lineTo(tx(state.cfg.d2), ty(state.cfg.Fmax)); ctx.lineTo(tx(state.cfg.d2), oy); ctx.closePath(); ctx.fill();
    // Divider line
    ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = '#fbbf24';
    ctx.beginPath(); ctx.moveTo(tx(state.cfg.d1), ty(state.cfg.Fmax)); ctx.lineTo(tx(state.cfg.d1), oy); ctx.stroke(); ctx.restore();
    // Curve
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(tx(state.cfg.d1), ty(state.cfg.Fmax)); ctx.lineTo(tx(state.cfg.d2), ty(state.cfg.Fmax)); ctx.stroke();
    // Axes
    state.api.drawArrow(ctx, ox, oy, ox + gw + 30, oy, '#cbd5e1', 'd (m)');
    state.api.drawArrow(ctx, ox, oy, ox, oy - gh - 25, '#cbd5e1', 'F (N)');
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('0', ox - 16, oy + 18);
    ctx.fillText(state.cfg.d1 + ' m', tx(state.cfg.d1) - 12, oy + 22);
    ctx.fillText(state.cfg.d2 + ' m', tx(state.cfg.d2) - 12, oy + 22);
    ctx.fillText(state.cfg.Fmax + ' N', ox - 52, ty(state.cfg.Fmax) + 5);
  }
};`
  },

  // =========================================================================
  // #15 — 1G2/1G3: Energia Mecânica (Conservação Ec + Ep na Montanha-Russa)
  // =========================================================================
  {
    num: 15,
    header: '(G~F1~1G2 Energia - Conservação da Energia Mecânica~Difícil~Médio~6~80~Montanha-Russa da Energia~Ajuste a altura inicial do carrinho (sem atrito) para atingir a velocidade alvo no vale e vencer a 2ª colina!~🎢~f1-energia-montanha~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Ajuste a altura inicial <strong>h₀</strong> (partindo do repouso, sem atrito, g = 10 m/s²) para que o carrinho passe pelo ponto mais baixo (h = 0) com velocidade exata <strong>v_alvo</strong>!',
  hint: 'Conservação da energia mecânica: m·g·h₀ = ½·m·v² ⇒ a massa cancela! Logo h₀ = v² / (2·g).',
  init(api) {
    const cfg = api.pick([
      { vTarget: 10, hAns: 5,  m: 200 },
      { vTarget: 20, hAns: 20, m: 300 },
      { vTarget: 14, hAns: 9.8, m: 250 },
      { vTarget: 16, hAns: 12.8, m: 200 },
      { vTarget: 18, hAns: 16.2, m: 400 }
    ]);
    const state = { api, cfg, h0: 8, prog: 0, running: false, tries: 0, done: false };
    api.setData([
      { label: 'Velocidade alvo no vale', value: cfg.vTarget + ' m/s' },
      { label: 'Massa do carrinho', value: cfg.m + ' kg' },
      { label: 'Gravidade (g)', value: '10 m/s² (sem atrito)' },
      { label: 'Conservação', value: 'E_p(topo) = E_c(vale)' }
    ]);
    api.setStats(['h₀ = 8,0 m', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Altura inicial (h₀)</span><span class="val" id="en-h">8,0 m</span></div><input type="range" id="en-sl" min="2" max="24" step="0.2" value="8"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-en-go">🎢 Soltar Carrinho</button></div>');
    const sl = document.getElementById('en-sl');
    sl.oninput = () => { state.h0 = parseFloat(sl.value); document.getElementById('en-h').textContent = state.h0.toFixed(1).replace('.', ',') + ' m'; if (!state.running) state.prog = 0; };
    document.getElementById('btn-en-go').onclick = () => {
      if (state.running || state.done) return;
      state.tries++; state.prog = 0; state.running = true; api.sound.pump();
    };
    state.onReachBottom = () => {
      state.running = false;
      const vGot = Math.sqrt(2 * 10 * state.h0);
      if (Math.abs(vGot - cfg.vTarget) <= 0.35) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - (state.tries - 1) * 15);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Velocidade perfeita!</strong> v = √(2·10·' + state.h0.toFixed(1) + ') = <strong>' + vGot.toFixed(1) + ' m/s</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: 'h₀=' + state.h0.toFixed(1) + ' m, ' + state.tries + ' tent.',
            summary: 'Com <strong>h₀ = ' + state.h0.toFixed(1).replace('.', ',') + ' m</strong>, toda energia potencial virou cinética atingindo <strong>' + cfg.vTarget + ' m/s</strong>!',
            concept: 'Em sistemas conservativos (sem atrito), <code>E_m = mgh + ½mv²</code> permanece constante — e a velocidade no vale independe da massa do carrinho!'
          });
        }, 800);
      } else {
        api.sound.error();
        api.setFeedback('❌ No vale o carrinho atingiu <strong>' + vGot.toFixed(1).replace('.', ',') + ' m/s</strong> (alvo: ' + cfg.vTarget + ' m/s). ' + (vGot < cfg.vTarget ? 'Aumente h₀!' : 'Diminua h₀!'), 'warn');
      }
      api.setStats(['h₀ = ' + state.h0.toFixed(1) + ' m', 'v obtida: ' + vGot.toFixed(1) + ' m/s', 'Tent: ' + state.tries]);
    };
    return state;
  },
  update(state, dt) {
    if (!state.running) return;
    state.prog += dt * 0.9;
    if (state.prog >= 1) { state.prog = 1; state.onReachBottom(); }
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const groundY = 360, topY = groundY - state.h0 * 10.5;
    // Track curve from (90, topY) down to valley (440, groundY) then up right
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 6; ctx.beginPath();
    for (let x = 90; x <= 680; x += 10) {
      let y;
      if (x <= 440) { const u = (x - 90) / 350; y = topY + (groundY - topY) * Math.sin(u * Math.PI / 2); }
      else { const u = (x - 440) / 240; y = groundY - 120 * (1 - Math.cos(u * Math.PI / 2)); }
      if (x === 90) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    // Cart position along descent
    const cx = 90 + state.prog * 350;
    const cy = topY + (groundY - topY) * Math.sin(state.prog * Math.PI / 2);
    ctx.fillStyle = '#CD191E'; ctx.beginPath(); ctx.arc(cx, cy - 12, 12, 0, Math.PI * 2); ctx.fill();
    // Live Energy Bars (Ep and Ec)
    const epFrac = Math.max(0, (groundY - cy) / (groundY - topY + 0.001));
    const ecFrac = 1 - epFrac;
    ctx.fillStyle = '#1e293b'; ctx.fillRect(540, 30, 190, 130); ctx.strokeStyle = '#475569'; ctx.strokeRect(540, 30, 190, 130);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(565, 135 - epFrac * 80, 45, epFrac * 80);
    ctx.fillStyle = '#4ade80'; ctx.fillRect(650, 135 - ecFrac * 80, 45, ecFrac * 80);
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Segoe UI';
    ctx.fillText('E_p', 578, 152); ctx.fillText('E_c', 663, 152); ctx.fillText('Energia (E_m = const.)', 562, 48);
  }
};`
  },

  // =========================================================================
  // #16 — 1G4: Potência Mecânica (P = τ / Δt = m·g·h / Δt)
  // =========================================================================
  {
    num: 16,
    header: '(G~F1~1G4 Potência - Trabalho por Tempo~Fácil~Médio~4~50~Guindaste na Obra (Potência)~Dimensione a potência mínima em kW do motor para erguer a viga no prazo sem superdimensionar!~🏗️~f1-potencia-guindaste~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Selecione a <strong>potência mínima (em kW)</strong> do motor do guindaste para içar a viga de aço até a altura <strong>h</strong> dentro do tempo limite <strong>Δt</strong>!',
  hint: 'Trabalho para erguer a viga: τ = m · g · h (em Joules). Potência: P = τ / Δt (em Watts). Divida por 1000 para obter kW!',
  init(api) {
    const cfg = api.pick([
      { m: 500,  h: 20, dt: 10, pKw: 10 }, // 100.000 J / 10 s = 10 kW
      { m: 600,  h: 15, dt: 15, pKw: 6 },  // 90.000 / 15 = 6 kW
      { m: 800,  h: 12, dt: 8,  pKw: 12 }, // 96.000 / 8 = 12 kW
      { m: 400,  h: 25, dt: 20, pKw: 5 },  // 100.000 / 20 = 5 kW
      { m: 1000, h: 18, dt: 12, pKw: 15 }  // 180.000 / 12 = 15 kW
    ]);
    const state = { api, cfg, selKw: 4, liftFrac: 0, running: false, tries: 0, done: false };
    api.setData([
      { label: 'Massa da viga (m)', value: cfg.m + ' kg (g = 10 m/s²)' },
      { label: 'Altura de içamento (h)', value: cfg.h + ' m' },
      { label: 'Tempo máximo (Δt)', value: cfg.dt + ' s' },
      { label: 'Potência', value: 'P = τ / Δt = (m·g·h) / Δt' }
    ]);
    api.setStats(['Motor: 4 kW', 'Tentativas: 0']);
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Potência do motor selecionado</span><span class="val" id="pt-kw">4 kW</span></div><input type="range" id="pt-sl" min="2" max="20" step="1" value="4"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-pt-go">🏗️ Acionar Guindaste</button></div>');
    document.getElementById('pt-sl').oninput = e => { state.selKw = Number(e.target.value); document.getElementById('pt-kw').textContent = state.selKw + ' kW'; api.setStats(['Motor: ' + state.selKw + ' kW', 'Tentativas: ' + state.tries]); };
    document.getElementById('btn-pt-go').onclick = () => {
      if (state.running || state.done) return;
      state.tries++; state.liftFrac = 0; state.running = true; api.sound.pump();
    };
    state.onFinish = () => {
      state.running = false;
      const tReal = (cfg.m * 10 * cfg.h) / (state.selKw * 1000);
      if (state.selKw < cfg.pKw) {
        api.sound.error();
        api.setFeedback('🐢 <strong>Motor fraco!</strong> Com ' + state.selKw + ' kW levaria <strong>' + tReal.toFixed(1) + ' s</strong> (limite: ' + cfg.dt + ' s).', 'danger');
      } else {
        state.done = true; api.sound.success();
        const over = state.selKw - cfg.pKw;
        const pct = Math.max(40, 100 - over * 8 - (state.tries - 1) * 14);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('✅ <strong>Viga içada no prazo!</strong> Tempo: ' + tReal.toFixed(1) + ' s (motor ideal: ' + cfg.pKw + ' kW).', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.selKw + ' kW (ideal: ' + cfg.pKw + ' kW), ' + state.tries + ' tent.',
            summary: 'Você escolheu um motor de <strong>' + state.selKw + ' kW</strong> (mínimo exato: ' + cfg.pKw + ' kW) em ' + state.tries + ' tentativa(s).',
            concept: 'Potência mede a rapidez com que o trabalho é realizado: <code>P = τ / Δt</code> (1 kW = 1.000 J/s).'
          });
        }, 700);
      }
    };
    return state;
  },
  update(state, dt) { if (state.running) { state.liftFrac += dt * 1.1; if (state.liftFrac >= 1) { state.liftFrac = 1; state.onFinish(); } } },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 375, w, 65);
    // Crane tower & boom
    ctx.fillStyle = '#eab308'; ctx.fillRect(150, 70, 26, 305); ctx.fillRect(120, 70, 440, 20);
    // Cable & steel beam
    const beamY = 335 - state.liftFrac * 200;
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(450, 90); ctx.lineTo(450, beamY); ctx.stroke();
    ctx.fillStyle = '#64748b'; ctx.fillRect(380, beamY, 140, 26);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText(state.cfg.m + ' kg', 428, beamY + 18);
    // Target height line
    ctx.save(); ctx.setLineDash([6, 5]); ctx.strokeStyle = '#4ade80'; ctx.beginPath(); ctx.moveTo(320, 135); ctx.lineTo(600, 135); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#4ade80'; ctx.fillText('h = ' + state.cfg.h + ' m', 610, 140);
  }
};`
  }
];
