# Árvores de Natal · rede social de 2026

Cada pessoa cria uma conta, planta quantas árvores quiser (família, amigos, trabalho…) e manda o link. Quem abre o link entra com a própria conta e pendura um enfeite com uma mensagem, escolhendo a forma, a cor e o galho. **Todo mundo vê os enfeites e quem pendurou, mas só o dono da árvore lê as mensagens.**

Na entrada tem uma névoa de neve com trilha sonora e um globo de neve com uma mensagem de carinho do autor do site para quem chega.

## Arquivos

| Arquivo | O que é |
| --- | --- |
| `index.html`, `style.css`, `app.js` | O site |
| `musica.js` | Trilha tocada pelo navegador: Noite Feliz, Jingle Bells (domínio público) e uma valsa original |
| `mensagens.js` | **Edite aqui**: seu nome, as mensagens do globo e a conexão com o Supabase |
| `supabase.sql` | Tabelas e regras de segurança do banco |
| `supabase-lib.js` | Biblioteca oficial do Supabase (supabase-js 2.119.2, licença MIT) |

## Banco de dados (Supabase)

O projeto `arvores-de-natal` já está criado e o `supabase.sql` já foi rodado. Se um dia precisar recriar:

1. Crie um projeto no Supabase e rode o `supabase.sql` em **SQL Editor**.
2. Em **Authentication › URL Configuration**, coloque o endereço do site em *Site URL* e em *Redirect URLs* (com `/**` no final).
3. Copie a *Project URL* e a *publishable key* (Project Settings › API Keys) para o `mensagens.js`.

### Ligar o login com Google

1. No Google Cloud Console, crie credenciais **OAuth client ID** (tipo *Web application*) com a URL de callback que o Supabase mostra em **Authentication › Sign In / Providers › Google**.
2. Cole o Client ID e o Client Secret no Supabase e ative o Google.
3. No `mensagens.js`, mude `google: false` para `google: true`.

### E-mails

O Supabase gratuito envia poucos e-mails por hora (confirmação de conta e link mágico). Para muita gente entrando ao mesmo tempo, configure um SMTP próprio em **Authentication › Emails**, ou desligue *Confirm email* em **Sign In / Providers › Email**.
