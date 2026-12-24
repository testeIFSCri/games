# ⚗️ IFSC • LabFísica — Plataforma Gratuita de Jogos Didáticos

Plataforma web estática + **Google Sheets** + **Google Apps Script (GAS)** para aplicar atividades interativas sequenciais com:
- **Banco de jogos direto na planilha** (cada jogo em 1 linha com cabeçalho `(G~...~G)` e código JS).
- **Painel de controle na planilha** (`ROTEIRO_ATIVO`, `ABERTURA`, `FECHAMENTO`, `ORDEM_SEQUENCIAL`, `MODO_LOGIN`, `DOMINIO_EXIGIDO`).
- **Trava diagnóstica na 1ª tentativa oficial** (refazer vira *Modo Treino* e nunca sobrescreve a nota oficial do pódio).
- **Valores sorteados individualmente** a cada abertura para evitar cópia entre alunos.
- **Pódio automático** na planilha (`Podio`) e ao vivo no site dentro do intervalo configurado.
- **Login sem complicação** (código PIN enviado por e-mail via GAS — **zero configuração no Google Cloud** — além de suporte opcional a Botão Google OAuth e Modo Livre).

---

## 🚀 Como ativar (3 passos simples — 100% gratuito)

Qualquer professor pode usar sem precisar sequer de conta no GitHub!

### Passo 1: Copiar / Abrir a Planilha
Abra a planilha modelo no Google Sheets (ou faça uma cópia em *Arquivo → Fazer uma cópia*):
- **Aba `BancoJogos`**: linhas `2–11` controlam o roteiro ativo (ex: `1|2|3|8`), datas de abertura/fechamento, modo de login e e-mails de professores. A partir da linha `14` ficam os jogos cadastrados.
- **Aba `Resultados`**: registra automaticamente data/hora, e-mail, nome, turma, jogo, `OFICIAL_1A` ou `TREINO`, pontuação ponderada, estrelas, uso de dica e tempo.
- **Aba `Podio`**: ranking automático das pontuações oficiais dentro da janela `ABERTURA → FECHAMENTO`.

### Passo 2: Implantar o Apps Script (GAS)
1. Na planilha, clique em **Extensões → Apps Script**.
2. Apague o conteúdo inicial e cole todo o código de [`gas/Codigo.gs`](gas/Codigo.gs).
3. Salve (`Ctrl + S`) e clique em **Implantar → Nova implantação**.
4. Escolha o tipo **App da Web**:
   - **Executar como:** `Eu`
   - **Quem pode acessar:** `Qualquer pessoa`
5. Autorize as permissões (Planilhas e envio de e-mail para o código PIN) e copie a **URL do App da Web** (termina em `/exec`).

### Passo 3: Conectar o site à planilha
Escolha uma das duas opções:
- **Opção A (Mais fácil — para qualquer professor, sem GitHub):** basta compartilhar o link:
  ```
  https://testeifscri.github.io/games/?gas=COLE_SUA_URL_DO_GAS_AQUI
  ```
- **Opção B (Fixo no seu repositório):** cole a URL em `URL_GAS` no arquivo [`config.js`](config.js) e faça commit. Assim o link limpo `https://testeifscri.github.io/games/` já abre direto na sua planilha!

---

## 📝 Formato do Cabeçalho de Cada Jogo na Planilha

Na aba `BancoJogos`, coluna **B**, cada jogo segue o padrão:
```text
(G~Disciplina~Assunto~Dificuldade~Nível Acadêmico~Duração(min)~Pontuação Sugerida~Título~Descrição~Ícone~ID~G)
```
Exemplo:
```text
(G~F2~Hidrostática - Densidade~Média~Médio~5~60~O Ovo Equilibrista~Calcule a massa de sal para equilibrar o ovo em pé.~🥚~hidro-ovo~G)
```
A pontuação sugerida (múltiplos de 10, até 100 para os mais difíceis) pondera automaticamente a nota obtida pelo aluno no pódio.
