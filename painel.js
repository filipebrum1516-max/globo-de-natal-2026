(() => {
  "use strict";
  const CFG = window.CONFIG || {};
  const URL_BASE = (CFG.supabaseUrl || "").replace(/\/$/, "");
  const CHAVE = CFG.supabaseChave || "";
  const $ = (s) => document.querySelector(s);
  const mostrar = (id) => { for (const s of ["login", "sem-config", "recados"]) $("#" + s).hidden = s !== id; };

  // luzes de fundo
  $("#bokeh").innerHTML = Array.from({ length: 12 }, (_, i) => {
    const t = 40 + Math.random() * 100, c = ["#ffbf6b", "#ff8a5c", "#ffd36b", "#9fe0c2"][i % 4];
    return `<i style="left:${Math.random() * 100}%;top:${Math.random() * 90}%;width:${t}px;height:${t}px;margin:-${t / 2}px;background:radial-gradient(circle, ${c}88 0%, transparent 70%);filter:blur(4px);animation-delay:${-Math.random() * 6}s"></i>`;
  }).join("");

  if (!URL_BASE || !CHAVE) { mostrar("sem-config"); return; }

  let sessao = null;
  try { sessao = JSON.parse(sessionStorage.getItem("globo26:sessao")); } catch {}

  async function api(caminho, op = {}) {
    const res = await fetch(URL_BASE + caminho, {
      ...op,
      headers: { apikey: CHAVE, "Content-Type": "application/json", ...(sessao ? { Authorization: "Bearer " + sessao.access_token } : {}), ...(op.headers || {}) },
    });
    if (res.status === 401 && sessao?.refresh_token && !op._renovou) {
      if (await renovar()) return api(caminho, { ...op, _renovou: true });
    }
    return res;
  }
  async function renovar() {
    const res = await fetch(URL_BASE + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST", headers: { apikey: CHAVE, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: sessao.refresh_token }),
    });
    if (!res.ok) { sair(); return false; }
    sessao = await res.json(); guardar(); return true;
  }
  function guardar() { try { sessionStorage.setItem("globo26:sessao", JSON.stringify(sessao)); } catch {} }
  function sair() { sessao = null; try { sessionStorage.removeItem("globo26:sessao"); } catch {} mostrar("login"); }

  $("#form-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    $("#erro-login").textContent = "";
    const btn = e.submitter; btn.disabled = true;
    try {
      const res = await fetch(URL_BASE + "/auth/v1/token?grant_type=password", {
        method: "POST", headers: { apikey: CHAVE, "Content-Type": "application/json" },
        body: JSON.stringify({ email: $("#email").value.trim(), password: $("#senha").value }),
      });
      if (!res.ok) throw new Error(res.status === 400 ? "E-mail ou senha incorretos." : "Não consegui entrar agora. Tente de novo.");
      sessao = await res.json(); guardar(); $("#senha").value = "";
      carregar();
    } catch (err) { $("#erro-login").textContent = err.message; }
    btn.disabled = false;
  });
  $("#sair").addEventListener("click", sair);
  $("#atualizar").addEventListener("click", carregar);

  const fmt = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

  async function carregar() {
    mostrar("recados");
    $("#erro-lista").textContent = "";
    const res = await api("/rest/v1/recados?select=id,nome,texto,cor,criado_em&order=criado_em.desc");
    if (res.status === 401) return sair();
    if (!res.ok) { $("#erro-lista").textContent = "Não consegui buscar os recados. Confira a tabela no Supabase (README)."; return; }
    const itens = await res.json();
    const pessoas = new Set(itens.map((r) => r.nome.trim().toLowerCase())).size;
    const hoje = itens.filter((r) => new Date(r.criado_em).toDateString() === new Date().toDateString()).length;
    $("#resumo").replaceChildren(...[[itens.length, itens.length === 1 ? "recado" : "recados"], [pessoas, pessoas === 1 ? "pessoa" : "pessoas"], [hoje, "hoje"]].map(([n, t]) => {
      const d = document.createElement("div"); const b = document.createElement("b"); b.textContent = n; const s = document.createElement("span"); s.textContent = t; d.append(b, s); return d;
    }));
    const lista = $("#lista"); lista.replaceChildren();
    if (!itens.length) { const p = document.createElement("p"); p.className = "vazio"; p.textContent = "Ainda ninguém pendurou um enfeite. Mande o link do globo pra galera!"; lista.append(p); return; }
    for (const r of itens) {
      const art = document.createElement("article"); art.className = "recado";
      const cor = /^#[0-9a-f]{6}$/i.test(r.cor || "") ? r.cor : "#d7263d";
      const bola = document.createElement("span"); bola.className = "bola"; bola.style.background = `radial-gradient(circle at 35% 30%, #ffffffcc 0 8%, ${cor} 34%, #0005 100%)`;
      const h = document.createElement("h2"); h.textContent = r.nome;
      const p = document.createElement("p"); p.textContent = r.texto;
      const t = document.createElement("time"); t.dateTime = r.criado_em; t.textContent = fmt.format(new Date(r.criado_em));
      const x = document.createElement("button"); x.className = "apagar"; x.type = "button"; x.setAttribute("aria-label", "Apagar recado de " + r.nome); x.textContent = "×";
      x.addEventListener("click", () => {
        if (art.querySelector(".confirma")) return;
        const c = document.createElement("div"); c.className = "confirma";
        const sim = document.createElement("button"); sim.type = "button"; sim.textContent = "Apagar de vez";
        const nao = document.createElement("button"); nao.type = "button"; nao.textContent = "Cancelar";
        c.append(sim, nao); art.append(c);
        nao.onclick = () => c.remove();
        sim.onclick = async () => {
          const rr = await api("/rest/v1/recados?id=eq." + encodeURIComponent(r.id), { method: "DELETE" });
          if (rr.ok) { carregar(); } else { c.textContent = "Não consegui apagar."; }
        };
      });
      art.append(bola, h, p, t, x); lista.append(art);
    }
  }

  if (sessao) carregar(); else mostrar("login");
})();
