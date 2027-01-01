/**
 * ============================================================================
 * IFSC • LabFísica — Back-end Google Apps Script (GAS)
 * ============================================================================
 * COMO IMPLANTAR (para Prof. Ezequiel ou qualquer outro professor):
 * 1. Abra a planilha no Google Sheets → Extensões → Apps Script.
 * 2. Cole todo este código em Codigo.gs e salve (Ctrl+S).
 * 3. Clique em "Implantar" → "Nova implantação" → Tipo: "App da Web".
 *    - Executar como: "Eu (seu e-mail)"
 *    - Quem pode acessar: "Qualquer pessoa"
 * 4. Copie a URL gerada (termina em /exec) e:
 *    - Cole em config.js (se usar seu próprio GitHub), OU
 *    - Use direto o link: https://testeifscri.github.io/games/?gas=SUA_URL_AQUI
 * ============================================================================
 */

// Fallback usado apenas se o script NÃO estiver vinculado diretamente à planilha.
// Quando colado em Extensões → Apps Script da planilha, ele detecta a planilha automaticamente!
const ID_PLANILHA_FALLBACK = "1nwYgj0BMyvv3R8iFazaXXTKW7oTMstRaMHfHBjde_Xc";
const URL_SITE_PADRAO = "https://testeifscri.github.io/games/";
const ABA_BANCO = "BancoJogos";
const ABA_RESULTADOS = "Resultados";
const ABA_PODIO = "Podio";
const DIAS_VALIDADE_SESSAO = 7;

// ============================================================================
// MENU PERSONALIZADO DENTRO DO GOOGLE SHEETS
// ============================================================================
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu("⚗️ LabFísica IFSC")
      .addItem("🏆 Atualizar Pódio Agora", "menuAtualizarPodio")
      .addItem("🔗 Ver Link para Compartilhar com Alunos", "menuVerLink")
      .addToUi();
  } catch (e) {}
}

function menuAtualizarPodio() {
  const ss = getPlanilha_();
  const cfg = lerConfiguracoes_(ss);
  const total = atualizarAbaPodio_(ss, cfg).length;
  SpreadsheetApp.getUi().alert("Pódio atualizado com sucesso! Total de competidores no intervalo: " + total);
}

function menuVerLink() {
  const urlGas = ScriptApp.getService().getUrl();
  const ui = SpreadsheetApp.getUi();
  if (!urlGas) {
    ui.alert("Implante primeiro como App da Web (Implantar → Nova implantação → App da Web).");
    return;
  }
  const link = URL_SITE_PADRAO + "?gas=" + encodeURIComponent(urlGas);
  ui.alert("Link pronto para enviar aos alunos:\n\n" + link);
}

// ============================================================================
// ENDPOINTS HTTP (doGet / doPost)
// ============================================================================
function doGet(e) {
  const ss = getPlanilha_();
  const cfg = lerConfiguracoes_(ss);
  const urlGas = ScriptApp.getService().getUrl() || "";
  const linkPortal = urlGas ? (URL_SITE_PADRAO + "?gas=" + encodeURIComponent(urlGas)) : URL_SITE_PADRAO;

  // Tenta detectar e-mail automaticamente se o App Web estiver restrito ao domínio Google Workspace
  let emailAuto = "";
  try { emailAuto = Session.getActiveUser().getEmail() || ""; } catch (err) {}

  const html = `<!DOCTYPE html>
  <html lang="pt-BR">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>IFSC • LabFísica (Servidor GAS)</title>
    <style>
      body{font-family:'Segoe UI',system-ui,sans-serif;background:#F3F6F4;color:#16261C;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:20px;}
      .card{background:#fff;border-top:5px solid #2F9E41;border-radius:16px;padding:28px 32px;max-width:520px;box-shadow:0 12px 32px rgba(0,0,0,0.1);text-align:center;}
      h1{color:#144D1E;font-size:1.45rem;margin:0 0 8px;}
      p{color:#52685B;font-size:0.95rem;line-height:1.5;}
      .btn{display:inline-block;margin-top:16px;background:#2F9E41;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:10px;}
      .btn:hover{background:#1E6E2B;}
      code{background:#E8F5EB;color:#144D1E;padding:3px 6px;border-radius:5px;font-size:0.85rem;}
    </style>
  </head>
  <body>
    <div class="card">
      <h1>⚗️ IFSC • LabFísica Conectado!</h1>
      <p><strong>${escapeHtml_(cfg.tituloRoteiro)}</strong></p>
      <p>Este servidor Apps Script está ativo e vinculado à planilha <code>${escapeHtml_(ss.getName())}</code>.</p>
      ${emailAuto ? `<p>Conta detectada: <code>${escapeHtml_(emailAuto)}</code></p>` : ""}
      <a class="btn" href="${linkPortal}" target="_top">▶️ Abrir Portal de Jogos</a>
    </div>
  </body>
  </html>`;

  return HtmlService.createHtmlOutput(html).setTitle("IFSC • LabFísica");
}

