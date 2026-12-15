(() => {
  "use strict";

  const CFG = Object.assign({ autor: "", ano: 2026, supabaseUrl: "", supabaseChave: "", google: false }, window.CONFIG || {});
  const PESSOAS = window.PESSOAS || [];
  const GERAIS = window.MENSAGENS || [];
  const CORES = ["#d7263d", "#ffd36b", "#9fe0c2", "#ff8a5c", "#c9b8ff", "#7fb8ff"];
  const FORMAS = ["bola", "estrela", "sino", "bengala", "presente"];
  const TEMAS = {
    classica: { nome: "Clássica", c: ["#0f3a2d", "#1d6049", "#2f8062"], neve: "#eef4f2", fio: "#ffd36b" },
    nevada: { nome: "Nevada", c: ["#5f8c9b", "#8fb8c6", "#c4e2ec"], neve: "#ffffff", fio: "#bfe9ff" },
    dourada: { nome: "Dourada", c: ["#0e3326", "#1a5240", "#2a6b53"], neve: "#f3e4b5", fio: "#ffcf5a" },
    rosa: { nome: "Rosa", c: ["#a84f72", "#cf7598", "#f0a9c3"], neve: "#fff4f8", fio: "#fff1a8" },
  };
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const musica = window.Musica;
  const BASE = location.origin + location.pathname;

  const guarda = {
    ler(k, pad) { try { return JSON.parse(localStorage.getItem("arv26:" + k)) ?? pad; } catch { return pad; } },
    salvar(k, v) { try { localStorage.setItem("arv26:" + k, JSON.stringify(v)); } catch {} },
  };
  const sessao = {
    ler(k) { try { return sessionStorage.getItem("arv26:" + k); } catch { return null; } },
    salvar(k, v) { try { v == null ? sessionStorage.removeItem("arv26:" + k) : sessionStorage.setItem("arv26:" + k, v); } catch {} },
  };
  const norm = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  const capital = (s) => s.trim().replace(/\s+/g, " ").replace(/(^|\s)\S/g, (c) => c.toUpperCase());
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const primeiroNome = (n) => (n || "").trim().split(/\s+/)[0] || "";
  let avisoT;
  function avisar(txt) { const a = $("#aviso"); a.textContent = txt; a.classList.add("show"); clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove("show"), 3800); }

  // ================= Supabase =================
  const configurado = !!(CFG.supabaseUrl && CFG.supabaseChave && window.supabase);
  const sb = configurado ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseChave, { auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true } }) : null;
  let usuario = null, perfil = null;

  async function carregarPerfil() {
    perfil = null;
    if (!usuario) return;
    const { data } = await sb.from("perfis").select("id,nome").eq("id", usuario.id).maybeSingle();
    perfil = data || { id: usuario.id, nome: usuario.user_metadata?.nome || usuario.user_metadata?.full_name || (usuario.email || "").split("@")[0] };
  }
  function nomeMeu() { return perfil?.nome || "Você"; }

  // ================= fundo: luzes e neve =================
  {
    const cores = ["#ffbf6b", "#ff8a5c", "#ffd36b", "#d7263d", "#9fe0c2", "#ffe4a8"];
    $("#bokeh").innerHTML = Array.from({ length: 16 }, (_, i) => {
      const t = 30 + Math.random() * 110, c = cores[i % cores.length];
      return `<i style="left:${Math.random() * 100}%;top:${Math.random() * 70}%;width:${t}px;height:${t}px;margin:-${t / 2}px;background:radial-gradient(circle, ${c}99 0%, ${c}33 45%, transparent 70%);filter:blur(${2 + Math.random() * 6}px);animation-delay:${-Math.random() * 6}s;animation-duration:${4 + Math.random() * 5}s"></i>`;
    }).join("");
  }
  function criarNeve(canvas, qtd, { fundo = false } = {}) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, flocos = [], agito = 0, densidade = 1;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const novo = (q) => { const prof = Math.random(), r = fundo ? 0.8 + prof * 2.8 : 1 + prof * 2.6; return { x: Math.random() * w, y: q ? Math.random() * h : -10, r, prof, vy: 0.4, vx: 0, fase: Math.random() * 6.28, a: fundo ? 0.25 + prof * 0.6 : 0.55 + prof * 0.45 }; };
    function medir() { const r = canvas.getBoundingClientRect(); if (!r.width) return; w = r.width; h = r.height; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); if (!flocos.length) flocos = Array.from({ length: qtd }, () => novo(true)); }
    function passo(t) {
      if (w) {
        ctx.clearRect(0, 0, w, h);
        const vivos = Math.round(flocos.length * densidade);
        for (let i = 0; i < vivos; i++) {
          const f = flocos[i];
          if (agito > 0) { const dx = f.x - w / 2, dy = f.y - h / 2; f.vx += -dy * 0.002 * agito + (Math.random() - 0.5) * 0.6 * agito; f.vy += dx * 0.002 * agito - 0.35 * agito; }
          f.vx *= 0.96; f.vy = f.vy * 0.96 + (0.2 + f.r * 0.12) * 0.04 * (fundo ? 1.6 : 2);
          f.x += f.vx + Math.sin(t / 1400 + f.fase) * (0.2 + f.prof * 0.3); f.y += f.vy;
          if (f.y > h + 8) Object.assign(f, novo(false)); if (f.y < -40) f.y = h * Math.random();
          if (f.x < -10) f.x = w + 8; if (f.x > w + 10) f.x = -8;
          ctx.globalAlpha = f.a;
          if (f.r > 2.6 && fundo) { const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.6); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 1.6, 0, 6.283); ctx.fill(); }
          else { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill(); }
        }
        agito = Math.max(0, agito - 0.012);
      }
      if (!calmo) requestAnimationFrame(passo);
    }
    new ResizeObserver(medir).observe(canvas); medir(); requestAnimationFrame(passo);
    return { agitar() { agito = 1; for (const f of flocos) { f.vy -= 2 + Math.random() * 4; f.vx += (Math.random() - 0.5) * 6; } }, densidade(d) { densidade = d; } };
  }
  const neveFundo = criarNeve($("#neve"), innerWidth > 700 ? 260 : 150, { fundo: true });
  const neves = new Map($$(".globo").map((g) => [g, criarNeve($(".neve-globo", g), 80)]));

  // ================= música =================
  let mudo = guarda.ler("mudo", false);
  function desenharPlayer() {
    for (const p of $$(".player")) {
      p.classList.toggle("on", musica.ligado);
      p.innerHTML = `<button type="button" class="tocar" aria-label="${musica.ligado ? "Pausar" : "Tocar"} a trilha: ${esc(musica.nome)}"><span class="barras" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>${esc(musica.nome)}</span>${musica.ligado ? '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>'}</button><button type="button" class="prox" aria-label="Próxima música"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 5l10 7-10 7z"/><rect x="16" y="5" width="3" height="14" rx="1"/></svg></button>`;
    }
  }
  musica.aoMudar(desenharPlayer); desenharPlayer();
  document.addEventListener("click", async (e) => {
    if (e.target.closest(".player .tocar")) { if (musica.ligado) { musica.desligar(); mudo = true; } else mudo = !(await musica.ligar()); guarda.salvar("mudo", mudo); }
    else if (e.target.closest(".player .prox")) { await musica.proxima(); if (!musica.ligado) { mudo = !(await musica.ligar()); guarda.salvar("mudo", mudo); } }
  });

  // ================= entrada com névoa =================
  function abrirCortina(comSom) {
    const e = $("#entrada"); if (e.classList.contains("saindo")) return;
    if (comSom) { mudo = false; guarda.salvar("mudo", false); musica.ligar(); }
    e.classList.add("saindo"); document.body.classList.remove("entrando"); document.body.classList.add("abrindo");
    setTimeout(() => neves.get($("#globo1"))?.agitar(), 900);
    setTimeout(() => { e.hidden = true; document.body.classList.remove("abrindo"); neveFundo.densidade(0.4); }, 2700);
  }
  $("#entrar").addEventListener("click", () => abrirCortina(true));
  $("#entrar-mudo").addEventListener("click", () => { mudo = true; guarda.salvar("mudo", true); abrirCortina(false); });
  $("#entrada").addEventListener("pointerdown", (e) => { if (!e.target.closest("button")) abrirCortina(!mudo); });
  if (!mudo && musica.tentarSozinho()) { musica.ligar(); $("#entrar").lastChild.textContent = " Entrar"; }

  // ================= globo de boas-vindas (carinho do autor) =================
  let fase = sessao.ler("viuGlobo") ? "rede" : "globo";
  let telaGlobo = "inicio";
  function acharPessoa(nome) { const n = norm(nome); if (!n) return null; const p1 = n.split(" ")[0]; return PESSOAS.find((p) => [p.nome, ...(p.apelidos || [])].some((x) => norm(x) === n || norm(x) === p1)) || null; }
  let atual = null, bolsa = [];
  function escolher(nome) {
    const p = acharPessoa(nome), bonito = nome.trim() ? capital(nome) : "";
    if (p && !(atual && atual.pessoa === p)) return { pessoa: p, nome: p.nome, texto: p.mensagem };
    if (!bolsa.length) bolsa = GERAIS.map((_, i) => i).sort(() => Math.random() - 0.5);
    let i = bolsa.pop(); if (atual && atual.geral === i && bolsa.length) i = bolsa.pop();
    return { pessoa: p, geral: i, nome: bonito, texto: (GERAIS[i] || { texto: "Obrigado por fazer parte do meu ano." }).texto };
  }
  function mostrarMsg(m) {
    atual = m; const p1 = primeiroNome(m.nome);
    $("#t-msg").textContent = p1 ? `Para ${p1},` : "Para você,";
    $("#texto-msg").textContent = m.texto;
    $("#assinatura").textContent = CFG.autor ? `com carinho, ${CFG.autor}` : "com carinho";
    const placa = $("#placa-msg"); placa.textContent = p1 ? `Feliz Natal, ${p1}` : "Feliz Natal";
    placa.style.fontSize = placa.textContent.length > 13 ? Math.max(10, 17 * 13 / placa.textContent.length) + "px" : "";
    const b = $("#bilhete"); b.classList.remove("cai"); void b.offsetWidth; b.classList.add("cai");
  }
  let sacudindo = false;
  function sacudir(globo, depois) {
    if (sacudindo) return; sacudindo = true;
    if (!musica.ligado && !mudo) musica.ligar();
    if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
    globo.classList.remove("balancando"); void globo.offsetWidth; globo.classList.add("balancando");
    neves.get(globo)?.agitar();
    setTimeout(() => { sacudindo = false; depois(); }, calmo ? 200 : 1000);
  }
  $("#form-sacudir").addEventListener("submit", (e) => {
    e.preventDefault(); pedirMovimento();
    const nome = $("#nome").value; guarda.salvar("nome", nome);
    sacudir($("#globo1"), () => { mostrarMsg(escolher(nome)); telaGlobo = "mensagem"; render(); setTimeout(() => neves.get($("#globo2"))?.agitar(), 80); });
  });
  $("#de-novo").addEventListener("click", () => { $("#bilhete").style.opacity = 0; sacudir($("#globo2"), () => { $("#bilhete").style.opacity = ""; mostrarMsg(escolher($("#nome").value)); }); });
  $("#nome").value = guarda.ler("nome", "");
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-seguir]")) return;
    fase = "rede"; sessao.salvar("viuGlobo", "1");
    if (!location.hash || location.hash === "#") location.hash = usuario ? "#minhas" : "#explorar"; else render();
  });
  let pediu = false, ultimoMov = 0;
  async function pedirMovimento() {
    if (pediu) return; pediu = true;
    try {
      if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function" && (await DeviceMotionEvent.requestPermission()) !== "granted") return;
      addEventListener("devicemotion", (e) => {
        const a = e.accelerationIncludingGravity; if (!a || fase !== "globo") return;
        const f = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0), t = Date.now();
        if (f > 38 && t - ultimoMov > 1800) { ultimoMov = t; telaGlobo === "inicio" ? $("#form-sacudir").requestSubmit() : $("#de-novo").click(); }
      });
    } catch {}
  }

  // ================= desenhos: árvore e enfeites =================
  let uid = 0;
  function arvoreSVG(tema, { luzes = true } = {}) {
    const T = TEMAS[tema] || TEMAS.classica, id = "t" + ++uid;
    const camadas = [[195, 30, 250, 150, 140], [195, 110, 300, 260, 112], [195, 210, 345, 370, 82], [195, 310, 378, 460, 50]]
      .map(([cx, topo, meia, base], i) => {
        const l = cx - meia / 2 - i * 6, r = cx + meia / 2 + i * 6;
        return `<path d="M${cx} ${topo} C${cx - 30} ${topo + 60} ${l + 40} ${base - 40} ${l} ${base} Q${cx - meia / 4} ${base + 18} ${cx} ${base + 6} Q${cx + meia / 4} ${base + 18} ${r} ${base} C${r - 40} ${base - 40} ${cx + 30} ${topo + 60} ${cx} ${topo}Z" fill="url(#${id}g)"/>
          <path d="M${l} ${base} Q${cx - meia / 4} ${base + 18} ${cx} ${base + 6} Q${cx + meia / 4} ${base + 18} ${r} ${base} Q${cx + meia / 4} ${base + 6} ${cx} ${base - 4} Q${cx - meia / 4} ${base + 6} ${l} ${base}Z" fill="${T.neve}" opacity=".95"/>`;
      }).join("");
    let fio = "";
    if (luzes) {
      const cores = ["#ffd36b", "#ff5a5a", "#8fe3c0", "#ffb36b", "#bfe9ff"];
      [[120, 130, 270, 150], [95, 240, 300, 265], [70, 350, 325, 372]].forEach(([x1, y1, x2, y2], k) => {
        const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + 34;
        fio += `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" stroke="${T.fio}" stroke-opacity=".5" stroke-width="1.5" fill="none"/>`;
        for (let i = 1; i < 9; i++) { const t = i / 9, x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2, y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2, c = cores[(i + k) % 5]; fio += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${c}" opacity=".25"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${c}" class="luzinha" style="animation-delay:${-(i * 0.4 + k)}s"/>`; }
      });
    }
    return `<svg viewBox="0 0 390 520" aria-hidden="true"><defs><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="${T.c[0]}"/><stop offset=".55" stop-color="${T.c[1]}"/><stop offset="1" stop-color="${T.c[0]}"/></linearGradient><radialGradient id="${id}s"><stop offset="0" stop-color="#ffd36b" stop-opacity=".7"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="195" cy="505" rx="150" ry="12" fill="#000" opacity=".35"/><rect x="176" y="462" width="38" height="44" rx="4" fill="#5a3320"/><rect x="176" y="462" width="12" height="44" fill="#000" opacity=".2"/>
      ${camadas}${fio}
      <circle cx="195" cy="30" r="34" fill="url(#${id}s)"/><path d="M195 6l6.5 17.2H220l-15 11.5 5.7 17.8L195 41.7l-15.7 10.8 5.7-17.8-15-11.5h18.5z" fill="#ffd36b" stroke="#c9952a" stroke-width="1.2"/></svg>`;
  }
  function enfeiteSVG(forma, cor) {
    const fio = `<line x1="20" y1="-6" x2="20" y2="6" stroke="#d9c38a" stroke-width="1"/>`;
    const tampa = `<rect x="16" y="5" width="8" height="5" rx="1" fill="#d9b85a"/>`;
    const brilho = `<ellipse cx="14" cy="21" rx="4" ry="2.6" fill="#fff" opacity=".55" transform="rotate(-30 14 21)"/>`;
    const sombra = `<radialGradient id="o${++uid}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="${cor}"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>`;
    const g = `url(#o${uid})`;
    const corpo = {
      bola: `${tampa}<circle cx="20" cy="25" r="14" fill="${cor}"/><circle cx="20" cy="25" r="14" fill="${g}"/>${brilho}`,
      estrela: `<path d="M20 6l4.4 9.6 10.4 1.1-7.8 7.1 2.2 10.3L20 28.9l-9.2 5.2 2.2-10.3-7.8-7.1 10.4-1.1z" fill="${cor}" stroke="#0003"/><path d="M20 6l4.4 9.6 10.4 1.1-7.8 7.1 2.2 10.3L20 28.9z" fill="#fff" opacity=".18"/>`,
      sino: `${tampa}<path d="M20 9c-7 0-10 6-10 13v6l-3 5h26l-3-5v-6c0-7-3-13-10-13z" fill="${cor}"/><path d="M20 9c-7 0-10 6-10 13v6l-3 5h13z" fill="#fff" opacity=".15"/><circle cx="20" cy="36" r="3" fill="#d9b85a"/>`,
      bengala: `<path d="M24 40V14a6 6 0 0 0-12 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M24 40V14a6 6 0 0 0-12 0" fill="none" stroke="${cor}" stroke-width="6" stroke-linecap="round" stroke-dasharray="4 4"/>`,
      presente: `<rect x="7" y="16" width="26" height="22" rx="2" fill="${cor}"/><rect x="7" y="16" width="26" height="22" rx="2" fill="${g}"/><rect x="17.5" y="16" width="5" height="22" fill="#ffd36b"/><rect x="7" y="23" width="26" height="4" fill="#ffd36b"/><path d="M20 16c-6-8-12-2-6 0m6 0c6-8 12-2 6 0" fill="none" stroke="#ffd36b" stroke-width="2.4"/>`,
    }[forma] || "";
    return `<svg viewBox="0 -6 40 50" aria-hidden="true"><defs>${sombra}</defs>${forma === "bengala" || forma === "estrela" ? "" : fio}${corpo}</svg>`;
  }
  const dentroDaArvore = (x, y) => y >= 12 && y <= 87 && Math.abs(x - 50) <= 3 + (y - 6) * 0.47;

  // ================= navegação =================
  const TELAS_REDE = ["entrar", "minhas", "nova", "arvore", "explorar"];
  function rota() { const h = decodeURIComponent(location.hash.slice(1)); if (h.startsWith("a/")) return { tela: "arvore", codigo: h.slice(2) }; return { tela: TELAS_REDE.includes(h) ? h : "explorar" }; }
  function mostrar(id) {
    for (const s of $$(".tela")) s.hidden = s.id !== id;
    $("#barra").hidden = !TELAS_REDE.includes(id);
    for (const a of $$(".menu a")) a.dataset.rota === id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    scrollTo(0, 0);
  }
  function precisaLogin(destino) { sessao.salvar("voltarPara", destino); location.hash = "#entrar"; }
  async function render() {
    if (fase === "globo") { mostrar(telaGlobo); return; }
    const r = rota();
    if (!configurado && r.tela !== "explorar") { location.hash = "#explorar"; return; }
    if ((r.tela === "minhas" || r.tela === "nova") && !usuario) return precisaLogin(r.tela);
    if (r.tela === "entrar" && usuario) { location.hash = sessao.ler("voltarPara") ? "#" + sessao.ler("voltarPara") : "#minhas"; sessao.salvar("voltarPara", null); return; }
    mostrar(r.tela);
    if (r.tela === "minhas") return desenharMinhas();
    if (r.tela === "explorar") return desenharExplorar();
    if (r.tela === "arvore") return desenharArvore(r.codigo);
    if (r.tela === "nova") { $("#n-titulo").focus(); }
  }
  addEventListener("hashchange", render);

  function atualizarConta() {
    const b = $("#btn-conta");
    if (usuario) { b.textContent = primeiroNome(nomeMeu()); b.setAttribute("aria-label", "Sua conta: " + nomeMeu()); }
    else { b.textContent = "Entrar"; b.removeAttribute("aria-label"); }
  }
  $("#btn-conta").addEventListener("click", () => {
    if (!usuario) return precisaLogin(location.hash.slice(1) || "minhas");
    abrirJanela(`Oi, ${primeiroNome(nomeMeu())}!`, usuario.email ? `Você entrou como ${usuario.email}.` : "", "", [
      ["Minhas árvores", "", () => { fecharJanela(); location.hash = "#minhas"; }],
      ["Sair", "perigo", async () => { fecharJanela(); await sb.auth.signOut(); avisar("Você saiu. Até logo!"); location.hash = "#explorar"; }],
    ]);
  });

  // ================= janela (diálogo) =================
  function abrirJanela(titulo, texto, assin, botoes) {
    $("#j-titulo").textContent = titulo; $("#j-texto").textContent = texto; $("#j-assin").textContent = assin;
    const a = $("#j-acoes"); a.replaceChildren();
    for (const [rot, cls, fn] of botoes.length ? botoes : [["Fechar", "", fecharJanela]]) {
      const b = document.createElement("button"); b.type = "button"; b.className = "btn " + cls; b.textContent = rot; b.onclick = fn; a.append(b);
    }
    const d = $("#janela"); if (!d.open) d.showModal();
  }
  function fecharJanela() { $("#janela").close(); }
  $("#janela").addEventListener("click", (e) => { if (e.target === e.currentTarget) fecharJanela(); });

  // ================= login =================
  if (!CFG.google) { $("#com-google").hidden = true; $(".ou").hidden = true; }
  let modoCriar = false;
  function setAba(criar) {
    modoCriar = criar;
    $("#aba-entrar").setAttribute("aria-selected", String(!criar)); $("#aba-criar").setAttribute("aria-selected", String(criar));
    $("#campo-nome").hidden = !criar; $("#c-nome").required = criar;
    $("#c-senha").autocomplete = criar ? "new-password" : "current-password";
    $("#btn-conta-enviar").textContent = criar ? "Criar conta" : "Entrar";
    $("#erro-conta").textContent = "";
  }
  $("#aba-entrar").onclick = () => setAba(false); $("#aba-criar").onclick = () => setAba(true);
  const traduz = (m) => /invalid login/i.test(m) ? "E-mail ou senha incorretos." : /already registered/i.test(m) ? "Esse e-mail já tem conta. Use a aba Entrar." : /email not confirmed/i.test(m) ? "Confirme seu e-mail primeiro (veja sua caixa de entrada)." : /rate limit|too many/i.test(m) ? "Muitas tentativas. Espere um pouco e tente de novo." : /password/i.test(m) ? "A senha precisa ter pelo menos 6 caracteres." : /provider is not enabled/i.test(m) ? "Esse jeito de entrar ainda não foi ligado." : "Não deu certo: " + m;
  $("#form-conta").addEventListener("submit", async (e) => {
    e.preventDefault(); $("#erro-conta").textContent = "";
    const email = $("#c-email").value.trim(), senha = $("#c-senha").value, btn = $("#btn-conta-enviar"); btn.disabled = true;
    try {
      if (modoCriar) {
        const { data, error } = await sb.auth.signUp({ email, password: senha, options: { data: { nome: capital($("#c-nome").value) }, emailRedirectTo: BASE } });
        if (error) throw error;
        if (!data.session) { $("#erro-conta").textContent = ""; avisar("Conta criada! Abra o e-mail que enviamos pra confirmar."); }
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password: senha }); if (error) throw error;
      }
    } catch (err) { $("#erro-conta").textContent = traduz(err.message || String(err)); }
    btn.disabled = false;
  });
  $("#link-magico").addEventListener("click", async () => {
    const email = $("#c-email").value.trim();
    if (!$("#c-email").checkValidity() || !email) { $("#erro-conta").textContent = "Digite seu e-mail acima e toque de novo."; $("#c-email").focus(); return; }
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: BASE, data: modoCriar && $("#c-nome").value ? { nome: capital($("#c-nome").value) } : undefined } });
    $("#erro-conta").textContent = error ? traduz(error.message) : "";
    if (!error) avisar("Pronto! Abra o link que mandamos pro seu e-mail neste mesmo aparelho.");
  });
  $("#com-google").addEventListener("click", async () => {
    sessao.salvar("viuGlobo", "1");
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: BASE } });
    if (error) $("#erro-conta").textContent = traduz(error.message);
  });

  // ================= listas de árvores =================
  async function contarEnfeites(ids) {
    const n = {}; if (!ids.length) return n;
    const { data } = await sb.from("enfeites_publicos").select("arvore_id").in("arvore_id", ids);
    for (const r of data || []) n[r.arvore_id] = (n[r.arvore_id] || 0) + 1;
    return n;
  }
  function cartaoArvore(a, n, comDono) {
    const q = n[a.id] || 0;
    return `<a class="cartao-arv" href="#a/${encodeURIComponent(a.codigo)}"><div class="mini-arv">${arvoreSVG(a.tema, { luzes: false })}</div><div class="txt"><b>${esc(a.titulo)}</b><span>${comDono ? "de " + esc(a.perfis?.nome || "alguém") + " · " : ""}${q} ${q === 1 ? "enfeite" : "enfeites"}</span></div></a>`;
  }
  async function desenharMinhas() {
    $("#ola").textContent = `Oi, ${primeiroNome(nomeMeu())}! Crie quantas árvores quiser: família, amigos, trabalho…`;
    const lista = $("#lista-minhas"); lista.innerHTML = `<p class="vazio">Carregando…</p>`;
    const { data, error } = await sb.from("arvores").select("id,codigo,titulo,tema,criado_em").eq("dono", usuario.id).order("criado_em", { ascending: false });
    if (error) { lista.innerHTML = `<p class="vazio">Não consegui carregar suas árvores.</p>`; return; }
    if (!data.length) { lista.innerHTML = `<div class="vazio">Você ainda não plantou nenhuma árvore.<br><a class="btn" href="#nova">Plantar minha primeira árvore</a></div>`; return; }
    const n = await contarEnfeites(data.map((a) => a.id));
    lista.innerHTML = data.map((a) => cartaoArvore(a, n, false)).join("");
  }
  async function desenharExplorar() {
    const lista = $("#lista-explorar");
    if (!configurado) { lista.innerHTML = `<div class="vazio">A rede ainda está sendo montada. Volte daqui a pouco!</div>`; return; }
    lista.innerHTML = `<p class="vazio">Carregando…</p>`;
    const { data, error } = await sb.from("arvores").select("id,codigo,titulo,tema,criado_em,perfis(nome)").eq("publica", true).order("criado_em", { ascending: false }).limit(48);
    if (error) { lista.innerHTML = `<p class="vazio">Não consegui carregar as árvores.</p>`; return; }
    if (!data.length) { lista.innerHTML = `<div class="vazio">Nenhuma árvore ainda. Que tal plantar a primeira?<br><a class="btn" href="#nova">Plantar uma árvore</a></div>`; return; }
    const n = await contarEnfeites(data.map((a) => a.id));
    lista.innerHTML = data.map((a) => cartaoArvore(a, n, true)).join("");
  }

  // ================= nova árvore =================
  let temaEscolhido = "classica";
  $("#temas").innerHTML = Object.entries(TEMAS).map(([k, t]) => `<button type="button" class="tema" data-tema="${k}" aria-pressed="${k === temaEscolhido}">${arvoreSVG(k, { luzes: false })}${t.nome}</button>`).join("");
  $("#temas").addEventListener("click", (e) => { const b = e.target.closest(".tema"); if (!b) return; temaEscolhido = b.dataset.tema; for (const x of $$(".tema")) x.setAttribute("aria-pressed", String(x === b)); });
  $("#form-nova").addEventListener("submit", async (e) => {
    e.preventDefault(); $("#erro-nova").textContent = "";
    const btn = e.submitter; btn.disabled = true;
    const { data, error } = await sb.from("arvores").insert({ titulo: $("#n-titulo").value.trim(), tema: temaEscolhido, publica: $("#n-publica").checked, dono: usuario.id }).select("codigo").single();
    btn.disabled = false;
    if (error) { $("#erro-nova").textContent = "Não consegui plantar a árvore. " + error.message; return; }
    $("#n-titulo").value = "";
    location.hash = "#a/" + data.codigo;
    setTimeout(() => avisar("Árvore plantada! Agora mande o link pra galera pendurar enfeites."), 400);
  });

  // ================= uma árvore =================
  let arv = null, enfeites = [], souDono = false, pendente = null;
  async function compartilhar() {
    const url = BASE + "#a/" + arv.codigo, texto = `Pendure um enfeite na minha árvore de Natal "${arv.titulo}" 🎄`;
    try {
      if (navigator.share) { await navigator.share({ title: arv.titulo, text: texto, url }); return; }
      await navigator.clipboard.writeText(`${texto} ${url}`); avisar("Link copiado! Cole no WhatsApp, Instagram…");
    } catch (err) { if (err?.name !== "AbortError") avisar("Copie o endereço da página pra compartilhar."); }
  }
  function desenharEnfeites(novoId) {
    $("#enfeites").innerHTML = enfeites.map((o, i) => `<button type="button" class="orn${o.id === novoId ? " novo" : ""}" data-i="${i}" style="left:${o.x}%;top:${o.y}%;animation-delay:${o.id === novoId ? 0 : Math.min(i * 0.05, 1.5)}s" aria-label="Enfeite de ${esc(o.autor_nome)}">${enfeiteSVG(o.forma, o.cor)}<span class="nome">${esc(primeiroNome(o.autor_nome))}</span></button>`).join("");
    const n = enfeites.length, dono = primeiroNome(arv.perfis?.nome) || "o dono";
    $("#arv-dono").textContent = `de ${arv.perfis?.nome || "alguém"} · ${n} ${n === 1 ? "enfeite" : "enfeites"}`;
    $("#arv-legenda").textContent = souDono
      ? (n ? "Toque num enfeite pra ler a mensagem. Só você consegue ler." : "Sua árvore está esperando os primeiros enfeites. Mande o link!")
      : (n ? `Toque num enfeite pra ver quem pendurou. Só ${dono} lê as mensagens.` : `Seja a primeira pessoa a pendurar um enfeite pra ${dono}!`);
  }
  async function desenharArvore(codigo) {
    sairPendurar();
    $("#t-arv").textContent = "Carregando…"; $("#arv-dono").textContent = ""; $("#enfeites").innerHTML = ""; $("#arv-acoes").innerHTML = ""; $("#arv-legenda").textContent = "";
    const { data, error } = await sb.from("arvores").select("id,codigo,titulo,tema,dono,perfis(nome)").eq("codigo", codigo).maybeSingle();
    if (error || !data) { $("#t-arv").textContent = "Árvore não encontrada"; $("#arv-desenho").innerHTML = ""; $("#arv-legenda").textContent = "Confira se o link está completo."; return; }
    arv = data; souDono = !!usuario && usuario.id === arv.dono;
    $("#t-arv").textContent = arv.titulo;
    document.title = `${arv.titulo} · Árvores de Natal`;
    $("#arv-desenho").innerHTML = arvoreSVG(arv.tema);
    const r = await sb.from("enfeites_publicos").select("id,autor,autor_nome,cor,forma,x,y,criado_em").eq("arvore_id", arv.id).order("criado_em");
    enfeites = r.data || [];
    desenharEnfeites();
    const acoes = $("#arv-acoes");
    const botao = (rot, cls, fn, icone = "") => { const b = document.createElement("button"); b.type = "button"; b.className = "btn " + cls; b.innerHTML = icone + esc(rot); b.onclick = fn; acoes.append(b); };
    const icoArv = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3l6 8h-3l4 6H5l4-6H6z"/><path d="M12 17v4"/></svg>';
    const icoShare = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12v8h16v-8"/><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/></svg>';
    if (souDono) {
      botao("Compartilhar minha árvore", "", compartilhar, icoShare);
      botao("Apagar árvore", "contorno perigo", () => abrirJanela("Apagar essa árvore?", `"${arv.titulo}" e todos os ${enfeites.length} enfeites vão sumir pra sempre.`, "", [
        ["Cancelar", "contorno", fecharJanela],
        ["Apagar de vez", "perigo", async () => { const { error } = await sb.from("arvores").delete().eq("id", arv.id); fecharJanela(); if (error) avisar("Não consegui apagar."); else { avisar("Árvore apagada."); location.hash = "#minhas"; } }],
      ]));
    } else {
      botao("Pendurar um enfeite", "", comecarEnfeite, icoArv);
      botao("Compartilhar", "contorno", compartilhar, icoShare);
    }
  }
  $("#enfeites").addEventListener("click", async (e) => {
    const b = e.target.closest(".orn"); if (!b || $("#arvore").classList.contains("pendurando")) return;
    const o = enfeites[+b.dataset.i], meu = usuario && o.autor === usuario.id;
    const quando = new Date(o.criado_em).toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
    if (souDono || meu) {
      const { data } = await sb.from("enfeites").select("texto").eq("id", o.id).maybeSingle();
      abrirJanela(souDono ? `De ${o.autor_nome}` : `Pra ${primeiroNome(arv.perfis?.nome)}`, data?.texto || "", `${souDono ? "" : "você escreveu · "}${quando}`, [
        ["Fechar", "", fecharJanela],
        ["Apagar", "perigo", () => abrirJanela("Apagar esse enfeite?", "A mensagem some pra sempre.", "", [["Cancelar", "contorno", fecharJanela], ["Apagar de vez", "perigo", async () => {
          const { error } = await sb.from("enfeites").delete().eq("id", o.id); fecharJanela();
          if (error) return avisar("Não consegui apagar.");
          enfeites = enfeites.filter((x) => x.id !== o.id); desenharEnfeites(); avisar("Enfeite apagado.");
        }]])],
      ]);
    } else {
      abrirJanela(`Enfeite de ${o.autor_nome}`, `Pendurado em ${quando}. A mensagem é um segredo entre ${primeiroNome(o.autor_nome)} e ${primeiroNome(arv.perfis?.nome) || "o dono da árvore"}.`, "", []);
    }
  });

  // pendurar
  let formaEscolhida = "bola", corEscolhida = CORES[0];
  function desenharEscolhas() {
    $("#formas").innerHTML = FORMAS.map((f) => `<button type="button" class="forma" data-forma="${f}" aria-label="${f}" aria-pressed="${f === formaEscolhida}">${enfeiteSVG(f, corEscolhida)}</button>`).join("");
    $("#cores").innerHTML = CORES.map((c) => `<button type="button" class="cor" data-cor="${c}" aria-label="Cor ${c}" aria-pressed="${c === corEscolhida}"><span style="background:radial-gradient(circle at 35% 30%,#ffffffcc 0 8%,${c} 32%)"></span></button>`).join("");
  }
  desenharEscolhas();
  $("#formas").addEventListener("click", (e) => { const b = e.target.closest(".forma"); if (b) { formaEscolhida = b.dataset.forma; desenharEscolhas(); } });
  $("#cores").addEventListener("click", (e) => { const b = e.target.closest(".cor"); if (b) { corEscolhida = b.dataset.cor; desenharEscolhas(); } });
  $("#e-texto").addEventListener("input", (e) => { $("#e-conta").textContent = `${e.target.value.length} / 500`; });
  $("#e-cancelar").addEventListener("click", () => $("#escrever").close());
  function comecarEnfeite() {
    if (!usuario) return precisaLogin("a/" + arv.codigo);
    $("#e-titulo").textContent = `Seu enfeite pra ${primeiroNome(arv.perfis?.nome) || "essa árvore"}`;
    $("#escrever").showModal();
  }
  $("#form-enfeite").addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = $("#e-texto").value.trim(); if (!texto) return;
    pendente = { texto, forma: formaEscolhida, cor: corEscolhida };
    $("#escrever").close();
    $("#arvore").classList.add("pendurando"); $("#dica-galho").hidden = false;
    $("#arv-area").scrollIntoView({ behavior: calmo ? "auto" : "smooth", block: "center" });
  });
  function sairPendurar() { pendente = null; $("#arvore").classList.remove("pendurando"); $("#dica-galho").hidden = true; }
  addEventListener("keydown", (e) => { if (e.key === "Escape" && pendente) { sairPendurar(); avisar("Tudo bem, o enfeite não foi pendurado."); } });
  $("#arv-area").addEventListener("click", async (e) => {
    if (!pendente) return;
    const r = $("#arv-area").getBoundingClientRect();
    const x = +((e.clientX - r.left) / r.width * 100).toFixed(2), y = +((e.clientY - r.top) / r.height * 100).toFixed(2);
    if (!dentroDaArvore(x, y)) { avisar("Toque em cima dos galhos da árvore."); return; }
    const p = pendente; sairPendurar();
    const { data, error } = await sb.from("enfeites").insert({ arvore_id: arv.id, autor: usuario.id, autor_nome: nomeMeu(), texto: p.texto, cor: p.cor, forma: p.forma, x, y }).select("id,autor,autor_nome,cor,forma,x,y,criado_em").single();
    if (error) { avisar("Não consegui pendurar. Tente de novo."); pendente = p; $("#arvore").classList.add("pendurando"); $("#dica-galho").hidden = false; return; }
    $("#e-texto").value = ""; $("#e-conta").textContent = "0 / 500";
    enfeites.push(data); desenharEnfeites(data.id);
    if (navigator.vibrate) navigator.vibrate(30);
    avisar(`Pendurado! Só ${primeiroNome(arv.perfis?.nome) || "o dono"} vai ler sua mensagem.`);
  });

  // ================= início =================
  (async () => {
    if (sb) {
      const { data } = await sb.auth.getSession();
      usuario = data.session?.user || null;
      await carregarPerfil();
      if (usuario && !$("#nome").value) $("#nome").value = primeiroNome(nomeMeu());
      sb.auth.onAuthStateChange(async (ev, s) => {
        const antes = usuario?.id; usuario = s?.user || null;
        if (antes === usuario?.id && ev !== "USER_UPDATED") return;
        await carregarPerfil(); atualizarConta();
        if (location.search.includes("code=")) history.replaceState(null, "", location.pathname + location.hash);
        if (ev === "SIGNED_IN") {
          const volta = sessao.ler("voltarPara"); sessao.salvar("voltarPara", null);
          avisar(`Oi, ${primeiroNome(nomeMeu())}! Você entrou.`);
          if (fase === "rede") { if (volta) location.hash = "#" + volta; else if (rota().tela === "entrar" || !location.hash) location.hash = "#minhas"; else render(); }
        } else if (fase === "rede") render();
      });
      if (location.search.includes("code=") || location.search.includes("error=")) {
        fase = "rede"; sessao.salvar("viuGlobo", "1");
        const q = new URLSearchParams(location.search);
        if (q.get("error_description")) avisar(traduz(q.get("error_description")));
        history.replaceState(null, "", location.pathname + (sessao.ler("voltarPara") ? "#" + sessao.ler("voltarPara") : usuario ? "#minhas" : location.hash));
      }
    }
    atualizarConta();
    render();
  })();
})();
