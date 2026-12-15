(() => {
  "use strict";

  const CFG = Object.assign({ autor: "", whatsapp: "", ano: 2026 }, window.CONFIG || {});
  const PESSOAS = window.PESSOAS || [];
  const GERAIS = window.MENSAGENS || [];
  const MESES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  const CORES = [["#d7263d","vermelho"],["#ffd36b","dourado"],["#9fe0c2","menta"],["#ff8a5c","coral"],["#c9b8ff","lilás"]];
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // ---------- armazenamento local (só neste aparelho) ----------
  const guarda = {
    ler(k, pad) { try { return JSON.parse(localStorage.getItem("globo26:" + k)) ?? pad; } catch { return pad; } },
    salvar(k, v) { try { localStorage.setItem("globo26:" + k, JSON.stringify(v)); } catch {} },
  };

  const norm = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  const capital = (s) => s.trim().replace(/\s+/g, " ").replace(/(^|\s)\S/g, (c) => c.toUpperCase());
  const iniciais = (n) => { const p = n.trim().split(/\s+/); return (p.length > 1 ? p[0][0] + p[1][0] : n.slice(0, 2)).toUpperCase(); };

  function acharPessoa(nome) {
    const n = norm(nome);
    if (!n) return null;
    const primeiro = n.split(" ")[0];
    return PESSOAS.find((p) => [p.nome, ...(p.apelidos || [])].some((x) => norm(x) === n || norm(x) === primeiro)) || null;
  }

  // ---------- aviso ----------
  let avisoT;
  function avisar(txt) {
    const a = $("#aviso");
    a.textContent = txt;
    a.classList.add("show");
    clearTimeout(avisoT);
    avisoT = setTimeout(() => a.classList.remove("show"), 3200);
  }

  // ---------- varal de luzes ----------
  {
    const cores = ["#ffd36b","#d7263d","#9fe0c2","#ffd36b","#ff8a5c","#d7263d","#9fe0c2","#ffd36b","#ff8a5c"];
    $("#luzes").innerHTML = cores.map((c, i) => {
      const x = 20 + i * 44, y = 30 + Math.round(14 * (1 - ((i - 4) / 4) ** 2));
      return `<g class="pisca" style="animation-delay:${-i * 0.37}s"><circle cx="${x}" cy="${y}" r="10" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y}" r="5" fill="${c}"/></g>`;
    }).join("");
  }

  // ---------- neve ----------
  function criarNeve(canvas, qtd, { fundo = false } = {}) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, flocos = [], agito = 0;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    function medir() {
      const r = canvas.getBoundingClientRect();
      if (!r.width) return;
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!flocos.length) flocos = Array.from({ length: qtd }, () => novo(true));
    }
    function novo(qualquer) {
      const r = fundo ? 1 + Math.random() * 2.2 : 1.5 + Math.random() * 3;
      return { x: Math.random() * w, y: qualquer ? Math.random() * h : -10, r, vy: (0.25 + Math.random() * 0.6) * (r / 2), vx: 0, fase: Math.random() * 6.28, a: fundo ? 0.35 + Math.random() * 0.4 : 0.6 + Math.random() * 0.4 };
    }
    function passo(t) {
      if (w) {
        ctx.clearRect(0, 0, w, h);
        for (const f of flocos) {
          if (agito > 0) {
            const dx = f.x - w / 2, dy = f.y - h / 2;
            f.vx += -dy * 0.002 * agito + (Math.random() - 0.5) * 0.6 * agito;
            f.vy += dx * 0.002 * agito - 0.35 * agito;
          }
          f.vx *= 0.96;
          f.vy = f.vy * 0.96 + (0.2 + f.r * 0.12) * 0.04 * (fundo ? 1.6 : 2);
          f.x += f.vx + Math.sin(t / 1400 + f.fase) * 0.3;
          f.y += f.vy;
          if (f.y > h + 8) Object.assign(f, novo(false));
          if (f.y < -40) f.y = h * Math.random();
          if (f.x < -10) f.x = w + 8; if (f.x > w + 10) f.x = -8;
          ctx.globalAlpha = f.a;
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fillStyle = "#fff"; ctx.fill();
        }
        agito = Math.max(0, agito - 0.012);
      }
      if (!calmo) requestAnimationFrame(passo);
    }
    const ro = new ResizeObserver(medir); ro.observe(canvas);
    medir();
    requestAnimationFrame(passo);
    return { agitar() { agito = 1; for (const f of flocos) { f.vy -= 2 + Math.random() * 4; f.vx += (Math.random() - 0.5) * 6; } } };
  }
  criarNeve($("#neve"), innerWidth > 700 ? 90 : 45, { fundo: true });
  const neves = new Map($$(".globo").map((g) => [g, criarNeve($(".neve-globo", g), 70)]));

  // ---------- trilha sonora (melodia original de caixinha de música) ----------
  const musica = (() => {
    const N = { D2:38, F2:41, G2:43, A2:45, C3:48, D3:50, E3:52, F3:53, G3:55, A3:57, C5:72, D5:74, E5:76, F5:77, G5:79, A5:81, B5:83, C6:84, D6:86, E6:88 };
    const hz = (m) => 440 * 2 ** ((m - 69) / 12);
    const melodia = [
      ["E5",1],["G5",1],["C6",1], ["B5",1.5],["A5",.5],["G5",1], ["A5",1],["F5",1],["D5",1], ["G5",3],
      ["E5",1],["G5",1],["C6",1], ["D6",1.5],["C6",.5],["B5",1], ["A5",1],["B5",1],["G5",1], ["C6",3],
      ["E6",1],["D6",1],["C6",1], ["A5",1.5],["B5",.5],["C6",1], ["G5",1],["E5",1],["F5",1], ["D5",3],
      ["E5",1],["F5",1],["G5",1], ["A5",1],["C6",1],["B5",1], ["D6",1],["B5",1],["G5",1], ["C6",3],
    ];
    const baixo = [["C3","G3"],["G2","D3"],["D3","A3"],["G2","D3"],["C3","G3"],["G2","D3"],["A2","E3"],["C3","G3"],
                   ["C3","G3"],["F2","C3"],["C3","G3"],["G2","D3"],["C3","G3"],["F2","C3"],["G2","D3"],["C3","G3"]];
    const BATIDA = 0.42, COMPASSO = 3 * BATIDA, VOLTA = 16 * COMPASSO;
    let ac, mestre, ligado = false, inicio = 0, prox = 0, timer;

    function preparar() {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      mestre = ac.createGain(); mestre.gain.value = 0.32;
      const atraso = ac.createDelay(); atraso.delayTime.value = 0.23;
      const volta = ac.createGain(); volta.gain.value = 0.28;
      const filtro = ac.createBiquadFilter(); filtro.type = "lowpass"; filtro.frequency.value = 2600;
      mestre.connect(ac.destination); mestre.connect(atraso); atraso.connect(filtro); filtro.connect(volta); volta.connect(atraso); volta.connect(ac.destination);
    }
    function nota(m, t, vol, dur) {
      const g = ac.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      g.connect(mestre);
      for (const [mult, v] of [[1, 1], [2, 0.28], [3.01, 0.08]]) {
        const o = ac.createOscillator(); o.type = "sine"; o.frequency.value = hz(N[m]) * mult;
        const gv = ac.createGain(); gv.gain.value = v; o.connect(gv); gv.connect(g);
        o.start(t); o.stop(t + dur + 0.05);
      }
    }
    function agendarVolta(t0) {
      let t = t0;
      for (const [m, b] of melodia) { nota(m, t, 0.22, 1.6); t += b * BATIDA; }
      baixo.forEach(([a, b], i) => {
        const c = t0 + i * COMPASSO;
        nota(a, c, 0.14, 2.2); nota(b, c + BATIDA, 0.07, 1); nota(b, c + 2 * BATIDA, 0.07, 1);
      });
    }
    function laco() {
      while (prox < ac.currentTime + 1.5) { agendarVolta(prox); prox += VOLTA; }
    }
    return {
      get ligado() { return ligado; },
      async ligar() {
        if (!ac) preparar();
        if (ac.state === "suspended") await ac.resume();
        if (ligado) return;
        ligado = true;
        mestre.gain.cancelScheduledValues(ac.currentTime);
        mestre.gain.setTargetAtTime(0.32, ac.currentTime, 0.05);
        if (!prox || prox < ac.currentTime) prox = ac.currentTime + 0.1;
        laco(); timer = setInterval(laco, 400);
        atualizarBotoes();
      },
      desligar() {
        ligado = false; clearInterval(timer);
        if (ac) { mestre.gain.setTargetAtTime(0, ac.currentTime, 0.08); setTimeout(() => { if (!ligado) ac.suspend(); prox = 0; }, 400); }
        atualizarBotoes();
      },
    };
  })();
  let pausouDePropósito = guarda.ler("mudo", false);
  function atualizarBotoes() {
    for (const b of $$(".trilha")) {
      b.setAttribute("aria-pressed", String(musica.ligado));
      b.setAttribute("aria-label", musica.ligado ? "Pausar a trilha sonora" : "Tocar a trilha sonora");
      b.innerHTML = `<span class="barras" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Trilha de Natal` +
        (musica.ligado
          ? `<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>`
          : `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>`);
    }
  }
  atualizarBotoes();
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".trilha");
    if (!b) return;
    if (musica.ligado) { musica.desligar(); pausouDePropósito = true; }
    else { musica.ligar(); pausouDePropósito = false; }
    guarda.salvar("mudo", pausouDePropósito);
  });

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
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-ir]");
    if (!a) return;
    e.preventDefault();
    ir(a.dataset.ir);
  });
  addEventListener("popstate", () => {
    let id = location.hash.slice(1) || "inicio";
    if (id === "mensagem" && !atual) id = "inicio";
    ir(id, { semHistorico: true });
  });

  // ---------- sorteio ----------
  let atual = null;
  let bolsa = [];
  function sortearGeral() {
    if (!bolsa.length) bolsa = GERAIS.map((_, i) => i).sort(() => Math.random() - 0.5);
    let i = bolsa.pop();
    if (atual && atual.geral === i && bolsa.length) i = bolsa.pop();
    return i;
  }
  function escolher(nome) {
    const p = acharPessoa(nome);
    const nomeBonito = nome.trim() ? capital(nome) : "";
    const jaViu = atual && atual.pessoa === p && p;
    if (p && !jaViu) {
      const abertas = guarda.ler("abertas", []);
      if (!abertas.includes(p.nome)) { abertas.push(p.nome); guarda.salvar("abertas", abertas); }
      return { pessoa: p, nome: p.nome, texto: p.mensagem, mes: p.mes };
    }
    const i = sortearGeral();
    const m = GERAIS[i] || { texto: "Obrigado por fazer parte do meu ano.", mes: 12 };
    return { pessoa: p, geral: i, nome: nomeBonito, texto: m.texto, mes: m.mes };
  }

  let contador = 0;
  function mostrar(msg) {
    atual = msg;
    contador = Math.min(contador + 1, GERAIS.length + PESSOAS.length);
    $("#t-msg").textContent = msg.nome ? `Para ${msg.nome.split(" ")[0]},` : "Para você,";
    $("#texto-msg").textContent = msg.texto;
    $("#assinatura").textContent = CFG.autor ? `com carinho, ${CFG.autor}` : "com carinho";
    $("#base-msg").textContent = msg.nome ? `Feliz Natal, ${msg.nome.split(" ")[0]}` : "Feliz Natal";
    const mes = Math.min(Math.max((msg.mes || 12) - 1, 0), 11);
    const total = GERAIS.length + PESSOAS.length;
    $("#contagem").innerHTML = "";
    $("#contagem").append(`Lembrança ${contador} de ${total} · de `, Object.assign(document.createElement("b"), { textContent: MESES[mes] }));
    $("#meses").innerHTML = MESES.map((m, i) => `<li class="${i === mes ? "on" : ""}">${m[0].toUpperCase()}</li>`).join("");
    const b = $("#bilhete");
    b.classList.remove("cai"); void b.offsetWidth; b.classList.add("cai");
  }

  let sacudindo = false;
  function sacudir(globo, depois) {
    if (sacudindo) return;
    sacudindo = true;
    if (!musica.ligado && !pausouDePropósito) musica.ligar();
    if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
    globo.classList.remove("balancando"); void globo.offsetWidth; globo.classList.add("balancando");
    neves.get(globo)?.agitar();
    setTimeout(() => { sacudindo = false; depois(); }, calmo ? 200 : 1000);
  }

  $("#form-sacudir").addEventListener("submit", (e) => {
    e.preventDefault();
    pedirMovimento();
    const nome = $("#nome").value;
    guarda.salvar("nome", nome);
    sacudir($("#globo1"), () => {
      mostrar(escolher(nome));
      ir("mensagem");
      setTimeout(() => neves.get($("#mensagem .globo"))?.agitar(), 80);
    });
  });
  $("#de-novo").addEventListener("click", () => {
    const g = $("#mensagem .globo");
    $("#bilhete").style.opacity = 0;
    sacudir(g, () => { $("#bilhete").style.opacity = ""; mostrar(escolher($("#nome").value)); });
  });
  $("#nome").value = guarda.ler("nome", "");

  // sacudir o celular de verdade
  let pediu = false, ultimoMov = 0;
  async function pedirMovimento() {
    if (pediu) return; pediu = true;
    try {
      if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") {
        if ((await DeviceMotionEvent.requestPermission()) !== "granted") return;
      }
      addEventListener("devicemotion", (e) => {
        const a = e.accelerationIncludingGravity; if (!a) return;
        const forca = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0);
        const agora = Date.now();
        if (forca > 38 && agora - ultimoMov > 1800) {
          ultimoMov = agora;
          if (telaAtual === "inicio") $("#form-sacudir").requestSubmit();
          else if (telaAtual === "mensagem") $("#de-novo").click();
        }
      });
    } catch {}
  }

  // ---------- compartilhar ----------
  $("#compartilhar").addEventListener("click", async () => {
    const texto = atual ? `"${atual.texto}" Sacuda o globo e veja a sua:` : "Sacuda o globo de Natal:";
    const url = location.href.split("#")[0];
    try {
      if (navigator.share) { await navigator.share({ title: "Globo de neve de Natal", text: texto, url }); return; }
      await navigator.clipboard.writeText(`${texto} ${url}`);
      avisar("Link copiado. É só colar pra quem você quiser.");
    } catch (err) { if (err && err.name !== "AbortError") avisar("Não deu pra compartilhar daqui. Copie o endereço da página."); }
  });

  // ---------- árvore ----------
  function desenharArvore() {
    const abertas = guarda.ler("abertas", []);
    const respostas = guarda.ler("respostas", []);
    const itens = [
      ...PESSOAS.map((p) => ({ tipo: "pessoa", p, rotulo: iniciais(p.nome), aceso: abertas.includes(p.nome) })),
      ...respostas.map((r, i) => ({ tipo: "visita", r, i, rotulo: iniciais(r.nome), aceso: true, cor: r.cor })),
    ];
    const enfeitar = Math.max(0, 15 - itens.length);
    for (let i = 0; i < enfeitar; i++) itens.push({ tipo: "deco" });
    // fileiras em forma de árvore
    const linhas = []; let resto = itens.length, n = 1;
    while (resto > 0) { const q = Math.min(n, resto); linhas.push(q); resto -= q; n = n >= 5 ? 4 + (linhas.length % 2) : n + 1; }
    const topo = 16, fundo = 86, passo = linhas.length > 1 ? (fundo - topo) / (linhas.length - 1) : 0;
    let k = 0;
    const html = [];
    linhas.forEach((q, li) => {
      const y = topo + li * passo;
      const largura = 10 + (y - 8) * 0.86;
      for (let j = 0; j < q; j++, k++) {
        const it = itens[k];
        const x = q === 1 ? 50 : 50 - largura / 2 + (largura * j) / (q - 1);
        const cor = it.cor || CORES[k % CORES.length][0];
        if (it.tipo === "deco") {
          html.push(`<span class="enfeite" aria-hidden="true" style="left:${x}%;top:${y}%;width:18px;height:18px;margin:-9px 0 0 -9px;border:0;background:${cor};opacity:.55;cursor:default"></span>`);
          continue;
        }
        const nome = it.tipo === "pessoa" ? it.p.nome : it.r.nome;
        const estilo = it.aceso ? `background:${cor};box-shadow:0 0 18px ${cor}aa;animation-delay:${-k * 0.3}s` : "";
        html.push(`<button type="button" class="enfeite${it.aceso ? " aceso" : ""}${it.tipo === "visita" ? " visita" : ""}" data-k="${k}" aria-label="Enfeite de ${esc(nome)}" style="left:${x}%;top:${y}%;${estilo}">${esc(it.rotulo)}</button>`);
      }
    });
    $("#enfeites").innerHTML = html.join("");
    $("#enfeites").onclick = (e) => {
      const b = e.target.closest("button.enfeite"); if (!b) return;
      abrirEnfeite(itens[+b.dataset.k]);
    };
    const acesos = itens.filter((i) => i.tipo !== "deco" && i.aceso).length;
    const esperando = itens.filter((i) => i.tipo === "pessoa" && !i.aceso).length;
    $("#legenda").innerHTML = `<span><i class="l1"></i>${acesos} ${acesos === 1 ? "acesa" : "acesas"}</span><span><i class="l2"></i>${esperando} esperando</span>`;
  }
  function abrirEnfeite(it) {
    if (it.tipo === "pessoa") {
      if (it.aceso) {
        $("#j-titulo").textContent = `Para ${it.p.nome},`;
        $("#j-texto").textContent = it.p.mensagem;
        $("#j-assin").textContent = CFG.autor ? `com carinho, ${CFG.autor}` : "com carinho";
      } else {
        $("#j-titulo").textContent = `Enfeite de ${it.p.nome}`;
        $("#j-texto").textContent = `Essa lembrança está guardada. Só abre quando ${it.p.nome} digitar o próprio nome e sacudir o globo.`;
        $("#j-assin").textContent = "";
      }
    } else {
      $("#j-titulo").textContent = CFG.autor ? `Para ${CFG.autor},` : "Pra você,";
      $("#j-texto").textContent = it.r.texto;
      $("#j-assin").textContent = `de ${it.r.nome}`;
    }
    const d = $("#janela");
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  }
  $("#fechar").addEventListener("click", () => $("#janela").close ? $("#janela").close() : $("#janela").removeAttribute("open"));
  $("#janela").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });

  // ---------- resposta ----------
  let corEscolhida = CORES[0][0];
  $("#cores").innerHTML = CORES.map(([c, n], i) =>
    `<button type="button" class="cor" data-cor="${c}" aria-label="Enfeite ${n}" aria-pressed="${i === 0}"><span style="background:radial-gradient(circle at 35% 30%,#ffffffaa 0 8%,${c} 30%)"></span></button>`).join("");
  $("#cores").addEventListener("click", (e) => {
    const b = e.target.closest(".cor"); if (!b) return;
    corEscolhida = b.dataset.cor;
    for (const x of $$(".cor")) x.setAttribute("aria-pressed", String(x === b));
  });
  $("#msg").addEventListener("input", (e) => { $("#conta").textContent = `${e.target.value.length} / 280`; });
  function prepararResposta() {
    if (!$("#assin").value) $("#assin").value = atual?.nome || ($("#nome").value ? capital($("#nome").value) : "");
  }
  $("#form-resposta").addEventListener("submit", async (e) => {
    e.preventDefault();
    const texto = $("#msg").value.trim(), nome = capital($("#assin").value);
    if (!texto || !nome) return;
    const respostas = guarda.ler("respostas", []);
    respostas.push({ nome, texto, cor: corEscolhida, em: new Date().toISOString() });
    guarda.salvar("respostas", respostas);
    const corpo = `🎄 Pendurei um enfeite na sua árvore de ${CFG.ano}:\n\n"${texto}"\n\n— ${nome}`;
    $("#msg").value = ""; $("#conta").textContent = "0 / 280";
    ir("arvore");
    if (CFG.whatsapp) {
      window.open(`https://wa.me/${CFG.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(corpo)}`, "_blank", "noopener");
      avisar("Seu enfeite está na árvore. Agora é só tocar em enviar no WhatsApp.");
    } else {
      try { await navigator.clipboard.writeText(corpo); avisar("Seu enfeite está na árvore e a mensagem foi copiada pra você me mandar."); }
      catch { avisar("Seu enfeite está na árvore!"); }
    }
  });

  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  // abrir direto numa tela pelo link (ex.: #arvore)
  const inicial = location.hash.slice(1);
  if (inicial === "arvore" || inicial === "resposta") ir(inicial, { semHistorico: true });
})();
