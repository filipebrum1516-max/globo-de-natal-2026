(() => {
  "use strict";

  const CFG = Object.assign({ autor: "", whatsapp: "", ano: 2026, supabaseUrl: "", supabaseChave: "" }, window.CONFIG || {});
  const PESSOAS = window.PESSOAS || [];
  const GERAIS = window.MENSAGENS || [];
  const MESES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  const CORES = [["#d7263d","vermelho"],["#ffd36b","dourado"],["#9fe0c2","menta"],["#ff8a5c","coral"],["#c9b8ff","lilás"]];
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const musica = window.Musica;

  const guarda = {
    ler(k, pad) { try { return JSON.parse(localStorage.getItem("globo26:" + k)) ?? pad; } catch { return pad; } },
    salvar(k, v) { try { localStorage.setItem("globo26:" + k, JSON.stringify(v)); } catch {} },
  };
  const norm = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  const capital = (s) => s.trim().replace(/\s+/g, " ").replace(/(^|\s)\S/g, (c) => c.toUpperCase());
  const iniciais = (n) => { const p = n.trim().split(/\s+/); return (p.length > 1 ? p[0][0] + p[1][0] : n.slice(0, 2)).toUpperCase(); };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function acharPessoa(nome) {
    const n = norm(nome); if (!n) return null;
    const primeiro = n.split(" ")[0];
    return PESSOAS.find((p) => [p.nome, ...(p.apelidos || [])].some((x) => norm(x) === n || norm(x) === primeiro)) || null;
  }
  let avisoT;
  function avisar(txt) { const a = $("#aviso"); a.textContent = txt; a.classList.add("show"); clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove("show"), 3600); }

  // ---------- luzes desfocadas ao fundo ----------
  {
    const cores = ["#ffbf6b", "#ff8a5c", "#ffd36b", "#d7263d", "#9fe0c2", "#ffe4a8"];
    $("#bokeh").innerHTML = Array.from({ length: 16 }, (_, i) => {
      const t = 30 + Math.random() * 110, c = cores[i % cores.length];
      return `<i style="left:${Math.random() * 100}%;top:${Math.random() * 70}%;width:${t}px;height:${t}px;margin:-${t / 2}px;background:radial-gradient(circle, ${c}99 0%, ${c}33 45%, transparent 70%);filter:blur(${2 + Math.random() * 6}px);animation-delay:${-Math.random() * 6}s;animation-duration:${4 + Math.random() * 5}s"></i>`;
    }).join("");
  }

  // ---------- neve ----------
  function criarNeve(canvas, qtd, { fundo = false } = {}) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, flocos = [], agito = 0, densidade = 1;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    function novo(qualquer) {
      const prof = Math.random();
      const r = fundo ? 0.8 + prof * 2.8 : 1 + prof * 2.6;
      return { x: Math.random() * w, y: qualquer ? Math.random() * h : -10, r, prof, vy: 0.4, vx: 0, fase: Math.random() * 6.28, a: fundo ? 0.25 + prof * 0.6 : 0.55 + prof * 0.45 };
    }
    function medir() {
      const r = canvas.getBoundingClientRect(); if (!r.width) return;
      w = r.width; h = r.height; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!flocos.length) flocos = Array.from({ length: qtd }, () => novo(true));
    }
    function passo(t) {
      if (w) {
        ctx.clearRect(0, 0, w, h);
        const vivos = Math.round(flocos.length * densidade);
        for (let i = 0; i < vivos; i++) {
          const f = flocos[i];
          if (agito > 0) {
            const dx = f.x - w / 2, dy = f.y - h / 2;
            f.vx += -dy * 0.002 * agito + (Math.random() - 0.5) * 0.6 * agito;
            f.vy += dx * 0.002 * agito - 0.35 * agito;
          }
          f.vx *= 0.96;
          f.vy = f.vy * 0.96 + (0.2 + f.r * 0.12) * 0.04 * (fundo ? 1.6 : 2);
          f.x += f.vx + Math.sin(t / 1400 + f.fase) * (0.2 + f.prof * 0.3);
          f.y += f.vy;
          if (f.y > h + 8) Object.assign(f, novo(false));
          if (f.y < -40) f.y = h * Math.random();
          if (f.x < -10) f.x = w + 8; if (f.x > w + 10) f.x = -8;
          ctx.globalAlpha = f.a;
          if (f.r > 2.6 && fundo) {
            const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.6);
            g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 1.6, 0, 6.283); ctx.fill();
          } else { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill(); }
        }
        agito = Math.max(0, agito - 0.012);
      }
      if (!calmo) requestAnimationFrame(passo);
    }
    new ResizeObserver(medir).observe(canvas);
    medir(); requestAnimationFrame(passo);
    return {
      agitar() { agito = 1; for (const f of flocos) { f.vy -= 2 + Math.random() * 4; f.vx += (Math.random() - 0.5) * 6; } },
      densidade(d) { densidade = d; },
    };
  }
  const neveFundo = criarNeve($("#neve"), innerWidth > 700 ? 260 : 150, { fundo: true });
  const neves = new Map($$(".globo").map((g) => [g, criarNeve($(".neve-globo", g), 80)]));

  // ---------- player ----------
  let mudo = guarda.ler("mudo", false);
  function desenharPlayer() {
    for (const p of $$(".player")) {
      p.classList.toggle("on", musica.ligado);
      p.innerHTML = `<button type="button" class="tocar" aria-label="${musica.ligado ? "Pausar" : "Tocar"} a trilha: ${esc(musica.nome)}">
        <span class="barras" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>${esc(musica.nome)}</span>
        ${musica.ligado ? '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>'}
      </button><button type="button" class="prox" aria-label="Próxima música"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 5l10 7-10 7z"/><rect x="16" y="5" width="3" height="14" rx="1"/></svg></button>`;
    }
  }
  musica.aoMudar(desenharPlayer);
  desenharPlayer();
  document.addEventListener("click", async (e) => {
    if (e.target.closest(".player .tocar")) {
      if (musica.ligado) { musica.desligar(); mudo = true; } else { mudo = !(await musica.ligar()); }
      guarda.salvar("mudo", mudo);
    } else if (e.target.closest(".player .prox")) {
      await musica.proxima(); if (!musica.ligado) { mudo = !(await musica.ligar()); guarda.salvar("mudo", mudo); }
    }
  });

  // ---------- entrada com névoa de neve ----------
  neveFundo.densidade(1);
  function abrirCortina(comSom) {
    const e = $("#entrada");
    if (e.classList.contains("saindo")) return;
    if (comSom) { mudo = false; guarda.salvar("mudo", false); musica.ligar(); }
    e.classList.add("saindo");
    document.body.classList.remove("entrando"); document.body.classList.add("abrindo");
    setTimeout(() => { neves.get($("#globo1"))?.agitar(); }, 900);
    setTimeout(() => { e.hidden = true; document.body.classList.remove("abrindo"); neveFundo.densidade(0.45); }, 2700);
    setTimeout(() => $("#nome").focus({ preventScroll: true }), 2800);
  }
  $("#entrar").addEventListener("click", () => abrirCortina(true));
  $("#entrar-mudo").addEventListener("click", () => { mudo = true; guarda.salvar("mudo", true); abrirCortina(false); });
  // se o navegador já deixa tocar sozinho (ex.: quem voltou ao site), a música começa na névoa
  if (!guarda.ler("mudo", false) && musica.tentarSozinho()) {
    musica.ligar();
    $("#entrar").lastChild.textContent = " Entrar";
  }
  // qualquer toque na névoa também entra
  $("#entrada").addEventListener("pointerdown", (e) => { if (!e.target.closest("button")) abrirCortina(!mudo); });

  // ---------- telas ----------
  let telaAtual = "inicio", anterior = "inicio";
  function ir(id, { semHistorico = false } = {}) {
    if (id === "voltar") id = anterior === "resposta" ? "inicio" : anterior;
    if (!document.getElementById(id) || id === telaAtual) return;
    if (id === "arvore") desenharArvore();
    if (id === "resposta") prepararResposta();
    anterior = telaAtual; telaAtual = id;
    for (const s of $$(".tela")) s.hidden = s.id !== id;
    scrollTo(0, 0);
    if (!semHistorico) history.pushState({ tela: id }, "", id === "inicio" ? location.pathname : "#" + id);
  }
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-ir]"); if (!a) return; e.preventDefault(); ir(a.dataset.ir); });
  addEventListener("popstate", () => { let id = location.hash.slice(1) || "inicio"; if (id === "mensagem" && !atual) id = "inicio"; ir(id, { semHistorico: true }); });

  // ---------- sorteio ----------
  let atual = null, bolsa = [], contador = 0;
  function sortearGeral() {
    if (!bolsa.length) bolsa = GERAIS.map((_, i) => i).sort(() => Math.random() - 0.5);
    let i = bolsa.pop(); if (atual && atual.geral === i && bolsa.length) i = bolsa.pop(); return i;
  }
  function escolher(nome) {
    const p = acharPessoa(nome);
    const nomeBonito = nome.trim() ? capital(nome) : "";
    if (p && !(atual && atual.pessoa === p)) {
      const abertas = guarda.ler("abertas", []);
      if (!abertas.includes(p.nome)) { abertas.push(p.nome); guarda.salvar("abertas", abertas); }
      return { pessoa: p, nome: p.nome, texto: p.mensagem, mes: p.mes };
    }
    const i = sortearGeral();
    const m = GERAIS[i] || { texto: "Obrigado por fazer parte do meu ano.", mes: 12 };
    return { pessoa: p, geral: i, nome: nomeBonito, texto: m.texto, mes: m.mes };
  }
  function mostrar(msg) {
    atual = msg;
    const total = GERAIS.length + PESSOAS.length;
    contador = Math.min(contador + 1, total);
    const primeiro = msg.nome ? msg.nome.split(" ")[0] : "";
    $("#t-msg").textContent = primeiro ? `Para ${primeiro},` : "Para você,";
    $("#texto-msg").textContent = msg.texto;
    $("#assinatura").textContent = CFG.autor ? `com carinho, ${CFG.autor}` : "com carinho";
    const placa = $("#placa-msg"); placa.textContent = primeiro ? `Feliz Natal, ${primeiro}` : "Feliz Natal";
    placa.style.fontSize = placa.textContent.length > 13 ? Math.max(10, 17 * 13 / placa.textContent.length) + "px" : "";
    const mes = Math.min(Math.max((msg.mes || 12) - 1, 0), 11);
    $("#contagem").replaceChildren(`Lembrança ${contador} de ${total} · de `, Object.assign(document.createElement("b"), { textContent: MESES[mes] }));
    $("#meses").innerHTML = MESES.map((m, i) => `<li class="${i === mes ? "on" : ""}">${m[0].toUpperCase()}</li>`).join("");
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
    sacudir($("#globo1"), () => { mostrar(escolher(nome)); ir("mensagem"); setTimeout(() => neves.get($("#globo2"))?.agitar(), 80); });
  });
  $("#de-novo").addEventListener("click", () => {
    $("#bilhete").style.opacity = 0;
    sacudir($("#globo2"), () => { $("#bilhete").style.opacity = ""; mostrar(escolher($("#nome").value)); });
  });
  $("#nome").value = guarda.ler("nome", "");

  let pediu = false, ultimoMov = 0;
  async function pedirMovimento() {
    if (pediu) return; pediu = true;
    try {
      if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") {
        if ((await DeviceMotionEvent.requestPermission()) !== "granted") return;
      }
      addEventListener("devicemotion", (e) => {
        const a = e.accelerationIncludingGravity; if (!a) return;
        const forca = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0), agora = Date.now();
        if (forca > 38 && agora - ultimoMov > 1800) {
          ultimoMov = agora;
          if (telaAtual === "inicio") $("#form-sacudir").requestSubmit(); else if (telaAtual === "mensagem") $("#de-novo").click();
        }
      });
    } catch {}
  }

  $("#compartilhar").addEventListener("click", async () => {
    const texto = atual ? `"${atual.texto}" Sacuda o globo e veja a sua:` : "Sacuda o globo de Natal:";
    const url = location.href.split("#")[0];
    try {
      if (navigator.share) { await navigator.share({ title: "Globo de neve de Natal", text: texto, url }); return; }
      await navigator.clipboard.writeText(`${texto} ${url}`); avisar("Link copiado. É só colar pra quem você quiser.");
    } catch (err) { if (err && err.name !== "AbortError") avisar("Não deu pra compartilhar daqui. Copie o endereço da página."); }
  });

  // ---------- árvore ----------
  function desenharArvore() {
    const abertas = guarda.ler("abertas", []), respostas = guarda.ler("respostas", []);
    const itens = [
      ...PESSOAS.map((p) => ({ tipo: "pessoa", p, rotulo: iniciais(p.nome), aceso: abertas.includes(p.nome) })),
      ...respostas.map((r) => ({ tipo: "visita", r, rotulo: iniciais(r.nome), aceso: true, cor: r.cor })),
    ];
    for (let i = Math.max(0, 15 - itens.length); i > 0; i--) itens.push({ tipo: "deco" });
    const linhas = []; let resto = itens.length, n = 1;
    while (resto > 0) { const q = Math.min(n, resto); linhas.push(q); resto -= q; n = n >= 5 ? 4 + (linhas.length % 2) : n + 1; }
    const topo = 16, fundo = 86, passo = linhas.length > 1 ? (fundo - topo) / (linhas.length - 1) : 0;
    let k = 0; const html = [];
    linhas.forEach((q, li) => {
      const y = topo + li * passo, largura = 10 + (y - 8) * 0.86;
      for (let j = 0; j < q; j++, k++) {
        const it = itens[k], x = q === 1 ? 50 : 50 - largura / 2 + (largura * j) / (q - 1);
        const cor = it.cor || CORES[k % CORES.length][0];
        const bola = `radial-gradient(circle at 35% 30%, #ffffffcc 0 6%, ${cor} 32%, ${cor} 60%, #0006 100%)`;
        if (it.tipo === "deco") { html.push(`<span class="enfeite" aria-hidden="true" style="left:${x}%;top:${y}%;width:18px;height:18px;margin:-9px 0 0 -9px;border:0;background:${bola};opacity:.7;cursor:default"></span>`); continue; }
        const nome = it.tipo === "pessoa" ? it.p.nome : it.r.nome;
        const estilo = it.aceso ? `background:${bola};box-shadow:0 0 18px ${cor}aa;animation-delay:${-k * 0.3}s` : "";
        html.push(`<button type="button" class="enfeite${it.aceso ? " aceso" : ""}${it.tipo === "visita" ? " visita" : ""}" data-k="${k}" aria-label="Enfeite de ${esc(nome)}" style="left:${x}%;top:${y}%;${estilo}">${esc(it.rotulo)}</button>`);
      }
    });
    $("#enfeites").innerHTML = html.join("");
    $("#enfeites").onclick = (e) => { const b = e.target.closest("button.enfeite"); if (b) abrirEnfeite(itens[+b.dataset.k]); };
    const acesos = itens.filter((i) => i.tipo !== "deco" && i.aceso).length, esperando = itens.filter((i) => i.tipo === "pessoa" && !i.aceso).length;
    $("#legenda").innerHTML = `<span><i class="l1"></i>${acesos} ${acesos === 1 ? "acesa" : "acesas"}</span><span><i class="l2"></i>${esperando} esperando</span>`;
  }
  function abrirEnfeite(it) {
    if (it.tipo === "pessoa") {
      if (it.aceso) { $("#j-titulo").textContent = `Para ${it.p.nome},`; $("#j-texto").textContent = it.p.mensagem; $("#j-assin").textContent = CFG.autor ? `com carinho, ${CFG.autor}` : "com carinho"; }
      else { $("#j-titulo").textContent = `Enfeite de ${it.p.nome}`; $("#j-texto").textContent = `Essa lembrança está guardada. Só abre quando ${it.p.nome} digitar o próprio nome e sacudir o globo.`; $("#j-assin").textContent = ""; }
    } else { $("#j-titulo").textContent = CFG.autor ? `Para ${CFG.autor},` : "Pra você,"; $("#j-texto").textContent = it.r.texto; $("#j-assin").textContent = `de ${it.r.nome}`; }
    const d = $("#janela"); if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  }
  $("#fechar").addEventListener("click", () => $("#janela").close());
  $("#janela").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });

  // ---------- resposta (recado) ----------
  let corEscolhida = CORES[0][0];
  $("#cores").innerHTML = CORES.map(([c, n], i) => `<button type="button" class="cor" data-cor="${c}" aria-label="Enfeite ${n}" aria-pressed="${i === 0}"><span style="background:radial-gradient(circle at 35% 30%,#ffffffcc 0 8%,${c} 32%)"></span></button>`).join("");
  $("#cores").addEventListener("click", (e) => { const b = e.target.closest(".cor"); if (!b) return; corEscolhida = b.dataset.cor; for (const x of $$(".cor")) x.setAttribute("aria-pressed", String(x === b)); });
  $("#msg").addEventListener("input", (e) => { $("#conta").textContent = `${e.target.value.length} / 280`; });
  function prepararResposta() { if (!$("#assin").value) $("#assin").value = atual?.nome || ($("#nome").value ? capital($("#nome").value) : ""); }

  async function guardarRecado(r) {
    if (!CFG.supabaseUrl || !CFG.supabaseChave) return false;
    const res = await fetch(CFG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/recados", {
      method: "POST",
      headers: { apikey: CFG.supabaseChave, Authorization: "Bearer " + CFG.supabaseChave, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ nome: r.nome, texto: r.texto, cor: r.cor }),
    });
    if (!res.ok) throw new Error("falhou " + res.status);
    return true;
  }
  $("#form-resposta").addEventListener("submit", async (e) => {
    e.preventDefault();
    const texto = $("#msg").value.trim(), nome = capital($("#assin").value);
    if (!texto || !nome) return;
    const btn = $("#enviar"); btn.disabled = true;
    const recado = { nome, texto, cor: corEscolhida };
    let chegou = false;
    try { chegou = await guardarRecado(recado); } catch { chegou = false; }
    btn.disabled = false;
    const respostas = guarda.ler("respostas", []); respostas.push({ ...recado, em: new Date().toISOString() }); guarda.salvar("respostas", respostas);
    $("#msg").value = ""; $("#conta").textContent = "0 / 280";
    ir("arvore");
    if (chegou) { avisar("Seu enfeite está na árvore e a mensagem chegou até mim. Obrigado!"); return; }
    const corpo = `🎄 Pendurei um enfeite na sua árvore de ${CFG.ano}:\n\n"${texto}"\n\n— ${nome}`;
    if (CFG.whatsapp) { window.open(`https://wa.me/${CFG.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(corpo)}`, "_blank", "noopener"); avisar("Seu enfeite está na árvore. Agora é só tocar em enviar no WhatsApp."); }
    else { try { await navigator.clipboard.writeText(corpo); avisar("Seu enfeite está na árvore e a mensagem foi copiada pra você me mandar."); } catch { avisar("Seu enfeite está na árvore!"); } }
  });

  const inicial = location.hash.slice(1);
  if (inicial === "arvore" || inicial === "resposta") ir(inicial, { semHistorico: true });
})();
