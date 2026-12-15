// =============================================================
//  EDITE AQUI: tudo que aparece no site sai deste arquivo.
// =============================================================

window.CONFIG = {
  // Seu nome (aparece na assinatura das mensagens). Ex.: "Rafa"
  autor: "",

  // Seu WhatsApp com DDI + DDD, só números (ex.: "5569999998888").
  // Quando alguém deixar uma mensagem pra você, ela abre pronta no WhatsApp.
  // Deixe vazio ("") para a mensagem ser só copiada.
  whatsapp: "",

  ano: 2026,

  // Onde os recados ficam guardados para você ler no painel (painel.html).
  // Veja no README como criar (grátis, 5 minutos). Os dois valores ficam em
  // Supabase › Project Settings › API. A chave "anon" pode ficar pública.
  supabaseUrl: "",
  supabaseChave: "",
};

// Pessoas que fizeram parte do seu ano.
// Quando a pessoa digita o nome dela no globo, recebe a mensagem dela.
// "apelidos" ajuda a reconhecer outras formas do nome.
// "mes" é o mês da lembrança (1 = janeiro ... 12 = dezembro).
window.PESSOAS = [
  { nome: "Ana", apelidos: ["aninha"], mes: 3,
    mensagem: "Obrigado por aparecer nos dias em que eu nem sabia que precisava. Você fez meu 2026 mais leve." },
  { nome: "Lucas", apelidos: ["luquinhas", "lu"], mes: 7,
    mensagem: "Aquela viagem de julho virou a melhor lembrança do ano. Bora repetir em 2027?" },
  { nome: "Júlia", apelidos: ["ju", "julia"], mes: 5,
    mensagem: "Você me ouviu sem pressa quando tudo estava acelerado. Isso vale mais do que qualquer presente." },
];

// Mensagens gerais: sorteadas para quem não está na lista (ou não digitou o nome).
window.MENSAGENS = [
  { mes: 1,  texto: "Você chegou no começo do ano e ficou. Obrigado por ser constância quando tudo mudava." },
  { mes: 2,  texto: "Teve dia que uma mensagem sua salvou meu humor inteiro. Só queria que você soubesse." },
  { mes: 4,  texto: "Rir com você foi um dos melhores remédios de 2026." },
  { mes: 6,  texto: "Obrigado pelas conversas que começaram bobas e terminaram profundas." },
  { mes: 8,  texto: "Você acreditou em mim num dia em que eu não acreditava. Isso mudou o resto do ano." },
  { mes: 9,  texto: "Se 2026 fosse um filme, você estaria nas cenas favoritas." },
  { mes: 10, texto: "Obrigado por cada convite, cada café e cada \"e aí, tudo bem?\" sincero." },
  { mes: 11, texto: "A gente nem precisou se ver todo dia pra você ser importante todo dia." },
  { mes: 12, texto: "Que o seu Natal seja tão bom quanto foi ter você por perto neste ano." },
  { mes: 5,  texto: "Você me ensinou, sem querer, a pegar mais leve comigo mesmo." },
  { mes: 3,  texto: "Algumas pessoas fazem o ano ficar bonito só de estarem nele. Você é uma delas." },
  { mes: 7,  texto: "Obrigado pela paciência, pelas risadas e pelos áudios de 4 minutos." },
];