function doPost(e) {
  try {
    let raw = "";
    if (e && e.parameter && e.parameter.payloadJson) {
      raw = e.parameter.payloadJson;
    } else if (e && e.postData && typeof e.postData.contents === "string") {
      const body = e.postData.contents.trim();
      if (body.startsWith("{")) {
        const obj = JSON.parse(body);
        raw = (obj && typeof obj.payloadJson === "string") ? obj.payloadJson : body;
      } else {
        const m = body.match(/(?:^|&)payloadJson=([^&]*)/);
        if (m) raw = decodeURIComponent(m[1].replace(/\+/g, " "));
      }
    }
    if (!raw) throw new Error("Requisição vazia (payloadJson ausente).");

    const req = JSON.parse(raw);
    const acao = String(req.acao || "");
    const dados = req.dados || {};
    const auth = req.autenticador || "";

    const acoesPublicas = {
      obterConfigPublica: true,
      enviarCodigoEmail: true,
      validarCodigoEmail: true,
      loginGoogle: true,
      loginLivre: true
    };

    let sessao = null;
    if (!acoesPublicas[acao]) {
      sessao = validarAutenticador_(auth);
      if (!sessao) {
        return jsonResponse_({ status: "auth_error", message: "Sessão inválida ou expirada. Faça login novamente." });
      }
    }

    let resultado;
    switch (acao) {
      case "obterConfigPublica":
        resultado = acaoObterConfigPublica_();
        break;
      case "enviarCodigoEmail":
        resultado = acaoEnviarCodigoEmail_(dados);
        break;
      case "validarCodigoEmail":
        resultado = acaoValidarCodigoEmail_(dados);
        break;
      case "loginGoogle":
        resultado = acaoLoginGoogle_(dados);
        break;
      case "loginLivre":
        resultado = acaoLoginLivre_(dados);
        break;
      case "carregarSessao":
        resultado = acaoCarregarSessao_(sessao);
        break;
      case "registrarResultado":
        resultado = acaoRegistrarResultado_(sessao, dados);
        break;
      case "obterPodio":
        resultado = acaoObterPodio_(sessao);
        break;
      default:
        throw new Error("Ação desconhecida: " + acao);
    }

    return jsonResponse_({ status: "success", data: resultado });
  } catch (err) {
    return jsonResponse_({ status: "error", message: err.message || String(err) });
  }
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ============================================================================
// LEITURA DA PLANILHA E CONFIGURAÇÕES
// ============================================================================
function getPlanilha_() {
  const ativa = SpreadsheetApp.getActiveSpreadsheet();
  if (ativa) return ativa;
  return SpreadsheetApp.openById(ID_PLANILHA_FALLBACK);
}

function lerConfiguracoes_(ss) {
  const aba = ss.getSheetByName(ABA_BANCO);
  if (!aba) throw new Error('Aba "' + ABA_BANCO + '" não encontrada na planilha.');

  const vals = aba.getRange("A1:B12").getDisplayValues();
  const map = {};
  vals.forEach(r => {
    const k = String(r[0] || "").trim().toUpperCase();
    if (k) map[k] = String(r[1] || "").trim();
  });

  const emailsProf = String(map.EMAILS_PROFESSOR || "")
    .split(/[,;\s]+/)
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);

  const roteiroNums = String(map.ROTEIRO_ATIVO || "1|2|3")
    .split(/[|,;\s]+/)
    .map(s => parseInt(s, 10))
    .filter(n => !isNaN(n) && n > 0);

  return {
    roteiroRaw: map.ROTEIRO_ATIVO || "",
    roteiroNums,
    tituloRoteiro: map.TITULO_ROTEIRO || "LabFísica IFSC",
    aberturaStr: map.ABERTURA || "",
    fechamentoStr: map.FECHAMENTO || "",
    aberturaDate: parseDataBrasilia_(map.ABERTURA),
    fechamentoDate: parseDataBrasilia_(map.FECHAMENTO),
    ordemSequencial: String(map.ORDEM_SEQUENCIAL || "NAO").toUpperCase() === "SIM",
    modoLogin: String(map.MODO_LOGIN || "EMAIL_CODIGO").toUpperCase(),
    dominioExigido: String(map.DOMINIO_EXIGIDO || "").trim().toLowerCase(),
    googleClientId: String(map.GOOGLE_CLIENT_ID || "").trim(),
    emailsProfessor: emailsProf,
    exibirPodioAlunos: String(map.EXIBIR_PODIO_ALUNOS || "SIM").toUpperCase() !== "NAO"
  };
}

