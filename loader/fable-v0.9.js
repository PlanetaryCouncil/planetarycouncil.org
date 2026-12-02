/* fable-v0.9 — Emerging from the singularity.
   Blank → a point of light → infinity-mirror tunnel → black hole → quantum singularity →
   supernova → multiverse bubbles → Planetary Council rings. Captions show a few harmless
   things the browser already knows about the visitor (nothing is sent or recorded).
   Ends with a joke "cookie" question. Skip: button, or Esc. Once per tab session.
   Usage: <script src="singularity-loader.js" data-content="#site-root"></script> as the first thing in <body>. */
(() => {
  const me = document.currentScript;
  if (document.getElementById('pc-sing')) return;
  try { if (sessionStorage.getItem('pc-sing') || /[?&]noloader\b/.test(location.search)) return; } catch (e) {}
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const content = document.querySelector(me && me.dataset.content || '#site-root');
  const css = document.createElement('style');
  css.textContent = `
  html.pc-sing-on{overflow:hidden}
  #pc-sing{position:fixed;inset:0;z-index:10000;background:#000;color:#e8f1ff;font-family:'IBM Plex Sans',system-ui,sans-serif;transition:opacity 1.2s ease}
  #pc-sing.out{opacity:0;pointer-events:none}
  #pc-sing canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  #pc-sing .cap{position:absolute;left:0;right:0;bottom:12vh;text-align:center;padding:0 20px;font:400 clamp(14px,2.2vw,19px)/1.5 'IBM Plex Mono',ui-monospace,monospace;letter-spacing:.04em;opacity:0;transition:opacity .9s ease;text-shadow:0 0 12px rgba(0,0,0,.9)}
  #pc-sing .cap.on{opacity:.92}
  #pc-sing .title{position:absolute;left:0;right:0;top:calc(50% + min(24vw,150px));text-align:center;opacity:0;transition:opacity 1.6s ease,top 1.2s ease}
  #pc-sing.asking .title{top:7vh}
  #pc-sing.asking .cap{display:none}
  #pc-sing .title.on{opacity:1}
  #pc-sing .title b{display:block;font:600 clamp(30px,6vw,64px)/1.05 'Space Grotesk',system-ui,sans-serif;letter-spacing:-.02em;color:#fff;text-shadow:0 0 30px rgba(56,198,244,.6)}
  #pc-sing .title i{font-style:normal;font:400 clamp(13px,1.8vw,16px) 'IBM Plex Mono',monospace;letter-spacing:.18em;text-transform:uppercase;color:#7fd8ff}
  #pc-sing .skip{position:absolute;right:18px;top:18px;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.4);color:#cfe3ff;font:13px 'IBM Plex Sans',sans-serif;cursor:pointer}
  #pc-sing .ask{position:absolute;left:50%;bottom:7vh;transform:translateX(-50%);width:min(440px,calc(100% - 32px));padding:20px 22px;border-radius:16px;background:rgba(6,14,30,.86);border:1px solid rgba(56,198,244,.45);box-shadow:0 0 40px -10px rgba(56,198,244,.6);text-align:center;opacity:0;transition:opacity .6s ease;pointer-events:none}
  #pc-sing .ask.on{opacity:1;pointer-events:auto}
  #pc-sing .ask p{margin:0 0 14px;font-size:16px;line-height:1.5}
  #pc-sing .ask small{display:block;margin-top:12px;font-size:12px;color:#8fa6c8}
  #pc-sing .ask button{margin:4px;padding:11px 20px;border-radius:999px;border:0;background:#15803d;color:#fff;font:600 15px 'IBM Plex Sans',sans-serif;cursor:pointer}
  #pc-sing .ask button+button{background:transparent;border:1px solid #38c6f4;color:#7fd8ff}`;
  document.head.append(css);

  const root = document.createElement('div');
  root.id = 'pc-sing';
  root.innerHTML = '<canvas aria-hidden="true"></canvas><div class="cap" aria-live="polite"></div>' +
    '<div class="title"><b>Planetary Council</b><i>emerging from the singularity</i></div>' +
    '<button class="skip" type="button">Skip</button><div class="ask" role="dialog" aria-label="One question"></div>';
  document.body.prepend(root);
  document.documentElement.classList.add('pc-sing-on');
  if (content) content.inert = true;

  const cv = root.querySelector('canvas'), cx = cv.getContext('2d');
  const cap = root.querySelector('.cap'), title = root.querySelector('.title'), ask = root.querySelector('.ask');
  let W, H, D, raf, done = false;
  const fit = () => { D = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * D; H = cv.height = innerHeight * D; };
  fit(); addEventListener('resize', fit);

  // Things the browser already knows. Shown, never sent.
  const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return ''; } })();
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  let ref = ''; try { ref = document.referrer && new URL(document.referrer).hostname; } catch (e) {}
  const lines = [
    [1.0, 'Before the beginning, nothing.'],
    [3.4, `It is ${now}${tz ? ' in ' + tz.replace(/_/g, ' ') : ''}. Time is a local illusion.`],
    [6.2, `A ${innerWidth}×${innerHeight} window into the multiverse${navigator.hardwareConcurrency ? ', ' + navigator.hardwareConcurrency + ' cores thinking with you' : ''}.`],
    [9.0, ref && ref !== location.hostname ? `You fell in through ${ref}. Everyone arrives through a different wormhole.` : `Your browser speaks ${navigator.language || 'many languages'}. So does the universe.`],
    [11.6, 'Nothing is recorded. All of this stayed in your browser.']
  ];
  let li = -1;

  const T0 = performance.now();
  const stars = Array.from({ length: 160 }, () => ({ a: Math.random() * 6.283, r: Math.random(), s: Math.random() }));
  const bubbles = Array.from({ length: 26 }, () => ({ a: Math.random() * 6.283, v: .25 + Math.random() * .6, r: .03 + Math.random() * .09, h: 180 + Math.random() * 140 }));
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const seg = (t, a, b) => ease((t - a) / (b - a));

  function ringsLogo(x, y, r, k, alpha) {
    const pts = [[0, 0], [1, 0], [-1, 0], [.5, -.866], [.5, .866], [-.5, -.866], [-.5, .866]];
    cx.save(); cx.strokeStyle = `rgba(80,190,255,${alpha})`; cx.lineWidth = 2.2 * D; cx.shadowColor = '#38c6f4'; cx.shadowBlur = 18 * D;
    pts.forEach((p, i) => { const q = Math.min(1, Math.max(0, k * 7 - i)); if (q <= 0) return;
      cx.beginPath(); cx.arc(x + p[0] * r, y + p[1] * r, r, -1.57, -1.57 + q * 6.283); cx.stroke(); });
    cx.restore();
  }

  function frame(now) {
    const t = (now - T0) / 1000, cxp = W / 2, cyp = H / 2, M = Math.min(W, H);
    cx.globalCompositeOperation = 'source-over';
    cx.fillStyle = t < 8.6 ? 'rgba(0,0,0,.28)' : 'rgba(0,4,12,.22)'; cx.fillRect(0, 0, W, H);
    cx.globalCompositeOperation = 'lighter';

    // 1. a point of light
    const pin = seg(t, 1.4, 2.4) * (1 - seg(t, 3.2, 3.8));
    if (pin > 0) { const g = cx.createRadialGradient(cxp, cyp, 0, cxp, cyp, M * .05 * (1 + .3 * Math.sin(t * 6)));
      g.addColorStop(0, `rgba(255,255,255,${pin})`); g.addColorStop(1, 'rgba(120,200,255,0)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H); }

    // 2. infinity-mirror tunnel → black hole, then collapse to a point
    const tun = seg(t, 2.8, 4.2) * (1 - seg(t, 7.6, 8.3));
    const collapse = 1 - .97 * seg(t, 7.2, 8.3);
    if (tun > 0) {
      const sp = .25 + seg(t, 3, 7) * 1.4;
      for (let i = 0; i < 26; i++) {
        const z = ((i / 26) + t * sp * .18) % 1, s = Math.pow(z, 2.4) * M * 1.1 * collapse;
        const hue = (t * 40 + i * 14) % 360, rot = t * .25 + z * 1.4;
        cx.save(); cx.translate(cxp, cyp); cx.rotate(rot);
        cx.strokeStyle = `hsla(${hue},95%,62%,${tun * z * .9})`; cx.lineWidth = (1 + z * 3) * D;
        const n = 6; cx.beginPath();
        for (let k = 0; k <= n; k++) { const a = k / n * 6.283; cx.lineTo(Math.cos(a) * s, Math.sin(a) * s); }
        cx.stroke(); cx.restore();
      }
      // black hole: accretion disc + event horizon
      const bh = seg(t, 4.4, 6.2) * collapse, R = M * .085 * bh;
      if (bh > 0) {
        for (let k = 0; k < 3; k++) { cx.save(); cx.translate(cxp, cyp); cx.rotate(t * (1.2 + k * .4)); cx.scale(1, .32 + k * .05);
          const g = cx.createRadialGradient(0, 0, R * .9, 0, 0, R * 2.6);
          g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(.25, `rgba(255,200,120,${.55 * tun})`); g.addColorStop(.6, `rgba(255,90,40,${.25 * tun})`); g.addColorStop(1, 'rgba(0,0,0,0)');
          cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, R * 2.6, 0, 6.283); cx.fill(); cx.restore(); }
        cx.globalCompositeOperation = 'source-over';
        cx.fillStyle = '#000'; cx.beginPath(); cx.arc(cxp, cyp, R, 0, 6.283); cx.fill();
        cx.strokeStyle = `rgba(255,230,190,${.8 * tun})`; cx.lineWidth = 1.5 * D; cx.stroke();
        cx.globalCompositeOperation = 'lighter';
      }
    }
    // stars pulled in
    if (t > 2.6 && t < 8.4) stars.forEach(s => { const r = ((s.r - t * .05 * (1 + s.s)) % 1 + 1) % 1 * M * .75 * collapse;
      cx.fillStyle = `rgba(200,225,255,${.6 * s.s})`; cx.fillRect(cxp + Math.cos(s.a + t * .3) * r, cyp + Math.sin(s.a + t * .3) * r, 1.6 * D, 1.6 * D); });

    // 3. quantum singularity → supernova
    const nova = seg(t, 8.3, 9.6);
    if (t > 8.3 && t < 11) {
      const fade = 1 - seg(t, 9.4, 11), R = nova * Math.hypot(W, H) * .6;
      const g = cx.createRadialGradient(cxp, cyp, 0, cxp, cyp, Math.max(1, R));
      g.addColorStop(0, `rgba(255,255,255,${fade})`); g.addColorStop(.5, `rgba(255,180,255,${.5 * fade})`); g.addColorStop(.85, `rgba(80,180,255,${.35 * fade})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    }
    // 4. multiverse bubbles
    const mv = seg(t, 9, 10.5);
    if (mv > 0) bubbles.forEach(b => { const d = (t - 9) * b.v * M * .22, x = cxp + Math.cos(b.a) * d, y = cyp + Math.sin(b.a) * d, r = b.r * M * mv;
      cx.strokeStyle = `hsla(${b.h},90%,70%,${.5 * (1 - seg(t, 13, 15))})`; cx.lineWidth = 1.2 * D; cx.beginPath(); cx.arc(x, y, r, 0, 6.283); cx.stroke();
      cx.fillStyle = `hsla(${b.h},90%,60%,.04)`; cx.fill(); });
    // 5. Planetary Council emerges
    const pc = seg(t, 10.2, 12.6);
    if (pc > 0) ringsLogo(cxp, cyp, M * .09, pc, .95);
    if (t > 11.2) title.classList.add('on');

    while (li + 1 < lines.length && t >= lines[li + 1][0]) { li++; cap.classList.remove('on'); const txt = lines[li][1];
      setTimeout(() => { cap.textContent = txt; cap.classList.add('on'); }, 350); }
    if (t > 13.2 && !ask.dataset.step) { ask.dataset.step = 1; askOne(); }
    if (!done) raf = requestAnimationFrame(frame);
  }

  function askOne() {
    cap.classList.remove('on'); root.classList.add('asking');
    ask.innerHTML = '<p>One cookie question. Do you want to get in?</p><button type="button" data-a="1">Yes, let me in</button><button type="button" data-a="0">Just looking</button><small>No cookies were baked. Not even one. Nothing you saw here was recorded or sent anywhere.</small>';
    ask.classList.add('on');
    ask.onclick = e => { const b = e.target.closest('button'); if (!b) return;
      ask.innerHTML = b.dataset.a === '1'
        ? '<p>Are you sure? There is no way back to the old system.</p><button type="button">I am sure</button><button type="button">Absolutely sure</button><small>We win when we all win.</small>'
        : '<p>Looking counts. Curiosity is how everyone gets in.</p><button type="button">Fine, let me in</button>';
      ask.onclick = e2 => { if (e2.target.closest('button')) finish(); };
      ask.querySelector('button').focus(); };
    ask.querySelector('button').focus();
  }

  function finish() {
    if (done) return; done = true;
    try { sessionStorage.setItem('pc-sing', '1'); } catch (e) {}
    root.classList.add('out');
    if (content) content.inert = false;
    document.documentElement.classList.remove('pc-sing-on');
    setTimeout(() => { cancelAnimationFrame(raf); root.remove(); removeEventListener('resize', fit); dispatchEvent(new Event('pcsingularity:done')); }, 1300);
  }
  root.querySelector('.skip').onclick = finish;
  addEventListener('keydown', e => { if (e.key === 'Escape') finish(); });
  cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
  raf = requestAnimationFrame(frame);
})();
