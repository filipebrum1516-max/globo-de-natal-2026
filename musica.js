// Trilha sonora tocada pelo próprio navegador (Web Audio), sem arquivos de áudio.
// Noite Feliz (Franz Gruber, 1818) e Jingle Bells (James Pierpont, 1857) são de domínio público.
// "Valsa do globo" é uma melodia original feita para este site.
window.Musica = (() => {
  "use strict";
  const NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (n) => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 12 * (+m[3] + 1) + NOTAS[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
  const hz = (n) => 440 * 2 ** ((midi(n) - 69) / 12);
  const ACORDES = {
    C: ["C3", "E3", "G3", "C4", "E4", "G4"], F: ["F2", "A3", "C4", "F3", "A4", "C5"], G: ["G2", "B3", "D4", "G3", "B4", "D5"],
    G7: ["G2", "B3", "F4", "G3", "B4", "F4"], D: ["D3", "F#3", "A3", "D4", "F#4", "A4"], Am: ["A2", "C4", "E4", "A3", "C5", "E4"],
  };
  // [nota, duração em unidades]; "-" = pausa
  const FAIXAS = [
    {
      nome: "Noite Feliz", unidade: 0.27, porCompasso: 6, estilo: "ninar",
      melodia: "G4 3 A4 1 G4 2 E4 6 G4 3 A4 1 G4 2 E4 6 D5 4 D5 2 B4 6 C5 4 C5 2 G4 6 A4 4 A4 2 C5 3 B4 1 A4 2 G4 3 A4 1 G4 2 E4 6 A4 4 A4 2 C5 3 B4 1 A4 2 G4 3 A4 1 G4 2 E4 6 D5 4 D5 2 F5 3 D5 1 B4 2 C5 6 E5 6 C5 3 G4 1 E4 2 G4 3 F4 1 D4 2 C4 12",
      acordes: "C C C C G G C C F F C C F F C C G G7 C C C G C C",
    },
    {
      nome: "Jingle Bells", unidade: 0.36, porCompasso: 4, estilo: "trenó",
      melodia: "E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 E5 1 D5 1 D5 1 E5 1 D5 2 G5 2 E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 G5 1 G5 1 F5 1 D5 1 C5 4",
      acordes: "C C C C F C D G C C C C F C G C",
    },
    {
      nome: "Valsa do globo", unidade: 0.42, porCompasso: 3, estilo: "valsa",
      melodia: "E5 1 G5 1 C6 1 B5 1.5 A5 .5 G5 1 A5 1 F5 1 D5 1 G5 3 E5 1 G5 1 C6 1 D6 1.5 C6 .5 B5 1 A5 1 B5 1 G5 1 C6 3 E6 1 D6 1 C6 1 A5 1.5 B5 .5 C6 1 G5 1 E5 1 F5 1 D5 3 E5 1 F5 1 G5 1 A5 1 C6 1 B5 1 D6 1 B5 1 G5 1 C6 3",
      acordes: "C G F G C G Am C C F C G C F G C",
    },
  ];
  for (const f of FAIXAS) {
    const p = f.melodia.split(" ");
    f.notas = []; for (let i = 0; i < p.length; i += 2) f.notas.push([p[i], +p[i + 1]]);
    f.acordes = f.acordes.split(" ");
    f.duracao = f.notas.reduce((s, n) => s + n[1], 0) * f.unidade;
  }

  let ac, saida, reverb, ligado = false, faixa = 0, prox = 0, timer, ouvintes = [];

  function preparar() {
    ac = new (window.AudioContext || window.webkitAudioContext)(); ruido = null;
    saida = ac.createGain(); saida.gain.value = 0;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3;
    saida.connect(comp); comp.connect(ac.destination);
    // reverb de salão gerado na hora
    const tam = ac.sampleRate * 3.2, ir = ac.createBuffer(2, tam, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < tam; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / tam) ** 2.6; }
    reverb = ac.createConvolver(); reverb.buffer = ir;
    const molhado = ac.createGain(); molhado.gain.value = 0.38;
    reverb.connect(molhado); molhado.connect(comp);
  }
  function destino(g, rev = 0.6) { g.connect(saida); const r = ac.createGain(); r.gain.value = rev; g.connect(r); r.connect(reverb); }

  // sino de caixinha de música / celesta (síntese FM)
  function sino(n, t, vol, dur = 2.2) {
    const f = hz(n), g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    const car = ac.createOscillator(); car.frequency.value = f;
    const mod = ac.createOscillator(); mod.frequency.value = f * 3.5;
    const idx = ac.createGain(); idx.gain.setValueAtTime(f * 2.2, t); idx.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.6);
    mod.connect(idx); idx.connect(car.frequency);
    const h = ac.createOscillator(); h.frequency.value = f * 2; const hg = ac.createGain(); hg.gain.value = 0.18; h.connect(hg); hg.connect(g);
    car.connect(g); destino(g, 0.7);
    for (const o of [car, mod, h]) { o.start(t); o.stop(t + dur + 0.1); }
  }
  // cama de cordas suave
  function cama(notas, t, dur, vol) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.35); g.gain.linearRampToValueAtTime(0, t + dur + 0.6);
    const fil = ac.createBiquadFilter(); fil.type = "lowpass"; fil.frequency.value = 1100; fil.Q.value = 0.4;
    fil.connect(g); destino(g, 1);
    for (const n of notas) for (const det of [-7, 7]) {
      const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(n); o.detune.value = det;
      const og = ac.createGain(); og.gain.value = 0.08; o.connect(og); og.connect(fil);
      o.start(t); o.stop(t + dur + 0.7);
    }
  }
  function baixo(n, t, dur, vol) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    const o = ac.createOscillator(); o.type = "triangle"; o.frequency.value = hz(n);
    o.connect(g); destino(g, 0.3); o.start(t); o.stop(t + dur + 0.05);
  }
  let ruido;
  function guizo(t, vol) {
    if (!ruido) { const b = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ruido = b; }
    const s = ac.createBufferSource(); s.buffer = ruido;
    const f = ac.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 7000;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    s.connect(f); f.connect(g); destino(g, 0.4); s.start(t); s.stop(t + 0.3);
  }

  function agendar(f, t0) {
    let t = t0;
    for (const [n, d] of f.notas) { if (n !== "-") sino(n, t, f.estilo === "trenó" ? 0.2 : 0.24, f.estilo === "trenó" ? 1.4 : 2.4); t += d * f.unidade; }
    const comp = f.porCompasso * f.unidade;
    f.acordes.forEach((a, i) => {
      const c = t0 + i * comp, nt = ACORDES[a];
      cama(nt.slice(3), c, comp, f.estilo === "trenó" ? 0.05 : 0.07);
      if (f.estilo === "valsa") { baixo(nt[0], c, 1.2, 0.2); sino(nt[1], c + f.unidade, 0.05, 1); sino(nt[2], c + 2 * f.unidade, 0.05, 1); }
      else if (f.estilo === "ninar") { baixo(nt[0], c, 2.2, 0.18); sino(nt[2], c + 3 * f.unidade, 0.04, 1.4); }
      else { baixo(nt[0], c, 0.5, 0.2); baixo(nt[2], c + 2 * f.unidade, 0.5, 0.16); for (let b = 0; b < 4; b++) guizo(c + b * f.unidade + f.unidade / 2, b % 2 ? 0.07 : 0.04); }
    });
    return t0 + f.duracao + 1.2;
  }
  function laco() {
    if (!ligado) return;
    if (prox < ac.currentTime + 2) {
      prox = agendar(FAIXAS[faixa], Math.max(prox, ac.currentTime + 0.1));
      fimDaFaixa = prox;
      avisarOuvintes();
      faixaAgendada = faixa;
      faixa = (faixa + 1) % FAIXAS.length;
    }
  }
  let fimDaFaixa = 0, faixaAgendada = 0;

  function avisarOuvintes() { for (const fn of ouvintes) fn(); }

  return {
    faixas: FAIXAS.map((f) => f.nome),
    get ligado() { return ligado; },
    get nome() { return FAIXAS[faixaAgendada].nome; },
    aoMudar(fn) { ouvintes.push(fn); },
    // tenta tocar sem toque do usuário (alguns navegadores permitem)
    tentarSozinho() {
      try { if (!ac) preparar(); } catch { return false; }
      return ac.state === "running";
    },
    async ligar() {
      if (!ac) preparar();
      if (ac.state !== "running") { try { await ac.resume(); } catch {} }
      if (ac.state !== "running") return false;
      if (ligado) return true;
      ligado = true;
      saida.gain.cancelScheduledValues(ac.currentTime);
      saida.gain.setValueAtTime(saida.gain.value, ac.currentTime);
      saida.gain.linearRampToValueAtTime(0.55, ac.currentTime + 2.5);
      prox = 0; faixa = faixaAgendada;
      laco(); timer = setInterval(laco, 500);
      avisarOuvintes();
      return true;
    },
    desligar() {
      if (!ligado) return;
      ligado = false; clearInterval(timer);
      saida.gain.cancelScheduledValues(ac.currentTime);
      saida.gain.setTargetAtTime(0, ac.currentTime, 0.15);
      setTimeout(() => { if (!ligado) ac.suspend(); }, 900);
      faixa = faixaAgendada;
      avisarOuvintes();
    },
    async proxima() {
      const estava = ligado;
      if (ac && ligado) { ligado = false; clearInterval(timer); saida.gain.setTargetAtTime(0, ac.currentTime, 0.1); await new Promise((r) => setTimeout(r, 450)); ac.close(); ac = null; }
      faixaAgendada = (faixaAgendada + 1) % FAIXAS.length;
      if (estava) return this.ligar();
      avisarOuvintes();
    },
  };
})();
