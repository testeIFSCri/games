/* LabFísica IFSC — Agregador e ordenador curricular dos 88 jogos padrão (Aulas 1B1 a 3F3) */
(function () {
  const raw = []
    .concat(window.LABFISICA_BANK_F1 || [])
    .concat(window.LABFISICA_BANK_FLUIDOS_TERMO1 || [])
    .concat(window.LABFISICA_BANK_F2 || [])
    .concat(window.LABFISICA_BANK_F3 || [])
    .concat(window.LABFISICA_BANK_F1_EXTRA || [])
    .concat(window.LABFISICA_BANK_F2_EXTRA || [])
    .concat(window.LABFISICA_BANK_F3_EXTRA || []);

  const getLessonCode = (g) => {
    const parts = String(g.header || '').split('~');
    return (parts[2] || '').trim().slice(0, 3).toUpperCase();
  };

  const indexed = raw.map((g, idx) => ({ g, idx, key: getLessonCode(g) }));
  indexed.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : a.idx - b.idx));

  window.LABFISICA_DEFAULT_GAMES = indexed.map((item, i) => ({
    num: i + 1,
    header: item.g.header,
    code: item.g.code
  }));
})();
