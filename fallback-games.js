/* LabFísica IFSC — Banco Padrão dos 10 Jogos (formato idêntico à aba BancoJogos da Planilha)
 * Formato do cabeçalho:
 * (G~Disciplina-Nível~Assunto~Dificuldade~Nível Acadêmico~Duração(min)~Pontuação Sugerida~Título~Descrição~Ícone~ID~G)
 */
window.LABFISICA_DEFAULT_GAMES = [
  {
    num: 1,
    header: '(G~F2~Hidrostática - Princípio de Pascal~Bem Fácil~Médio~2~20~O Macaco Hidráulico~Bombeie a alavanca do macaco hidráulico para erguer o carro até a altura da manutenção.~🚗~hidro-macaco~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Acione a alavanca para erguer o carro até a altura alvo!',
  hint: 'Pelo Princípio de Pascal, a força multiplica na razão Aₛ/Aₑ, enquanto o deslocamento na saída diminui na mesma proporção!',
  init(api) {
    const cfg = api.pick([
      { massKg: 1200, Ae: 10, As: 100, stepCm: 4, targetCm: 40 },
      { massKg: 1500, Ae: 10, As: 120, stepCm: 4, targetCm: 36 },
      { massKg: 1000, Ae: 8,  As: 80,  stepCm: 5, targetCm: 45 },
      { massKg: 1800, Ae: 12, As: 120, stepCm: 4, targetCm: 44 }
    ]);
    const ratio = cfg.As / cfg.Ae;
    const Fs = cfg.massKg * 10;
    const Fe = Math.round(Fs / ratio);
    const inputStrokeCm = Math.round(cfg.stepCm * ratio);

    const state = {
      api, heightCm: 0, targetCm: cfg.targetCm, stepCm: cfg.stepCm, pumps: 0,
      leverAngle: 0, leverAnim: 0, oilPulse: 0, done: false,
      Ae: cfg.Ae, As: cfg.As, Fe, Fs, massKg: cfg.massKg, ratio, inputStrokeCm,
      dynamicHint: 'Cada bombeada empurra o êmbolo menor ' + inputStrokeCm + ' cm, fazendo o carro subir ' + cfg.stepCm + ' cm com força ' + ratio + '× maior!'
    };

    api.setMission('🎯 <strong>Missão:</strong> Acione a alavanca (clique nela, no botão ou aperte <strong>Espaço</strong>) até levantar o carro de <strong>' + cfg.massKg + ' kg</strong> para <strong>' + cfg.targetCm + ' cm</strong>!');

    const doPump = () => {
      if (state.done) return;
      state.pumps++;
      state.leverAnim = 1;
      state.oilPulse = 1;
      state.heightCm = Math.min(state.targetCm, state.heightCm + state.stepCm);
      api.sound.pump();
      updateUI();
      if (state.heightCm >= state.targetCm) {
        state.done = true;
        api.setFeedback('✅ Carro erguido na altura exata! Observe como uma força menor aplicada em um deslocamento maior gerou uma força muito maior.', 'success');
        setTimeout(() => {
          api.complete({
            percent: 100,
            stars: 3,
            details: state.pumps + ' bombeadas (' + state.massKg + ' kg → ' + state.targetCm + ' cm)',
            summary: 'Você ergueu um carro de <strong>' + state.massKg + ' kg (' + state.Fs + ' N)</strong> até <strong>' + state.targetCm + ' cm</strong> usando <strong>' + state.pumps + ' bombeadas</strong>.',
            concept: 'Pelo Princípio de Pascal (<code>Fₑ/Aₑ = Fₛ/Aₛ</code>), a pressão se transmite integralmente pelo óleo. Como a área de saída é ' + state.ratio + '× maior, a força multiplica por ' + state.ratio + ', mas o deslocamento é ' + state.ratio + '× menor.'
          });
        }, 600);
      }
    };
    state.doPump = doPump;

    function updateUI() {
      api.setStats(['Altura: ' + state.heightCm + ' / ' + state.targetCm + ' cm', 'Bombeadas: ' + state.pumps]);
      api.setData([
        { label: 'Área entrada (Aₑ)', value: state.Ae + ' cm²' },
        { label: 'Área saída (Aₛ)', value: state.As + ' cm²' },
        { label: 'Força na alavanca (Fₑ)', value: state.Fe + ' N' },
        { label: 'Peso do carro (Fₛ)', value: state.Fs + ' N' },
        { label: 'Deslocamento/bombeada', value: 'Entrada: ' + state.inputStrokeCm + ' cm → Saída: ' + state.stepCm + ' cm', full: true }
      ]);
    }

    api.setControls('<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-pump" style="padding:14px;font-size:1.05rem;">⬇️ Bombear Alavanca (Espaço)</button></div><div class="ctrl-group" style="font-size:0.83rem;color:var(--text-muted);">Você também pode clicar diretamente na alavanca no desenho!</div>');
    document.getElementById('btn-pump').onclick = doPump;
    updateUI();
    return state;
  },
  onKeyDown(state, e) { if (e.code === 'Space') { e.preventDefault(); state.doPump(); } },
  onPointerDown(state, pt) { if (pt.x >= 70 && pt.x <= 260 && pt.y >= 150 && pt.y <= 360) state.doPump(); },
  update(state, dt) {
    if (state.leverAnim > 0) state.leverAnim = Math.max(0, state.leverAnim - dt * 4.5);
    state.leverAngle = Math.sin(state.leverAnim * Math.PI);
    if (state.oilPulse > 0) state.oilPulse = Math.max(0, state.oilPulse - dt * 2.5);
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 390, w, 50);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 390); ctx.lineTo(w, 390); ctx.stroke();

    const baseCarY = 270;
    const liftPx = (state.heightCm / state.targetCm) * 110;
    const targetLineY = baseCarY - 110;

    ctx.save(); ctx.setLineDash([7, 6]);
    ctx.strokeStyle = state.heightCm >= state.targetCm ? '#4ade80' : '#fbbf24'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(310, targetLineY); ctx.lineTo(710, targetLineY); ctx.stroke(); ctx.restore();
    ctx.fillStyle = state.heightCm >= state.targetCm ? '#4ade80' : '#fbbf24'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('META: ' + state.targetCm + ' cm', 610, targetLineY - 8);

    const oilColor = state.oilPulse > 0.1 ? '#facc15' : '#eab308';
    ctx.fillStyle = '#475569';
    ctx.fillRect(190, 270, 50, 120); ctx.fillRect(230, 355, 220, 35); ctx.fillRect(435, 240, 140, 150);

    const leftPistonY = 285 + state.leverAngle * 42;
    const rightPistonY = 345 - liftPx * 0.72;
    ctx.fillStyle = oilColor;
    ctx.fillRect(198, leftPistonY + 12, 34, 382 - (leftPistonY + 12));
    ctx.fillRect(228, 363, 215, 19);
    ctx.fillRect(445, rightPistonY + 14, 120, 382 - (rightPistonY + 14));
    if (state.oilPulse > 0.1) { ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Segoe UI'; ctx.fillText('→  →  →', 295, 378); }

    ctx.fillStyle = '#94a3b8'; ctx.fillRect(196, leftPistonY, 38, 14);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(210, leftPistonY - 40, 10, 40);

    const pivotX = 130, pivotY = 270, leverTipX = 85, leverTipY = 175 + state.leverAngle * 75;
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(leverTipX, leverTipY); ctx.lineTo(215, leftPistonY - 38); ctx.stroke();
    ctx.fillStyle = '#2F9E41'; ctx.beginPath(); ctx.arc(leverTipX, leverTipY, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#64748b'; ctx.fillRect(pivotX - 8, pivotY, 16, 120);
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(pivotX, pivotY, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('CLIQUE AQUI', 52, leverTipY - 20);

    ctx.fillStyle = '#94a3b8'; ctx.fillRect(443, rightPistonY, 124, 16);
    const platY = baseCarY - liftPx;
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(490, platY, 30, rightPistonY - platY);
    ctx.fillStyle = '#64748b'; ctx.fillRect(360, platY - 10, 290, 12);

    const carY = platY - 10;
    ctx.fillStyle = '#CD191E'; ctx.beginPath(); ctx.roundRect(380, carY - 58, 250, 42, 12); ctx.fill();
    ctx.fillStyle = '#991b1b'; ctx.beginPath();
    ctx.moveTo(425, carY - 58); ctx.lineTo(455, carY - 96); ctx.lineTo(560, carY - 96); ctx.lineTo(592, carY - 58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath(); ctx.moveTo(438, carY - 60); ctx.lineTo(460, carY - 88); ctx.lineTo(506, carY - 88); ctx.lineTo(506, carY - 60); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(514, carY - 60); ctx.lineTo(514, carY - 88); ctx.lineTo(555, carY - 88); ctx.lineTo(580, carY - 60); ctx.closePath(); ctx.fill();
    [428, 582].forEach(wx => {
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(wx, carY - 16, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(wx, carY - 16, 9, 0, Math.PI * 2); ctx.fill();
    });

    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('Aₑ = ' + state.Ae + ' cm²', 175, 416);
    ctx.fillText('Aₛ = ' + state.As + ' cm²', 462, 416);
    ctx.fillStyle = '#fde047'; ctx.fillText('ÓLEO (incompressível)', 270, 416);
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText('h = ' + state.heightCm + ' cm', 662, platY);
  }
};`
  },
  {
    num: 2,
    header: '(G~F2~Hidrostática - Pressão~Fácil~Médio~4~40~Balão na Cama de Pregos~Calcule o número mínimo de pregos para suportar o balão sem estourar.~🎈~hidro-balao~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Adicione pregos na tábua e clique em <strong>Testar</strong>. Quanto <em>menos pregos</em> (sem estourar) e menos estouros, maior sua pontuação!',
  hint: 'Use p = F / A_total, onde A_total = N × A_prego. Converta mm² para m² (1 mm² = 10⁻⁶ m²) e isole N: N ≥ F / (p_máx × A_prego).',
  init(api) {
    const cfg = api.pick([
      { forceN: 18, nailAreaMm2: 0.5, pMaxPa: 600000, minNails: 60 },
      { forceN: 15, nailAreaMm2: 0.5, pMaxPa: 600000, minNails: 50 },
      { forceN: 24, nailAreaMm2: 0.5, pMaxPa: 600000, minNails: 80 },
      { forceN: 18, nailAreaMm2: 0.4, pMaxPa: 500000, minNails: 90 },
      { forceN: 14, nailAreaMm2: 0.5, pMaxPa: 400000, minNails: 70 },
      { forceN: 27, nailAreaMm2: 0.6, pMaxPa: 600000, minNails: 75 },
      { forceN: 18, nailAreaMm2: 0.5, pMaxPa: 800000, minNails: 45 }
    ]);
    const state = {
      api, forceN: cfg.forceN, nailAreaMm2: cfg.nailAreaMm2, pMaxPa: cfg.pMaxPa, minNails: cfg.minNails,
      nails: 10, pops: 0, testing: false, testProgress: 0, popped: false, safe: false, particles: []
    };
    const pMaxLabel = (cfg.pMaxPa / 1e5).toFixed(1).replace('.', ',') + ' × 10⁵ Pa';
    const a1Label = cfg.nailAreaMm2.toFixed(1).replace('.', ',') + ' mm² (' + Math.round(cfg.nailAreaMm2 * 10) + '×10⁻⁷ m²)';

    function updateUI() {
      api.setStats(['Pregos: ' + state.nails, 'Estouros: ' + state.pops]);
      api.setData([
        { label: 'Força aplicada (F)', value: state.forceN + ' N' },
        { label: 'Área de 1 prego (A₁)', value: a1Label },
        { label: 'Pressão máx. do balão', value: pMaxLabel, full: true }
      ]);
      const inp = document.getElementById('nail-input');
      if (inp) inp.value = state.nails;
    }
    function setNails(n) {
      if (state.testing) return;
      state.nails = Math.max(1, Math.min(200, Math.round(n)));
      state.popped = false; state.safe = false;
      api.sound.click(); updateUI();
    }
    function runTest() {
      if (state.testing || state.safe) return;
      state.testing = true; state.testProgress = 0; state.popped = false; state.particles = [];
      api.setFeedback('⬇️ Pressionando o balão contra os pregos...', 'info');
    }
    state.onTestFinish = () => {
      state.testing = false;
      const p = state.forceN / (state.nails * state.nailAreaMm2 * 1e-6);
      if (p > state.pMaxPa + 1) {
        state.popped = true; state.pops++; api.sound.pop();
        for (let i = 0; i < 36; i++) {
          const ang = Math.random() * Math.PI * 2, spd = 80 + Math.random() * 220;
          state.particles.push({ x: 380, y: 230, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 60, life: 1, color: i % 2 === 0 ? '#CD191E' : '#fca5a5' });
        }
        api.setFeedback('💥 <strong>ESTOUROU!</strong> Com ' + state.nails + ' pregos, a pressão foi de <strong>' + (p / 1e5).toFixed(2).replace('.', ',') + ' × 10⁵ Pa</strong>, maior que o limite de ' + pMaxLabel + '. Adicione mais pregos!', 'danger');
        updateUI();
      } else {
        state.safe = true; api.sound.success();
        const extraNails = Math.max(0, state.nails - state.minNails);
        const pct = Math.max(30, Math.round(100 - extraNails * 1.2 - state.pops * 12));
        const stars = pct >= 88 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>AGUENTOU!</strong> Pressão aplicada: <strong>' + (p / 1e5).toFixed(2).replace('.', ',') + ' × 10⁵ Pa</strong> (limite: ' + pMaxLabel + ').', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars,
            details: state.nails + ' pregos (mín: ' + state.minNails + '), ' + state.pops + ' estouro(s)',
            summary: 'Você usou <strong>' + state.nails + ' pregos</strong> (mínimo teórico: ' + state.minNails + ') e estourou o balão <strong>' + state.pops + ' vez(es)</strong>.',
            concept: 'Como <code>p = F / A</code>, aumentar o número de pregos aumenta a área total de contato, dividindo a força e reduzindo a pressão em cada ponta.'
          });
        }, 700);
      }
    };
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Quantidade de pregos na tábua</span></div><div class="btn-row" style="margin-bottom:8px;"><button class="btn btn-ghost btn-sm" id="n-m10">-10</button><button class="btn btn-ghost btn-sm" id="n-m1">-1</button><input type="number" id="nail-input" min="1" max="200" value="' + state.nails + '" style="width:86px;text-align:center;"><button class="btn btn-ghost btn-sm" id="n-p1">+1</button><button class="btn btn-ghost btn-sm" id="n-p5">+5</button><button class="btn btn-ghost btn-sm" id="n-p10">+10</button></div></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-test-balloon">👇 Testar Balão nos Pregos</button></div>');
    document.getElementById('n-m10').onclick = () => setNails(state.nails - 10);
    document.getElementById('n-m1').onclick = () => setNails(state.nails - 1);
    document.getElementById('n-p1').onclick = () => setNails(state.nails + 1);
    document.getElementById('n-p5').onclick = () => setNails(state.nails + 5);
    document.getElementById('n-p10').onclick = () => setNails(state.nails + 10);
    document.getElementById('nail-input').onchange = e => setNails(Number(e.target.value) || 1);
    document.getElementById('btn-test-balloon').onclick = runTest;
    updateUI();
    return state;
  },
  update(state, dt) {
    if (state.testing) {
      state.testProgress += dt * 1.4;
      if (state.testProgress >= 1) { state.testProgress = 1; state.onTestFinish(); }
    }
    state.particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt; p.life -= dt * 1.3; });
    state.particles = state.particles.filter(p => p.life > 0);
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 365, w, 75);
    ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.roundRect(150, 340, 460, 28, 6); ctx.fill();
    ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2; ctx.stroke();

    const drawCount = Math.min(state.nails, 90);
    for (let i = 0; i < drawCount; i++) {
      const nx = drawCount === 1 ? 380 : 180 + (i / (drawCount - 1)) * 400;
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(nx, 340); ctx.lineTo(nx, 306); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(nx - 2, 308); ctx.lineTo(nx, 300); ctx.lineTo(nx + 2, 308); ctx.fill();
    }

    const pressOffset = state.testing ? state.testProgress * 58 : (state.safe ? 58 : 0);
    const plateY = 92 + pressOffset;

    if (!state.popped) {
      const squish = pressOffset * 0.42, rx = 148 + squish * 0.7, ry = 88 - squish * 0.55, cy = 300 - ry;
      const grad = ctx.createRadialGradient(340, cy - 25, 15, 380, cy, rx);
      grad.addColorStop(0, '#f87171'); grad.addColorStop(0.7, '#CD191E'); grad.addColorStop(1, '#991b1b');
      ctx.fillStyle = grad; ctx.beginPath(); ctx.ellipse(380, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.ellipse(325, cy - ry * 0.38, 38, 16, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#991b1b'; ctx.beginPath(); ctx.moveTo(380 - rx, cy); ctx.lineTo(380 - rx - 14, cy - 8); ctx.lineTo(380 - rx - 14, cy + 8); ctx.closePath(); ctx.fill();
    }

    ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.roundRect(260, plateY, 240, 20, 6); ctx.fill();
    ctx.fillStyle = '#475569'; ctx.fillRect(370, 20, 20, plateY - 20);
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 15px Segoe UI'; ctx.fillText('F = ' + state.forceN + ' N ↓', 400, Math.max(48, plateY - 12));

    state.particles.forEach(p => { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 14px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText(state.nails + ' prego(s) na tábua', 380, 359); ctx.textAlign = 'left';
  }
};`
  },
  {
    num: 3,
    header: '(G~F2~Hidrostática - Densidade~Média~Médio~5~60~O Ovo Equilibrista~Calcule a massa de sal para equilibrar o ovo em pé no meio do copo sem salgar demais.~🥚~hidro-ovo~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Dissolva sal na água até igualar a densidade do ovo!',
  hint: 'Use ρ = (m_água + m_sal) / V_água e calcule quantos gramas de sal são necessários no total. A colher comporta até 25 g por vez!',
  init(api) {
    const cfg = api.pick([
      { volMl: 500, eggDensity: 1.09, targetSaltG: 45, minSpoons: 2 },
      { volMl: 500, eggDensity: 1.07, targetSaltG: 35, minSpoons: 2 },
      { volMl: 400, eggDensity: 1.08, targetSaltG: 32, minSpoons: 2 },
      { volMl: 400, eggDensity: 1.10, targetSaltG: 40, minSpoons: 2 },
      { volMl: 600, eggDensity: 1.08, targetSaltG: 48, minSpoons: 2 },
      { volMl: 600, eggDensity: 1.09, targetSaltG: 54, minSpoons: 3 },
      { volMl: 500, eggDensity: 1.11, targetSaltG: 55, minSpoons: 3 }
    ]);
    const state = {
      api, volMl: cfg.volMl, waterMassG: cfg.volMl, eggDensity: cfg.eggDensity, minSpoons: cfg.minSpoons,
      tol: 0.008, saltG: 0, spoonG: 15, spoonsUsed: 0, waterChanges: 0,
      eggY: 326, eggAngle: Math.PI / 2, grains: [], oversalted: false, done: false,
      dynamicHint: 'A água tem ' + cfg.volMl + ' mL (' + cfg.volMl + ' g). Para ρ = (' + cfg.volMl + ' + m_sal) / ' + cfg.volMl + ' = ' + cfg.eggDensity.toFixed(2).replace('.', ',') + ' g/mL, calcule m_sal! Cada colher suporta até 25 g.'
    };
    api.setMission('🎯 <strong>Missão:</strong> Dissolva sal nos <strong>' + cfg.volMl + ' mL</strong> de água até a densidade igualar a do ovo (<strong>' + cfg.eggDensity.toFixed(2).replace('.', ',') + ' g/mL</strong>). Se salgar demais, terá que trocar a água!');

    function getSolDensity() { return (state.waterMassG + state.saltG) / state.volMl; }
    function updateUI() {
      const rho = getSolDensity();
      api.setStats(['Sal: ' + state.saltG.toFixed(1) + ' g', 'Colheres: ' + state.spoonsUsed, 'Trocas: ' + state.waterChanges]);
      api.setData([
        { label: 'Volume da água (V)', value: state.volMl + ' mL (constante)' },
        { label: 'Densidade água pura', value: '1,00 g/mL' },
        { label: 'Densidade do ovo', value: state.eggDensity.toFixed(2).replace('.', ',') + ' g/mL' },
        { label: 'Densidade atual', value: rho.toFixed(3).replace('.', ',') + ' g/mL' }
      ]);
      const btnAdd = document.getElementById('btn-add-salt');
      const btnChange = document.getElementById('btn-change-water');
      if (btnAdd) btnAdd.disabled = state.oversalted || state.done;
      if (btnChange) btnChange.style.display = state.oversalted ? 'inline-flex' : 'none';
    }
    function addSpoon() {
      if (state.oversalted || state.done) return;
      state.spoonsUsed++; state.saltG += state.spoonG; api.sound.splash();
      for (let i = 0; i < 30; i++) state.grains.push({ x: 340 + Math.random() * 80, y: 70 + Math.random() * 25, vy: 120 + Math.random() * 90, life: 1 });
      const rho = getSolDensity();
      if (rho > state.eggDensity + state.tol) {
        state.oversalted = true; api.sound.error();
        api.setFeedback('🧂 <strong>Sal demais!</strong> Densidade = <strong>' + rho.toFixed(3).replace('.', ',') + ' g/mL</strong>. O ovo boiou! Clique em <strong>Trocar a Água</strong>.', 'danger');
      } else if (Math.abs(rho - state.eggDensity) <= state.tol) {
        state.done = true; api.sound.success();
        const extraSpoons = Math.max(0, state.spoonsUsed - state.minSpoons);
        const pct = Math.max(35, Math.round(100 - extraSpoons * 10 - state.waterChanges * 20));
        const stars = pct >= 88 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('⚖️ <strong>Equilíbrio perfeito!</strong> Densidade = ' + rho.toFixed(3).replace('.', ',') + ' g/mL. O ovo ficou em pé!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars,
            details: state.spoonsUsed + ' colher(es), ' + state.waterChanges + ' troca(s) (' + state.saltG.toFixed(1) + ' g sal)',
            summary: 'Você atingiu <strong>' + rho.toFixed(3).replace('.', ',') + ' g/mL</strong> com <strong>' + state.saltG.toFixed(1) + ' g</strong> de sal em <strong>' + state.spoonsUsed + ' colher(es)</strong> (' + state.waterChanges + ' troca(s) de água).',
            concept: 'Dissolver sal aumenta a massa mantendo quase o mesmo volume (<code>ρ = m/V</code>). Quando <code>ρ_solução = ρ_ovo</code>, o ovo fica em equilíbrio no meio do líquido!'
          });
        }, 900);
      } else {
        const diff = (state.eggDensity - rho).toFixed(3).replace('.', ',');
        api.setFeedback('🥄 Colher adicionada (+' + state.spoonG + ' g). Densidade atual: <strong>' + rho.toFixed(3).replace('.', ',') + ' g/mL</strong> (falta ' + diff + ' g/mL).', 'info');
      }
      updateUI();
    }
    function changeWater() {
      state.saltG = 0; state.oversalted = false; state.waterChanges++; api.sound.splash();
      api.setFeedback('🚰 Água trocada! O copo voltou a ter ' + state.volMl + ' mL de água pura (1,00 g/mL).', 'warn');
      updateUI();
    }
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Sal na colher (máx. 25 g)</span><span class="val" id="spoon-val">15 g</span></div><input type="range" id="spoon-slider" min="1" max="25" step="0.5" value="15"></div><div class="ctrl-group btn-row"><button class="btn btn-primary btn-block" id="btn-add-salt">🥄 Colocar Colher de Sal</button><button class="btn btn-warn btn-block" id="btn-change-water" style="display:none;">🚰 Trocar a Água</button></div>');
    const slider = document.getElementById('spoon-slider');
    slider.oninput = () => { state.spoonG = parseFloat(slider.value); document.getElementById('spoon-val').textContent = state.spoonG + ' g'; };
    document.getElementById('btn-add-salt').onclick = addSpoon;
    document.getElementById('btn-change-water').onclick = changeWater;
    updateUI();
    return state;
  },
  update(state, dt) {
    const rho = (state.waterMassG + state.saltG) / state.volMl;
    let targetY = 326, targetAngle = Math.PI / 2;
    if (rho > state.eggDensity + state.tol) { targetY = 128; targetAngle = 0.35; }
    else if (Math.abs(rho - state.eggDensity) <= state.tol) { targetY = 225; targetAngle = 0; }
    else {
      const ratio = Math.max(0, Math.min(1, (rho - 1.0) / (state.eggDensity - 1.0)));
      targetY = 326 - ratio * 45; targetAngle = (Math.PI / 2) * (1 - ratio * 0.85);
    }
    state.eggY += (targetY - state.eggY) * Math.min(1, dt * 4);
    state.eggAngle += (targetAngle - state.eggAngle) * Math.min(1, dt * 4);
    state.grains.forEach(g => { g.y += g.vy * dt; if (g.y > 130) g.life -= dt * 1.6; });
    state.grains = state.grains.filter(g => g.life > 0);
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 365, w, 75);
    ctx.save(); ctx.fillStyle = 'rgba(47, 158, 65, 0.16)'; ctx.fillRect(262, 195, 236, 60);
    ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(74, 222, 128, 0.65)'; ctx.strokeRect(262, 195, 236, 60); ctx.restore();
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('ZONA DE EQUILÍBRIO', 515, 228);

    const saltAlpha = Math.min(0.45, state.saltG / 160);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)'; ctx.fillRect(262, 125, 236, 240);
    if (saltAlpha > 0) { ctx.fillStyle = 'rgba(241, 245, 249, ' + saltAlpha + ')'; ctx.fillRect(262, 125, 236, 240); }

    ctx.save(); ctx.translate(380, state.eggY); ctx.rotate(state.eggAngle);
    const eggGrad = ctx.createRadialGradient(-8, -10, 4, 0, 0, 38);
    eggGrad.addColorStop(0, '#fed7aa'); eggGrad.addColorStop(0.65, '#d97706'); eggGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = eggGrad; ctx.beginPath(); ctx.ellipse(0, 0, 26, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    ctx.fillStyle = '#ffffff';
    state.grains.forEach(g => { ctx.globalAlpha = Math.max(0, g.life); ctx.fillRect(g.x, g.y, 3, 3); });
    ctx.globalAlpha = 1;

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.75)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(260, 95); ctx.lineTo(260, 365); ctx.lineTo(500, 365); ctx.lineTo(500, 95); ctx.stroke();

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)'; ctx.lineWidth = 1.5; ctx.fillStyle = '#94a3b8'; ctx.font = '11px Segoe UI';
    [0.2, 0.4, 0.6, 0.8, 1.0].forEach((f, i) => {
      const y = 325 - i * 50;
      ctx.beginPath(); ctx.moveTo(260, y); ctx.lineTo(276, y); ctx.stroke();
      ctx.fillText(Math.round(state.volMl * f) + ' mL', 208, y + 4);
    });
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(455, 42); ctx.lineTo(395, 65); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.ellipse(382, 68, 18, 8, -0.2, 0, Math.PI * 2); ctx.fill();
  }
};`
  },
  {
    num: 4,
    header: '(G~F2~Hidrostática - Arquimedes e Empuxo~Média~Médio~6~70~Submarino & Peso Aparente~Equilibre o lastro do submarino (Empuxo = Peso) e calcule o peso aparente de um baú submerso.~🤿~hidro-submarino~G)',
    code: `return {
  mission: '🎯 <strong>Missão (2 etapas):</strong> 1) Ajuste o lastro para o submarino flutuar parado (Empuxo = Peso). 2) Calcule o peso aparente do baú para içá-lo!',
  hint: 'Etapa 1: Calcule E = ρ·V·g e iguale ao peso total (casco + lastro)·g. Etapa 2: P_ap = P − E = m·g − ρ·V_baú·g.',
  init(api) {
    const subCfg = api.pick([
      { subVol: 4.0, hullMass: 2800, targetBallast: 1200 },
      { subVol: 4.0, hullMass: 2600, targetBallast: 1400 },
      { subVol: 3.5, hullMass: 2400, targetBallast: 1100 },
      { subVol: 5.0, hullMass: 3400, targetBallast: 1600 },
      { subVol: 3.0, hullMass: 2100, targetBallast: 900 }
    ]);
    const chestCfg = api.pick([
      { chestMass: 200, chestVol: 0.05, targetPap: 1500 },
      { chestMass: 180, chestVol: 0.05, targetPap: 1300 },
      { chestMass: 250, chestVol: 0.07, targetPap: 1800 },
      { chestMass: 160, chestVol: 0.04, targetPap: 1200 },
      { chestMass: 220, chestVol: 0.06, targetPap: 1600 }
    ]);
    const state = {
      api, stage: 1, rho: 1000, g: 10,
      subVol: subCfg.subVol, hullMass: subCfg.hullMass, targetBallast: subCfg.targetBallast,
      targetTotalMass: Math.round(subCfg.subVol * 1000), ballastMass: 400, subY: 130, attempts: 0,
      chestMass: chestCfg.chestMass, chestVol: chestCfg.chestVol, targetPap: chestCfg.targetPap,
      chestY: 375, lifting: false
    };
    function updateStats() {
      const depthM = Math.max(0, Math.round((state.subY - 70) / 14));
      const pAtm = (1 + (state.rho * state.g * depthM) / 100000).toFixed(2).replace('.', ',');
      api.setStats(['Etapa ' + state.stage + '/2', 'Profundidade: ' + depthM + ' m', 'Pressão: ' + pAtm + ' atm']);
    }
    function renderStageControls() {
      if (state.stage === 1) {
        api.setData([
          { label: 'Volume do submarino', value: state.subVol.toFixed(1).replace('.', ',') + ' m³' },
          { label: 'Massa do casco vazio', value: state.hullMass + ' kg' },
          { label: 'Densidade da água', value: '1.000 kg/m³' },
          { label: 'Gravidade (g)', value: '10 m/s²' }
        ]);
        api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Água no tanque de lastro</span><span class="val" id="ballast-val">' + state.ballastMass + ' kg</span></div><input type="range" id="ballast-slider" min="0" max="2400" step="50" value="' + state.ballastMass + '"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-check-ballast">⚖️ Verificar Equilíbrio (Empuxo = Peso)</button></div>');
        const sl = document.getElementById('ballast-slider');
        sl.oninput = () => { state.ballastMass = Number(sl.value); document.getElementById('ballast-val').textContent = state.ballastMass + ' kg'; updateStats(); };
        document.getElementById('btn-check-ballast').onclick = () => {
          state.attempts++;
          const totalMass = state.hullMass + state.ballastMass, E = state.targetTotalMass * 10;
          if (totalMass === state.targetTotalMass) {
            api.sound.success(); state.stage = 2;
            api.setFeedback('✅ <strong>Submarino equilibrado!</strong> Agora etapa 2: calcule o <strong>peso aparente</strong> do baú!', 'success');
            renderStageControls();
          } else if (totalMass < state.targetTotalMass) {
            api.sound.error(); api.setFeedback('⬆️ O empuxo (' + E + ' N) ainda é maior que o peso (' + (totalMass * 10) + ' N). Coloque mais água no lastro!', 'warn');
          } else {
            api.sound.error(); api.setFeedback('⬇️ O peso (' + (totalMass * 10) + ' N) está maior que o empuxo (' + E + ' N). Retire água do lastro!', 'warn');
          }
          updateStats();
        };
      } else {
        const P = state.chestMass * 10;
        api.setData([
          { label: 'Massa do baú (m)', value: state.chestMass + ' kg (P = ' + P + ' N)' },
          { label: 'Volume do baú (V)', value: state.chestVol.toFixed(2).replace('.', ',') + ' m³' },
          { label: 'Densidade da água', value: '1.000 kg/m³' },
          { label: 'Fórmula', value: 'P_ap = P − E' }
        ]);
        api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Força do guincho = Peso Aparente (N)</span></div><input type="number" id="input-pap" placeholder="Digite em N..." step="50"></div><div class="ctrl-group"><button class="btn btn-success btn-block" id="btn-lift-chest">🪝 Içar Baú com o Guincho</button></div>');
        document.getElementById('btn-lift-chest').onclick = () => {
          state.attempts++;
          const val = Number(document.getElementById('input-pap').value);
          if (Math.abs(val - state.targetPap) <= 20) {
            state.lifting = true; api.sound.success();
            const pct = Math.max(40, 100 - Math.max(0, state.attempts - 2) * 15);
            const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
            const Echest = Math.round(state.rho * state.chestVol * state.g);
            api.setFeedback('🎉 <strong>Na mosca!</strong> P = ' + P + ' N e E = ' + Echest + ' N → Peso aparente = ' + state.targetPap + ' N!', 'success');
            setTimeout(() => {
              api.complete({
                percent: pct, stars,
                details: state.attempts + ' tentativa(s) (lastro ' + state.targetBallast + ' kg, P_ap ' + state.targetPap + ' N)',
                summary: 'Você equilibrou o submarino com <strong>' + state.targetBallast + ' kg</strong> e içou o baú com <strong>' + state.targetPap + ' N</strong> (' + state.attempts + ' tentativa(s)).',
                concept: 'Pelo Princípio de Arquimedes, <code>E = ρ·V·g</code>. Submerso, o corpo parece mais leve: <code>P_ap = P − E</code>.'
              });
            }, 900);
          } else {
            api.sound.error();
            api.setFeedback('❌ Com ' + (val || 0) + ' N não deu certo. Calcule <code>E = 1000 × ' + state.chestVol.toFixed(2).replace('.', ',') + ' × 10</code> e subtraia de ' + P + ' N.', 'danger');
          }
          updateStats();
        };
      }
      updateStats();
    }
    state.updateStats = updateStats;
    renderStageControls();
    return state;
  },
  update(state, dt) {
    const totalMass = state.hullMass + state.ballastMass;
    const targetSubY = state.stage === 2 ? 230 : (totalMass === state.targetTotalMass ? 230 : (totalMass < state.targetTotalMass ? 115 : 330));
    state.subY += (targetSubY - state.subY) * Math.min(1, dt * 3.5);
    if (state.lifting && state.chestY > 275) state.chestY -= dt * 90;
    state.updateStats();
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0c4a6e'; ctx.fillRect(0, 0, w, 65);
    const seaGrad = ctx.createLinearGradient(0, 65, 0, h);
    seaGrad.addColorStop(0, '#0284c7'); seaGrad.addColorStop(0.6, '#075985'); seaGrad.addColorStop(1, '#082f49');
    ctx.fillStyle = seaGrad; ctx.fillRect(0, 65, w, h - 65);
    ctx.fillStyle = '#78350f'; ctx.fillRect(0, 395, w, 45);
    ctx.save(); ctx.setLineDash([6, 5]); ctx.strokeStyle = 'rgba(74, 222, 128, 0.65)'; ctx.strokeRect(200, 195, 360, 75); ctx.restore();
    ctx.fillStyle = '#bbf7d0'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('ZONA DE FLUTUAÇÃO NEUTRA', 18, 236);

    const sx = 380, sy = state.subY;
    ctx.fillStyle = '#eab308'; ctx.beginPath(); ctx.ellipse(sx, sy, 82, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ca8a04'; ctx.fillRect(sx - 18, sy - 54, 36, 24);
    ctx.fillStyle = '#bae6fd'; ctx.beginPath(); ctx.arc(sx + 38, sy - 4, 14, 0, Math.PI * 2); ctx.fill();

    const fillFrac = state.ballastMass / 2400;
    ctx.fillStyle = 'rgba(14, 165, 233, 0.75)'; ctx.fillRect(sx - 50, sy + 18 - fillFrac * 30, 62, fillFrac * 30);
    ctx.strokeStyle = '#713f12'; ctx.strokeRect(sx - 50, sy - 12, 62, 30);

    const E = state.targetTotalMass * 10, P = (state.hullMass + state.ballastMass) * 10;
    state.api.drawArrow(ctx, sx, sy - 38, sx, sy - 103, '#4ade80', 'E = ' + (E / 1000).toFixed(1) + ' kN');
    state.api.drawArrow(ctx, sx, sy + 38, sx, sy + 38 + Math.min(95, (P / E) * 65), '#f87171', 'P = ' + (P / 1000).toFixed(1) + ' kN');

    if (state.stage === 2) { ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx, sy + 34); ctx.lineTo(sx, state.chestY - 22); ctx.stroke(); }
    ctx.fillStyle = '#b45309'; ctx.fillRect(sx - 28, state.chestY - 22, 56, 36);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.strokeRect(sx - 28, state.chestY - 22, 56, 36);
    ctx.fillStyle = '#fde047'; ctx.fillRect(sx - 5, state.chestY - 10, 10, 12);
  }
};`
  },
  {
    num: 5,
    header: '(G~F2~Hidrodinâmica - Continuidade e Venturi~Difícil~Médio~5~70~Tubo de Venturi~Ajuste o estreitamento do tubo para atingir a velocidade alvo e observe a queda de pressão.~🚿~hidro-venturi~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Ajuste a área da garganta (<strong>A₂</strong>) para atingir a velocidade alvo!',
  hint: 'Pela Equação da Continuidade: A₁ · v₁ = A₂ · v₂. Isole A₂ = (A₁ · v₁) / v₂.',
  init(api) {
    const cfg = api.pick([
      { A1: 20, v1: 2.0, targetV2: 8.0,  targetA2: 5.0 },
      { A1: 24, v1: 2.0, targetV2: 8.0,  targetA2: 6.0 },
      { A1: 18, v1: 2.0, targetV2: 9.0,  targetA2: 4.0 },
      { A1: 20, v1: 3.0, targetV2: 10.0, targetA2: 6.0 },
      { A1: 15, v1: 2.0, targetV2: 6.0,  targetA2: 5.0 },
      { A1: 21, v1: 2.0, targetV2: 6.0,  targetA2: 7.0 }
    ]);
    const state = { api, A1: cfg.A1, v1: cfg.v1, targetV2: cfg.targetV2, targetA2: cfg.targetA2, A2: 12, attempts: 0, particles: [] };
    state.throat = x => { const d = (x - 380) / 115; return Math.exp(-d * d * 1.4); };
    api.setMission('🎯 <strong>Missão:</strong> Ajuste a área da garganta (<strong>A₂</strong>) para que a água acelere de <strong>' + cfg.v1.toFixed(1).replace('.', ',') + ' m/s</strong> para exatamente <strong>' + cfg.targetV2.toFixed(1).replace('.', ',') + ' m/s</strong>!');
    for (let i = 0; i < 45; i++) state.particles.push({ x: Math.random() * 760, lane: (Math.random() - 0.5) * 0.78 });

    function updateUI() {
      const v2 = (state.A1 * state.v1) / state.A2;
      const dpKpa = (0.5 * 1000 * (v2 * v2 - state.v1 * state.v1)) / 1000;
      api.setStats(['v₂ = ' + v2.toFixed(2).replace('.', ',') + ' m/s', 'Δp = ' + dpKpa.toFixed(1).replace('.', ',') + ' kPa']);
      api.setData([
        { label: 'Área entrada (A₁)', value: state.A1 + ' cm²' },
        { label: 'Velocidade entrada (v₁)', value: state.v1.toFixed(1).replace('.', ',') + ' m/s' },
        { label: 'Velocidade alvo (v₂)', value: state.targetV2.toFixed(1).replace('.', ',') + ' m/s' },
        { label: 'Vazão constante (R)', value: (state.A1 * state.v1).toFixed(0) + ' cm²·m/s' }
      ]);
    }
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Área da garganta (A₂)</span><span class="val" id="venturi-a2">12,0 cm²</span></div><input type="range" id="venturi-slider" min="2" max="' + cfg.A1 + '" step="0.5" value="12"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-venturi-check">✅ Validar Fluxo</button></div>');
    const sl = document.getElementById('venturi-slider');
    sl.oninput = () => { state.A2 = parseFloat(sl.value); document.getElementById('venturi-a2').textContent = state.A2.toFixed(1).replace('.', ',') + ' cm²'; updateUI(); };
    document.getElementById('btn-venturi-check').onclick = () => {
      state.attempts++;
      const v2 = (state.A1 * state.v1) / state.A2;
      if (Math.abs(v2 - state.targetV2) <= 0.15) {
        api.sound.success();
        const dpKpa = (0.5 * 1000 * (v2 * v2 - state.v1 * state.v1)) / 1000;
        const pct = Math.max(50, 100 - (state.attempts - 1) * 15);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Fluxo calibrado!</strong> Veja no manômetro em U como a pressão caiu onde a água acelerou!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars,
            details: state.attempts + ' tentativa(s) (A₂=' + state.A2.toFixed(1) + ' cm²)',
            summary: 'Com <strong>A₂ = ' + state.A2.toFixed(1).replace('.', ',') + ' cm²</strong>, a velocidade saltou para <strong>' + v2.toFixed(1).replace('.', ',') + ' m/s</strong> e a pressão caiu <strong>' + dpKpa.toFixed(1).replace('.', ',') + ' kPa</strong>.',
            concept: 'Pela Continuidade (<code>A₁v₁ = A₂v₂</code>), estreitar o tubo acelera o fluido. Por Bernoulli, onde a velocidade sobe, a pressão cai!'
          });
        }, 700);
      } else {
        api.sound.error();
        api.setFeedback('⚠️ Velocidade atual na garganta: <strong>' + v2.toFixed(2).replace('.', ',') + ' m/s</strong> (alvo: ' + state.targetV2.toFixed(1).replace('.', ',') + ' m/s). ' + (v2 < state.targetV2 ? 'Estreite mais!' : 'Alargue um pouco!'), 'warn');
      }
    };
    updateUI();
    return state;
  },
  update(state, dt) {
    const halfH1 = 56, halfH2 = 12 + (state.A2 / state.A1) * 44;
    state.particles.forEach(p => {
      const localHalfH = halfH1 + (halfH2 - halfH1) * state.throat(p.x);
      p.x += (75 * (halfH1 / localHalfH)) * dt;
      if (p.x > 760) p.x -= 760;
    });
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cy = 145, halfH1 = 56, halfH2 = 12 + (state.A2 / state.A1) * 44;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 10) { const hh = halfH1 + (halfH2 - halfH1) * state.throat(x); if (x === 0) ctx.moveTo(x, cy - hh); else ctx.lineTo(x, cy - hh); }
    for (let x = w; x >= 0; x -= 10) { const hh = halfH1 + (halfH2 - halfH1) * state.throat(x); ctx.lineTo(x, cy + hh); }
    ctx.closePath(); ctx.fillStyle = 'rgba(14, 165, 233, 0.32)'; ctx.fill(); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.stroke();

    state.particles.forEach(p => {
      const hh = halfH1 + (halfH2 - halfH1) * state.throat(p.x), py = cy + p.lane * (hh - 6), sr = halfH1 / hh;
      ctx.fillStyle = sr > 2 ? '#38bdf8' : '#bae6fd';
      ctx.beginPath(); ctx.ellipse(p.x, py, 3 + sr * 2.2, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    });

    const v2 = (state.A1 * state.v1) / state.A2;
    const diffPx = Math.min(85, ((v2 * v2 - state.v1 * state.v1) / 60) * 45);
    const x1 = 150, x2 = 380;
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x1, cy + halfH1); ctx.lineTo(x1, 385); ctx.lineTo(x2, 385); ctx.lineTo(x2, cy + halfH2); ctx.stroke();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 12; ctx.stroke();
    ctx.strokeStyle = '#f97316'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(x1, 315 + diffPx * 0.5); ctx.lineTo(x1, 385); ctx.lineTo(x2, 385); ctx.lineTo(x2, 315 - diffPx * 0.5); ctx.stroke();

    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('X (A₁=' + state.A1 + ' cm², v₁=' + state.v1.toFixed(1) + ' m/s)', 64, 68);
    ctx.fillText('Y (A₂=' + state.A2.toFixed(1) + ' cm², v₂=' + v2.toFixed(1) + ' m/s)', 310, 68);
    ctx.fillStyle = '#fdba74'; ctx.fillText('Diferença de pressão Δh', 420, 320);
    ctx.fillStyle = '#94a3b8'; ctx.font = '12px Segoe UI'; ctx.fillText('(Pressão menor em Y puxa o líquido para cima!)', 420, 340);
  }
};`
  },
  {
    num: 6,
    header: '(G~F2~Hidrodinâmica - Bernoulli e Efeito Magnus~Média~Médio~4~50~Falta com Efeito Magnus~Use a rotação da bola (Bernoulli) para contornar a barreira e marcar gol.~⚽~hidro-magnus~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Ajuste o <strong>ângulo</strong> e a <strong>rotação (efeito)</strong> da bola para contornar a barreira de jogadores e acertar o gol!',
  hint: 'Aponte o chute para fora da barreira e aplique rotação (spin) no sentido oposto para o Efeito Magnus curvar a trajetória para dentro do gol!',
  init(api) {
    const layout = api.pick([
      { wallY: 220, gkY: 245, startY: 220 },
      { wallY: 200, gkY: 190, startY: 215 },
      { wallY: 235, gkY: 255, startY: 225 }
    ]);
    const state = {
      api, wallY: layout.wallY, gkY: layout.gkY, startY: layout.startY,
      angleDeg: 0, spin: 0, kicks: 0, kicking: false, scored: false,
      ball: { x: 110, y: layout.startY, vx: 0, vy: 0 }, trail: []
    };
    function resetBall() { state.kicking = false; state.ball = { x: 110, y: state.startY, vx: 0, vy: 0 }; state.trail = []; }
    function kick() {
      if (state.kicking || state.scored) return;
      state.kicks++; resetBall();
      const rad = (state.angleDeg * Math.PI) / 180;
      state.ball.vx = Math.cos(rad) * 390; state.ball.vy = Math.sin(rad) * 390;
      state.kicking = true; api.sound.pump(); updateUI();
    }
    function updateUI() {
      api.setStats(['Chutes: ' + state.kicks]);
      api.setData([
        { label: 'Efeito Magnus', value: 'Rotação cria diferença de pressão no ar', full: true },
        { label: 'Ar mais rápido', value: 'Pressão menor (puxa a bola!)' },
        { label: 'Ar mais lento', value: 'Pressão maior' }
      ]);
    }
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Ângulo do chute</span><span class="val" id="mag-ang">0°</span></div><input type="range" id="mag-ang-sl" min="-25" max="25" step="1" value="0"></div><div class="ctrl-group"><div class="ctrl-label"><span>Rotação / Efeito (Spin)</span><span class="val" id="mag-spin">0 (sem curva)</span></div><input type="range" id="mag-spin-sl" min="-10" max="10" step="1" value="0"></div><div class="ctrl-group"><button class="btn btn-success btn-block" id="btn-kick">⚽ Cobrar Falta!</button></div>');
    const angSl = document.getElementById('mag-ang-sl'), spinSl = document.getElementById('mag-spin-sl');
    angSl.oninput = () => { state.angleDeg = Number(angSl.value); document.getElementById('mag-ang').textContent = (state.angleDeg > 0 ? '+' : '') + state.angleDeg + '°'; if (!state.kicking) resetBall(); };
    spinSl.oninput = () => { state.spin = Number(spinSl.value); const dir = state.spin < 0 ? 'curva p/ cima' : (state.spin > 0 ? 'curva p/ baixo' : 'sem curva'); document.getElementById('mag-spin').textContent = state.spin + ' (' + dir + ')'; if (!state.kicking) resetBall(); };
    document.getElementById('btn-kick').onclick = kick;
    updateUI();
    return state;
  },
  update(state, dt) {
    if (!state.kicking) return;
    const b = state.ball;
    b.vy += (state.spin * 46) * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    state.trail.push({ x: b.x, y: b.y });
    if (b.x > 356 && b.x < 386 && b.y > state.wallY - 58 && b.y < state.wallY + 58) {
      state.kicking = false; state.api.sound.error(); state.api.setFeedback('🧱 <strong>Na barreira!</strong> Ajuste o ângulo e o spin.', 'warn'); return;
    }
    if (b.x > 642 && b.x < 670 && b.y > state.gkY - 30 && b.y < state.gkY + 30) {
      state.kicking = false; state.api.sound.error(); state.api.setFeedback('🧤 <strong>Defesa do goleiro!</strong> Mire no canto oposto!', 'warn'); return;
    }
    if (b.x >= 685) {
      state.kicking = false;
      if (b.y > 135 && b.y < 305) {
        state.scored = true; state.api.sound.success();
        const pct = Math.max(45, 100 - (state.kicks - 1) * 12);
        const stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        state.api.setFeedback('⚽🔥 <strong>GOLAÇO DE EFEITO MAGNUS!</strong>', 'success');
        setTimeout(() => {
          state.api.complete({
            percent: pct, stars, details: state.kicks + ' chute(s)',
            summary: 'Você marcou um golaço contornando a barreira em <strong>' + state.kicks + ' chute(s)</strong>!',
            concept: 'No Efeito Magnus (Bernoulli), a rotação arrasta o ar: onde o ar fica mais rápido, a pressão cai, curvando a trajetória da bola!'
          });
        }, 700);
      } else { state.api.sound.error(); state.api.setFeedback('❌ <strong>Para fora!</strong> Ajuste um pouco a curva ou o ângulo.', 'danger'); }
    } else if (b.y < 15 || b.y > 425) {
      state.kicking = false; state.api.sound.error(); state.api.setFeedback('❌ <strong>Saiu pela linha lateral!</strong>', 'danger');
    }
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#15803d'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 80) { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(i, 0, 40, h); }
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.strokeRect(30, 30, 655, 380); ctx.strokeRect(545, 95, 140, 250);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(685, 135, 45, 170); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.strokeRect(685, 135, 45, 170);
    if (!state.kicking && !state.scored) {
      const rad = (state.angleDeg * Math.PI) / 180;
      ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(251,191,36,0.85)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(110, state.startY); ctx.lineTo(110 + Math.cos(rad) * 160, state.startY + Math.sin(rad) * 160); ctx.stroke(); ctx.restore();
    }
    [state.wallY - 35, state.wallY, state.wallY + 35].forEach(wy => { ctx.fillStyle = '#CD191E'; ctx.beginPath(); ctx.arc(370, wy, 15, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); });
    ctx.fillStyle = '#fecaca'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('BARREIRA', 340, state.wallY - 62);
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(656, state.gkY, 16, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fef08a'; ctx.fillText('GOLEIRO', 628, state.gkY + 36);
    if (state.trail.length > 1) { ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3; ctx.beginPath(); state.trail.forEach((pt, i) => { if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); }); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(state.ball.x, state.ball.y, 11, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.stroke();
    if (state.spin !== 0 && !state.scored) { const dir = state.spin < 0 ? -1 : 1; state.api.drawArrow(ctx, state.ball.x, state.ball.y, state.ball.x, state.ball.y + dir * (18 + Math.abs(state.spin) * 3.5), '#38bdf8', 'F_Magnus'); }
  }
};`
  },
  {
    num: 7,
    header: '(G~F2~Termologia - Temperatura e Estados~Fácil~Médio~3~30~Câmara de Partículas~Controle a temperatura de 0 K a 450 K e observe sólidos, líquidos, gases e o Zero Absoluto.~⚛️~termo-particulas~G)',
    code: `return {
  mission: '🎯 <strong>Missão (3 metas):</strong> Atingir o Zero Absoluto, fundir para Líquido e vaporizar em Gás de alta pressão.',
  hint: 'Zero absoluto = 0 K (-273 °C), onde as partículas param totalmente. A água funde a 273 K (0 °C) e ferve a 373 K (100 °C).',
  init(api) {
    const gasTarget = api.pick([410, 420, 430, 440]), startK = api.pick([160, 180, 200, 220]);
    const state = { api, tempK: startK, gasTarget, goals: { zero: false, liquid: false, gas: false }, done: false, particles: [] };
    api.setMission('🎯 <strong>Missão (3 metas):</strong> Use o controle térmico para: 1) Atingir o <strong>Zero Absoluto (0 K)</strong>; 2) Fundir para <strong>Líquido</strong>; 3) Vaporizar em <strong>Gás de alta pressão (≥ ' + gasTarget + ' K)</strong>.');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) state.particles.push({ homeX: 250 + c * 48, homeY: 225 + r * 42, x: 250 + c * 48, y: 225 + r * 42, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160 });
    function getPhase(k) { if (k === 0) return 'Zero Absoluto (Sólido estático)'; if (k < 273) return 'Sólido (vibração fixa)'; if (k < 373) return 'Líquido (transitam unidas)'; return 'Gasoso (livres e colidindo)'; }
    function checkGoals() {
      if (state.done) return;
      if (state.tempK === 0 && !state.goals.zero) { state.goals.zero = true; api.sound.success(); api.setFeedback('❄️ <strong>Meta 1 concluída!</strong> No Zero Absoluto (0 K = -273 °C), a agitação molecular zera!', 'success'); }
      if (state.tempK >= 280 && state.tempK <= 365 && !state.goals.liquid) { state.goals.liquid = true; api.sound.success(); api.setFeedback('💧 <strong>Meta 2 concluída!</strong> No estado líquido, as partículas deslizam unidas.', 'success'); }
      if (state.tempK >= state.gasTarget && !state.goals.gas) { state.goals.gas = true; api.sound.success(); api.setFeedback('💨 <strong>Meta 3 concluída!</strong> No gás quente, colisões nas paredes elevam a pressão!', 'success'); }
      updateUI();
      if (state.goals.zero && state.goals.liquid && state.goals.gas) {
        state.done = true;
        setTimeout(() => {
          api.complete({
            percent: 100, stars: 3, details: '3/3 metas concluídas (gás ≥ ' + state.gasTarget + ' K)',
            summary: 'Você explorou os 3 estados da matéria, o Zero Absoluto e a pressão gasosa (≥ ' + state.gasTarget + ' K)!',
            concept: 'Temperatura mede o grau de agitação das partículas. Em sólidos vibram presas; em líquidos transitam unidas; em gases se chocam com as paredes gerando pressão.'
          });
        }, 800);
      }
    }
    function updateUI() {
      const c = state.tempK - 273;
      api.setStats([state.tempK + ' K (' + c + ' °C)', 'Metas: ' + (state.goals.zero ? '✅' : '⬜') + ' 0K  ' + (state.goals.liquid ? '✅' : '⬜') + ' Líq  ' + (state.goals.gas ? '✅' : '⬜') + ' Gás']);
      api.setData([{ label: 'Temperatura (Kelvin)', value: state.tempK + ' K' }, { label: 'Temperatura (Celsius)', value: c + ' °C' }, { label: 'Estado Físico', value: getPhase(state.tempK), full: true }]);
    }
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Temperatura da Câmara</span><span class="val" id="cam-temp">' + startK + ' K (' + (startK - 273) + ' °C)</span></div><input type="range" id="cam-slider" min="0" max="450" step="1" value="' + startK + '"></div><div class="ctrl-group btn-row"><button class="btn btn-ghost btn-sm" id="btn-k0">❄️ 0 K</button><button class="btn btn-ghost btn-sm" id="btn-k300">💧 300 K</button><button class="btn btn-ghost btn-sm" id="btn-k440">🔥 ' + gasTarget + ' K</button></div>');
    const sl = document.getElementById('cam-slider');
    const setT = v => { state.tempK = Number(v); sl.value = state.tempK; document.getElementById('cam-temp').textContent = state.tempK + ' K (' + (state.tempK - 273) + ' °C)'; checkGoals(); };
    sl.oninput = () => setT(sl.value);
    document.getElementById('btn-k0').onclick = () => setT(0);
    document.getElementById('btn-k300').onclick = () => setT(300);
    document.getElementById('btn-k440').onclick = () => setT(gasTarget);
    updateUI();
    return state;
  },
  update(state, dt) {
    const k = state.tempK, left = 190, right = 570, top = 70, bottom = 370;
    state.particles.forEach(p => {
      if (k < 273) { const amp = Math.sqrt(k) * 0.55; p.x = p.homeX + (Math.random() - 0.5) * amp; p.y = p.homeY + (Math.random() - 0.5) * amp; }
      else if (k < 373) {
        const spd = 65 + (k - 273) * 0.8, mag = Math.hypot(p.vx, p.vy) || 1;
        p.vx = (p.vx / mag) * spd; p.vy = (p.vy / mag) * spd; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < left + 16) { p.x = left + 16; p.vx = Math.abs(p.vx); } if (p.x > right - 16) { p.x = right - 16; p.vx = -Math.abs(p.vx); }
        if (p.y < 210) { p.y = 210; p.vy = Math.abs(p.vy); } if (p.y > bottom - 16) { p.y = bottom - 16; p.vy = -Math.abs(p.vy); }
      } else {
        const spd = 160 + (k - 373) * 3.2, mag = Math.hypot(p.vx, p.vy) || 1;
        p.vx = (p.vx / mag) * spd; p.vy = (p.vy / mag) * spd; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < left + 14) { p.x = left + 14; p.vx = Math.abs(p.vx); } if (p.x > right - 14) { p.x = right - 14; p.vx = -Math.abs(p.vx); }
        if (p.y < top + 14) { p.y = top + 14; p.vy = Math.abs(p.vy); } if (p.y > bottom - 14) { p.y = bottom - 14; p.vy = -Math.abs(p.vy); }
      }
    });
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#162033'; ctx.fillRect(190, 70, 380, 300);
    ctx.strokeStyle = state.tempK >= 373 ? '#CD191E' : (state.tempK < 273 ? '#38bdf8' : '#2F9E41'); ctx.lineWidth = 4; ctx.strokeRect(190, 70, 380, 300);
    if (state.tempK < 273) {
      ctx.strokeStyle = 'rgba(251,191,36,0.35)'; ctx.lineWidth = 2;
      for (let i = 0; i < state.particles.length; i++) for (let j = i + 1; j < state.particles.length; j++) {
        const a = state.particles[i], b = state.particles[j];
        if (Math.hypot(a.homeX - b.homeX, a.homeY - b.homeY) < 55) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
    }
    const pColor = state.tempK === 0 ? '#e0f2fe' : (state.tempK < 273 ? '#38bdf8' : (state.tempK < 373 ? '#60a5fa' : '#c084fc'));
    state.particles.forEach(p => {
      ctx.fillStyle = pColor; ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(p.x - 3, p.y - 3, 3.5, 0, Math.PI * 2); ctx.fill();
    });
    if (state.tempK >= 300) { ctx.fillStyle = '#f97316'; ctx.font = '24px Segoe UI'; ctx.fillText('🔥🔥🔥', 340, 405); }
    else if (state.tempK <= 100) { ctx.fillStyle = '#38bdf8'; ctx.font = '24px Segoe UI'; ctx.fillText('❄️❄️❄️', 340, 405); }
    const pressureAtm = state.tempK < 373 ? '0,20' : ((state.tempK / 273) * 1.4).toFixed(2).replace('.', ',');
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(665, 160, 52, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 4; ctx.stroke();
    const needleAng = -Math.PI * 0.8 + (state.tempK / 450) * Math.PI * 1.6;
    ctx.strokeStyle = '#CD191E'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(665, 160); ctx.lineTo(665 + Math.cos(needleAng) * 38, 160 + Math.sin(needleAng) * 38); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('PRESSÃO', 665, 232);
    ctx.fillStyle = '#fbbf24'; ctx.fillText(pressureAtm + ' atm', 665, 250); ctx.textAlign = 'left';
  }
};`
  },
  {
    num: 8,
    header: '(G~F2~Termologia - Escalas Termométricas~Média~Médio~5~60~Calibrando os Termômetros~Converta temperaturas entre Celsius, Fahrenheit e Kelvin em 3 rodadas sorteadas.~🌡️~termo-escalas~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Converta corretamente a temperatura pedida em cada uma das <strong>3 rodadas</strong> para calibrar o laboratório!',
  hint: 'Use: T_K = T_C + 273  |  T_C / 5 = (T_F − 32) / 9  |  (T_K − 273) / 5 = (T_F − 32) / 9.',
  init(api) {
    const r1 = api.pick([
      { prompt: 'A reação deve ocorrer a <strong>27 °C</strong>. Qual o valor em <strong>Kelvin (K)</strong>?', fromLabel: '27 °C', targetUnit: 'K', answer: 300, displayC: 27 },
      { prompt: 'A estufa opera a <strong>47 °C</strong>. Qual o valor em <strong>Kelvin (K)</strong>?', fromLabel: '47 °C', targetUnit: 'K', answer: 320, displayC: 47 },
      { prompt: 'A amostra foi resfriada a <strong>17 °C</strong>. Qual o valor em <strong>Kelvin (K)</strong>?', fromLabel: '17 °C', targetUnit: 'K', answer: 290, displayC: 17 },
      { prompt: 'O sensor marca <strong>310 K</strong>. Qual é essa temperatura em <strong>Celsius (°C)</strong>?', fromLabel: '310 K', targetUnit: '°C', answer: 37, displayC: 37 },
      { prompt: 'O banho térmico está a <strong>350 K</strong>. Converta para <strong>Celsius (°C)</strong>:', fromLabel: '350 K', targetUnit: '°C', answer: 77, displayC: 77 }
    ]);
    const r2 = api.pick([
      { prompt: 'Um manual indica <strong>104 °F</strong>. Qual é essa temperatura em <strong>Celsius (°C)</strong>?', fromLabel: '104 °F', targetUnit: '°C', answer: 40, displayC: 40 },
      { prompt: 'A sala está a <strong>86 °F</strong>. Qual é essa temperatura em <strong>Celsius (°C)</strong>?', fromLabel: '86 °F', targetUnit: '°C', answer: 30, displayC: 30 },
      { prompt: 'O forno marca <strong>122 °F</strong>. Qual é essa temperatura em <strong>Celsius (°C)</strong>?', fromLabel: '122 °F', targetUnit: '°C', answer: 50, displayC: 50 },
      { prompt: 'O laboratório está a <strong>25 °C</strong>. Converta para <strong>Fahrenheit (°F)</strong>:', fromLabel: '25 °C', targetUnit: '°F', answer: 77, displayC: 25 },
      { prompt: 'A água morna está a <strong>35 °C</strong>. Converta para <strong>Fahrenheit (°F)</strong>:', fromLabel: '35 °C', targetUnit: '°F', answer: 95, displayC: 35 }
    ]);
    const r3 = api.pick([
      { prompt: 'O sensor registra <strong>68 °F</strong>. Converta diretamente para <strong>Kelvin (K)</strong>:', fromLabel: '68 °F', targetUnit: 'K', answer: 293, displayC: 20 },
      { prompt: 'A câmara fria marca <strong>50 °F</strong>. Converta diretamente para <strong>Kelvin (K)</strong>:', fromLabel: '50 °F', targetUnit: 'K', answer: 283, displayC: 10 },
      { prompt: 'O aquecedor atingiu <strong>140 °F</strong>. Converta para <strong>Kelvin (K)</strong>:', fromLabel: '140 °F', targetUnit: 'K', answer: 333, displayC: 60 },
      { prompt: 'O termômetro marca <strong>313 K</strong>. Converta para <strong>Fahrenheit (°F)</strong>:', fromLabel: '313 K', targetUnit: '°F', answer: 104, displayC: 40 }
    ]);
    const state = { api, rounds: [r1, r2, r3], idx: 0, errors: 0, animC: 0 };
    function renderRound() {
      const r = state.rounds[state.idx];
      api.setStats(['Rodada ' + (state.idx + 1) + ' / 3', 'Erros: ' + state.errors]);
      api.setData([{ label: 'Temperatura dada', value: r.fromLabel }, { label: 'Converter para', value: r.targetUnit }, { label: 'Desafio', value: r.prompt, full: true }]);
      api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Sua resposta (' + r.targetUnit + ')</span></div><input type="number" id="scale-input" placeholder="Digite o número..." step="1"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-scale-ok">✅ Calibrar Termômetro</button></div>');
      const inp = document.getElementById('scale-input');
      const submit = () => {
        const val = parseFloat(inp.value); if (isNaN(val)) return;
        if (Math.abs(val - r.answer) <= 0.5) {
          api.sound.success(); state.idx++;
          if (state.idx >= state.rounds.length) {
            const pct = Math.max(40, 100 - state.errors * 15), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
            api.setFeedback('🎉 <strong>Todas as escalas calibradas com sucesso!</strong>', 'success');
            setTimeout(() => {
              api.complete({
                percent: pct, stars, details: state.errors + ' erro(s) em 3 rodadas',
                summary: 'Você converteu todas as 3 escalas termométricas (°C, °F e K) com <strong>' + state.errors + ' erro(s)</strong>.',
                concept: 'As escalas são proporcionais entre os pontos de fusão e ebulição da água: <code>T_C/5 = (T_F−32)/9 = (T_K−273)/5</code>.'
              });
            }, 650);
          } else { api.setFeedback('✅ Correto! (' + r.fromLabel + ' = ' + r.answer + ' ' + r.targetUnit + '). Próxima rodada!', 'success'); renderRound(); }
        } else {
          state.errors++; api.sound.error();
          api.setFeedback('❌ ' + val + ' ' + r.targetUnit + ' não confere. Revise a fórmula em 📘 Fórmulas!', 'danger');
          api.setStats(['Rodada ' + (state.idx + 1) + ' / 3', 'Erros: ' + state.errors]);
        }
      };
      document.getElementById('btn-scale-ok').onclick = submit;
      inp.onkeydown = e => { if (e.key === 'Enter') submit(); };
      inp.focus();
    }
    renderRound();
    return state;
  },
  update(state, dt) {
    const r = state.rounds[Math.min(state.idx, state.rounds.length - 1)];
    state.animC += (r.displayC - state.animC) * Math.min(1, dt * 4);
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const frac = Math.max(0.05, Math.min(1, state.animC / 100));
    const scales = [
      { x: 185, name: 'Celsius (°C)', top: '100°C', bot: '0°C', color: '#4ade80' },
      { x: 380, name: 'Fahrenheit (°F)', top: '212°F', bot: '32°F', color: '#fbbf24' },
      { x: 575, name: 'Kelvin (K)', top: '373 K', bot: '273 K', color: '#38bdf8' }
    ];
    ctx.save(); ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(248,113,113,0.35)'; ctx.beginPath(); ctx.moveTo(90, 95); ctx.lineTo(670, 95); ctx.stroke();
    ctx.strokeStyle = 'rgba(56,189,248,0.35)'; ctx.beginPath(); ctx.moveTo(90, 315); ctx.lineTo(670, 315); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#fca5a5'; ctx.font = 'bold 11px Segoe UI'; ctx.fillText('Ebulição (PV)', 14, 99);
    ctx.fillStyle = '#7dd3fc'; ctx.fillText('Fusão (PG)', 14, 319);
    scales.forEach(s => {
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(s.x - 16, 75, 32, 265, 16); ctx.fill();
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3; ctx.stroke();
      const colH = 220 * frac;
      ctx.fillStyle = '#CD191E'; ctx.fillRect(s.x - 7, 315 - colH, 14, colH + 30);
      ctx.beginPath(); ctx.arc(s.x, 355, 24, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#64748b'; ctx.stroke();
      ctx.fillStyle = s.color; ctx.font = 'bold 14px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText(s.name, s.x, 52);
      ctx.fillStyle = '#cbd5e1'; ctx.font = '12px Segoe UI'; ctx.textAlign = 'left'; ctx.fillText(s.top, s.x + 24, 99); ctx.fillText(s.bot, s.x + 24, 319);
    });
  }
};`
  },
  {
    num: 9,
    header: '(G~F2~Dilatação Térmica - Linear e Orifício~Difícil~Médio~6~80~Dilatação de um Orifício~Aqueça a chapa metálica até a temperatura exata para o furo dilatar e encaixar o pino de aço.~🔥~termo-orificio~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Calcule a temperatura mínima para o furo dilatar e encaixar o pino sem superaquecer a peça!',
  hint: 'Um orifício dilata exatamente como o material da chapa: Δd = α · d₀ · ΔT. Calcule ΔT e some com a temperatura inicial T₀!',
  init(api) {
    const cfg = api.pick([
      { d0: 50.0, pinD: 50.15, alpha: 2.0e-5, alphaLabel: '2,0 × 10⁻⁵ °C⁻¹', t0: 20, targetT: 170 },
      { d0: 50.0, pinD: 50.12, alpha: 2.0e-5, alphaLabel: '2,0 × 10⁻⁵ °C⁻¹', t0: 20, targetT: 140 },
      { d0: 50.0, pinD: 50.18, alpha: 2.0e-5, alphaLabel: '2,0 × 10⁻⁵ °C⁻¹', t0: 20, targetT: 200 },
      { d0: 40.0, pinD: 40.16, alpha: 2.5e-5, alphaLabel: '2,5 × 10⁻⁵ °C⁻¹', t0: 20, targetT: 180 },
      { d0: 40.0, pinD: 40.15, alpha: 2.5e-5, alphaLabel: '2,5 × 10⁻⁵ °C⁻¹', t0: 25, targetT: 175 },
      { d0: 50.0, pinD: 50.21, alpha: 2.0e-5, alphaLabel: '2,0 × 10⁻⁵ °C⁻¹', t0: 20, targetT: 230 }
    ]);
    const state = {
      api, d0: cfg.d0, pinD: cfg.pinD, alpha: cfg.alpha, alphaLabel: cfg.alphaLabel,
      t0: cfg.t0, tempC: cfg.t0, targetT: cfg.targetT, tries: 0, pinAnim: 0, pinFit: false, pinBounced: false
    };
    api.setMission('🎯 <strong>Missão:</strong> Calcule a temperatura mínima para o furo de <strong>' + cfg.d0.toFixed(2).replace('.', ',') + ' mm</strong> dilatar até <strong>' + cfg.pinD.toFixed(2).replace('.', ',') + ' mm</strong> e encaixar o pino!');
    function getHoleD() { return state.d0 * (1 + state.alpha * (state.tempC - state.t0)); }
    function updateUI() {
      const hd = getHoleD();
      api.setStats(['T = ' + state.tempC + ' °C', 'Furo: ' + hd.toFixed(3).replace('.', ',') + ' mm', 'Tentativas: ' + state.tries]);
      api.setData([
        { label: 'Diâmetro inicial do furo', value: state.d0.toFixed(2).replace('.', ',') + ' mm (a ' + state.t0 + ' °C)' },
        { label: 'Diâmetro do pino', value: state.pinD.toFixed(2).replace('.', ',') + ' mm (frio)' },
        { label: 'Coef. linear (α)', value: state.alphaLabel, full: true }
      ]);
    }
    api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Temperatura da chapa metálica</span><span class="val" id="ori-t">' + cfg.t0 + ' °C</span></div><input type="range" id="ori-slider" min="' + cfg.t0 + '" max="280" step="5" value="' + cfg.t0 + '"></div><div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-fit-pin">🔩 Tentar Encaixar o Pino</button></div>');
    const sl = document.getElementById('ori-slider');
    sl.oninput = () => { state.tempC = Number(sl.value); state.pinBounced = false; document.getElementById('ori-t').textContent = state.tempC + ' °C'; updateUI(); };
    document.getElementById('btn-fit-pin').onclick = () => {
      if (state.pinFit) return;
      state.tries++; const hd = getHoleD();
      if (hd + 0.0005 < state.pinD) {
        state.pinBounced = true; api.sound.error();
        api.setFeedback('🚫 <strong>Não passou!</strong> A ' + state.tempC + ' °C o furo tem <strong>' + hd.toFixed(3).replace('.', ',') + ' mm</strong>. Aqueça mais!', 'warn');
      } else {
        state.pinFit = true; api.sound.success();
        const overHeat = Math.max(0, state.tempC - (state.targetT + 5));
        const pct = Math.max(45, Math.round(100 - overHeat * 0.6 - (state.tries - 1) * 12));
        const stars = pct >= 88 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('✅ <strong>Encaixou perfeitamente!</strong> A ' + state.tempC + ' °C o furo dilatou para ' + hd.toFixed(3).replace('.', ',') + ' mm!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.tempC + ' °C (mín: ' + state.targetT + ' °C), ' + state.tries + ' tent.',
            summary: 'Você aqueceu a chapa para <strong>' + state.tempC + ' °C</strong> (mínimo exato: ' + state.targetT + ' °C) em <strong>' + state.tries + ' tentativa(s)</strong>.',
            concept: 'Ao aquecer uma chapa com furo, todas as dimensões crescem juntas — o orifício <strong>aumenta</strong> como se fosse do mesmo metal (<code>ΔL = α·L₀·ΔT</code>)!'
          });
        }, 850);
      }
      updateUI();
    };
    updateUI();
    return state;
  },
  update(state, dt) {
    if (state.pinFit) state.pinAnim = Math.min(1, state.pinAnim + dt * 2.5);
    else if (state.pinBounced) state.pinAnim = Math.max(0, state.pinAnim - dt * 3);
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const heatFrac = (state.tempC - state.t0) / (280 - state.t0), targetFrac = (state.targetT - state.t0) / (280 - state.t0);
    const holeHalfW = 48 + heatFrac * 26, pinHalfW = 48 + targetFrac * 26;
    ctx.fillStyle = 'rgb(' + Math.round(100 + heatFrac * 145) + ',' + Math.round(116 - heatFrac * 45) + ',' + Math.round(139 - heatFrac * 95) + ')';
    ctx.fillRect(150, 235, 230 - holeHalfW, 42); ctx.fillRect(380 + holeHalfW, 235, 230 - holeHalfW, 42);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.strokeRect(150, 235, 230 - holeHalfW, 42); ctx.strokeRect(380 + holeHalfW, 235, 230 - holeHalfW, 42);
    const pinY = state.pinFit ? (110 + state.pinAnim * 135) : (state.pinBounced ? 172 : 110);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(380 - pinHalfW, pinY, pinHalfW * 2, 60);
    ctx.strokeStyle = '#e2e8f0'; ctx.strokeRect(380 - pinHalfW, pinY, pinHalfW * 2, 60);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('PINO (' + state.pinD.toFixed(2).replace('.', ',') + ' mm)', 380, pinY + 35);
    if (state.tempC > state.t0 + 5) {
      const fh = 20 + heatFrac * 55;
      ctx.fillStyle = 'rgba(249,115,22,0.85)'; ctx.beginPath(); ctx.moveTo(355, 375); ctx.quadraticCurveTo(380, 375 - fh * 1.4, 405, 375); ctx.fill();
      ctx.fillStyle = 'rgba(253,224,71,0.9)'; ctx.beginPath(); ctx.moveTo(368, 375); ctx.quadraticCurveTo(380, 375 - fh * 0.9, 392, 375); ctx.fill();
    }
    ctx.fillStyle = '#475569'; ctx.fillRect(365, 375, 30, 45); ctx.fillRect(335, 412, 90, 14);
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(380 - holeHalfW, 294); ctx.lineTo(380 + holeHalfW, 294); ctx.stroke();
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 13px Segoe UI';
    const hd = state.d0 * (1 + state.alpha * (state.tempC - state.t0));
    ctx.fillText('Furo: ' + hd.toFixed(3).replace('.', ',') + ' mm', 380, 314); ctx.textAlign = 'left';
  }
};`
  },
  {
    num: 10,
    header: '(G~F2~Dilatação Térmica - Aparente e Anômala~Bem Difícil~Médio~8~100~Piscina & Lago Congelado~Calcule o transbordamento da piscina de peixes e organize as camadas térmicas de um lago congelado.~🐟~termo-agua-final~G)',
    code: `return {
  mission: '🎯 <strong>Desafio Final (2 etapas):</strong> 1) Calcule quantos litros vão transbordar da piscina no dia quente. 2) No inverno (-5 °C), organize as temperaturas das camadas do lago para salvar os peixes!',
  hint: 'Etapa 1: ΔV_ap = V₀ · ΔT · (γ_água − γ_borracha). Etapa 2: A água tem densidade máxima a 4 °C, então a água a 4 °C fica no FUNDO!',
  init(api) {
    const cfg = api.pick([
      { V0: 5000, dT: 20, gLiq: 1.3, gCont: 0.5, ans: 8.0 },
      { V0: 5000, dT: 25, gLiq: 1.3, gCont: 0.5, ans: 10.0 },
      { V0: 4000, dT: 25, gLiq: 1.4, gCont: 0.5, ans: 9.0 },
      { V0: 6000, dT: 20, gLiq: 1.5, gCont: 0.5, ans: 12.0 },
      { V0: 5000, dT: 30, gLiq: 1.4, gCont: 0.4, ans: 15.0 },
      { V0: 3000, dT: 20, gLiq: 1.5, gCont: 0.5, ans: 6.0 }
    ]);
    const state = { api, cfg, stage: 1, errors: 0, overflowAnim: 0 };
    function renderStage() {
      if (state.stage === 1) {
        api.setStats(['Etapa 1/2: Dilatação Aparente', 'Erros: ' + state.errors]);
        api.setData([
          { label: 'Volume inicial (V₀)', value: cfg.V0 + ' L (cheia até a borda)' },
          { label: 'Variação térmica (ΔT)', value: '+' + cfg.dT + ' °C' },
          { label: 'γ_água', value: cfg.gLiq.toFixed(1).replace('.', ',') + ' × 10⁻⁴ °C⁻¹' },
          { label: 'γ_borracha (piscina)', value: cfg.gCont.toFixed(1).replace('.', ',') + ' × 10⁻⁴ °C⁻¹' }
        ]);
        api.setControls('<div class="ctrl-group"><div class="ctrl-label"><span>Balde coletor — Volume extravasado (L)</span></div><input type="number" id="input-dvap" placeholder="Digite em litros..." step="0.5"></div><div class="ctrl-group"><button class="btn btn-warn btn-block" id="btn-sim-heat">☀️ Simular Dia Quente</button></div>');
        document.getElementById('btn-sim-heat').onclick = () => {
          const val = parseFloat(document.getElementById('input-dvap').value);
          if (Math.abs(val - cfg.ans) <= 0.2) {
            state.overflowAnim = 1; api.sound.success();
            api.setFeedback('✅ <strong>Exato! ' + cfg.ans.toFixed(1).replace('.', ',') + ' litros</strong> extravasaram! Agora organize as camadas do lago no inverno!', 'success');
            setTimeout(() => { state.stage = 2; renderStage(); }, 1300);
          } else {
            state.errors++; api.sound.error();
            api.setFeedback('❌ Valor incorreto! Subtraia γ_borracha de γ_água antes de multiplicar por V₀ e ΔT.', 'danger');
            api.setStats(['Etapa 1/2: Dilatação Aparente', 'Erros: ' + state.errors]);
          }
        };
      } else {
        api.setStats(['Etapa 2/2: Dilatação Anômala', 'Erros: ' + state.errors]);
        api.setData([
          { label: 'Temperatura do ar', value: '−5 °C (Inverno)' },
          { label: 'Densidade máxima da água', value: '4 °C' },
          { label: 'Objetivo', value: 'Coloque a temperatura certa da superfície (topo) até o fundo!', full: true }
        ]);
        const labels = ['Camada 1 (Superfície sob gelo)', 'Camada 2', 'Camada 3', 'Camada 4', 'Camada 5 (Fundo com peixes)'];
        const opts = ['0', '1', '2', '3', '4'], initDefs = ['4', '3', '2', '1', '0'];
        const rowsHtml = labels.map((lb, idx) => '<div class="layer-row"><span>' + lb + '</span><select id="lake-sel-' + idx + '">' + opts.map(o => '<option value="' + o + '"' + (o === initDefs[idx] ? ' selected' : '') + '>' + o + ' °C</option>').join('') + '</select></div>').join('');
        api.setControls('<div class="ctrl-group">' + rowsHtml + '</div><div class="ctrl-group"><button class="btn btn-success btn-block" id="btn-check-lake">❄️ Validar Camadas do Lago</button></div>');
        document.getElementById('btn-check-lake').onclick = () => {
          const chosen = [0, 1, 2, 3, 4].map(i => document.getElementById('lake-sel-' + i).value);
          if (chosen.join(',') === '0,1,2,3,4') {
            api.sound.success();
            const pct = Math.max(50, 100 - state.errors * 12), stars = pct >= 88 ? 3 : (pct >= 65 ? 2 : 1);
            api.setFeedback('🎉 <strong>Peixes salvos!</strong> A água mais densa (4 °C) fica no fundo!', 'success');
            setTimeout(() => {
              api.complete({
                percent: pct, stars, details: state.errors + ' erro(s) (ΔV_ap=' + cfg.ans + ' L)',
                summary: 'Parabéns! Você venceu o Desafio Final (Dilatação Aparente + Anômala) com <strong>' + state.errors + ' erro(s)</strong>!',
                concept: 'Na dilatação aparente, <code>ΔV_ap = V₀·ΔT·(γ_líq − γ_frasco)</code>. Na dilatação anômala da água, a densidade máxima ocorre a 4 °C, mantendo o fundo dos lagos líquido no inverno!'
              });
            }, 850);
          } else {
            state.errors++; api.sound.error();
            api.setFeedback('❌ Ainda não! O gelo forma-se a 0 °C no topo e a água mais densa (4 °C) afunda até o fundo.', 'warn');
            api.setStats(['Etapa 2/2: Dilatação Anômala', 'Erros: ' + state.errors]);
          }
        };
      }
    }
    renderStage();
    return state;
  },
  update(state, dt) { if (state.overflowAnim > 0 && state.overflowAnim < 2) state.overflowAnim += dt * 1.2; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    if (state.stage === 1) {
      ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(650, 75, 36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde68a'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText('ΔT = +' + state.cfg.dT + ' °C', 612, 130);
      ctx.fillStyle = '#0284c7'; ctx.fillRect(110, 175, 420, 185); ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 8; ctx.strokeRect(110, 175, 420, 185);
      ctx.font = '28px Segoe UI'; ctx.fillText('🐟', 210, 265); ctx.fillText('🐠', 360, 295); ctx.fillText('🐟', 430, 240);
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4; ctx.strokeRect(585, 295, 85, 65);
      if (state.overflowAnim > 0) {
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(530, 178); ctx.quadraticCurveTo(615, 185, 625, 320); ctx.stroke();
        const fh = Math.min(54, state.overflowAnim * 45); ctx.fillStyle = 'rgba(56,189,248,0.75)'; ctx.fillRect(587, 358 - fh, 81, fh);
      }
      ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText('Piscina de ' + state.cfg.V0 + ' L', 255, 385); ctx.fillText('Balde (ΔV_ap)', 582, 385);
    } else {
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, 95);
      ctx.fillStyle = '#bae6fd'; ctx.font = 'bold 16px Segoe UI'; ctx.fillText('❄️ Inverno: Ar a −5 °C', 280, 55);
      ctx.fillStyle = '#e0f2fe'; ctx.fillRect(90, 95, 580, 24);
      ctx.fillStyle = '#0369a1'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('CAMADA DE GELO', 325, 111);
      const colors = ['#38bdf8', '#0ea5e9', '#0284c7', '#0369a1', '#075985'];
      for (let i = 0; i < 5; i++) {
        const y = 119 + i * 56; ctx.fillStyle = colors[i]; ctx.fillRect(90, y, 580, 56);
        ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.strokeRect(90, y, 580, 56);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText('Camada ' + (i + 1), 115, y + 33);
      }
      ctx.font = '30px Segoe UI'; ctx.fillText('🐟', 420, 382); ctx.fillText('🐠', 510, 382);
      ctx.fillStyle = '#fde68a'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('Peixes sobrevivem aqui no fundo!', 360, 422);
    }
  }
};`
  }
];
