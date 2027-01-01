/* LabFísica IFSC — Motor Dinâmico + Integração Google Sheets / GAS + Pódio */
const SoundFX = (() => {
  let ctx = null, enabled = true;
  function getCtx() {
    if (!enabled) return null;
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function playTone(freq, duration, type = 'sine', vol = 0.15, slideTo = null) {
    const c = getCtx(); if (!c) return;
    const osc = c.createOscillator(), gain = c.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + duration);
    gain.gain.setValueAtTime(vol, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.connect(gain); gain.connect(c.destination); osc.start(); osc.stop(c.currentTime + duration);
  }
  return {
    toggle() { enabled = !enabled; return enabled; },
    click() { playTone(520, 0.06, 'triangle', 0.1); },
    pump() { playTone(140, 0.12, 'sawtooth', 0.1, 240); },
    splash() { playTone(380, 0.18, 'sine', 0.12, 180); },
    pop() {
      const c = getCtx(); if (!c) return;
      const bs = c.sampleRate * 0.12, buf = c.createBuffer(1, bs, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < bs; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bs * 0.2));
      const n = c.createBufferSource(); n.buffer = buf;
      const g = c.createGain(); g.gain.setValueAtTime(0.35, c.currentTime);
      n.connect(g); g.connect(c.destination); n.start();
    },
    error() { playTone(190, 0.22, 'sawtooth', 0.12, 120); },
    success() {
      playTone(523.25, 0.14, 'triangle', 0.15);
      setTimeout(() => playTone(659.25, 0.14, 'triangle', 0.15), 100);
      setTimeout(() => playTone(783.99, 0.25, 'triangle', 0.18), 200);
    },
    victory() { [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => setTimeout(() => playTone(n, 0.22, 'triangle', 0.16), i * 110)); }
  };
})();

