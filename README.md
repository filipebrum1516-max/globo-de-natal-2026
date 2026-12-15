# Globo de neve · Natal 2026

Um site de Natal para quem fez parte do meu 2026. Ao entrar, uma névoa de neve cobre a tela e a trilha começa. A névoa se abre e aparece um globo de neve. A pessoa digita o nome, sacode o globo (no botão ou balançando o celular) e uma lembrança cai lá dentro.

## O que tem

- **Entrada com névoa de neve** e música desde o primeiro toque.
- **Globo de neve realista**: vidro com reflexos, base de madeira com aro de latão, plaquinha gravada e uma vila com casa iluminada. A neve gira quando você sacode.
- **Trilha sonora** tocada pelo próprio navegador, sem arquivos de áudio: *Noite Feliz* e *Jingle Bells* (ambas de domínio público) e *Valsa do globo* (original). Tem botão de pausar e de próxima música.
- **Mensagem personalizada**: quem está na lista recebe a própria mensagem. Quem não está recebe uma lembrança sorteada.
- **Árvore "Quem fez meu 2026"**: cada enfeite é uma pessoa.
- **Recados com painel só seu**: a pessoa deixa uma mensagem e você lê todas em `painel.html`, com e-mail e senha.

## Personalizar

Edite só o **`mensagens.js`**: seu nome (`autor`), as pessoas com a mensagem de cada uma e as frases sorteadas.

## Ligar o painel de recados (grátis, uns 5 minutos)

Os recados ficam guardados no [Supabase](https://supabase.com), um banco de dados com plano gratuito.

1. Crie uma conta no Supabase e um projeto novo (qualquer nome e região).
2. No projeto, abra **SQL Editor › New query**, cole o conteúdo de `supabase.sql` e clique em **Run**.
3. Em **Authentication › Users › Add user › Create new user**, crie **o seu** usuário com e-mail e senha. É com eles que você entra no painel.
4. Em **Authentication › Sign In / Providers**, **desligue "Allow new users to sign up"**. Assim ninguém mais consegue criar conta e ler os recados.
5. Em **Project Settings › API**, copie a **Project URL** e a chave **anon public** para `supabaseUrl` e `supabaseChave` no `mensagens.js`.

Pronto: abra `https://SEU-USUARIO.github.io/globo-de-natal-2026/painel.html` e entre com seu e-mail e senha. Os visitantes conseguem **deixar** recados, mas só você consegue **ler** e **apagar**.

Enquanto o Supabase não estiver configurado, o recado é enviado pelo WhatsApp (se você colocar seu número em `whatsapp`) ou copiado para a pessoa te mandar.

## Publicar com GitHub Pages

**Settings › Pages › Deploy from a branch**, branch `main`, pasta `/ (root)`. O site fica em `https://SEU-USUARIO.github.io/globo-de-natal-2026/`.

## Sobre a música começar sozinha

Os navegadores não deixam um site tocar som antes de a pessoa tocar na tela. Por isso a entrada tem a névoa com o botão **Entrar com música**: o primeiro toque já começa a trilha. Em navegadores que permitem tocar sozinho (por exemplo, quando a pessoa já visitou o site), a música começa direto na névoa.