function parseDataBrasilia_(str) {
  const s = String(str || "").trim();
  if (!s) return null;
  // Aceita "YYYY-MM-DD HH:MM" ou "DD/MM/YYYY HH:MM" (mesmo com prefixos "De: " / "Até: ")
  let m = s.match(/(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) {
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
  }
  m = s.match(/(\d{2})\/(\d{2})\/(\d{4})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) {
    return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
  }
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function avaliarJanela_(cfg) {
  const agora = new Date();
  let status = "ABERTO";
  if (cfg.aberturaDate && agora < cfg.aberturaDate) status = "ANTES";
  else if (cfg.fechamentoDate && agora > cfg.fechamentoDate) status = "ENCERRADO";

  return {
    status,
    abertura: cfg.aberturaStr,
    fechamento: cfg.fechamentoStr,
    agoraIso: agora.toISOString()
  };
}

function lerBancoJogos_(ss, roteiroNums) {
  const aba = ss.getSheetByName(ABA_BANCO);
  const lastRow = aba.getLastRow();
  if (lastRow < 14) return [];

  const rows = aba.getRange(14, 1, lastRow - 13, 3).getValues();
  const byNum = {};
  rows.forEach(r => {
    const num = parseInt(r[0], 10);
    const header = String(r[1] || "").trim();
    const code = String(r[2] || "").trim();
    if (!isNaN(num) && header && code) {
      byNum[num] = { num, header, code };
    }
  });

  const lista = [];
  roteiroNums.forEach((n, idx) => {
    if (byNum[n]) {
      lista.push({
        seqIndex: idx + 1,
        num: byNum[n].num,
        header: byNum[n].header,
        code: byNum[n].code
      });
    }
  });
  return lista;
}

// ============================================================================
// AUTENTICAÇÃO (PIN POR E-MAIL / GOOGLE OAUTH / LIVRE)
// ============================================================================
function getChaveSessao_() {
  const props = PropertiesService.getScriptProperties();
  let key = props.getProperty("LABFISICA_SECRET_KEY");
  if (!key) {
    key = Utilities.getUuid() + "-" + Utilities.getUuid();
    props.setProperty("LABFISICA_SECRET_KEY", key);
  }
  return key;
}

function gerarAutenticador_(email, nome, turma) {
  const expira = new Date(Date.now() + DIAS_VALIDADE_SESSAO * 24 * 60 * 60 * 1000).toISOString();
  const payload = JSON.stringify({ e: email.toLowerCase(), n: nome || "", t: turma || "", x: expira });
  const sigBytes = Utilities.computeHmacSha256Signature(payload, getChaveSessao_());
  const sig = Utilities.base64EncodeWebSafe(sigBytes);
  const p64 = Utilities.base64EncodeWebSafe(Utilities.newBlob(payload).getBytes());
  return p64 + "." + sig;
}

function validarAutenticador_(token) {
  if (!token || typeof token !== "string" || token.indexOf(".") === -1) return null;
  try {
    const parts = token.split(".");
    const payload = Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString();
    const expected = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(payload, getChaveSessao_()));
    if (parts[1] !== expected) return null;
    const obj = JSON.parse(payload);
    if (!obj.e || new Date(obj.x) <= new Date()) return null;
    return { email: String(obj.e).toLowerCase(), nome: obj.n || "", turma: obj.t || "" };
  } catch (e) {
    return null;
  }
}

function validarEmailPermitido_(email, cfg) {
  const limpo = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpo)) {
    throw new Error("Digite um endereço de e-mail válido.");
  }
  const ehProf = cfg.emailsProfessor.indexOf(limpo) !== -1;
  if (!ehProf && cfg.dominioExigido && !limpo.endsWith(cfg.dominioExigido)) {
    throw new Error("Use seu e-mail institucional terminado em @" + cfg.dominioExigido.replace(/^@/, "") + ".");
  }
  return { email: limpo, ehProfessor: ehProf };
}

