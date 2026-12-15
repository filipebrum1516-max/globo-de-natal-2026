// =============================================================
//  EDITE AQUI
// =============================================================

window.CONFIG = {
  // Seu nome: assina a mensagem de carinho do globo de boas-vindas. Ex.: "Filipe"
  autor: "Filipe",
  ano: 2026,

  // Conexão com o Supabase (onde ficam contas, árvores e enfeites).
  // Supabase › Project Settings › API: "Project URL" e a chave "anon public"
  // (essa chave pode ficar pública; quem protege os dados são as regras do supabase.sql).
  supabaseUrl: "https://qwbkdlghinxyfxaucgpt.supabase.co",
  supabaseChave: "sb_publishable_RZs9IaSIYtloHQk73RcUSA_fOjVjC-E",

  // Mude para true depois de ligar o Google em Supabase › Authentication › Sign In / Providers.
  google: false,
};

// Globo de boas-vindas: quem digitar um destes nomes recebe a mensagem dele.
window.PESSOAS = [
  { nome: "Ana", apelidos: ["aninha"],
    mensagem: "Obrigado por aparecer nos dias em que eu nem sabia que precisava. Você fez meu 2026 mais leve." },
  { nome: "Lucas", apelidos: ["luquinhas", "lu"],
    mensagem: "Aquela viagem de julho virou a melhor lembrança do ano. Bora repetir em 2027?" },
];

// Para todo mundo que não está na lista acima: uma destas é sorteada.
window.MENSAGENS = [
  { texto: "Que bom que você chegou aqui. Obrigado por fazer parte do meu 2026, do jeitinho que foi." },
  { texto: "Teve dia que uma mensagem sua salvou meu humor inteiro. Só queria que você soubesse." },
  { texto: "Rir com você foi um dos melhores remédios deste ano." },
  { texto: "Obrigado pelas conversas que começaram bobas e terminaram profundas." },
  { texto: "Você acreditou em mim num dia em que eu não acreditava. Isso mudou o resto do ano." },
  { texto: "Se 2026 fosse um filme, você estaria nas cenas favoritas." },
  { texto: "A gente nem precisou se ver todo dia pra você ser importante todo dia." },
  { texto: "Que o seu Natal seja tão bom quanto foi ter você por perto neste ano." },
  { texto: "Algumas pessoas fazem o ano ficar bonito só de estarem nele. Você é uma delas." },
];
