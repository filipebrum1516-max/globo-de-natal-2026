# Globo de neve · Natal 2026

Um site de Natal para quem fez parte do meu 2026. A pessoa digita o nome, sacode o globo (no botão ou balançando o celular) e uma lembrança cai lá dentro, com neve animada e uma trilha de caixinha de música.

## O que tem

- **Globo de neve** com neve caindo, que rodopia quando você sacode.
- **Mensagem personalizada**: quem está na lista recebe a própria mensagem. Quem não está recebe uma lembrança sorteada, sem repetir até acabarem.
- **Trilha sonora**: melodia original de caixinha de música, tocada pelo próprio navegador (não precisa de arquivo de áudio). Começa na primeira sacudida e tem botão para pausar.
- **Árvore "Quem fez meu 2026"**: cada enfeite é uma pessoa. Acende quando ela abre a lembrança dela.
- **Resposta opcional**: a pessoa escreve uma mensagem, escolhe a cor do enfeite e pendura na árvore. A mensagem abre pronta no seu WhatsApp (ou é copiada).

## Como personalizar

Edite só o arquivo **`mensagens.js`**:

1. Em `CONFIG`, coloque seu nome em `autor` e seu WhatsApp em `whatsapp` (só números, com 55 e DDD).
2. Em `PESSOAS`, coloque quem fez parte do seu ano, com a mensagem de cada um e o mês da lembrança.
3. Em `MENSAGENS`, ajuste as frases gerais sorteadas para os outros.

## Publicar com GitHub Pages

1. No repositório, vá em **Settings › Pages**.
2. Em *Source*, escolha **Deploy from a branch**, branch `main` e pasta `/ (root)`.
3. Salve. Em alguns minutos o site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

## Observações

- Site estático: HTML, CSS e JavaScript puros, sem build.
- As respostas ficam guardadas só no aparelho de quem escreveu. Por isso elas também são enviadas pelo WhatsApp: é assim que chegam até você.
- Para sacudir balançando o celular no iPhone, o Safari pede permissão de movimento na primeira vez.