const GameEngine = (() => {
  const STORAGE_LOCAL_KEY = 'ifsc_labfisica_local_v3';
  const STORAGE_AUTH_PREFIX = 'ifsc_labfisica_auth_';
  const sessionCode = Math.random().toString(36).substring(2, 6).toUpperCase();

  let gasUrl = '';
  let isOnline = false;
  let authToken = '';
  let loggedUser = null; // { email, nome, turma, ehProfessor }
  let remoteConfig = { tituloRoteiro: 'Laboratório de Física Interativa', ordemSequencial: false, exibirPodioAlunos: true };
  let janela = { status: 'ABERTO', abertura: '', fechamento: '' };
  let podiumData = [];

  let activeGames = []; // compiled level objects from GAS or fallback
  let store = { studentName: '', studentClass: '', levels: {}, skipped: {} }; // levels & skipped keyed by numJogo
  let freeMode = true;
  let currentLevel = null;
  let currentLevelState = null;
  let usedHintThisRun = false;
  let levelStartTimeMs = 0;
  let rafId = null;
  let lastTime = 0;

  let canvas, ctx;

  // ==========================================================================
  // PARSER DO CABEÇALHO (G~...~G) & COMPILADOR DINÂMICO DE JOGOS
  // Formato:
  // (G~Disciplina~Assunto~Dificuldade~Nível~Duração(min)~Pontuação~Título~Descrição~Ícone~ID~G)
  // ==========================================================================
  function parseGameHeader(headerStr, fallbackNum) {
    const m = String(headerStr || '').match(/\(G~([\s\S]*?)~G\)/);
    const parts = m ? m[1].split('~').map(s => s.trim()) : [];
    const diffStr = parts[2] || 'Média';
    const diffLower = diffStr.toLowerCase();
    const diffLevel = diffLower.includes('bem fácil') ? 1
      : (diffLower.includes('fácil') ? 1
      : (diffLower.includes('bem difícil') ? 4
      : (diffLower.includes('difícil') ? 3 : 2)));

    return {
      disciplina: parts[0] || 'Física',
      assunto: parts[1] || 'Geral',
      diffLabel: diffStr,
      difficulty: diffLevel,
      nivelAcademico: parts[3] || 'Médio',
      duracaoMin: parseInt(parts[4], 10) || 5,
      maxScore: parseInt(parts[5], 10) || 100,
      title: parts[6] || ('Jogo ' + fallbackNum),
      shortDesc: parts[7] || '',
      icon: parts[8] || '⚗️',
      id: parts[9] || ('jogo-' + fallbackNum)
    };
  }

  function compileGameEntry(entry, idx) {
    const meta = parseGameHeader(entry.header, entry.num);
    let def;
    try {
      const fn = new Function(entry.code);
      def = fn();
    } catch (err) {
      console.error('Erro ao compilar jogo #' + entry.num, err);
      return null;
    }
    if (!def || typeof def.init !== 'function') return null;
    return Object.assign({}, def, {
      seqIndex: entry.seqIndex || (idx + 1),
      num: Number(entry.num),
      id: meta.id,
      disciplina: meta.disciplina,
      assunto: meta.assunto,
      diffLabel: meta.diffLabel,
      difficulty: meta.difficulty,
      nivelAcademico: meta.nivelAcademico,
      duracaoMin: meta.duracaoMin,
      maxScore: meta.maxScore,
      title: meta.title,
      shortDesc: meta.shortDesc,
      icon: meta.icon,
      rawHeader: entry.header
    });
  }

  function loadGamesFromEntries(entries) {
    activeGames = entries.map((e, i) => compileGameEntry(e, i)).filter(Boolean);
  }

  // ==========================================================================
  // COMUNICAÇÃO COM GOOGLE APPS SCRIPT (GAS)
  // ==========================================================================
  function getAuthStorageKey() {
    let hash = 0;
    for (let i = 0; i < gasUrl.length; i++) hash = ((hash << 5) - hash + gasUrl.charCodeAt(i)) | 0;
    return STORAGE_AUTH_PREFIX + Math.abs(hash);
  }

  async function callGAS(acao, dados = {}) {
    if (!gasUrl) throw new Error('URL do Google Apps Script não configurada.');
    const payload = JSON.stringify({ acao, dados, autenticador: authToken });
    const resp = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: new URLSearchParams({ payloadJson: payload })
    });
    const text = await resp.text();
    let json;
    try { json = JSON.parse(text); }
    catch { throw new Error('Resposta inválida do servidor GAS. Verifique se o App da Web foi implantado como "Qualquer pessoa".'); }
    if (json.status === 'auth_error') {
      logout();
      throw new Error(json.message || 'Sessão expirada.');
    }
    if (json.status !== 'success') {
      throw new Error(json.message || 'Erro no servidor GAS.');
    }
    return json.data;
  }

  // ==========================================================================
  // PERSISTÊNCIA LOCAL (FALLBACK OFFLINE)
  // ==========================================================================
  function loadLocalStore() {
    try {
      const raw = localStorage.getItem(STORAGE_LOCAL_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        store = { studentName: p.studentName || '', studentClass: p.studentClass || '', levels: p.levels || {}, skipped: p.skipped || {} };
      }
    } catch { store = { studentName: '', studentClass: '', levels: {}, skipped: {} }; }
  }
  function saveLocalStore() {
    if (isOnline) return;
    try { localStorage.setItem(STORAGE_LOCAL_KEY, JSON.stringify(store)); } catch {}
  }

  // ==========================================================================
  // TOTAIS E HUD
  // ==========================================================================
  function getTotals() {
    let stars = 0, score = 0, maxScore = 0, completedCount = 0, hintsCount = 0;
    const countedNums = new Set();
    activeGames.forEach(g => {
      if (countedNums.has(g.num)) return;
      countedNums.add(g.num);
      maxScore += g.maxScore;
      const p = store.levels[g.num];
      if (p && p.completed) {
        completedCount++;
        stars += p.stars || 0;
        score += p.score || 0;
        if (p.usedHint) hintsCount++;
      }
    });
    return {
      stars,
      maxStars: countedNums.size * 3,
      score,
      maxScore,
      completedCount,
      totalLevels: countedNums.size,
      hintsCount
    };
  }

  function updateHUD() {
    const t = getTotals();
    document.getElementById('hud-stars').textContent = `${t.stars}/${t.maxStars}`;
    document.getElementById('hud-score').textContent = `${t.score} pts`;
  }

  // ==========================================================================
  // TELA DE LOGIN (ONLINE)
  // ==========================================================================
  function showLoginView(pubCfg) {
    stopLoop();
    document.getElementById('view-map').classList.remove('active');
    document.getElementById('view-level').classList.remove('active');
    document.getElementById('view-login').classList.add('active');
    document.getElementById('hud-level-info').style.display = 'none';
    document.getElementById('btn-logout').style.display = 'none';

    document.getElementById('login-title').textContent = pubCfg.tituloRoteiro || 'LabFísica IFSC';
    const dom = pubCfg.dominioExigido ? `(@${pubCfg.dominioExigido.replace(/^@/, '')})` : '(qualquer e-mail)';
    document.getElementById('login-domain-hint').textContent = dom;

    const winEl = document.getElementById('login-window-info');
    if (pubCfg.janela && (pubCfg.janela.abertura || pubCfg.janela.fechamento)) {
      winEl.style.display = 'flex';
      const st = pubCfg.janela.status;
      winEl.className = 'window-banner ' + (st === 'ABERTO' ? 'open' : (st === 'ANTES' ? 'before' : 'closed'));
      winEl.innerHTML = st === 'ABERTO'
        ? `🟢 <strong>Roteiro Aberto</strong> — Fechamento: ${pubCfg.janela.fechamento || 'sem limite'}`
        : (st === 'ANTES'
          ? `⏳ <strong>Abertura prevista:</strong> ${pubCfg.janela.abertura}`
          : `🔴 <strong>Prazo encerrado em ${pubCfg.janela.fechamento}</strong> (disponível para consulta do pódio e treino)`);
    } else {
      winEl.style.display = 'none';
    }

    const modo = pubCfg.modoLogin || 'EMAIL_CODIGO';
    const showGoogle = (modo === 'GOOGLE_OAUTH' || modo === 'AMBOS') && !!pubCfg.googleClientId;
    const showEmail = modo !== 'GOOGLE_OAUTH';
    const isLivre = modo === 'LIVRE';

    document.getElementById('login-google-box').style.display = showGoogle ? 'block' : 'none';
    document.getElementById('login-divider').style.display = (showGoogle && showEmail) ? 'flex' : 'none';
    document.getElementById('login-email-box').style.display = showEmail ? 'block' : 'none';
    document.getElementById('btn-send-pin').style.display = isLivre ? 'none' : 'inline-flex';
    document.getElementById('btn-login-livre').style.display = isLivre ? 'inline-flex' : 'none';

    if (showGoogle) {
      initGoogleButton(pubCfg.googleClientId, pubCfg.dominioExigido);
    }
  }

  function initGoogleButton(clientId, dominio) {
    const wrap = document.getElementById('google-btn-wrap');
    wrap.innerHTML = '';
    let tries = 0;
    const tryRender = () => {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            setLoginFeedback('⏳ Validando sua conta Google...', 'info');
            try {
              const turma = document.getElementById('login-turma-google').value.trim();
              const data = await callGAS('loginGoogle', { idToken: response.credential, turma });
              applyOnlineSession(data);
            } catch (err) {
              setLoginFeedback('❌ ' + err.message, 'danger');
            }
          },
          hosted_domain: dominio || undefined
        });
        window.google.accounts.id.renderButton(wrap, { theme: 'outline', size: 'large', text: 'signin_with', locale: 'pt-BR' });
      } else if (tries++ < 20) {
        setTimeout(tryRender, 250);
      } else {
        wrap.innerHTML = '<span style="font-size:0.82rem;color:var(--text-muted);">Botão Google indisponível nesta rede. Use o código por e-mail abaixo!</span>';
      }
    };
    tryRender();
  }

  function setLoginFeedback(msg, type = 'info') {
    const el = document.getElementById('login-feedback');
    if (!msg) { el.style.display = 'none'; return; }
    el.style.display = 'block';
    el.className = 'feedback ' + type;
    el.innerHTML = msg;
  }

  function applyOnlineSession(data) {
    if (data.autenticador) {
      authToken = data.autenticador;
      try { localStorage.setItem(getAuthStorageKey(), authToken); } catch {}
    }
    loggedUser = data.usuario;
    remoteConfig = data.config || remoteConfig;
    janela = data.janela || { status: 'ABERTO' };
    podiumData = data.podio || [];
    freeMode = !remoteConfig.ordemSequencial || (loggedUser && loggedUser.ehProfessor);

    store = {
      studentName: loggedUser.nome || '',
      studentClass: loggedUser.turma || '',
      levels: data.notasOficiais || {},
      skipped: (store && store.skipped) || {}
    };

    loadGamesFromEntries(data.jogos || []);

    document.getElementById('view-login').classList.remove('active');
    document.getElementById('btn-logout').style.display = 'inline-flex';
    document.getElementById('offline-banner').style.display = 'none';
    document.getElementById('student-bar-local').style.display = 'none';
    document.getElementById('user-logged-bar').style.display = 'flex';
    document.getElementById('wrap-free-mode').style.display = (loggedUser && loggedUser.ehProfessor) ? 'inline-flex' : 'none';
    document.getElementById('chk-free-mode').checked = freeMode;

    const profBadge = loggedUser.ehProfessor ? ' <span class="badge-module">PROFESSOR</span>' : '';
    document.getElementById('logged-user-text').innerHTML =
      `👤 <strong>${escapeHtml(loggedUser.nome)}</strong> (${escapeHtml(loggedUser.email)})${loggedUser.turma ? ' • Turma: <strong>' + escapeHtml(loggedUser.turma) + '</strong>' : ''}${profBadge}`;

    document.getElementById('hero-title').textContent = remoteConfig.tituloRoteiro || 'LabFísica IFSC';
    renderWindowBanner();
    showMap();
  }

  function logout() {
    authToken = '';
    loggedUser = null;
    try { localStorage.removeItem(getAuthStorageKey()); } catch {}
    if (isOnline) {
      bootOnline();
    }
  }

  function renderWindowBanner() {
    const el = document.getElementById('window-banner');
    const waitBox = document.getElementById('waiting-window-box');
    const modBox = document.getElementById('modules-container');

    if (!isOnline || (!janela.abertura && !janela.fechamento)) {
      el.style.display = 'none';
      waitBox.style.display = 'none';
      modBox.style.display = 'flex';
      return;
    }

    el.style.display = 'flex';
    const isProf = loggedUser && loggedUser.ehProfessor;

    if (janela.status === 'ANTES') {
      el.className = 'window-banner before';
      el.innerHTML = `⏳ <strong>Abertura agendada para ${janela.abertura}</strong>${isProf ? ' (Visão de Professor liberada)' : ''}`;
      if (!isProf) {
        waitBox.style.display = 'block';
        document.getElementById('waiting-window-msg').textContent = `Os jogos estarão disponíveis a partir de ${janela.abertura}. Volte no horário combinado!`;
        modBox.style.display = 'none';
        return;
      }
    } else if (janela.status === 'ENCERRADO') {
      el.className = 'window-banner closed';
      el.innerHTML = `🔴 <strong>Período encerrado em ${janela.fechamento}.</strong> Você pode consultar o pódio oficial e praticar em Modo Treino (sem alterar o pódio).`;
    } else {
      el.className = 'window-banner open';
      el.innerHTML = `🟢 <strong>Roteiro Oficial Aberto!</strong> Intervalo do Pódio: ${janela.abertura || 'Início'} até ${janela.fechamento || 'Sem limite'}.`;
    }

    waitBox.style.display = 'none';
    modBox.style.display = 'flex';
  }

  // ==========================================================================
  // RENDERIZAÇÃO DO MAPA DO ROTEIRO
  // ==========================================================================
  function isUnlocked(idx) {
    if (freeMode || idx === 0) return true;
    const prev = activeGames[idx - 1];
    if (!prev) return true;
    const donePrev = !!(store.levels[prev.num] && store.levels[prev.num].completed);
    const skippedPrev = !!(store.skipped && store.skipped[prev.num]);
    return donePrev || skippedPrev;
  }

  function getPendingGames() {
    const seen = new Set();
    const list = [];
    activeGames.forEach((lvl, idx) => {
      if (seen.has(lvl.num)) return;
      seen.add(lvl.num);
      const p = store.levels[lvl.num];
      if (!p || !p.completed) {
        list.push({ lvl, idx, skipped: !!(store.skipped && store.skipped[lvl.num]) });
      }
    });
    return list;
  }

  function renderMap() {
    const container = document.getElementById('modules-container');
    container.innerHTML = '';
    if (!activeGames.length) return;

    // Agrupa por área principal (antes do " - " no Assunto) mantendo a ordem do roteiro
    const block = document.createElement('div');
    block.className = 'module-block';
    block.innerHTML = `
      <div class="module-header">
        <div class="module-title"><span>🎯</span> Roteiro de Atividades (${activeGames.length} jogos)</div>
        <span class="module-tag">${isOnline ? 'Sincronizado com Google Sheets' : 'Modo Local / Demonstração'}</span>
      </div>
      <div class="levels-grid"></div>
    `;
    const grid = block.querySelector('.levels-grid');

    activeGames.forEach((lvl, idx) => {
      const unlocked = isUnlocked(idx);
      const p = store.levels[lvl.num] || {};
      const wasSkipped = !p.completed && !!(store.skipped && store.skipped[lvl.num]);
      const starsHtml = p.completed
        ? '⭐'.repeat(p.stars || 0) + '☆'.repeat(3 - (p.stars || 0))
        : (wasSkipped ? '⏭️ Pulado' : '☆☆☆');

      const card = document.createElement('div');
      card.className = `level-card ${p.completed ? 'completed' : (wasSkipped ? 'skipped' : '')} ${unlocked ? '' : 'locked'}`;
      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-num">Etapa ${idx + 1} • Jogo #${lvl.num}</span>
          <span class="level-diff diff-${lvl.difficulty}">${lvl.diffLabel}</span>
        </div>
        <h3>${lvl.icon} ${escapeHtml(lvl.title)}</h3>
        <div class="level-meta-tags">
          <span class="meta-chip">${escapeHtml(lvl.disciplina)}</span>
          <span class="meta-chip">⏱️ ${lvl.duracaoMin} min</span>
          <span class="meta-chip pts">🏆 ${lvl.maxScore} pts</span>
        </div>
        <p>${escapeHtml(lvl.shortDesc)}</p>
        <div class="level-card-footer">
          <span class="stars-display">${unlocked ? starsHtml : '🔒 Conclua o anterior'}</span>
          <span>${p.completed ? `✅ ${p.score}/${lvl.maxScore} pts` : (wasSkipped ? 'Fazer agora →' : (unlocked ? 'Jogar →' : ''))}</span>
        </div>
      `;
      if (unlocked) {
        card.addEventListener('click', () => {
          SoundFX.click();
          startLevelByIndex(idx);
        });
      }
      grid.appendChild(card);
    });

    container.appendChild(block);
  }

  function showMap() {
    stopLoop();
    if (currentLevel && currentLevel.unmount) currentLevel.unmount(currentLevelState);
    currentLevel = null;
    currentLevelState = null;
    document.getElementById('view-login').classList.remove('active');
    document.getElementById('view-level').classList.remove('active');
    document.getElementById('view-map').classList.add('active');
    document.getElementById('hud-level-info').style.display = 'none';
    document.getElementById('modal-victory').style.display = 'none';
    document.getElementById('modal-finish-route').style.display = 'none';
    window.scrollTo(0, 0);
    renderMap();
    updateHUD();
  }

  // ==========================================================================
  // EXECUÇÃO DE UM JOGO
  // ==========================================================================
  function startLevelByIndex(idx) {
    const lvl = activeGames[idx];
    if (!lvl) return;
    stopLoop();
    if (currentLevel && currentLevel.unmount) currentLevel.unmount(currentLevelState);

    currentLevel = lvl;
    currentLevel._activeIdx = idx;
    usedHintThisRun = false;
    levelStartTimeMs = Date.now();

    document.getElementById('view-map').classList.remove('active');
    document.getElementById('view-level').classList.add('active');
    document.getElementById('modal-victory').style.display = 'none';
    document.getElementById('modal-finish-route').style.display = 'none';
    window.scrollTo(0, 0);

    const skipBtn = document.getElementById('btn-skip-level');
    if (skipBtn) {
      skipBtn.textContent = (idx + 1 < activeGames.length) ? '⏭️ Pular' : '⏭️ Pular (fim)';
    }

    const prev = store.levels[lvl.num];
    const isClosed = isOnline && janela.status === 'ENCERRADO' && !(loggedUser && loggedUser.ehProfessor);
    const banner = document.getElementById('practice-banner');
    const bannerTxt = document.getElementById('practice-banner-text');

    if (prev && prev.completed) {
      banner.style.display = 'flex';
      bannerTxt.innerHTML = `🧪 <strong>Modo Treino:</strong> Você já registrou <strong>${prev.score}/${lvl.maxScore} pts</strong> na sua 1ª conclusão oficial deste jogo. Refazer serve para praticar e <strong>não altera</strong> sua nota do pódio.`;
    } else if (isClosed) {
      banner.style.display = 'flex';
      bannerTxt.innerHTML = `🔴 <strong>Prazo encerrado:</strong> Este jogo está aberto apenas em Modo Treino (não contabiliza mais no pódio oficial).`;
    } else {
      banner.style.display = 'none';
    }

    document.getElementById('hud-level-info').style.display = 'flex';
    document.getElementById('hud-module').textContent = `${lvl.disciplina} • ${lvl.maxScore} pts`;
    document.getElementById('hud-title').textContent = `Jogo #${lvl.num}: ${lvl.title}`;
    document.getElementById('level-mission').innerHTML = lvl.mission || '';
    document.getElementById('stage-overlay').innerHTML = '';
    setFeedback('', '');

    const api = createLevelAPI();
    currentLevelState = lvl.init(api);
    lastTime = performance.now();
    loop(lastTime);
  }

  function createLevelAPI() {
    return {
      canvas,
      ctx,
      pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
      randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; },
      drawArrow(c, x1, y1, x2, y2, color, label) {
        c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
        const ang = Math.atan2(y2 - y1, x2 - x1);
        c.beginPath(); c.moveTo(x2, y2);
        c.lineTo(x2 - 9 * Math.cos(ang - 0.45), y2 - 9 * Math.sin(ang - 0.45));
        c.lineTo(x2 - 9 * Math.cos(ang + 0.45), y2 - 9 * Math.sin(ang + 0.45));
        c.closePath(); c.fill();
        if (label) { c.font = 'bold 12px Segoe UI'; c.fillText(label, x2 + 10, (y1 + y2) / 2 + 4); }
        c.restore();
      },
      setMission(html) { document.getElementById('level-mission').innerHTML = html; },
      setData(items) {
        document.getElementById('level-data').innerHTML = items.map(it =>
          `<div class="data-item ${it.full ? 'full' : ''}"><span class="data-label">${it.label}</span><span class="data-val">${it.value}</span></div>`
        ).join('');
      },
      setStats(pills) {
        document.getElementById('level-stats').innerHTML = pills.map(p => `<span class="stat-pill">${p}</span>`).join('');
      },
      setControls(html) { document.getElementById('level-controls').innerHTML = html; },
      setFeedback(msg, type = 'info') { setFeedback(msg, type); },
      complete(result) { completeCurrentLevel(result); },
      sound: SoundFX
    };
  }

  function setFeedback(msg, type) {
    const sec = document.getElementById('panel-feedback');
    const box = document.getElementById('feedback-box');
    if (!msg) { sec.style.display = 'none'; box.innerHTML = ''; return; }
    sec.style.display = 'block';
    box.className = 'feedback ' + (type || 'info');
    box.innerHTML = msg;
  }

  async function completeCurrentLevel({ percent, score: legacyScore, stars, summary, concept, details }) {
    if (!currentLevel) return;
    SoundFX.victory();

    const pct = Math.max(10, Math.min(100, Math.round(percent !== undefined ? percent : (legacyScore || 100))));
    const maxPts = currentLevel.maxScore || 100;
    const weightedScore = Math.round((pct / 100) * maxPts);
    const clampedStars = Math.max(1, Math.min(3, stars || 3));
    const timeSec = Math.max(1, Math.round((Date.now() - levelStartTimeMs) / 1000));

    const prev = store.levels[currentLevel.num];
    const alreadyOfficial = !!(prev && prev.completed);
    const isClosed = isOnline && janela.status === 'ENCERRADO' && !(loggedUser && loggedUser.ehProfessor);
    const isOfficialLocal = !alreadyOfficial && !isClosed;

    if (isOfficialLocal) {
      store.levels[currentLevel.num] = {
        completed: true,
        score: weightedScore,
        maxScore: maxPts,
        percent: pct,
        stars: clampedStars,
        usedHint: usedHintThisRun,
        timeSec,
        details: details || ''
      };
      if (store.skipped && store.skipped[currentLevel.num]) {
        delete store.skipped[currentLevel.num];
      }
      saveLocalStore();
      updateHUD();
    }

    const modeTag = document.getElementById('victory-mode-tag');
    if (isOfficialLocal) {
      modeTag.className = 'victory-mode-tag official';
      modeTag.textContent = usedHintThisRun
        ? '✅ PONTUAÇÃO OFICIAL REGISTRADA (COM DICA)'
        : '✅ PONTUAÇÃO OFICIAL REGISTRADA (1ª TENTATIVA)';
    } else if (alreadyOfficial) {
      modeTag.className = 'victory-mode-tag practice';
      modeTag.textContent = `🧪 MODO TREINO — NOTA OFICIAL MANTIDA (${prev.score}/${maxPts} PTS)`;
    } else {
      modeTag.className = 'victory-mode-tag practice';
      modeTag.textContent = '🔴 PRAZO ENCERRADO — MODO TREINO';
    }

    document.getElementById('victory-stars').textContent = '⭐'.repeat(clampedStars) + '☆'.repeat(3 - clampedStars);
    document.getElementById('victory-title').textContent = `Jogo #${currentLevel.num} Concluído!`;
    document.getElementById('victory-score').textContent = alreadyOfficial
      ? `Treino: ${weightedScore}/${maxPts} pts (${pct}%) • Oficial: ${prev.score}/${maxPts} pts`
      : `${weightedScore} / ${maxPts} pontos (${pct}%)`;
    document.getElementById('victory-summary').innerHTML = summary || '';
    document.getElementById('victory-concept').innerHTML = `<strong>💡 Física em ação:</strong> ${concept || ''}`;

    const syncEl = document.getElementById('victory-sync-status');
    syncEl.textContent = isOnline ? '☁️ Salvando resultado na planilha do professor...' : '💾 Salvo localmente neste navegador.';

    const nextIdx = currentLevel._activeIdx + 1;
    const nextBtn = document.getElementById('btn-victory-next');
    const pendingNow = getPendingGames();
    const nextPendingAfter = pendingNow.find(it => it.idx > currentLevel._activeIdx);
    const nextImmediatePending = nextIdx < activeGames.length && !(store.levels[activeGames[nextIdx].num] && store.levels[activeGames[nextIdx].num].completed);
    nextBtn.style.display = 'inline-flex';
    if (pendingNow.length === 0) {
      nextBtn.textContent = '🎉 Concluir Roteiro';
      nextBtn.onclick = () => {
        SoundFX.click();
        document.getElementById('modal-victory').style.display = 'none';
        openFinishRouteModal(false);
      };
    } else if (nextImmediatePending) {
      nextBtn.textContent = 'Próximo Jogo ➡️';
      nextBtn.onclick = () => { SoundFX.click(); startLevelByIndex(nextIdx); };
    } else if (nextPendingAfter) {
      nextBtn.textContent = `Próximo Pendente (Etapa ${nextPendingAfter.idx + 1}) ➡️`;
      nextBtn.onclick = () => { SoundFX.click(); startLevelByIndex(nextPendingAfter.idx); };
    } else {
      nextBtn.textContent = `🏁 Finalizar Roteiro (${pendingNow.length} pendente${pendingNow.length > 1 ? 's' : ''})`;
      nextBtn.onclick = () => {
        SoundFX.click();
        document.getElementById('modal-victory').style.display = 'none';
        openFinishRouteModal(false);
      };
    }

    document.getElementById('modal-victory').style.display = 'flex';

    // Envia para a Planilha Google via GAS
    if (isOnline && authToken) {
      try {
        const res = await callGAS('registrarResultado', {
          numJogo: currentLevel.num,
          tituloJogo: currentLevel.title,
          maxScore: maxPts,
          percent: pct,
          stars: clampedStars,
          usedHint: usedHintThisRun,
          timeSec,
          details: details || '',
          nome: loggedUser ? loggedUser.nome : store.studentName,
          turma: loggedUser ? loggedUser.turma : store.studentClass
        });
        if (res.oficialRegistro) {
          store.levels[currentLevel.num] = res.oficialRegistro;
          updateHUD();
        }
        if (Array.isArray(res.podio)) podiumData = res.podio;
        syncEl.textContent = res.tipoTentativa === 'OFICIAL_1A'
          ? '☁️✅ Nota oficial gravada na planilha e Pódio atualizado!'
          : '☁️🧪 Jogada de treino registrada (sua 1ª nota oficial foi preservada na planilha).';
      } catch (err) {
        syncEl.textContent = '⚠️ Não foi possível sincronizar com a planilha: ' + err.message;
      }
    }
  }

  // ==========================================================================
  // PULAR JOGO & ENCERRAMENTO DO ROTEIRO (COM REVISÃO DE PENDENTES)
  // ==========================================================================
  function skipCurrentLevel() {
    if (!currentLevel) return;
    const lvl = currentLevel;
    const isDone = !!(store.levels[lvl.num] && store.levels[lvl.num].completed);
    if (!isDone) {
      if (!store.skipped) store.skipped = {};
      store.skipped[lvl.num] = true;
      saveLocalStore();
    }
    const nextIdx = lvl._activeIdx + 1;
    const nextUnfinished = activeGames.findIndex((g, i) => i >= nextIdx && !(store.levels[g.num] && store.levels[g.num].completed));
    if (nextUnfinished >= 0) {
      startLevelByIndex(nextUnfinished);
    } else {
      openFinishRouteModal(false);
    }
  }

  function openFinishRouteModal(confirmedFinish = false) {
    const t = getTotals();
    const pending = getPendingGames();
    const modal = document.getElementById('modal-finish-route');
    const titleEl = document.getElementById('finish-route-title');
    const sumEl = document.getElementById('finish-route-summary');
    const pendSec = document.getElementById('finish-pending-section');
    const pendIntro = document.getElementById('finish-pending-intro');
    const pendList = document.getElementById('finish-pending-list');
    const confMsg = document.getElementById('finish-confirmed-msg');
    const actionsEl = document.getElementById('finish-route-actions');

    sumEl.innerHTML = `
      <div>
        <div style="font-weight:800;font-size:1rem;color:var(--ifsc-green-deep);">
          ${pending.length === 0 ? '🎉 Todos os jogos concluídos!' : `📋 Progresso: ${t.completedCount} de ${t.totalLevels} jogos concluídos`}
        </div>
        <div style="font-size:0.82rem;color:var(--text-muted);">
          Estrelas oficiais: ⭐ ${t.stars}/${t.maxStars}${pending.length > 0 ? ` • Faltam ${pending.length} jogo(s)` : ''}
        </div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:1.3rem;font-weight:800;color:var(--ifsc-green-deep);">${t.score} / ${t.maxScore} pts</div>
        <div style="font-size:0.76rem;color:var(--text-muted);font-weight:700;">Pontuação oficial atual</div>
      </div>
    `;

    if (pending.length > 0 && !confirmedFinish) {
      titleEl.textContent = '🏁 Fim do Roteiro — Faltaram alguns jogos!';
      pendSec.style.display = 'block';
      confMsg.style.display = 'none';
      pendIntro.innerHTML = `Você chegou ao final do roteiro, mas deixou <strong>${pending.length} jogo${pending.length > 1 ? 's' : ''}</strong> sem concluir. Deseja fazer agora para aumentar sua pontuação ou <strong>concluir assim mesmo</strong>?`;

      pendList.innerHTML = pending.map(item => `
        <div class="pending-item">
          <div class="pending-item-info">
            <span class="pending-item-title">${item.lvl.icon} Etapa ${item.idx + 1} • Jogo #${item.lvl.num}: ${escapeHtml(item.lvl.title)}</span>
            <span class="pending-item-meta">${item.skipped ? '⏭️ Pulado' : '⏳ Não iniciado'} • 🏆 vale até ${item.lvl.maxScore} pts • ${escapeHtml(item.lvl.diffLabel)}</span>
          </div>
          <button class="btn btn-primary btn-sm" data-play-idx="${item.idx}">▶️ Fazer</button>
        </div>
      `).join('');

      pendList.querySelectorAll('[data-play-idx]').forEach(btn => {
        btn.onclick = () => {
          SoundFX.click();
          modal.style.display = 'none';
          startLevelByIndex(Number(btn.getAttribute('data-play-idx')));
        };
      });

      actionsEl.innerHTML = `
        <button class="btn btn-ghost" id="btn-finish-anyway">✅ Concluir assim mesmo</button>
        <button class="btn btn-primary" id="btn-finish-do-first">▶️ Fazer o 1º pendente</button>
      `;
      document.getElementById('btn-finish-do-first').onclick = () => {
        SoundFX.click();
        modal.style.display = 'none';
        startLevelByIndex(pending[0].idx);
      };
      document.getElementById('btn-finish-anyway').onclick = () => {
        SoundFX.click();
        openFinishRouteModal(true);
      };
    } else {
      titleEl.textContent = pending.length === 0 ? '🎉 Roteiro 100% Concluído!' : '✅ Roteiro Encerrado';
      pendSec.style.display = 'none';
      confMsg.style.display = 'block';
      confMsg.innerHTML = pending.length === 0
        ? `🏆 Parabéns! Você completou todos os <strong>${t.totalLevels} jogos</strong> deste roteiro com <strong>${t.score}/${t.maxScore} pontos oficiais</strong>.${isOnline ? ' Tudo já está salvo na planilha do professor!' : ''}`
        : `✅ Roteiro encerrado com <strong>${t.completedCount} de ${t.totalLevels} jogos concluídos</strong> e <strong>${t.score}/${t.maxScore} pontos oficiais</strong>.${isOnline ? ' Suas notas já estão registradas no pódio!' : ''} Se quiser, você ainda pode voltar ao mapa e tentar os ${pending.length} pendente(s) enquanto o prazo estiver aberto.`;

      actionsEl.innerHTML = `
        <button class="btn btn-ghost" id="btn-finish-go-map">🗺️ Voltar ao Roteiro</button>
        <button class="btn btn-outline" id="btn-finish-go-report">📊 Meu Boletim</button>
        <button class="btn btn-primary" id="btn-finish-go-podium">🏆 Ver Pódio Oficial</button>
      `;
      document.getElementById('btn-finish-go-map').onclick = () => { SoundFX.click(); showMap(); };
      document.getElementById('btn-finish-go-report').onclick = () => { SoundFX.click(); modal.style.display = 'none'; showMap(); openReportModal(); };
      document.getElementById('btn-finish-go-podium').onclick = () => { SoundFX.click(); modal.style.display = 'none'; showMap(); openPodiumModal(true); };
    }

    modal.style.display = 'flex';
  }

  // ==========================================================================
  // PÓDIO E BOLETIM DIAGNÓSTICO
  // ==========================================================================
  async function openPodiumModal(forceRefresh = false) {
    document.getElementById('modal-podium').style.display = 'flex';
    const sub = document.getElementById('podium-subtitle');
    const top3 = document.getElementById('podium-top3');
    const tbody = document.getElementById('podium-tbody');

    if (!isOnline) {
      const t = getTotals();
      sub.textContent = 'Modo Local: conecte uma planilha Google (config.js ou ?gas=...) para ver o pódio coletivo da turma em tempo real!';
      top3.innerHTML = '';
      tbody.innerHTML = `<tr><td>🥇 1º</td><td>${escapeHtml(store.studentName || 'Você (local)')}</td><td>${escapeHtml(store.studentClass || '—')}</td><td><strong>${t.score} pts</strong></td><td>${t.completedCount}/${t.totalLevels}</td><td>⭐ ${t.stars}</td><td>${t.hintsCount}</td><td>—</td></tr>`;
      return;
    }

    if (forceRefresh || !podiumData.length) {
      sub.textContent = '⏳ Atualizando pódio da planilha...';
      try {
        const res = await callGAS('obterPodio');
        if (!res.permitido) {
          sub.textContent = '🔒 O professor desativou a visualização do pódio para alunos neste momento.';
          top3.innerHTML = '';
          tbody.innerHTML = '';
          return;
        }
        podiumData = res.podio || [];
        if (res.janela) janela = res.janela;
      } catch (err) {
        sub.textContent = '⚠️ Erro ao buscar pódio: ' + err.message;
        return;
      }
    }

    const intTxt = (janela.abertura || janela.fechamento)
      ? `Intervalo oficial: ${janela.abertura || 'Início'} até ${janela.fechamento || 'Sem limite'} • Desempate: menos dicas → menor tempo.`
      : 'Considerando apenas a 1ª conclusão oficial de cada jogo do roteiro.';
    sub.textContent = intTxt;

    if (!podiumData.length) {
      top3.innerHTML = '';
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:20px;">Nenhuma pontuação oficial registrada ainda neste intervalo. Seja o(a) primeiro(a)!</td></tr>';
      return;
    }

    const medals = ['🥇', '🥈', '🥉'];
    top3.innerHTML = podiumData.slice(0, 3).map((p, i) => `
      <div class="podium-card p${i + 1}">
        <div class="podium-medal">${medals[i]}</div>
        <div class="podium-name">${escapeHtml(p.nome)}</div>
        <div class="podium-pts">${p.pontos} pts</div>
        <div class="podium-sub">${escapeHtml(p.turma || '—')} • ${p.jogosConcluidos} jogos • ⭐ ${p.estrelas} • ${p.tempoTotal}s</div>
      </div>
    `).join('');

    tbody.innerHTML = podiumData.map((p, i) => {
      const isMe = loggedUser && p.email === loggedUser.email;
      return `
        <tr style="${isMe ? 'background:var(--ifsc-green-soft);font-weight:700;' : ''}">
          <td>${medals[i] || ((i + 1) + 'º')}</td>
          <td>${escapeHtml(p.nome)}${isMe ? ' (você)' : ''}</td>
          <td>${escapeHtml(p.turma || '—')}</td>
          <td><strong style="color:var(--ifsc-green-deep);">${p.pontos} pts</strong></td>
          <td>${p.jogosConcluidos}</td>
          <td>⭐ ${p.estrelas}</td>
          <td>${p.dicas}</td>
          <td>${p.tempoTotal}s</td>
        </tr>
      `;
    }).join('');
  }

  function openReportModal() {
    const t = getTotals();
    const name = (loggedUser ? loggedUser.nome : store.studentName).trim() || '(Sem nome)';
    const cls = (loggedUser ? loggedUser.turma : store.studentClass).trim() || '—';
    const mail = loggedUser ? loggedUser.email : 'modo-local';

    document.getElementById('report-header-box').innerHTML = `
      <div>
        <div style="font-weight:800;font-size:1.05rem;color:var(--ifsc-green-deep);">👤 ${escapeHtml(name)}</div>
        <div style="font-size:0.83rem;color:var(--text-muted);">
          ${escapeHtml(mail)} • Turma: <strong>${escapeHtml(cls)}</strong> • Jogos: <strong>${t.completedCount}/${t.totalLevels}</strong> • Dicas: <strong>${t.hintsCount}</strong>
        </div>
      </div>
      <div style="text-align:right;">
        <div class="report-summary-score">${t.score} / ${t.maxScore} pts</div>
        <div style="font-size:0.83rem;font-weight:700;color:var(--ifsc-green-dark);">⭐ ${t.stars}/${t.maxStars} estrelas oficiais</div>
      </div>
    `;

    const seen = new Set();
    document.getElementById('report-tbody').innerHTML = activeGames.filter(g => {
      if (seen.has(g.num)) return false;
      seen.add(g.num); return true;
    }).map(l => {
      const p = store.levels[l.num];
      if (!p || !p.completed) {
        return `<tr><td>#${l.num}</td><td>${l.icon} ${escapeHtml(l.title)}</td><td style="color:var(--text-muted);">Pendente (máx ${l.maxScore})</td><td>☆☆☆</td><td>—</td><td>—</td></tr>`;
      }
      return `<tr><td><strong>#${l.num}</strong></td><td>${l.icon} ${escapeHtml(l.title)}</td><td><strong style="color:var(--ifsc-green-deep);">${p.score}/${l.maxScore} pts</strong></td><td>${'⭐'.repeat(p.stars)}${'☆'.repeat(3 - p.stars)}</td><td>${p.usedHint ? '💡 Sim' : 'Não'}</td><td>${p.timeSec || 0}s</td></tr>`;
    }).join('');

    document.getElementById('btn-reset-progress').style.display = isOnline ? 'none' : 'inline-flex';
    document.getElementById('copy-status').textContent = '';
    document.getElementById('modal-report').style.display = 'flex';
  }

  function copyReportToClipboard() {
    const t = getTotals();
    const name = (loggedUser ? loggedUser.nome : store.studentName).trim() || 'Sem nome';
    const cls = (loggedUser ? loggedUser.turma : store.studentClass).trim() || 'S/T';
    const details = activeGames.map(l => {
      const p = store.levels[l.num];
      return `J${l.num}:${p && p.completed ? p.score + '/' + l.maxScore + (p.usedHint ? '*' : '') : '-'}`;
    }).join(' | ');
    const text = `IFSC LabFísica | ${name} (${cls}) | Total: ${t.score}/${t.maxScore} pts (${t.stars}/${t.maxStars}★) | ${details}`;
    const st = document.getElementById('copy-status');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => { st.textContent = '✅ Resumo copiado!'; });
    } else {
      st.textContent = text;
    }
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  // ==========================================================================
  // LOOP DE ANIMAÇÃO
  // ==========================================================================
  function stopLoop() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (currentLevel && currentLevelState) {
      if (currentLevel.update) currentLevel.update(currentLevelState, dt);
      if (currentLevel.render) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        currentLevel.render(currentLevelState, ctx, canvas.width, canvas.height);
      }
    }
    rafId = requestAnimationFrame(loop);
  }

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * (canvas.width / rect.width), y: (e.clientY - rect.top) * (canvas.height / rect.height) };
  }

  // ==========================================================================
  // INICIALIZAÇÃO (ONLINE VIA GAS OU OFFLINE FALLBACK)
  // ==========================================================================
  async function bootOnline() {
    isOnline = true;
    try { authToken = localStorage.getItem(getAuthStorageKey()) || ''; } catch { authToken = ''; }

    if (authToken) {
      try {
        const data = await callGAS('carregarSessao');
        applyOnlineSession(data);
        return;
      } catch {
        authToken = '';
      }
    }

    try {
      const pubCfg = await callGAS('obterConfigPublica');
      showLoginView(pubCfg);
    } catch (err) {
      // Fallback seguro se o GAS não responder
      bootOffline('Não foi possível conectar ao GAS (' + err.message + '). Carregado em modo demonstração.');
    }
  }

  function bootOffline(customMsg) {
    isOnline = false;
    loadLocalStore();
    loadGamesFromEntries(window.LABFISICA_DEFAULT_GAMES || []);
    document.getElementById('offline-banner').style.display = 'flex';
    if (customMsg) {
      document.getElementById('offline-banner').querySelector('span').innerHTML = '⚠️ ' + escapeHtml(customMsg);
    }
    document.getElementById('student-bar-local').style.display = 'flex';
    document.getElementById('user-logged-bar').style.display = 'none';
    document.getElementById('input-student-name').value = store.studentName;
    document.getElementById('input-student-class').value = store.studentClass;
    showMap();
  }

  function init() {
    canvas = document.getElementById('sim-canvas');
    ctx = canvas.getContext('2d');

    document.getElementById('session-code').textContent = sessionCode;
    document.getElementById('session-code-online').textContent = sessionCode;

    // Detecta URL do GAS (?gas=... na URL sobrescreve config.js!)
    const params = new URLSearchParams(window.location.search);
    const paramGas = (params.get('gas') || '').trim();
    const cfgGas = (window.LABFISICA_CONFIG && window.LABFISICA_CONFIG.URL_GAS || '').trim();
    gasUrl = paramGas || cfgGas;

    // Eventos de identificação local
    document.getElementById('input-student-name').addEventListener('input', e => { store.studentName = e.target.value; saveLocalStore(); });
    document.getElementById('input-student-class').addEventListener('input', e => { store.studentClass = e.target.value; saveLocalStore(); });

    // Eventos de Login (PIN por e-mail e Modo Livre)
    document.getElementById('btn-send-pin').onclick = async () => {
      const email = document.getElementById('login-email').value.trim();
      const nome = document.getElementById('login-nome').value.trim();
      const turma = document.getElementById('login-turma').value.trim();
      setLoginFeedback('📧 Enviando código de 6 dígitos para ' + escapeHtml(email) + '...', 'info');
      try {
        await callGAS('enviarCodigoEmail', { email, nome, turma });
        document.getElementById('step-send-pin').style.display = 'none';
        document.getElementById('step-verify-pin').style.display = 'block';
        setLoginFeedback('✅ Código enviado! Verifique sua caixa de entrada (ou spam) e digite os 6 números abaixo.', 'success');
        document.getElementById('login-pin').focus();
      } catch (err) {
        setLoginFeedback('❌ ' + err.message, 'danger');
      }
    };

    document.getElementById('btn-verify-pin').onclick = async () => {
      const email = document.getElementById('login-email').value.trim();
      const nome = document.getElementById('login-nome').value.trim();
      const turma = document.getElementById('login-turma').value.trim();
      const codigo = document.getElementById('login-pin').value.trim();
      setLoginFeedback('⏳ Validando código...', 'info');
      try {
        const data = await callGAS('validarCodigoEmail', { email, codigo, nome, turma });
        setLoginFeedback('', '');
        applyOnlineSession(data);
      } catch (err) {
        setLoginFeedback('❌ ' + err.message, 'danger');
      }
    };

    document.getElementById('btn-resend-pin').onclick = () => {
      document.getElementById('step-verify-pin').style.display = 'none';
      document.getElementById('step-send-pin').style.display = 'block';
      setLoginFeedback('', '');
    };

    document.getElementById('btn-login-livre').onclick = async () => {
      const email = document.getElementById('login-email').value.trim();
      const nome = document.getElementById('login-nome').value.trim();
      const turma = document.getElementById('login-turma').value.trim();
      setLoginFeedback('⏳ Entrando...', 'info');
      try {
        const data = await callGAS('loginLivre', { email, nome, turma });
        setLoginFeedback('', '');
        applyOnlineSession(data);
      } catch (err) {
        setLoginFeedback('❌ ' + err.message, 'danger');
      }
    };

    // Botão para testar conexão GAS direto da barra offline
    document.getElementById('btn-connect-gas').onclick = () => {
      const url = prompt('Cole a URL do App da Web do Google Apps Script (termina em /exec):');
      if (url && url.startsWith('https://script.google.com/')) {
        window.location.href = window.location.pathname + '?gas=' + encodeURIComponent(url.trim());
      }
    };

    // Canvas & teclado
    canvas.addEventListener('pointerdown', e => { if (currentLevel && currentLevel.onPointerDown && currentLevelState) currentLevel.onPointerDown(currentLevelState, getCanvasCoords(e)); });
    canvas.addEventListener('pointermove', e => { if (currentLevel && currentLevel.onPointerMove && currentLevelState) currentLevel.onPointerMove(currentLevelState, getCanvasCoords(e)); });
    window.addEventListener('pointerup', () => { if (currentLevel && currentLevel.onPointerUp && currentLevelState) currentLevel.onPointerUp(currentLevelState); });
    window.addEventListener('keydown', e => {
      if (currentLevel && currentLevel.onKeyDown && currentLevelState) {
        if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
        currentLevel.onKeyDown(currentLevelState, e);
      }
    });

    // Navegação global
    document.getElementById('btn-home').onclick = () => { if (!isOnline || loggedUser) showMap(); };
    document.getElementById('btn-map').onclick = () => { SoundFX.click(); if (!isOnline || loggedUser) showMap(); };
    document.getElementById('btn-victory-map').onclick = () => { SoundFX.click(); showMap(); };
    document.getElementById('btn-victory-replay').onclick = () => { SoundFX.click(); if (currentLevel) startLevelByIndex(currentLevel._activeIdx); };
    document.getElementById('btn-restart-level').onclick = () => { SoundFX.click(); if (currentLevel) startLevelByIndex(currentLevel._activeIdx); };
    document.getElementById('btn-skip-level').onclick = () => { SoundFX.click(); skipCurrentLevel(); };
    document.getElementById('btn-close-finish-route').onclick = () => { document.getElementById('modal-finish-route').style.display = 'none'; };
    document.getElementById('modal-finish-route').addEventListener('click', e => { if (e.target.id === 'modal-finish-route') e.target.style.display = 'none'; });
    document.getElementById('btn-logout').onclick = () => { SoundFX.click(); logout(); };

    document.getElementById('btn-hint').onclick = () => {
      SoundFX.click();
      usedHintThisRun = true;
      if (currentLevel) {
        const hintText = (currentLevelState && currentLevelState.dynamicHint) || currentLevel.hint;
        setFeedback('💡 <strong>Dica:</strong> ' + hintText, 'info');
      }
    };

    // Modais
    document.getElementById('btn-formulas').onclick = () => { SoundFX.click(); document.getElementById('modal-formulas').style.display = 'flex'; };
    document.getElementById('btn-close-formulas').onclick = () => { document.getElementById('modal-formulas').style.display = 'none'; };
    document.getElementById('modal-formulas').addEventListener('click', e => { if (e.target.id === 'modal-formulas') e.target.style.display = 'none'; });

    document.getElementById('btn-podium').onclick = () => { SoundFX.click(); openPodiumModal(true); };
    document.getElementById('btn-open-podium-hero').onclick = () => { SoundFX.click(); openPodiumModal(true); };
    document.getElementById('btn-refresh-podium').onclick = () => { SoundFX.click(); openPodiumModal(true); };
    document.getElementById('btn-close-podium').onclick = () => { document.getElementById('modal-podium').style.display = 'none'; };
    document.getElementById('modal-podium').addEventListener('click', e => { if (e.target.id === 'modal-podium') e.target.style.display = 'none'; });

    document.getElementById('btn-report').onclick = () => { SoundFX.click(); openReportModal(); };
    document.getElementById('btn-open-report-hero').onclick = () => { SoundFX.click(); openReportModal(); };
    document.getElementById('btn-close-report').onclick = () => { document.getElementById('modal-report').style.display = 'none'; };
    document.getElementById('modal-report').addEventListener('click', e => { if (e.target.id === 'modal-report') e.target.style.display = 'none'; });
    document.getElementById('btn-copy-report').onclick = () => { SoundFX.click(); copyReportToClipboard(); };

    document.getElementById('btn-sound').onclick = () => {
      const on = SoundFX.toggle();
      document.getElementById('btn-sound').textContent = on ? '🔊' : '🔇';
    };

    document.getElementById('chk-free-mode').addEventListener('change', e => { freeMode = e.target.checked; renderMap(); });
    document.getElementById('btn-continue').onclick = () => {
      SoundFX.click();
      let idx = activeGames.findIndex(g => !(store.levels[g.num] && store.levels[g.num].completed) && !(store.skipped && store.skipped[g.num]));
      if (idx < 0) idx = activeGames.findIndex(g => !(store.levels[g.num] && store.levels[g.num].completed));
      startLevelByIndex(idx >= 0 ? idx : 0);
    };
    document.getElementById('btn-reset-progress').onclick = () => {
      if (confirm('Deseja zerar os dados locais deste navegador?')) {
        store = { studentName: '', studentClass: '', levels: {}, skipped: {} };
        saveLocalStore();
        document.getElementById('modal-report').style.display = 'none';
        showMap();
      }
    };

    if (gasUrl) bootOnline();
    else bootOffline();
  }

  return { init, showMap };
})();
