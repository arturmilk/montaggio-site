/* =========================================================
   MONTAGGIO · guia.js  (só no guia o-que-e-advergame.html)
   1. Linha do tempo: a linha laranja cresce com o scroll.
   2. "Uma partida de 60 segundos" (relógio + celular), guiada pelo scroll.
      Os textos ficam no HTML (.gc = legenda, .sg = tela do celular).
   ========================================================= */
(() => {
  const tl = document.getElementById('tl'), tlLine = document.getElementById('tlLine');
  if (tl && tlLine) {
    const grow = () => {
      const r = tl.getBoundingClientRect();
      tlLine.style.transform = `scaleY(${Math.min(1, Math.max(0, (innerHeight * .7 - r.top) / r.height))})`;
    };
    addEventListener('scroll', grow, { passive: true }); addEventListener('resize', grow); grow();
  }
})();

(() => {
  const match = document.getElementById('partida');
  if (!match) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = s => match.querySelector(s);
  const $$ = s => [...match.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const eOut = t => 1 - Math.pow(1 - t, 4);
  const range = (p, a, b) => clamp((p - a) / (b - a));
  /* progresso 0→1 de uma seção alta com filho sticky */
  const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };

  const matchPin = $('#matchPin'), hand = $('#hand'), clock = $('#clock'), ph = $('#ph');
  const caps = $$('.gc'), stages = $$('.sg'), lives = $$('#lives i'), score = $('#score'), tLeft = $('#tLeft'), stage = $('#stage');

  /* altura do palco do celular → usada na queda dos itens (CSS --stage-h) */
  const setStageH = () => stage.style.setProperty('--stage-h', stage.clientHeight + 'px');
  setStageH(); addEventListener('resize', setStageH);

  /* cores de fundo: pêssego → lima → rosa → lilás → cobalto → tinta */
  const sky = [[0,[255,217,168]],[.2,[212,255,58]],[.4,[255,183,213]],[.6,[169,180,255]],[.8,[42,60,255]],[1,[18,18,18]]];
  const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
  const skyAt = p => {
    for (let i = 0; i < sky.length - 1; i++) if (p <= sky[i + 1][0]) return mix(sky[i][1], sky[i + 1][1], (p - sky[i][0]) / (sky[i + 1][0] - sky[i][0]));
    return sky[sky.length - 1][1];
  };
  /* vidas acesas por etapa (a etapa 3 é "jogou": gasta vidas) */
  const livesAt = [1, 1, 1, 4, 2, 2, 0];

  let cur = 0, lastStep = -1, last = performance.now(), running = false;

  function frame(now) {
    const dt = Math.min((now - last) / 1000, .1); last = now;
    const k = reduce ? 1 : 1 - Math.exp(-dt * 9);   /* suavização independente de FPS */
    const t = prog(match);
    cur += (t - cur) * k;
    const moving = Math.abs(t - cur) > .0004;
    if (!moving) cur = t;

    const p = range(cur, .02, .98);
    const c = skyAt(p), lum = c[0] * .299 + c[1] * .587 + c[2] * .114;
    matchPin.style.backgroundColor = `rgb(${c})`;
    matchPin.style.color = lum < 120 ? '#f3eee4' : '#121212';
    const secs = Math.round(p * 60);
    clock.innerHTML = `${String(secs).padStart(2, '0')}<small>s</small>`;
    tLeft.textContent = `${60 - secs} s`;
    const step = clamp(Math.floor(p * caps.length), 0, caps.length - 1);
    if (step !== lastStep) {
      lastStep = step;
      caps.forEach((e, i) => e.classList.toggle('on', i === step));
      stages.forEach((e, i) => e.classList.toggle('on', i === step));
      lives.forEach((e, i) => e.classList.toggle('on', i < livesAt[step]));
    }
    score.textContent = Math.round(eOut(range(p, 3 / 7, 5 / 7)) * 2480).toLocaleString('pt-BR');
    /* ponteiro: uma volta completa = 60 s */
    hand.style.transform = `rotate(${p * 360}deg)`;
    if (!reduce) {
      ph.style.transform = `translateY(${lerp(20, -10, Math.sin(p * Math.PI))}px) rotate(${lerp(-2, 2, p)}deg)`;
    }

    if (moving) requestAnimationFrame(frame); else running = false;
  }

  const kick = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  kick();
})();