function acaoObterConfigPublica_() {
  const ss = getPlanilha_();
  const cfg = lerConfiguracoes_(ss);
  return {
    tituloRoteiro: cfg.tituloRoteiro,
    modoLogin: cfg.modoLogin,
    dominioExigido: cfg.dominioExigido,
    googleClientId: cfg.googleClientId,
    janela: avaliarJanela_(cfg)
  };
}

function acaoEnviarCodigoEmail_(dados) {
  const ss = getPlanilha_();
  const cfg = lerConfiguracoes_(ss);
  if (cfg.modoLogin === "GOOGLE_OAUTH") {
    throw new Error("Este roteiro aceita apenas login com botão Google.");
  }
  const info = validarEmailPermitido_(dados.email, cfg);
  const nome = String(dados.nome || "").trim();
  if (!nome) throw new Error("Informe seu nome completo.");

  const codigo = String(Math.floor(100000 + Math.random() * 900000));
  CacheService.getScriptCache().put("PIN_" + info.email, codigo, 600); // 10 minutos

  MailApp.sendEmail({
    to: info.email,
    subject: "Código de acesso LabFísica IFSC: " + codigo,
    htmlBody: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:480px;margin:0 auto;border:1px solid #d5e2d8;border-top:5px solid #2F9E41;border-radius:12px;padding:24px;">
        <h2 style="color:#144D1E;margin-top:0;">⚗️ IFSC • LabFísica</h2>
        <p>Olá, <strong>${escapeHtml_(nome)}</strong>!</p>
        <p>Use o código abaixo para entrar em <strong>${escapeHtml_(cfg.tituloRoteiro)}</strong>:</p>
        <div style="font-size:32px;font-weight:800;letter-spacing:8px;text-align:center;background:#E8F5EB;color:#144D1E;padding:14px;border-radius:10px;margin:18px 0;">
          ${codigo}
        </div>
        <p style="font-size:12px;color:#52685B;">Este código expira em 10 minutos. Se você não solicitou, ignore este e-mail.</p>
      </div>
    `
  });

  return { enviado: true, email: info.email };
}

function acaoValidarCodigoEmail_(dados) {
  const ss = getPlanilha_();
  const cfg = lerConfiguracoes_(ss);
  const info = validarEmailPermitido_(dados.email, cfg);
  const codigo = String(dados.codigo || "").trim();
  const esperado = CacheService.getScriptCache().get("PIN_" + info.email);

  if (!esperado || codigo !== esperado) {
    throw new Error("Código inválido ou expirado. Solicite um novo código.");
  }
  CacheService.getScriptCache().remove("PIN_" + info.email);

  const nome = String(dados.nome || "").trim() || info.email.split("@")[0];
  const turma = String(dados.turma || "").trim();
  const auth = gerarAutenticador_(info.email, nome, turma);
  const sessao = { email: info.email, nome, turma };
  const carga = acaoCarregarSessao_(sessao);
  carga.autenticador = auth;
  return carga;
}

function acaoLoginGoogle_(dados) {
  const ss = getPlanilha_();
  const cfg = lerConfiguracoes_(ss);
  const idToken = String(dados.idToken || "").trim();
  if (!idToken || !cfg.googleClientId) {
    throw new Error("Login Google não está configurado nesta planilha.");
  }
  const resp = UrlFetchApp.fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(idToken), {
    muteHttpExceptions: true
  });
  if (resp.getResponseCode() !== 200) {
    throw new Error("Token do Google inválido ou expirado.");
  }
  const infoToken = JSON.parse(resp.getContentText());
  const audOk = infoToken.aud === cfg.googleClientId;
  const issOk = infoToken.iss === "https://accounts.google.com" || infoToken.iss === "accounts.google.com";
  if (!audOk || !issOk || !infoToken.email) {
    throw new Error("Falha na verificação da conta Google.");
  }
  const info = validarEmailPermitido_(infoToken.email, cfg);
  const nome = String(dados.nome || infoToken.name || info.email.split("@")[0]).trim();
  const turma = String(dados.turma || "").trim();
  const auth = gerarAutenticador_(info.email, nome, turma);
  const sessao = { email: info.email, nome, turma };
  const carga = acaoCarregarSessao_(sessao);
  carga.autenticador = auth;
  return carga;
}

function acaoLoginLivre_(dados) {
  const ss = getPlanilha_();
  const cfg = lerConfiguracoes_(ss);
  if (cfg.modoLogin !== "LIVRE") {
    throw new Error("O login livre não está habilitado pelo professor.");
  }
  const info = validarEmailPermitido_(dados.email, cfg);
  const nome = String(dados.nome || "").trim();
  if (!nome) throw new Error("Informe seu nome completo.");
  const turma = String(dados.turma || "").trim();
  const auth = gerarAutenticador_(info.email, nome, turma);
  const sessao = { email: info.email, nome, turma };
  const carga = acaoCarregarSessao_(sessao);
  carga.autenticador = auth;
  return carga;
}

// ============================================================================
// CARREGAMENTO DA SESSÃO, RESULTADOS E PÓDIO
// ============================================================================
function acaoCarregarSessao_(sessao) {
  const ss = getPlanilha_();
  const cfg = lerConfiguracoes_(ss);
  const ehProfessor = cfg.emailsProfessor.indexOf(sessao.email) !== -1;
  const janela = avaliarJanela_(cfg);

  // Carrega os jogos do roteiro ativo (se ainda não abriu e não for professor, não envia os códigos)
  const podeVerJogos = ehProfessor || janela.status !== "ANTES";
  const jogos = podeVerJogos ? lerBancoJogos_(ss, cfg.roteiroNums) : [];
  const notasOficiais = lerNotasOficiaisAluno_(ss, sessao.email, cfg);
  const podio = (ehProfessor || cfg.exibirPodioAlunos) ? calcularPodio_(ss, cfg) : [];

  return {
    usuario: {
      email: sessao.email,
      nome: sessao.nome,
      turma: sessao.turma,
      ehProfessor
    },
    config: {
      tituloRoteiro: cfg.tituloRoteiro,
      ordemSequencial: cfg.ordemSequencial,
      exibirPodioAlunos: cfg.exibirPodioAlunos,
      roteiroRaw: cfg.roteiroRaw
    },
    janela,
    jogos,
    notasOficiais,
    podio
  };
}

function lerNotasOficiaisAluno_(ss, email, cfg) {
  const aba = ss.getSheetByName(ABA_RESULTADOS);
  const out = {};
  if (!aba || aba.getLastRow() < 2) return out;

  const rows = aba.getRange(2, 1, aba.getLastRow() - 1, 16).getValues();
  rows.forEach(r => {
    const iso = String(r[1] || "");
    const rowEmail = String(r[3] || "").trim().toLowerCase();
    const numJogo = parseInt(r[6], 10);
    const tipo = String(r[8] || "").trim();
    if (rowEmail !== email || tipo !== "OFICIAL_1A" || isNaN(numJogo)) return;
    if (!estaNoIntervalo_(iso, cfg)) return;

    if (!out[numJogo]) {
      out[numJogo] = {
        completed: true,
        score: Number(r[9]) || 0,
        maxScore: Number(r[10]) || 100,
        percent: Number(r[11]) || 0,
        stars: Number(r[12]) || 1,
        usedHint: String(r[13] || "").toUpperCase() === "SIM",
        timeSec: Number(r[14]) || 0,
        details: String(r[15] || ""),
        completedAt: String(r[0] || "")
      };
    }
  });
  return out;
}

function estaNoIntervalo_(isoStr, cfg) {
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return true;
  if (cfg.aberturaDate && d < cfg.aberturaDate) return false;
  if (cfg.fechamentoDate && d > cfg.fechamentoDate) return false;
  return true;
}

function acaoRegistrarResultado_(sessao, dados) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = getPlanilha_();
    const cfg = lerConfiguracoes_(ss);
    const janela = avaliarJanela_(cfg);
    const ehProfessor = cfg.emailsProfessor.indexOf(sessao.email) !== -1;

    const numJogo = parseInt(dados.numJogo, 10);
    const tituloJogo = String(dados.tituloJogo || ("Jogo " + numJogo));
    const maxScore = Math.max(10, Number(dados.maxScore) || 100);
    const percent = Math.max(0, Math.min(100, Math.round(Number(dados.percent) || 0)));
    const score = Math.round((percent / 100) * maxScore);
    const stars = Math.max(1, Math.min(3, Number(dados.stars) || 1));
    const usedHint = Boolean(dados.usedHint);
    const timeSec = Math.max(1, Math.round(Number(dados.timeSec) || 1));
    const details = String(dados.details || "").slice(0, 200);
    const nomeFinal = String(dados.nome || sessao.nome || sessao.email.split("@")[0]).trim();
    const turmaFinal = String(dados.turma || sessao.turma || "").trim();

    const notasAnteriores = lerNotasOficiaisAluno_(ss, sessao.email, cfg);
    const jaTemOficial = Boolean(notasAnteriores[numJogo]);

    // Somente a 1ª conclusão dentro do prazo aberto vira OFICIAL_1A
    const podeRegistrarOficial = !jaTemOficial && (janela.status === "ABERTO" || ehProfessor);
    const tipoTentativa = podeRegistrarOficial ? "OFICIAL_1A" : "TREINO";

    const agora = new Date();
    const dataFmt = Utilities.formatDate(agora, Session.getScriptTimeZone() || "America/Sao_Paulo", "dd/MM/yyyy HH:mm:ss");
    const abaRes = ss.getSheetByName(ABA_RESULTADOS);
    abaRes.appendRow([
      dataFmt,
      agora.toISOString(),
      cfg.tituloRoteiro,
      sessao.email,
      nomeFinal,
      turmaFinal,
      numJogo,
      tituloJogo,
      tipoTentativa,
      score,
      maxScore,
      percent,
      stars,
      usedHint ? "SIM" : "NAO",
      timeSec,
      details
    ]);

    const podio = atualizarAbaPodio_(ss, cfg);
    const oficialRegistro = podeRegistrarOficial
      ? { completed: true, score, maxScore, percent, stars, usedHint, timeSec, details, completedAt: dataFmt }
      : notasAnteriores[numJogo] || null;

    return {
      tipoTentativa,
      score,
      maxScore,
      percent,
      stars,
      oficialRegistro,
      podio: (ehProfessor || cfg.exibirPodioAlunos) ? podio : []
    };
  } finally {
    lock.releaseLock();
  }
}

function calcularPodio_(ss, cfg) {
  const aba = ss.getSheetByName(ABA_RESULTADOS);
  if (!aba || aba.getLastRow() < 2) return [];

  const jogosAtivosSet = {};
  cfg.roteiroNums.forEach(n => { jogosAtivosSet[n] = true; });

  const rows = aba.getRange(2, 1, aba.getLastRow() - 1, 16).getValues();
  const porAluno = {};

  rows.forEach(r => {
    const dataFmt = String(r[0] || "");
    const iso = String(r[1] || "");
    const email = String(r[3] || "").trim().toLowerCase();
    const nome = String(r[4] || "").trim();
    const turma = String(r[5] || "").trim();
    const numJogo = parseInt(r[6], 10);
    const tipo = String(r[8] || "").trim();
    if (!email || tipo !== "OFICIAL_1A" || isNaN(numJogo)) return;
    if (!jogosAtivosSet[numJogo]) return;
    if (!estaNoIntervalo_(iso, cfg)) return;

    if (!porAluno[email]) {
      porAluno[email] = {
        email, nome: nome || email.split("@")[0], turma,
        pontos: 0, estrelas: 0, dicas: 0, tempoTotal: 0,
        jogosMap: {}, ultimaJogada: dataFmt
      };
    }
    const st = porAluno[email];
    // Garante no máximo 1 contagem oficial por jogo por aluno
    if (st.jogosMap[numJogo]) return;
    st.jogosMap[numJogo] = true;

    if (nome) st.nome = nome;
    if (turma) st.turma = turma;
    st.pontos += Number(r[9]) || 0;
    st.estrelas += Number(r[12]) || 0;
    if (String(r[13] || "").toUpperCase() === "SIM") st.dicas += 1;
    st.tempoTotal += Number(r[14]) || 0;
    st.ultimaJogada = dataFmt;
  });

  const lista = Object.keys(porAluno).map(k => {
    const s = porAluno[k];
    return {
      nome: s.nome,
      email: s.email,
      turma: s.turma,
      pontos: s.pontos,
      jogosConcluidos: Object.keys(s.jogosMap).length,
      estrelas: s.estrelas,
      dicas: s.dicas,
      tempoTotal: s.tempoTotal,
      ultimaJogada: s.ultimaJogada
    };
  });

  // Ordenação do Pódio: 1) Maior Pontuação → 2) Menos Dicas → 3) Menor Tempo
  lista.sort((a, b) => {
    if (b.pontos !== a.pontos) return b.pontos - a.pontos;
    if (a.dicas !== b.dicas) return a.dicas - b.dicas;
    return a.tempoTotal - b.tempoTotal;
  });

  return lista.map((item, idx) => {
    item.posicao = idx + 1;
    return item;
  });
}

function atualizarAbaPodio_(ss, cfg) {
  const podio = calcularPodio_(ss, cfg);
  const aba = ss.getSheetByName(ABA_PODIO);
  if (!aba) return podio;

  const lastRow = aba.getLastRow();
  if (lastRow >= 4) {
    aba.getRange(4, 1, lastRow - 3, 10).clearContent();
  }
  const intervaloTxt = (cfg.aberturaStr || "Início") + " até " + (cfg.fechamentoStr || "Sem limite");
  aba.getRange("A2").setValue(
    "Roteiro: " + cfg.tituloRoteiro + " | Jogos: " + cfg.roteiroRaw + " | Intervalo: " + intervaloTxt +
    " | Atualizado em: " + Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "America/Sao_Paulo", "dd/MM/yyyy HH:mm:ss")
  );

  if (podio.length > 0) {
    const medalhas = ["🥇 1º", "🥈 2º", "🥉 3º"];
    const rows = podio.map((p, i) => [
      medalhas[i] || ((i + 1) + "º"),
      p.nome,
      p.email,
      p.turma,
      p.pontos,
      p.jogosConcluidos,
      p.estrelas,
      p.dicas,
      p.tempoTotal,
      p.ultimaJogada
    ]);
    aba.getRange(4, 1, rows.length, 10).setValues(rows);
  }
  return podio;
}

function acaoObterPodio_(sessao) {
  const ss = getPlanilha_();
  const cfg = lerConfiguracoes_(ss);
  const ehProfessor = cfg.emailsProfessor.indexOf(sessao.email) !== -1;
  if (!ehProfessor && !cfg.exibirPodioAlunos) {
    return { permitido: false, podio: [] };
  }
  return { permitido: true, podio: calcularPodio_(ss, cfg), janela: avaliarJanela_(cfg) };
}

function escapeHtml_(s) {
  return String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
