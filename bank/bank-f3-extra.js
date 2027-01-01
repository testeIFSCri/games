/* LabFísica IFSC — 11 Jogos Extras de Física 3 (Eletricidade, Magnetismo e Física Moderna — ordem curricular) */
window.LABFISICA_BANK_F3_EXTRA = [
  // =========================================================================
  // 3A1 Extra: Série Triboelétrica (Atrito) & Indução Eletrostática
  // =========================================================================
  {
    orderKey: '3A1_2',
    header: '(G~F3~3A1 Eletrização - Série Triboelétrica e Indução Eletrostática~Fácil~Médio~4~50~Laboratório Triboelétrico e Indução~Use a Série Triboelétrica para prever quem fica positivo ou negativo no atrito e escolha o sinal final da esfera na eletrização por indução!~⚡~f3-triboeletrica-inducao~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Atrição e Indução! 1) Consulte a <strong>Série Triboelétrica</strong> no palco e preveja qual material perde elétrons (fica <strong>+</strong>) ao ser atritado. 2) Aproxime o bastão indutor da esfera neutra com fio-terra, corte o terra e afaste o bastão: qual será o <strong>sinal final da esfera</strong>?',
  hint: 'Na Série Triboelétrica (do topo para a base), quem está MAIS ACIMA perde elétrons e fica POSITIVO (+); quem está MAIS ABAIXO ganha elétrons e fica NEGATIVO (−). Na INDUÇÃO com aterramento, o induzido sempre termina com carga de SINAL OPOSTO ao do indutor!',
  init(api) {
    const cfg = api.pick([
      { matA: 'Vidro', matB: 'Seda', posMat: 'A', indSinal: 'positivo', esfAns: 'negativo' },
      { matA: 'Lã',    matB: 'PVC',  posMat: 'A', indSinal: 'negativo', esfAns: 'positivo' },
      { matA: 'Âmbar', matB: 'Pele humana', posMat: 'B', indSinal: 'positivo', esfAns: 'negativo' },
      { matA: 'PVC',   matB: 'Vidro', posMat: 'B', indSinal: 'negativo', esfAns: 'positivo' },
      { matA: 'Seda',  matB: 'Âmbar', posMat: 'A', indSinal: 'positivo', esfAns: 'negativo' }
    ]);
    const state = { api, cfg, step: 0, errors: 0, done: false };
    api.setData([
      { label: 'Par atritado (A × B)', value: cfg.matA + ' × ' + cfg.matB },
      { label: 'Bastão indutor aproximado', value: 'Carregado ' + (cfg.indSinal === 'positivo' ? 'POSITIVAMENTE (+)' : 'NEGATIVAMENTE (−)') },
      { label: 'Procedimento de indução', value: 'Aproxima → Liga terra → Corta terra → Afasta indutor', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>1) No atrito, qual material fica POSITIVO (+)?</span></div><select id="tr-pos"><option value="A">' + cfg.matA + '</option><option value="B">' + cfg.matB + '</option></select></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>2) Na indução, qual o sinal final da esfera?</span></div><select id="tr-esf"><option value="positivo">Positiva (+)</option><option value="negativo">Negativa (−)</option><option value="neutra">Continua Neutra (0)</option></select></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-tr-ok">⚡ Executar Eletrização</button></div>'
    );
    document.getElementById('btn-tr-ok').onclick = () => {
      if (state.done) return;
      const p = document.getElementById('tr-pos').value;
      const e = document.getElementById('tr-esf').value;
      if (p === cfg.posMat && e === cfg.esfAns) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Perfeito!</strong> Atrito e indução eletrostática dominados!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s)',
            summary: 'Você usou a Série Triboelétrica e previu corretamente a carga final <strong>' + cfg.esfAns + '</strong> por indução.',
            concept: 'No <strong>atrito</strong>, os corpos terminam com cargas opostas (quem está acima na série fica +). Na <strong>indução</strong>, cortando o aterramento antes de afastar o indutor, o corpo induzido termina com carga de <strong>sinal oposto</strong> ao indutor.'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (p !== cfg.posMat ? 'Veja na tabela quem está MAIS ACIMA (tende a perder elétrons e ficar +)! ' : 'Atrito certo! ') + (e !== cfg.esfAns ? 'Na indução com terra, o sinal final da esfera é OPOSTO ao do indutor!' : 'Indução certa!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    // Esquerda: Série Triboelétrica
    const list = ['Pele humana', 'Vidro', 'Lã', 'Seda', 'Âmbar', 'PVC'];
    ctx.fillStyle = '#1e293b'; ctx.fillRect(45, 55, 250, 325);
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.strokeRect(45, 55, 250, 325);
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText('SÉRIE TRIBOELÉTRICA (+ topo)', 62, 82);
    list.forEach((m, idx) => {
      const y = 115 + idx * 42;
      const hi = m === cfg.matA || m === cfg.matB;
      ctx.fillStyle = hi ? 'rgba(56,189,248,0.28)' : 'rgba(255,255,255,0.04)';
      ctx.fillRect(62, y - 20, 216, 32);
      ctx.fillStyle = hi ? '#38bdf8' : '#cbd5e1'; ctx.font = hi ? 'bold 14px Segoe UI' : '13px Segoe UI';
      ctx.fillText((idx + 1) + '. ' + m + (idx === 0 ? '  (+)' : (idx === list.length - 1 ? '  (−)' : '')), 74, y);
    });
    // Direita: Esquema da Indução Eletrostática
    const rx = 380, ry = 195;
    // Bastão indutor
    ctx.fillStyle = cfg.indSinal === 'positivo' ? '#ef4444' : '#3b82f6';
    ctx.fillRect(rx, ry - 18, 95, 36);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px Segoe UI';
    ctx.fillText(cfg.indSinal === 'positivo' ? '+ + +' : '− − −', rx + 22, ry + 6);
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('Indutor', rx + 22, ry - 26);
    // Esfera metálica sobre suporte isolante
    const ex = 575, ey = 195;
    ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.arc(ex, ey, 54, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#d97706'; ctx.fillRect(ex - 10, ey + 54, 20, 85);
    // Polarização na esfera (lado próximo = oposto ao indutor)
    const nearSym = cfg.indSinal === 'positivo' ? '−' : '+';
    const farSym = cfg.indSinal === 'positivo' ? '+' : '−';
    ctx.fillStyle = nearSym === '+' ? '#fca5a5' : '#93c5fd'; ctx.font = 'bold 20px Segoe UI';
    ctx.fillText(nearSym, ex - 38, ey - 12); ctx.fillText(nearSym, ex - 38, ey + 20);
    if (!state.done) {
      ctx.fillStyle = farSym === '+' ? '#fca5a5' : '#93c5fd';
      ctx.fillText(farSym, ex + 24, ey - 12); ctx.fillText(farSym, ex + 24, ey + 20);
    } else {
      ctx.fillStyle = '#4ade80'; ctx.font = 'bold 16px Segoe UI';
      ctx.fillText('Carga: ' + (cfg.esfAns === 'positivo' ? '+' : '−'), ex - 36, ey + 6);
    }
    // Fio-terra
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ex + 54, ey); ctx.lineTo(ex + 100, ey); ctx.lineTo(ex + 100, ey + 115); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex + 82, ey + 115); ctx.lineTo(ex + 118, ey + 115);
    ctx.moveTo(ex + 88, ey + 123); ctx.lineTo(ex + 112, ey + 123);
    ctx.moveTo(ex + 94, ey + 131); ctx.lineTo(ex + 106, ey + 131); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('Fio-Terra', ex + 74, ey + 150);
  }
};`
  },

  // =========================================================================
  // 3A3 Extra: Campo de Carga Pontual (E = k|Q|/d²) & Gaiola de Faraday
  // =========================================================================
  {
    orderKey: '3A3_2',
    header: '(G~F3~3A3 Campo Elétrico - Carga Pontual e Gaiola de Faraday~Média~Médio~5~60~Radar de Campo Elétrico & Gaiola~Calcule o módulo do campo elétrico E = k|Q|/d² gerado por uma carga pontual e aplique o princípio da Gaiola de Faraday!~🛡️~f3-campo-faraday~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Uma carga pontual <strong>Q</strong> está no vácuo (k = 9×10⁹ N·m²/C²). Calcule a intensidade do campo elétrico <strong>E</strong> (em kN/C) à distância <strong>d</strong> e responda qual o valor do campo <strong>no interior de um carro metálico atingido por um raio</strong> (Gaiola de Faraday)!',
  hint: 'Use E = k·|Q| / d². Como Q está em microcoulombs (1 μC = 10⁻⁶ C), o resultado em N/C dividido por 1000 dá kN/C: E(kN/C) = 9 · |Q(μC)| / d²! Dentro de um condutor em equilíbrio eletrostático (Gaiola de Faraday), o campo elétrico é sempre ZERO!',
  init(api) {
    const cfg = api.pick([
      { qMicro: 4,  sinal: 1,  d: 2, eKnc: 9 },   // 9*4 / 4 = 9 kN/C
      { qMicro: 8,  sinal: -1, d: 2, eKnc: 18 },  // 9*8 / 4 = 18 kN/C
      { qMicro: 9,  sinal: 1,  d: 3, eKnc: 9 },   // 9*9 / 9 = 9 kN/C
      { qMicro: 12, sinal: -1, d: 2, eKnc: 27 },  // 9*12 / 4 = 27 kN/C
      { qMicro: 16, sinal: 1,  d: 4, eKnc: 9 }    // 9*16 / 16 = 9 kN/C
    ]);
    const state = { api, cfg, t: 0, errors: 0, done: false };
    api.setData([
      { label: 'Carga geradora (Q)', value: (cfg.sinal > 0 ? '+' : '−') + cfg.qMicro + ' μC  (1 μC = 10⁻⁶ C)' },
      { label: 'Distância ao ponto P (d)', value: cfg.d + ' m' },
      { label: 'Constante eletrostática (k)', value: '9 × 10⁹ N·m²/C²' },
      { label: 'Fórmula', value: 'E = k·|Q|/d²   (1 kN/C = 10³ N/C)', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Módulo do campo E no ponto P (kN/C)</span></div><input type="number" id="cf-e" placeholder="Ex: 9"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Sentido do vetor E e campo dentro da Gaiola de Faraday</span></div><select id="cf-dir"><option value="afasta_0">Afasta-se da carga (+); Campo interno na Gaiola = 0</option><option value="aproxima_0">Aproxima-se da carga (−); Campo interno na Gaiola = 0</option><option value="afasta_max">Afasta-se da carga; Campo interno na Gaiola é máximo</option></select></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-cf-ok">🛡️ Medir Campo Elétrico</button></div>'
    );
    document.getElementById('btn-cf-ok').onclick = () => {
      if (state.done) return;
      const eVal = Number(document.getElementById('cf-e').value);
      const dir = document.getElementById('cf-dir').value;
      const expectDir = cfg.sinal > 0 ? 'afasta_0' : 'aproxima_0';
      if (Math.abs(eVal - cfg.eKnc) <= 0.2 && dir === expectDir) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Blindagem confirmada!</strong> E = ' + cfg.eKnc + ' kN/C e campo interno = 0!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (E=' + cfg.eKnc + ' kN/C)',
            summary: 'Você calculou <strong>E = ' + cfg.eKnc + ' kN/C</strong> e confirmou a blindagem eletrostática da Gaiola de Faraday.',
            concept: 'Cargas positivas geram linhas de campo de <strong>afastamento</strong>; negativas, de <strong>aproximação</strong>. Em uma <strong>Gaiola de Faraday</strong> (como a lataria de um carro ou avião), as cargas distribuem-se na superfície externa e o campo interno é <strong>nulo (E = 0)</strong>.'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (Math.abs(eVal - cfg.eKnc) > 0.2 ? 'Use E(kN/C) = 9 · |Q(μC)| / d²! ' : 'Valor de E certo! ') + (dir !== expectDir ? 'Lembre: + afasta, − aproxima, e dentro da Gaiola E = 0!' : 'Direção e Gaiola certas!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { state.t += dt; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    // Esquerda: Carga pontual e linhas de força
    const qx = 195, qy = 220;
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2;
      const r1 = 36, r2 = 130;
      const x1 = qx + Math.cos(ang) * r1, y1 = qy + Math.sin(ang) * r1;
      const x2 = qx + Math.cos(ang) * r2, y2 = qy + Math.sin(ang) * r2;
      ctx.strokeStyle = cfg.sinal > 0 ? 'rgba(248,113,113,0.55)' : 'rgba(96,165,250,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.fillStyle = cfg.sinal > 0 ? '#ef4444' : '#3b82f6';
    ctx.beginPath(); ctx.arc(qx, qy, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Segoe UI'; ctx.fillText(cfg.sinal > 0 ? '+' : '−', qx - 7, qy + 7);
    // Ponto P
    const px = qx + 125;
    ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(px, qy, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText('P (d = ' + cfg.d + ' m)', px - 25, qy + 26);

    // Direita: Gaiola de Faraday sob raio
    const gx = 560, gy = 235;
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(gx, gy, 88, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(15,23,42,0.85)'; ctx.beginPath(); ctx.arc(gx, gy, 82, 0, Math.PI * 2); ctx.fill();
    // Raio caindo na casca metálica
    if (Math.sin(state.t * 8) > -0.3) {
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(gx - 20, 35); ctx.lineTo(gx + 10, 95); ctx.lineTo(gx - 8, 105); ctx.lineTo(gx, gy - 88); ctx.stroke();
    }
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 15px Segoe UI'; ctx.fillText('Gaiola de Faraday', gx - 64, gy - 12);
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText(state.done ? 'E_interno = 0!' : 'E_interno = ?', gx - 48, gy + 16);
  }
};`
  },

  // =========================================================================
  // 3B2 Extra: 2ª Lei de Ohm (R = ρL/A) & Medidores (Amperímetro / Voltímetro)
  // =========================================================================
  {
    orderKey: '3B2_2',
    header: '(G~F3~3B2 Resistência - 2ª Lei de Ohm e Medidores Elétricos~Média~Médio~5~60~Fábrica de Fios & Multímetro~Dimensione o comprimento de um fio condutor usando a 2ª Lei de Ohm (R = ρL/A) e conecte corretamente o amperímetro e o voltímetro!~🧵~f3-segunda-lei-ohm~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Precisamos fabricar um fio resistor de resistência exata <strong>R<sub>alvo</sub></strong> usando um metal de resistividade <strong>ρ</strong> e área de seção transversal <strong>A</strong>. Ajuste o <strong>comprimento L</strong> (m) pela 2ª Lei de Ohm (<strong>R = ρ·L/A</strong>) e ligue corretamente os medidores!',
  hint: 'Isole L na 2ª Lei de Ohm: L = (R · A) / ρ (atenção: como A está em mm² e ρ em Ω·mm²/m, as unidades já cancelam direto para metros!). Nos circuitos, o AMPERÍMETRO (mede corrente) vai em SÉRIE e o VOLTÍMETRO (mede ddp) vai em PARALELO!',
  init(api) {
    const cfg = api.pick([
      { mat: 'Níquel-Cromo', rho: 1.0, A: 0.5, rTarget: 20, lAns: 10 }, // 1.0 * 10 / 0.5 = 20 Ω
      { mat: 'Constantan',   rho: 0.5, A: 0.25, rTarget: 16, lAns: 8 }, // 0.5 * 8 / 0.25 = 16 Ω
      { mat: 'Níquel-Cromo', rho: 1.0, A: 0.2, rTarget: 30, lAns: 6 },  // 1.0 * 6 / 0.2 = 30 Ω
      { mat: 'Manganina',    rho: 0.4, A: 0.2, rTarget: 24, lAns: 12 }, // 0.4 * 12 / 0.2 = 24 Ω
      { mat: 'Tungstênio',   rho: 0.5, A: 0.5, rTarget: 14, lAns: 14 }  // 0.5 * 14 / 0.5 = 14 Ω
    ]);
    const state = { api, cfg, len: 4, errors: 0, done: false };
    api.setData([
      { label: 'Liga metálica (ρ)', value: cfg.mat + ' — ρ = ' + cfg.rho.toFixed(1).replace('.', ',') + ' Ω·mm²/m' },
      { label: 'Área transversal do fio (A)', value: cfg.A.toString().replace('.', ',') + ' mm²' },
      { label: 'Resistência desejada (R_alvo)', value: cfg.rTarget + ' Ω' },
      { label: '2ª Lei de Ohm', value: 'R = ρ · L / A', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Comprimento L do fio (m)</span><strong id="so-lv">4 m</strong></div><input type="range" id="so-l" min="2" max="20" step="1" value="4"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Conexão correta dos medidores no circuito</span></div><select id="so-med"><option value="amp_s_volt_p">Amperímetro em SÉRIE e Voltímetro em PARALELO</option><option value="amp_p_volt_s">Amperímetro em PARALELO e Voltímetro em SÉRIE</option><option value="ambos_s">Ambos em SÉRIE</option></select></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-so-ok">🧵 Cortar Fio e Testar</button></div>'
    );
    document.getElementById('so-l').oninput = (e) => {
      state.len = Number(e.target.value);
      document.getElementById('so-lv').textContent = state.len + ' m';
    };
    document.getElementById('btn-so-ok').onclick = () => {
      if (state.done) return;
      const med = document.getElementById('so-med').value;
      const rNow = (cfg.rho * state.len) / cfg.A;
      if (state.len === cfg.lAns && med === 'amp_s_volt_p') {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Perfeito!</strong> L = ' + cfg.lAns + ' m dá R = ' + cfg.rTarget + ' Ω e os medidores estão ligados sem queimar o fusível!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (L=' + cfg.lAns + ' m)',
            summary: 'Você dimensionou o fio com <strong>L = ' + cfg.lAns + ' m</strong> e ligou amperímetro em série e voltímetro em paralelo.',
            concept: 'Pela <strong>2ª Lei de Ohm</strong> (<code>R = ρL/A</code>), fios mais longos têm maior resistência e fios mais grossos (maior A) têm menor resistência. O <strong>amperímetro</strong> tem resistência ideal nula (vai em série); o <strong>voltímetro</strong> tem resistência ideal infinita (vai em paralelo).'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (state.len !== cfg.lAns ? 'Com L = ' + state.len + ' m, R = ' + rNow.toFixed(1).replace('.', ',') + ' Ω (use L = R·A/ρ)! ' : 'Comprimento L certo! ') + (med !== 'amp_s_volt_p' ? 'Atenção: amperímetro em paralelo gera curto-circuito!' : 'Medidores certos!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    const rNow = (cfg.rho * state.len) / cfg.A;
    // Fio cilíndrico dimensionado
    const fx = 90, fy = 155, fw = state.len * 26, fh = Math.max(14, cfg.A * 46);
    ctx.fillStyle = '#d97706'; ctx.fillRect(fx, fy - fh / 2, fw, fh);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.strokeRect(fx, fy - fh / 2, fw, fh);
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.ellipse(fx + fw, fy, 8, fh / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 14px Segoe UI';
    ctx.fillText('L = ' + state.len + ' m   |   A = ' + cfg.A.toString().replace('.', ',') + ' mm²   |   R atual = ' + rNow.toFixed(1).replace('.', ',') + ' Ω (Alvo: ' + cfg.rTarget + ' Ω)', 90, 95);
    // Diagrama de circuito com A em série e V em paralelo
    const cx = 190, cy = 285, cw = 380, ch = 100;
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3; ctx.strokeRect(cx, cy, cw, ch);
    // Resistor no ramo superior
    ctx.fillStyle = '#f59e0b'; ctx.fillRect(cx + 145, cy - 12, 90, 24);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('R = ' + cfg.rTarget + ' Ω', cx + 162, cy + 4);
    // Amperímetro em série à esquerda
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx + 65, cy, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 15px Segoe UI'; ctx.fillText('A', cx + 59, cy + 5);
    // Voltímetro em paralelo acima do resistor
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx + 130, cy); ctx.lineTo(cx + 130, cy - 48); ctx.lineTo(cx + 250, cy - 48); ctx.lineTo(cx + 250, cy); ctx.stroke();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(cx + 190, cy - 48, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#38bdf8'; ctx.fillText('V', cx + 184, cy - 43);
  }
};`
  },

  // =========================================================================
  // 3B3 Extra: Leis de Kirchhoff (Nós) & Associação de Pilhas
  // =========================================================================
  {
    orderKey: '3B3_2',
    header: '(G~F3~3B3 Circuitos - Lei dos Nós de Kirchhoff e Associação de Pilhas~Média~Médio~4~60~Nó de Kirchhoff & Pack de Pilhas~Aplique a 1ª Lei de Kirchhoff (conservação de carga nos nós) e calcule a ddp total de pilhas associadas em série ou paralelo!~🔋~f3-kirchhoff-pilhas~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> 1) Em um nó de circuito, duas correntes entram (<strong>i₁</strong> e <strong>i₂</strong>) e duas saem (<strong>i₃</strong> e <strong>i₄</strong>). Calcule a corrente desconhecida <strong>i₄</strong> pela <strong>Lei dos Nós de Kirchhoff</strong>. 2) Calcule a tensão final do pack de pilhas!',
  hint: '1ª Lei de Kirchhoff (Lei dos Nós): Σ i_entra = Σ i_sai ⇒ i₁ + i₂ = i₃ + i₄. Pilhas em SÉRIE somam as voltagens (U_total = N · 1,5 V). Pilhas iguais em PARALELO mantêm a mesma voltagem (U_total = 1,5 V), mas aumentam a autonomia!',
  init(api) {
    const cfg = api.pick([
      { i1: 6, i2: 4, i3: 3, i4Ans: 7, pilhasN: 4, modo: 'serie',    uAns: 6.0 },
      { i1: 8, i2: 5, i3: 9, i4Ans: 4, pilhasN: 3, modo: 'paralelo', uAns: 1.5 },
      { i1: 7, i2: 3, i3: 4, i4Ans: 6, pilhasN: 2, modo: 'serie',    uAns: 3.0 },
      { i1: 10, i2: 2, i3: 5, i4Ans: 7, pilhasN: 4, modo: 'paralelo', uAns: 1.5 },
      { i1: 5, i2: 6, i3: 8, i4Ans: 3, pilhasN: 6, modo: 'serie',    uAns: 9.0 }
    ]);
    const state = { api, cfg, t: 0, errors: 0, done: false };
    api.setData([
      { label: 'Correntes que ENTRAM no nó', value: 'i₁ = ' + cfg.i1 + ' A  e  i₂ = ' + cfg.i2 + ' A' },
      { label: 'Correntes que SAEM do nó', value: 'i₃ = ' + cfg.i3 + ' A  e  i₄ = ? A' },
      { label: 'Pack de pilhas (1,5 V cada)', value: cfg.pilhasN + ' pilhas idênticas em ' + (cfg.modo === 'serie' ? 'SÉRIE' : 'PARALELO'), full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Corrente desconhecida i₄ (A)</span></div><input type="number" id="kp-i4" placeholder="Ex: 7"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Tensão (ddp) final do pack de pilhas (V)</span></div><input type="number" id="kp-u" step="0.5" placeholder="Ex: 6 ou 1.5"></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-kp-ok">🔋 Validar Circuito</button></div>'
    );
    document.getElementById('btn-kp-ok').onclick = () => {
      if (state.done) return;
      const i4 = Number(document.getElementById('kp-i4').value);
      const u = Number(document.getElementById('kp-u').value);
      if (i4 === cfg.i4Ans && Math.abs(u - cfg.uAns) <= 0.05) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Perfeito!</strong> i₄ = ' + cfg.i4Ans + ' A e tensão do pack = ' + cfg.uAns.toFixed(1).replace('.', ',') + ' V!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (i₄=' + cfg.i4Ans + ' A, U=' + cfg.uAns + ' V)',
            summary: 'Você aplicou a Lei dos Nós (<strong>i₄ = ' + cfg.i4Ans + ' A</strong>) e calculou <strong>' + cfg.uAns.toFixed(1).replace('.', ',') + ' V</strong> no pack de pilhas.',
            concept: 'A <strong>1ª Lei de Kirchhoff</strong> (<code>Σi_entra = Σi_sai</code>) expressa a conservação da carga elétrica. Pilhas em <strong>série</strong> somam suas f.e.m.s; em <strong>paralelo</strong> mantêm a mesma tensão e dividem a corrente.'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (i4 !== cfg.i4Ans ? 'Some o que entra (i₁+i₂) e subtraia i₃! ' : 'Corrente i₄ certa! ') + (Math.abs(u - cfg.uAns) > 0.05 ? (cfg.modo === 'serie' ? 'Em série, multiplique N × 1,5 V!' : 'Em paralelo, a voltagem permanece igual à de 1 pilha (1,5 V)!') : 'Voltagem certa!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { state.t += dt; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    // Esquerda: Nó de Kirchhoff
    const nx = 225, ny = 225;
    state.api.drawArrow(ctx, nx - 140, ny - 85, nx - 16, ny - 10, '#38bdf8', 'i₁ = ' + cfg.i1 + ' A');
    state.api.drawArrow(ctx, nx - 140, ny + 85, nx - 16, ny + 10, '#38bdf8', 'i₂ = ' + cfg.i2 + ' A');
    state.api.drawArrow(ctx, nx + 16, ny - 10, nx + 140, ny - 85, '#fbbf24', 'i₃ = ' + cfg.i3 + ' A');
    state.api.drawArrow(ctx, nx + 16, ny + 10, nx + 140, ny + 85, '#4ade80', 'i₄ = ' + (state.done ? cfg.i4Ans + ' A' : '? A'));
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(nx, ny, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('NÓ', nx - 10, ny + 4);
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText('1ª Lei de Kirchhoff', nx - 65, 65);

    // Direita: Associação de pilhas
    const px = 465, py = 120;
    ctx.fillStyle = '#cbd5e1'; ctx.fillText('Pack em ' + cfg.modo.toUpperCase() + ' (' + cfg.pilhasN + ' × 1,5 V)', px, 65);
    for (let i = 0; i < cfg.pilhasN; i++) {
      const bx = cfg.modo === 'serie' ? px + i * 44 : px + 55;
      const by = cfg.modo === 'serie' ? py + 85 : py + 25 + i * 48;
      ctx.fillStyle = '#16a34a'; ctx.fillRect(bx, by, 38, 28);
      ctx.fillStyle = '#facc15'; ctx.fillRect(bx + 38, by + 7, 6, 14);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Segoe UI'; ctx.fillText('1,5V', bx + 5, by + 18);
    }
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 16px Segoe UI';
    ctx.fillText('U_total = ' + (state.done ? cfg.uAns.toFixed(1).replace('.', ',') + ' V' : '? V'), px + 45, 360);
  }
};`
  },

  // =========================================================================
  // 3C1 Extra: Capacitor de Placas Paralelas (C = k·ε₀·A / d)
  // =========================================================================
  {
    orderKey: '3C1_2',
    header: '(G~F3~3C1 Capacitores - Capacitor de Placas Paralelas e Dielétrico~Média~Médio~4~60~Engenheiro de Capacitores~Ajuste a área A das placas, a distância d e o dielétrico k para construir um capacitor com a capacitância alvo (C = k·C₀·A/d)!~🎛️~f3-capacitor-placas~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Projete um <strong>capacitor de placas paralelas</strong> que atinja exatamente a capacitância alvo <strong>C<sub>alvo</sub></strong> (em pF)! Ajuste a <strong>área relativa (A)</strong>, a <strong>distância relativa (d)</strong> e o <strong>material dielétrico (k)</strong> usando <strong>C = k · C₀ · (A / d)</strong>!',
  hint: 'A capacitância cresce proporcionalmente à área A e à constante dielétrica k, e é INVERSAMENTE proporcional à distância d entre as placas: C = k · C₀ · A / d. Aproximar as placas (diminuir d) ou inserir um dielétrico (k > 1) AUMENTA a capacitância!',
  init(api) {
    const cfg = api.pick([
      { c0: 10, cTarget: 60 },  // Ex: k=3, A=2, d=1 -> 60; ou k=2, A=3, d=1 -> 60
      { c0: 10, cTarget: 80 },  // Ex: k=4, A=2, d=1 -> 80; ou k=2, A=4, d=1 -> 80
      { c0: 10, cTarget: 45 },  // Ex: k=3, A=3, d=2 -> 45
      { c0: 10, cTarget: 120 }, // Ex: k=4, A=3, d=1 -> 120; ou k=3, A=4, d=1 -> 120
      { c0: 10, cTarget: 30 }   // Ex: k=3, A=2, d=2 -> 30; ou k=2, A=3, d=2 -> 30
    ]);
    const state = { api, cfg, A: 1, d: 2, k: 1, errors: 0, done: false };
    api.setData([
      { label: 'Capacitância base (ar, A=1, d=1)', value: 'C₀ = ' + cfg.c0 + ' pF' },
      { label: 'Capacitância alvo (C_alvo)', value: cfg.cTarget + ' pF' },
      { label: 'Fórmula', value: 'C = k · C₀ · (A / d)', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Área relativa das placas (A)</span><strong id="cp-av">1×</strong></div><input type="range" id="cp-a" min="1" max="4" step="1" value="1"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Distância entre placas (d)</span><strong id="cp-dv">2×</strong></div><input type="range" id="cp-d" min="1" max="4" step="1" value="2"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Material dielétrico entre as placas</span></div><select id="cp-k"><option value="1">Vácuo / Ar (k = 1)</option><option value="2">Polietileno (k = 2)</option><option value="3">Papel parafinado (k = 3)</option><option value="4">Vidro / Mica (k = 4)</option></select></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-cp-ok">🎛️ Medir Capacitância</button></div>'
    );
    document.getElementById('cp-a').oninput = (e) => { state.A = Number(e.target.value); document.getElementById('cp-av').textContent = state.A + '×'; };
    document.getElementById('cp-d').oninput = (e) => { state.d = Number(e.target.value); document.getElementById('cp-dv').textContent = state.d + '×'; };
    document.getElementById('cp-k').onchange = (e) => { state.k = Number(e.target.value); };
    document.getElementById('btn-cp-ok').onclick = () => {
      if (state.done) return;
      const cNow = (state.k * cfg.c0 * state.A) / state.d;
      if (Math.abs(cNow - cfg.cTarget) <= 0.1) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Projeto aprovado!</strong> C = ' + state.k + ' · ' + cfg.c0 + ' · (' + state.A + '/' + state.d + ') = <strong>' + cfg.cTarget + ' pF</strong>!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (k=' + state.k + ', A=' + state.A + ', d=' + state.d + ')',
            summary: 'Você projetou um capacitor de <strong>' + cfg.cTarget + ' pF</strong> usando A=' + state.A + '×, d=' + state.d + '× e k=' + state.k + '.',
            concept: 'A capacitância de placas paralelas depende apenas da geometria e do dielétrico: <code>C = k·ε₀·A/d</code>. Mais área, menor separação e dielétricos de alto k armazenam mais carga na mesma tensão!'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ Sua montagem mede <strong>' + cNow.toFixed(1).replace('.', ',') + ' pF</strong> (alvo: ' + cfg.cTarget + ' pF). Ajuste A, d ou k!', 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update() {},
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cNow = (state.k * state.cfg.c0 * state.A) / state.d;
    const cx = w / 2, cy = 235;
    const pw = 110 + state.A * 65;
    const gap = 24 + state.d * 26;
    // Dielétrico entre as placas
    if (state.k > 1) {
      const cols = { 2: 'rgba(56,189,248,0.28)', 3: 'rgba(250,204,21,0.28)', 4: 'rgba(168,85,247,0.32)' };
      ctx.fillStyle = cols[state.k];
      ctx.fillRect(cx - pw / 2 + 6, cy - gap / 2, pw - 12, gap);
    }
    // Placas superior (+) e inferior (−)
    ctx.fillStyle = '#ef4444'; ctx.fillRect(cx - pw / 2, cy - gap / 2 - 14, pw, 14);
    ctx.fillStyle = '#3b82f6'; ctx.fillRect(cx - pw / 2, cy + gap / 2, pw, 14);
    // Terminais
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, cy - gap / 2 - 14); ctx.lineTo(cx, cy - gap / 2 - 52);
    ctx.moveTo(cx, cy + gap / 2 + 14); ctx.lineTo(cx, cy + gap / 2 + 52); ctx.stroke();
    // Sinais nas placas
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Segoe UI';
    for (let i = 0; i < state.A * 2 + 1; i++) {
      const sx = cx - pw / 2 + 18 + (i / (state.A * 2)) * (pw - 36);
      ctx.fillText('+', sx - 4, cy - gap / 2 - 3);
      ctx.fillText('−', sx - 4, cy + gap / 2 + 11);
    }
    // Medidor
    ctx.fillStyle = '#1e293b'; ctx.fillRect(195, 28, 370, 56);
    ctx.strokeStyle = Math.abs(cNow - state.cfg.cTarget) < 0.1 ? '#4ade80' : '#475569'; ctx.lineWidth = 2;
    ctx.strokeRect(195, 28, 370, 56);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 18px Segoe UI';
    ctx.fillText('C atual = ' + cNow.toFixed(1).replace('.', ',') + ' pF   (Alvo: ' + state.cfg.cTarget + ' pF)', 215, 62);
  }
};`
  },

  // =========================================================================
  // 3E1 Extra: Solenoide / Eletroímã (B = μ₀·N·i / L)
  // =========================================================================
  {
    orderKey: '3E1_2',
    header: '(G~F3~3E1 Eletromagnetismo - Campo Magnético em Solenoide~Média~Médio~5~60~Eletroímã do Ferro-Velho (Solenoide)~Ajuste a corrente elétrica i em um solenoide de N espiras e comprimento L para gerar o campo magnético B necessário e erguer a sucata!~🧲~f3-solenoide~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um guindaste eletromagnético usa um <strong>solenoide</strong> de comprimento <strong>L</strong> com <strong>N</strong> espiras (μ₀ = 4π × 10⁻⁷ T·m/A). Calcule e ajuste a <strong>corrente i (A)</strong> para produzir o campo magnético exato <strong>B<sub>alvo</sub></strong> e erguer a sucata!',
  hint: 'Campo no interior de um solenoide longo: B = μ₀ · (N / L) · i. Como B_alvo está expresso em múltiplos de π mT (1 mT = 10⁻³ T), corte o π dos dois lados e resolva: i = (B · L) / (μ₀ · N)!',
  init(api) {
    // B = 4π×10^-7 * (N/L) * i -> em múltiplos de π mT: B_pi_mT = 4e-4 * (N/L) * i
    const cfg = api.pick([
      { N: 500,  L: 0.2, bPiMt: 4,  iAns: 4 },  // 4e-4 * 2500 * 4 = 4 π mT
      { N: 1000, L: 0.5, bPiMt: 4,  iAns: 5 },  // 4e-4 * 2000 * 5 = 4 π mT
      { N: 1000, L: 0.4, bPiMt: 6,  iAns: 6 },  // 4e-4 * 2500 * 6 = 6 π mT
      { N: 800,  L: 0.2, bPiMt: 8,  iAns: 5 },  // 4e-4 * 4000 * 5 = 8 π mT
      { N: 500,  L: 0.25, bPiMt: 6, iAns: 7.5 } // 4e-4 * 2000 * 7.5 = 6 π mT -> use integer!
    ].slice(0, 4).concat([{ N: 1000, L: 0.2, bPiMt: 6, iAns: 3 }])); // 4e-4 * 5000 * 3 = 6 π mT
    const state = { api, cfg, iSel: 1, lifted: 0, errors: 0, done: false };
    api.setData([
      { label: 'Número de espiras (N)', value: cfg.N + ' espiras' },
      { label: 'Comprimento do solenoide (L)', value: cfg.L.toString().replace('.', ',') + ' m' },
      { label: 'Campo alvo no núcleo (B_alvo)', value: cfg.bPiMt + 'π mT  (= ' + cfg.bPiMt + 'π × 10⁻³ T)' },
      { label: 'Permeabilidade magnética (μ₀)', value: '4π × 10⁻⁷ T·m/A' },
      { label: 'Fórmula do Solenoide', value: 'B = μ₀ · (N / L) · i', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Corrente elétrica i na bobina (A)</span><strong id="sl-iv">1 A</strong></div><input type="range" id="sl-i" min="1" max="10" step="1" value="1"></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-sl-ok">🧲 Energizar Eletroímã</button></div>'
    );
    document.getElementById('sl-i').oninput = (e) => {
      state.iSel = Number(e.target.value);
      document.getElementById('sl-iv').textContent = state.iSel + ' A';
    };
    document.getElementById('btn-sl-ok').onclick = () => {
      if (state.done) return;
      const bNow = 4e-4 * (cfg.N / cfg.L) * state.iSel;
      if (state.iSel === cfg.iAns) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Sucata erguida!</strong> i = ' + cfg.iAns + ' A gerou exatamente B = ' + cfg.bPiMt + 'π mT!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (i=' + cfg.iAns + ' A)',
            summary: 'Você calculou <strong>i = ' + cfg.iAns + ' A</strong> para gerar <strong>' + cfg.bPiMt + 'π mT</strong> no solenoide.',
            concept: 'No interior de um solenoide, o campo magnético é uniforme e vale <code>B = μ₀·(N/L)·i</code>. Aumentando a densidade de espiras (N/L) ou inserindo um núcleo de ferro doce, cria-se um eletroímã poderosíssimo!'
          });
        }, 850);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ Com i = ' + state.iSel + ' A, o campo vale <strong>' + bNow.toFixed(1).replace('.', ',') + 'π mT</strong> (alvo: ' + cfg.bPiMt + 'π mT). Use i = B·L/(μ₀·N)!', 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) {
    if (state.done) state.lifted = Math.min(1, state.lifted + dt * 1.8);
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    const bNow = 4e-4 * (cfg.N / cfg.L) * state.iSel;
    // Solenoide horizontal no topo
    const sx = 200, sy = 150, sw = 360, sh = 76;
    ctx.fillStyle = '#334155'; ctx.fillRect(sx, sy, sw, sh);
    // Espiras de cobre
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5;
    for (let x = sx + 18; x < sx + sw - 10; x += 22) {
      ctx.beginPath(); ctx.moveTo(x, sy - 6); ctx.lineTo(x + 8, sy + sh + 6); ctx.stroke();
    }
    // Linhas de campo magnético internas (setas paralelas)
    for (let dy = 18; dy <= sh - 18; dy += 20) {
      state.api.drawArrow(ctx, sx + 20, sy + dy, sx + sw - 20, sy + dy, '#38bdf8', '');
    }
    ctx.fillStyle = '#ef4444'; ctx.font = 'bold 18px Segoe UI'; ctx.fillText('N', sx + sw + 14, sy + 44);
    ctx.fillStyle = '#3b82f6'; ctx.fillText('S', sx - 28, sy + 44);
    // Bloco de sucata metálica abaixo (sobe quando acerta)
    const boxY = 325 - state.lifted * 85;
    ctx.fillStyle = '#64748b'; ctx.fillRect(w / 2 - 65, boxY, 130, 56);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.strokeRect(w / 2 - 65, boxY, 130, 56);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText('SUCATA DE AÇO', w / 2 - 52, boxY + 33);
    // Painel B
    ctx.fillStyle = '#1e293b'; ctx.fillRect(195, 36, 370, 54);
    ctx.strokeStyle = state.iSel === cfg.iAns ? '#4ade80' : '#475569'; ctx.lineWidth = 2;
    ctx.strokeRect(195, 36, 370, 54);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 17px Segoe UI';
    ctx.fillText('B atual = ' + bNow.toFixed(1).replace('.', ',') + 'π mT   (Alvo: ' + cfg.bPiMt + 'π mT)', 215, 69);
  }
};`
  },

  // =========================================================================
  // 3E2 Extra: Força Magnética em Fio Condutor (F = B·i·L·senθ — Levitação!)
  // =========================================================================
  {
    orderKey: '3E2_2',
    header: '(G~F3~3E2 Força Magnética - Fio Condutor F=BiLsenθ~Média~Médio~5~70~Barra Levitante (Princípio do Motor)~Equilibre o peso de uma barra condutora no ar ajustando a corrente i para que a força magnética F = B·i·L·sen(90°) iguale P = m·g!~⚡~f3-forca-fio~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Uma barra condutora de massa <strong>m</strong> e comprimento <strong>L</strong> está perpendicular a um campo magnético horizontal <strong>B</strong> (θ = 90°). Calcule a <strong>corrente elétrica i</strong> (A) necessária para que a força magnética (<strong>F = B·i·L</strong>) equilibre o peso (<strong>P = m·g</strong>) e faça a barra levitar!',
  hint: 'Equilíbrio vertical: F_mag = Peso ⇒ B · i · L · sen(90°) = m · g (com g = 10 m/s² e sen 90° = 1). Isole a corrente: i = (m · g) / (B · L)! Atenção: converta a massa de gramas para kg se necessário (aqui já está em kg!).',
  init(api) {
    const cfg = api.pick([
      { m: 0.2,  L: 0.5, B: 0.8, iAns: 5 },  // P = 2 N; B*L = 0.4 -> i = 5 A
      { m: 0.3,  L: 0.5, B: 1.0, iAns: 6 },  // P = 3 N; B*L = 0.5 -> i = 6 A
      { m: 0.4,  L: 1.0, B: 0.5, iAns: 8 },  // P = 4 N; B*L = 0.5 -> i = 8 A
      { m: 0.16, L: 0.4, B: 1.0, iAns: 4 },  // P = 1.6 N; B*L = 0.4 -> i = 4 A
      { m: 0.36, L: 0.6, B: 2.0, iAns: 3 }   // P = 3.6 N; B*L = 1.2 -> i = 3 A
    ]);
    const state = { api, cfg, iSel: 1, barY: 280, errors: 0, done: false };
    api.setData([
      { label: 'Massa da barra (m)', value: cfg.m.toString().replace('.', ',') + ' kg  (g = 10 m/s²)' },
      { label: 'Comprimento no campo (L)', value: cfg.L.toString().replace('.', ',') + ' m' },
      { label: 'Campo magnético (B ⊥ barra)', value: cfg.B.toString().replace('.', ',') + ' T  (entrando na tela ⊗)' },
      { label: 'Equilíbrio (F_mag = P)', value: 'B · i · L · sen(90°) = m · g', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Corrente elétrica i na barra (A)</span><strong id="ff-iv">1 A</strong></div><input type="range" id="ff-i" min="1" max="12" step="1" value="1"></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-ff-ok">⚡ Ligar Corrente e Soltar Barra</button></div>'
    );
    document.getElementById('ff-i').oninput = (e) => {
      state.iSel = Number(e.target.value);
      document.getElementById('ff-iv').textContent = state.iSel + ' A';
    };
    document.getElementById('btn-ff-ok').onclick = () => {
      if (state.done) return;
      const P = cfg.m * 10, F = cfg.B * state.iSel * cfg.L;
      if (state.iSel === cfg.iAns) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Levitação estável!</strong> F_mag = P = ' + P.toFixed(1).replace('.', ',') + ' N com i = ' + cfg.iAns + ' A!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (i=' + cfg.iAns + ' A)',
            summary: 'Você equilibrou a barra de peso <strong>' + P.toFixed(1).replace('.', ',') + ' N</strong> com <strong>i = ' + cfg.iAns + ' A</strong>.',
            concept: 'Um condutor percorrido por corrente num campo magnético sofre força <code>F = B·i·L·senθ</code> (direção dada pela Regra da Mão Esquerda / Tapa). É esse o princípio dos <strong>motores elétricos</strong> e alto-falantes!'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        const msg = F < P ? '⬇️ A barra caiu! F_mag (' + F.toFixed(2).replace('.', ',') + ' N) < P (' + P.toFixed(2).replace('.', ',') + ' N).' : '⬆️ A barra subiu acelerada! F_mag (' + F.toFixed(2).replace('.', ',') + ' N) > P (' + P.toFixed(2).replace('.', ',') + ' N).';
        api.setFeedback('❌ ' + msg, 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) {
    const P = state.cfg.m * 10, F = state.cfg.B * state.iSel * state.cfg.L;
    const targetY = Math.max(120, Math.min(340, 225 + (P - F) * 35));
    state.barY += (targetY - state.barY) * Math.min(1, dt * 6);
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    const P = cfg.m * 10, F = cfg.B * state.iSel * cfg.L;
    // Grade de campo magnético B entrando na tela (⊗)
    ctx.strokeStyle = 'rgba(56,189,248,0.28)'; ctx.lineWidth = 1.5;
    for (let x = 140; x <= 620; x += 60) {
      for (let y = 90; y <= 360; y += 54) {
        ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 5, y - 5); ctx.lineTo(x + 5, y + 5); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x - 5, y + 5); ctx.stroke();
      }
    }
    // Linha de equilíbrio (alvo)
    ctx.strokeStyle = 'rgba(74,222,128,0.4)'; ctx.setLineDash([6, 4]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(120, 225); ctx.lineTo(640, 225); ctx.stroke(); ctx.setLineDash([]);
    // Barra condutora
    const by = state.barY;
    ctx.fillStyle = '#d97706'; ctx.fillRect(190, by - 12, 380, 24);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.strokeRect(190, by - 12, 380, 24);
    // Seta de corrente i -> direita
    state.api.drawArrow(ctx, 290, by, 470, by, '#fef08a', 'i = ' + state.iSel + ' A →');
    // Forças F_mag (para cima) e Peso (para baixo)
    state.api.drawArrow(ctx, 380, by - 14, 380, by - 14 - Math.min(95, F * 22), '#4ade80', 'F_mag = ' + F.toFixed(1).replace('.', ',') + ' N');
    state.api.drawArrow(ctx, 380, by + 14, 380, by + 14 + Math.min(95, P * 22), '#f87171', 'P = ' + P.toFixed(1).replace('.', ',') + ' N');
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('B = ' + cfg.B.toString().replace('.', ',') + ' T (⊗ entrando)  |  Regra da Mão Esquerda: F_mag ↑', 180, 410);
  }
};`
  },

  // =========================================================================
  // 3E3 Extra: Transformadores (U₁/U₂ = N₁/N₂) & Distribuição de Energia
  // =========================================================================
  {
    orderKey: '3E3_2',
    header: '(G~F3~3E3 Indução - Transformadores e Rede Elétrica~Média~Médio~4~60~Subestação & Transformador~Dimensione o número de espiras N₂ do secundário de um transformador ideal (U₁/U₂ = N₁/N₂) e entenda por que a transmissão usa alta tensão!~🏭~f3-transformador~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um transformador ideal recebe tensão alternada <strong>U₁</strong> no primário (com <strong>N₁</strong> espiras) e precisa fornecer <strong>U₂</strong> no secundário. Calcule o número de espiras <strong>N₂</strong> e responda por que linhas de transmissão elevam a tensão!',
  hint: 'Em um transformador ideal: U₁ / U₂ = N₁ / N₂ ⇒ N₂ = N₁ · (U₂ / U₁). Ele só funciona em Corrente Alternada (CA)! Elevar a tensão na transmissão REDUZ a corrente i (pois P = U·i), diminuindo drasticamente as perdas por Efeito Joule (P_dissipada = R·i²)!',
  init(api) {
    const cfg = api.pick([
      { u1: 220, u2: 11,  n1: 1000, n2Ans: 50,   tipo: 'Rebaixador (carregador)' },
      { u1: 120, u2: 24,  n1: 500,  n2Ans: 100,  tipo: 'Rebaixador (bancada)' },
      { u1: 200, u2: 1000, n1: 400, n2Ans: 2000, tipo: 'Elevador (subestação)' },
      { u1: 240, u2: 12,  n1: 800,  n2Ans: 40,   tipo: 'Rebaixador (fonte 12 V)' },
      { u1: 100, u2: 500, n1: 200,  n2Ans: 1000, tipo: 'Elevador (linha de transmissão)' }
    ]);
    const state = { api, cfg, t: 0, errors: 0, done: false };
    api.setData([
      { label: 'Aplicação', value: cfg.tipo },
      { label: 'Primário (U₁ e N₁)', value: cfg.u1 + ' V (CA)  |  ' + cfg.n1 + ' espiras' },
      { label: 'Tensão desejada no secundário (U₂)', value: cfg.u2 + ' V (CA)' },
      { label: 'Relação de transformação', value: 'U₁ / U₂ = N₁ / N₂', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Número de espiras no secundário N₂</span></div><input type="number" id="tf-n2" placeholder="Ex: 50"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Por que transmitir energia em alta tensão (CA)?</span></div><select id="tf-why"><option value="reduz_i">Reduz a corrente i nos cabos, minimizando perdas Joule (R·i²)</option><option value="aumenta_i">Aumenta a corrente i para chegar mais rápido nas casas</option><option value="funciona_cc">Porque transformadores funcionam melhor em corrente contínua</option></select></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-tf-ok">🏭 Ligar Transformador</button></div>'
    );
    document.getElementById('btn-tf-ok').onclick = () => {
      if (state.done) return;
      const n2 = Number(document.getElementById('tf-n2').value);
      const why = document.getElementById('tf-why').value;
      if (n2 === cfg.n2Ans && why === 'reduz_i') {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Energia estável!</strong> N₂ = ' + cfg.n2Ans + ' espiras e perdas minimizadas!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (N₂=' + cfg.n2Ans + ')',
            summary: 'Você projetou o secundário com <strong>' + cfg.n2Ans + ' espiras</strong> para obter <strong>' + cfg.u2 + ' V</strong>.',
            concept: 'Transformadores usam a <strong>Lei de Faraday</strong> em corrente alternada (<code>U₁/U₂ = N₁/N₂</code>). Elevar a tensão em 10× reduz a corrente em 10× e reduz a perda térmica (<code>R·i²</code>) em <strong>100×</strong>!'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (n2 !== cfg.n2Ans ? 'Calcule N₂ = N₁ · (U₂ / U₁)! ' : 'Espiras N₂ certas! ') + (why !== 'reduz_i' ? 'Pense em P = U·i e P_perda = R·i²!' : 'Conceito certo!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { state.t += dt; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    // Núcleo de ferro laminado (retângulo vazado)
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 34;
    ctx.strokeRect(235, 115, 290, 210);
    // Fluxo magnético oscilante (CA) no núcleo
    const flux = Math.sin(state.t * 4.5);
    ctx.strokeStyle = flux >= 0 ? 'rgba(56,189,248,0.75)' : 'rgba(244,114,182,0.75)'; ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]); ctx.lineDashOffset = -state.t * 45 * Math.sign(flux || 1);
    ctx.strokeRect(235, 115, 290, 210); ctx.setLineDash([]);
    // Enrolamento Primário (esquerda)
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5;
    for (let y = 140; y <= 300; y += 22) {
      ctx.beginPath(); ctx.moveTo(212, y); ctx.lineTo(258, y + 8); ctx.stroke();
    }
    // Enrolamento Secundário (direita)
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5;
    const step2 = cfg.u2 > cfg.u1 ? 14 : 32;
    for (let y = 140; y <= 300; y += step2) {
      ctx.beginPath(); ctx.moveTo(502, y); ctx.lineTo(548, y + 8); ctx.stroke();
    }
    // Rótulos
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 15px Segoe UI';
    ctx.fillText('PRIMÁRIO (CA)', 55, 175);
    ctx.fillStyle = '#f8fafc'; ctx.font = '14px Segoe UI';
    ctx.fillText('U₁ = ' + cfg.u1 + ' V', 55, 205);
    ctx.fillText('N₁ = ' + cfg.n1 + ' esp.', 55, 230);
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 15px Segoe UI';
    ctx.fillText('SECUNDÁRIO (CA)', 580, 175);
    ctx.fillStyle = '#f8fafc'; ctx.font = '14px Segoe UI';
    ctx.fillText('U₂ = ' + cfg.u2 + ' V', 580, 205);
    ctx.fillText('N₂ = ' + (state.done ? cfg.n2Ans + ' esp.' : '? esp.'), 580, 230);
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('Fluxo Magnético Variável (ΔΦ/Δt)', 275, 385);
  }
};`
  },

  // =========================================================================
  // 3F1 Extra: Modulação de Rádio AM vs FM (Ondas Eletromagnéticas)
  // =========================================================================
  {
    orderKey: '3F1_2',
    header: '(G~F3~3F1 Ondas Eletromagnéticas - Modulação AM vs FM~Fácil~Médio~4~50~Estúdio de Rádio AM / FM~Identifique o sinal modulado em amplitude (AM) ou frequência (FM) no osciloscópio e calcule o comprimento de onda λ de uma emissora!~📻~f3-radio-am-fm~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> No transmissor de rádio do IFSC, observe a onda no osciloscópio para identificar se a modulação é <strong>AM</strong> ou <strong>FM</strong>, e calcule o <strong>comprimento de onda λ</strong> (em metros) da emissora usando <strong>c = λ · f</strong> (c = 3×10⁸ m/s)!',
  hint: 'Na modulação AM (Amplitude Modulada), a ALTURA (amplitude) da portadora varia e a frequência é constante. Na FM (Frequência Modulada), a altura é constante e o ESPAÇAMENTO (frequência) varia! Para λ: c = 300.000.000 m/s = 300 MHz·m ⇒ para FM em MHz, basta fazer λ = 300 / f(MHz)!',
  init(api) {
    const cfg = api.pick([
      { modo: 'FM', fLabel: '100 MHz (100 × 10⁶ Hz)', lamAns: 3,   prop: 'FM tem maior qualidade de áudio e sofre menos interferência elétrica' },
      { modo: 'AM', fLabel: '1 MHz (1000 kHz = 10⁶ Hz)', lamAns: 300, prop: 'AM tem λ grande, contorna obstáculos por difração e reflete na ionosfera' },
      { modo: 'FM', fLabel: '75 MHz (75 × 10⁶ Hz)', lamAns: 4,   prop: 'Sinal com amplitude constante e frequência variável' },
      { modo: 'AM', fLabel: '1,5 MHz (1500 kHz)', lamAns: 200, prop: 'Sinal com amplitude variável e frequência da portadora constante' },
      { modo: 'FM', fLabel: '150 MHz (150 × 10⁶ Hz)', lamAns: 2, prop: 'Comunicação VHF com modulação em frequência' }
    ]);
    const state = { api, cfg, t: 0, errors: 0, done: false };
    api.setData([
      { label: 'Frequência da emissora (f)', value: cfg.fLabel },
      { label: 'Velocidade das ondas EM (c)', value: '3 × 10⁸ m/s  (= 300 MHz·m)' },
      { label: 'Dica técnica', value: cfg.prop, full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Tipo de modulação exibida no osciloscópio</span></div><select id="rd-m"><option value="AM">AM — Amplitude Modulada</option><option value="FM">FM — Frequência Modulada</option></select></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Comprimento de onda λ = c / f (metros)</span></div><input type="number" id="rd-lam" step="0.5" placeholder="Ex: 3 ou 300"></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-rd-ok">📻 Entrar no Ar</button></div>'
    );
    document.getElementById('btn-rd-ok').onclick = () => {
      if (state.done) return;
      const m = document.getElementById('rd-m').value;
      const lam = Number(document.getElementById('rd-lam').value);
      if (m === cfg.modo && Math.abs(lam - cfg.lamAns) <= 0.1) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>No ar!</strong> Modulação ' + cfg.modo + ' com λ = ' + cfg.lamAns + ' m!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (' + cfg.modo + ', λ=' + cfg.lamAns + ' m)',
            summary: 'Você identificou a modulação <strong>' + cfg.modo + '</strong> e calculou <strong>λ = ' + cfg.lamAns + ' m</strong>.',
            concept: 'Em <strong>AM</strong> a informação de áudio altera a <strong>amplitude</strong> da onda portadora; em <strong>FM</strong> altera a <strong>frequência</strong>. Como ondas de rádio viajam à velocidade da luz (c = 3×10⁸ m/s), <code>λ = c / f</code>.'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (m !== cfg.modo ? 'Olhe o osciloscópio: o que está variando é a altura (AM) ou o aperto das oscilações (FM)? ' : 'Modulação certa! ') + (Math.abs(lam - cfg.lamAns) > 0.1 ? 'Use λ = 300 / f(em MHz)!' : 'Comprimento λ certo!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { state.t += dt; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    // Tela do osciloscópio
    ctx.fillStyle = '#022c22'; ctx.fillRect(55, 50, 650, 325);
    ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3; ctx.strokeRect(55, 50, 650, 325);
    // Grade
    ctx.strokeStyle = 'rgba(16,185,129,0.2)'; ctx.lineWidth = 1;
    for (let x = 105; x < 705; x += 50) { ctx.beginPath(); ctx.moveTo(x, 50); ctx.lineTo(x, 375); ctx.stroke(); }
    for (let y = 100; y < 375; y += 50) { ctx.beginPath(); ctx.moveTo(55, y); ctx.lineTo(705, y); ctx.stroke(); }
    // Sinal de áudio (topo)
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 620; i += 3) {
      const x = 70 + i;
      const y = 120 + Math.sin(i * 0.025 - state.t * 3) * 32;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('Sinal de Áudio (Voz/Música)', 74, 78);
    // Onda Modulada (base)
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 620; i += 2) {
      const x = 70 + i;
      const mod = Math.sin(i * 0.025 - state.t * 3);
      let y;
      if (cfg.modo === 'AM') {
        const env = 42 + mod * 30;
        y = 275 + env * Math.sin(i * 0.24 - state.t * 10);
      } else {
        const phase = i * 0.22 + 5.5 * Math.cos(i * 0.025 - state.t * 3) - state.t * 10;
        y = 275 + 58 * Math.sin(phase);
      }
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#4ade80'; ctx.fillText('Onda Portadora Modulada (AM ou FM?)', 74, 200);
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText('Osciloscópio RF — ' + cfg.fLabel, 240, 405);
  }
};`
  },

  // =========================================================================
  // 3F2 Extra: Contração do Comprimento (L = L₀ / γ — Paradoxo do Trem!)
  // =========================================================================
  {
    orderKey: '3F2_2',
    header: '(G~F3~3F2 Relatividade Restrita - Contração do Comprimento~Difícil~Médio~5~80~Trem Relativístico na Plataforma~Calcule o comprimento contraído L = L₀·√(1 − v²/c²) de um trem viajando próximo à velocidade da luz e descubra se ele cabe no túnel!~🚄~f3-contracao-comprimento~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> Um trem futurista tem comprimento próprio <strong>L₀</strong> (medido em repouso) e viaja à fração <strong>v/c</strong> da velocidade da luz. Para um observador parado na plataforma, qual o comprimento contraído <strong>L</strong> do trem (e ele cabe inteiro dentro do túnel)?',
  hint: 'Na Relatividade Restrita, comprimentos na direção do movimento se CONTRAEM: L = L₀ · √(1 − v²/c²), ou L = L₀ / γ! Dica pitagórica: se v = 0,6c ⇒ √(1 − 0,36) = 0,8; se v = 0,8c ⇒ √(1 − 0,64) = 0,6!',
  init(api) {
    const cfg = api.pick([
      { l0: 100, vc: 0.6, root: 0.8, lAns: 80,  tunel: 85, cabe: 'sim' }, // 100*0.8=80 <= 85
      { l0: 100, vc: 0.8, root: 0.6, lAns: 60,  tunel: 70, cabe: 'sim' }, // 100*0.6=60 <= 70
      { l0: 150, vc: 0.6, root: 0.8, lAns: 120, tunel: 100, cabe: 'nao' }, // 150*0.8=120 > 100
      { l0: 200, vc: 0.8, root: 0.6, lAns: 120, tunel: 130, cabe: 'sim' }, // 200*0.6=120 <= 130
      { l0: 250, vc: 0.8, root: 0.6, lAns: 150, tunel: 140, cabe: 'nao' }  // 250*0.6=150 > 140
    ]);
    const state = { api, cfg, trainX: -180, errors: 0, done: false };
    api.setData([
      { label: 'Comprimento próprio do trem (L₀)', value: cfg.l0 + ' m (em repouso)' },
      { label: 'Velocidade do trem (v)', value: cfg.vc.toFixed(1).replace('.', ',') + ' c' },
      { label: 'Comprimento do túnel na estação', value: cfg.tunel + ' m' },
      { label: 'Contração de Lorentz', value: 'L = L₀ · √(1 − v²/c²)', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>Comprimento L medido da plataforma (m)</span></div><input type="number" id="rc-l" placeholder="Ex: 80"></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Para quem está na plataforma, o trem cabe no túnel?</span></div><select id="rc-cb"><option value="sim">Sim, L ≤ comprimento do túnel</option><option value="nao">Não, mesmo contraído L > túnel</option></select></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-rc-ok">🚄 Medir na Passagem</button></div>'
    );
    document.getElementById('btn-rc-ok').onclick = () => {
      if (state.done) return;
      const lVal = Number(document.getElementById('rc-l').value);
      const cb = document.getElementById('rc-cb').value;
      if (Math.abs(lVal - cfg.lAns) <= 0.5 && cb === cfg.cabe) {
        state.done = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Relatividade dominada!</strong> Na plataforma o trem mede L = ' + cfg.lAns + ' m!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (L=' + cfg.lAns + ' m)',
            summary: 'Você calculou o comprimento contraído <strong>L = ' + cfg.lAns + ' m</strong> a ' + cfg.vc.toFixed(1).replace('.', ',') + 'c.',
            concept: 'A <strong>Contração do Comprimento</strong> (<code>L = L₀/γ</code>) ocorre apenas na direção do movimento relativo. Quanto mais próximo de <code>c</code>, menor o comprimento medido pelo observador externo (e a simultaneidade também é relativa!).'
          });
        }, 700);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (Math.abs(lVal - cfg.lAns) > 0.5 ? 'Calcule √(1 − (' + cfg.vc.toFixed(1).replace('.', ',') + ')²) = ' + cfg.root.toFixed(1).replace('.', ',') + ' e multiplique por L₀! ' : 'Comprimento L certo! ') + (cb !== cfg.cabe ? 'Compare L com o tamanho do túnel (' + cfg.tunel + ' m)!' : 'Conclusão certa!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) {
    state.trainX += dt * 240;
    if (state.trainX > 820) state.trainX = -240;
  },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    // Trilhos
    ctx.fillStyle = '#334155'; ctx.fillRect(0, 295, w, 14);
    // Túnel no centro
    const scale = 1.6;
    const tunW = cfg.tunel * scale, tunX = w / 2 - tunW / 2;
    ctx.fillStyle = 'rgba(100,116,139,0.35)'; ctx.fillRect(tunX, 205, tunW, 90);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3; ctx.strokeRect(tunX, 205, tunW, 90);
    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('Túnel: ' + cfg.tunel + ' m', w / 2 - 42, 192);
    // Trem contraído passando em alta velocidade
    const trW = cfg.lAns * scale;
    ctx.fillStyle = '#22c55e'; ctx.fillRect(state.trainX, 245, trW, 46);
    ctx.fillStyle = '#dcfce7';
    for (let x = 14; x < trW - 20; x += 26) ctx.fillRect(state.trainX + x, 255, 16, 14);
    // Comparação visual no topo (L₀ vs L)
    ctx.fillStyle = '#1e293b'; ctx.fillRect(85, 45, 590, 96);
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.strokeRect(85, 45, 590, 96);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(115, 70, cfg.l0 * scale * 0.9, 16);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('Em repouso: L₀ = ' + cfg.l0 + ' m', 115 + cfg.l0 * scale * 0.9 + 12, 82);
    ctx.fillStyle = '#4ade80'; ctx.fillRect(115, 102, cfg.lAns * scale * 0.9, 16);
    ctx.fillText('A v = ' + cfg.vc.toFixed(1).replace('.', ',') + 'c: L = ' + (state.done ? cfg.lAns + ' m' : '? m'), 115 + cfg.lAns * scale * 0.9 + 12, 114);
  }
};`
  },

  // =========================================================================
  // 3F3 Extra: Átomo de Bohr (Saltos Quânticos) & Dualidade Onda-Partícula
  // =========================================================================
  {
    orderKey: '3F3_2',
    header: '(G~F3~3F3 Física Quântica - Átomo de Bohr e Saltos Quânticos~Difícil~Médio~5~80~Saltos Quânticos no Átomo de Bohr~Calcule a energia ΔE do fóton emitido ou absorvido em um salto eletrônico no átomo de Hidrogênio e domine a quantização!~⚛️~f3-atomo-bohr~G)',
    code: `return {
  mission: '🎯 <strong>Missão:</strong> No modelo quântico de <strong>Bohr</strong> para o átomo de Hidrogênio, o elétron salta do nível <strong>n<sub>i</sub></strong> para o nível <strong>n<sub>f</sub></strong>. Determine se o átomo <strong>EMITE</strong> ou <strong>ABSORVE</strong> um fóton e calcule a energia exata <strong>ΔE</strong> (em eV) desse fóton!',
  hint: 'Quando o elétron cai de um nível externo (maior n) para um interno (menor n), o átomo EMITE um fóton! Quando sobe para um nível mais externo, ele ABSORVE um fóton! A energia do fóton é o módulo da diferença: ΔE = |E_final − E_inicial| (em eV)!',
  init(api) {
    // Níveis do H: n=1 (-13.6 eV), n=2 (-3.4 eV), n=3 (-1.5 eV), n=4 (-0.85 eV)
    const cfg = api.pick([
      { ni: 2, nf: 1, ei: -3.4,  ef: -13.6, dE: 10.2, proc: 'emite',   cor: '#a855f7' }, // UV (Lyman)
      { ni: 3, nf: 2, ei: -1.5,  ef: -3.4,  dE: 1.9,  proc: 'emite',   cor: '#ef4444' }, // Vermelho (Balmer H-alfa)
      { ni: 1, nf: 2, ei: -13.6, ef: -3.4,  dE: 10.2, proc: 'absorve', cor: '#a855f7' },
      { ni: 3, nf: 1, ei: -1.5,  ef: -13.6, dE: 12.1, proc: 'emite',   cor: '#818cf8' },
      { ni: 2, nf: 3, ei: -3.4,  ef: -1.5,  dE: 1.9,  proc: 'absorve', cor: '#ef4444' }
    ]);
    const state = { api, cfg, t: 0, jumped: false, errors: 0, done: false };
    api.setData([
      { label: 'Salto eletrônico', value: 'De n = ' + cfg.ni + '  →  para n = ' + cfg.nf },
      { label: 'Energia do nível inicial (E_i)', value: cfg.ei.toFixed(1).replace('.', ',') + ' eV' },
      { label: 'Energia do nível final (E_f)', value: cfg.ef.toFixed(1).replace('.', ',') + ' eV' },
      { label: 'Quantização de Bohr', value: 'E_fóton = h·f = |E_f − E_i|', full: true }
    ]);
    api.setStats(['Erros: 0']);
    api.setControls(
      '<div class="ctrl-group"><div class="ctrl-label"><span>O átomo emite ou absorve um fóton?</span></div><select id="bh-pr"><option value="emite">EMITE um fóton (cai para nível mais interno)</option><option value="absorve">ABSORVE um fóton (sobe para nível mais externo)</option></select></div>' +
      '<div class="ctrl-group"><div class="ctrl-label"><span>Energia do fóton ΔE (eV)</span></div><input type="number" id="bh-de" step="0.1" placeholder="Ex: 10.2 ou 1.9"></div>' +
      '<div class="ctrl-group"><button class="btn btn-primary btn-block" id="btn-bh-ok">⚛️ Disparar Salto Quântico</button></div>'
    );
    document.getElementById('btn-bh-ok').onclick = () => {
      if (state.done) return;
      const pr = document.getElementById('bh-pr').value;
      const de = Number(document.getElementById('bh-de').value);
      if (pr === cfg.proc && Math.abs(de - cfg.dE) <= 0.08) {
        state.done = true; state.jumped = true; api.sound.success();
        const pct = Math.max(40, 100 - state.errors * 18), stars = pct >= 85 ? 3 : (pct >= 65 ? 2 : 1);
        api.setFeedback('🎉 <strong>Salto Quântico exato!</strong> O átomo ' + cfg.proc + ' um fóton de ' + cfg.dE.toFixed(1).replace('.', ',') + ' eV!', 'success');
        setTimeout(() => {
          api.complete({
            percent: pct, stars, details: state.errors + ' erro(s) (ΔE=' + cfg.dE + ' eV)',
            summary: 'Você calculou o fóton de <strong>' + cfg.dE.toFixed(1).replace('.', ',') + ' eV</strong> (' + cfg.proc + ') no salto n=' + cfg.ni + ' → n=' + cfg.nf + '.',
            concept: 'No <strong>Átomo de Bohr</strong>, as órbitas têm energias quantizadas (<code>Eₙ = −13,6/n² eV</code>). O elétron nunca fica entre níveis: ele salta emitindo ou absorvendo um fóton exato de energia <code>h·f = |E_f − E_i|</code>, explicando os espectros luminosos dos elementos!'
          });
        }, 800);
      } else {
        state.errors++; api.sound.error();
        api.setFeedback('❌ ' + (pr !== cfg.proc ? (cfg.nf < cfg.ni ? 'Cair de nível LIBERA (emite) energia! ' : 'Subir de nível EXIGE (absorve) energia! ') : 'Processo certo! ') + (Math.abs(de - cfg.dE) > 0.08 ? 'Calcule |E_f − E_i| em eV!' : 'Energia ΔE certa!'), 'danger');
        api.setStats(['Erros: ' + state.errors]);
      }
    };
    return state;
  },
  update(state, dt) { state.t += dt; },
  render(state, ctx, w, h) {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const cfg = state.cfg;
    const cx = 250, cy = 225;
    const radii = { 1: 52, 2: 102, 3: 152 };
    // Órbitas quantizadas n=1, 2, 3
    [1, 2, 3].forEach(n => {
      ctx.strokeStyle = (n === cfg.ni || n === cfg.nf) ? 'rgba(56,189,248,0.85)' : 'rgba(148,163,184,0.3)';
      ctx.lineWidth = (n === cfg.ni || n === cfg.nf) ? 2.5 : 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, radii[n], 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('n=' + n, cx + radii[n] + 6, cy - 4);
    });
    // Núcleo (próton)
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Segoe UI'; ctx.fillText('+', cx - 4, cy + 5);
    // Elétron orbitando
    const curN = state.jumped ? cfg.nf : cfg.ni;
    const er = radii[curN], ang = state.t * (3.2 / curN);
    const ex = cx + Math.cos(ang) * er, ey = cy + Math.sin(ang) * er;
    ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(ex, ey, 8, 0, Math.PI * 2); ctx.fill();
    // Diagrama de níveis de energia à direita
    const dx = 475;
    const lvls = [{ n: 3, e: '-1,5 eV', y: 100 }, { n: 2, e: '-3,4 eV', y: 185 }, { n: 1, e: '-13,6 eV', y: 345 }];
    lvls.forEach(lv => {
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(dx, lv.y); ctx.lineTo(dx + 150, lv.y); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 13px Segoe UI';
      ctx.fillText('n=' + lv.n + ' (' + lv.e + ')', dx + 160, lv.y + 4);
    });
    const yI = lvls.find(l => l.n === cfg.ni).y, yF = lvls.find(l => l.n === cfg.nf).y;
    state.api.drawArrow(ctx, dx + 75, yI, dx + 75, yF, cfg.cor, 'ΔE = ' + (state.done ? cfg.dE.toFixed(1).replace('.', ',') + ' eV' : '? eV'));
  }
};`
  }
];
