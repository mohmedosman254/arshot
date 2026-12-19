(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const els = {
    intro: $('#intro'), game: $('#game'), result: $('#result'),
    video: $('#video'), redflash: $('#redflash'), muzzle: $('#muzzle'),
    score: $('#score'), ammo: $('#ammo'), combo: $('#combo'), swatch: $('#swatch'),
    oppScore: $('#oppScore'), popup: $('#popup'), hitBanner: $('#hitBanner'), mpChip: $('#mpChip'),
    shootBtn: $('#shootBtn'), captureBtn: $('#captureBtn'), reloadBtn: $('#reloadBtn'),
    endBtn: $('#endBtn'), mpBtn: $('#mpBtn'),
    roomPanel: $('#roomPanel'), createRoom: $('#createRoom'), joinRoom: $('#joinRoom'),
    roomBox: $('#roomBox'), roomCode: $('#roomCode'), codeInput: $('#codeInput'),
    mpMsg: $('#mpMsg'), closeRoom: $('#closeRoom'),
    startBtn: $('#startBtn'), introErr: $('#introErr'),
    rHits: $('#rHits'), rMiss: $('#rMiss'), rAcc: $('#rAcc'), rBest: $('#rBest'), rScore: $('#rScore'),
    againBtn: $('#againBtn'), homeBtn: $('#homeBtn'),
  };

  const MAX_AMMO = 12;
  const HIT_TOLERANCE = 32; // CIE76 deltaE
  const S = {
    ammo: MAX_AMMO, score: 0, hits: 0, misses: 0, combo: 0, bestCombo: 0,
    target: null, stream: null, busy: false, reloading: false, name: 'لاعب',
  };

  /* ---------- صوت ---------- */
  let ac = null;
  function actx() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ac = new C();
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  let noise = null;
  function noiseBuf(c) {
    if (noise) return noise;
    const len = Math.floor(c.sampleRate * 0.25);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    noise = buf;
    return buf;
  }
  function env(c, peak, dur) {
    const g = c.createGain();
    g.gain.setValueAtTime(peak, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + dur);
    return g;
  }
  function shotSound() {
    const c = actx(); if (!c) return;
    const src = c.createBufferSource(); src.buffer = noiseBuf(c);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
    const g = env(c, 0.85, 0.18);
    src.connect(lp); lp.connect(g); g.connect(c.destination);
    src.start(); src.stop(c.currentTime + 0.22);
    const o = c.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(140, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(45, c.currentTime + 0.16);
    const og = env(c, 0.7, 0.2);
    o.connect(og); og.connect(c.destination);
    o.start(); o.stop(c.currentTime + 0.22);
  }
  function hitSound(step) {
    const c = actx(); if (!c) return;
    const base = 760 + Math.min(step, 5) * 90;
    [0, 0.09].forEach((t, i) => {
      const o = c.createOscillator(); o.type = 'triangle';
      o.frequency.setValueAtTime(base * (i ? 1.5 : 1), c.currentTime + t);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, c.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.35, c.currentTime + t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + t + 0.18);
      o.connect(g); g.connect(c.destination);
      o.start(c.currentTime + t); o.stop(c.currentTime + t + 0.2);
    });
  }
  function missSound() {
    const c = actx(); if (!c) return;
    const o = c.createOscillator(); o.type = 'square';
    o.frequency.setValueAtTime(170, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(90, c.currentTime + 0.12);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
    const g = env(c, 0.28, 0.14);
    o.connect(lp); lp.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + 0.16);
  }

  /* ---------- ألوان ---------- */
  function srgb(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function rgb2lab(rgb) {
    const r = srgb(rgb[0]), g = srgb(rgb[1]), b = srgb(rgb[2]);
    let x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
    let y = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 1.0;
    let z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    x = f(x); y = f(y); z = f(z);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  function deltaE(a, b) {
    const A = rgb2lab(a), B = rgb2lab(b);
    return Math.sqrt((A[0] - B[0]) ** 2 + (A[1] - B[1]) ** 2 + (A[2] - B[2]) ** 2);
  }
  const css = (c) => 'rgb(' + c.map((n) => Math.round(n)).join(',') + ')';

  /* ---------- سحب اللون ---------- */
  const samp = $('#sample');
  const sctx = samp.getContext('2d', { willReadFrequently: true });
  function sampleAt(cx, cy, patchPx) {
    const v = els.video;
    const vw = v.videoWidth, vh = v.videoHeight;
    if (!vw || !vh) return null;
    const dw = window.innerWidth, dh = window.innerHeight;
    const scale = Math.max(dw / vw, dh / vh);
    const offX = (vw * scale - dw) / 2;
    const offY = (vh * scale - dh) / 2;
    const vx = (cx + offX) / scale;
    const vy = (cy + offY) / scale;
    const p = Math.max(4, patchPx / scale);
    try {
      sctx.drawImage(v, vx - p / 2, vy - p / 2, p, p, 0, 0, 8, 8);
      const d = sctx.getImageData(0, 0, 8, 8).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      return [r / n, g / n, b / n];
    } catch (e) { return null; }
  }
  const centerColor = () => sampleAt(window.innerWidth / 2, window.innerHeight / 2, 30);

  /* ---------- HUD ---------- */
  function paintHud() {
    els.score.textContent = S.score;
    els.ammo.textContent = S.ammo;
    els.combo.textContent = '×' + Math.max(1, S.combo);
    els.shootBtn.disabled = S.ammo <= 0 || S.reloading;
  }
  let popupTimer = null;
  function popup(text, kind) {
    els.popup.textContent = text;
    els.popup.className = '';
    void els.popup.offsetWidth;
    els.popup.className = kind;
    clearTimeout(popupTimer);
    popupTimer = setTimeout(() => { els.popup.className = ''; }, 600);
  }
  let bannerTimer = null;
  function banner(text) {
    els.hitBanner.textContent = text;
    els.hitBanner.classList.remove('on');
    void els.hitBanner.offsetWidth;
    els.hitBanner.classList.add('on');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => els.hitBanner.classList.remove('on'), 1600);
  }

  /* ---------- الكاميرا ---------- */
  async function openCamera() {
    if (!window.isSecureContext) throw new Error('insecure');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('unsupported');
    const tries = [
      { video: { facingMode: { exact: 'environment' } }, audio: false },
      { video: { facingMode: 'environment' }, audio: false },
      { video: true, audio: false },
    ];
    let lastErr = null;
    for (const c of tries) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia(c);
        S.stream = stream;
        els.video.srcObject = stream;
        await new Promise((res) => {
          if (els.video.readyState >= 1) return res();
          els.video.onloadedmetadata = res;
        });
        await els.video.play().catch(() => {});
        return stream;
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error('unknown');
  }
  function cameraErrorText(e) {
    const n = e && e.name ? e.name : '';
    if (e && e.message === 'insecure')
      return 'الصفحة لازم تتفتح على https عشان المتصفح يسمح بالكاميرا. افتح اللينك اللي بيبدأ بـ https://';
    if (e && e.message === 'unsupported')
      return 'المتصفح ده مش بيدعم الكاميرا من الصفحة. جرّب تفتح اللينك في كروم.';
    if (n === 'NotAllowedError' || n === 'SecurityError' || n === 'PermissionDeniedError')
      return 'المتصفح رفض إذن الكاميرا. دوس على أيقونة القفل اللي جنب اللينك → أذونات → الكاميرا → سماح، وبعدين اعمل تحديث للصفحة.';
    if (n === 'NotFoundError' || n === 'OverconstrainedError' || n === 'DevicesNotFoundError')
      return 'مفيش كاميرا متاحة على الجهاز، أو الكاميرا الخلفية مش موجودة.';
    if (n === 'NotReadableError' || n === 'TrackStartError')
      return 'الكاميرا مشغولة بتطبيق تاني. اقفل أي تطبيق بيستخدم الكاميرا وجرّب تاني.';
    return 'حصلت مشكلة في فتح الكاميرا: ' + (n || 'خطأ غير معروف') + '. جرّب تعمل تحديث للصفحة.';
  }

  /* ---------- الضرب ---------- */
  function fireFx() {
    shotSound();
    els.redflash.classList.add('on');
    setTimeout(() => els.redflash.classList.remove('on'), 90);
    els.muzzle.classList.remove('on');
    void els.muzzle.offsetWidth;
    els.muzzle.classList.add('on');
    els.game.classList.remove('shake');
    void els.game.offsetWidth;
    els.game.classList.add('shake');
    setTimeout(() => els.game.classList.remove('shake'), 260);
    if (navigator.vibrate) { try { navigator.vibrate(25); } catch (e) {} }
  }

  function shoot() {
    if (S.busy) return;
    if (S.reloading) { popup('استنى التعبئة', 'miss'); return; }
    if (S.ammo <= 0) { popup('الذخيرة خلصت', 'miss'); return; }
    if (!S.target) { popup('سجّل لون الهدف الأول', 'miss'); return; }
    S.ammo--;
    paintHud();
    fireFx();
    const c = centerColor();
    if (!c) { popup('مش شايف الكاميرا', 'miss'); return; }
    const dist = deltaE(c, S.target);
    if (dist <= HIT_TOLERANCE) {
      S.hits++; S.combo = Math.min(S.combo + 1, 9);
      S.bestCombo = Math.max(S.bestCombo, S.combo);
      S.score += 10 * S.combo;
      hitSound(S.combo);
      popup('إصابة ×' + S.combo, 'hit');
      if (navigator.vibrate) { try { navigator.vibrate([0, 25, 40, 25]); } catch (e) {} }
      mpSend({ t: 'hit', score: S.score, combo: S.combo });
    } else {
      S.misses++; S.combo = 0;
      missSound();
      popup('خابت', 'miss');
    }
    paintHud();
  }

  function capture() {
    const c = centerColor();
    if (!c) { popup('مش شايف الكاميرا', 'miss'); return; }
    S.target = c;
    els.swatch.style.background = css(c);
    popup('تم تسجيل اللون', 'hit');
    hitSound(1);
  }

  function reload() {
    if (S.reloading || S.ammo === MAX_AMMO) return;
    S.reloading = true;
    paintHud();
    els.ammo.textContent = '…';
    setTimeout(() => {
      S.ammo = MAX_AMMO;
      S.reloading = false;
      paintHud();
      popup('تمت التعبئة', 'hit');
    }, 1100);
  }

  /* ---------- اللعب مع صاحبك (PeerJS) ---------- */
  const MP = { peer: null, conn: null, code: null, oppName: 'لاعب' };
  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

  function mpMsg(text, kind) {
    els.mpMsg.textContent = text;
    els.mpMsg.className = 'msg small' + (kind ? ' ' + kind : '');
  }
  function mpChip(text) {
    if (!text) { els.mpChip.hidden = true; els.oppScore.textContent = '—'; return; }
    els.mpChip.hidden = false;
    els.mpChip.textContent = text;
  }
  function newCode() {
    let s = '';
    for (let i = 0; i < 4; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return s;
  }
  function mpSend(obj) {
    if (MP.conn && MP.conn.open) { try { MP.conn.send(obj); } catch (e) {} }
  }
  function mpReset() {
    try { if (MP.conn) MP.conn.close(); } catch (e) {}
    try { if (MP.peer) MP.peer.destroy(); } catch (e) {}
    MP.conn = null; MP.peer = null; MP.code = null;
    mpChip('');
  }
  function bindConn(conn) {
    MP.conn = conn;
    conn.on('open', () => {
      mpMsg('متصل ✓', 'ok');
      mpChip('متصل');
      mpSend({ t: 'hi', name: S.name });
    });
    conn.on('data', (d) => {
      if (!d || typeof d !== 'object') return;
      if (d.t === 'hi') {
        MP.oppName = d.name || 'صاحبك';
        mpChip('مع ' + MP.oppName);
        mpMsg('متصل بـ ' + MP.oppName, 'ok');
      }
      if (d.t === 'hit') {
        els.oppScore.textContent = d.score | 0;
        banner('اتضربت من ' + MP.oppName);
        if (navigator.vibrate) { try { navigator.vibrate([0, 60, 50, 60]); } catch (e) {} }
      }
    });
    conn.on('close', () => { mpMsg('صاحبك خرج من الروم', 'bad'); mpChip(''); });
    conn.on('error', () => mpMsg('حصلت مشكلة في الاتصال', 'bad'));
  }
  function peerLibReady() {
    if (typeof Peer !== 'undefined') return true;
    mpMsg('مكتبة الاتصال مش محمّلة. اتأكد من النت وجرّب تاني.', 'bad');
    return false;
  }
  function hostRoom() {
    if (!peerLibReady()) return;
    mpReset();
    els.roomBox.hidden = true;
    mpMsg('بجهّز الروم…');
    const code = newCode();
    const p = new Peer('arshot-' + code, { debug: 0 });
    MP.peer = p;
    p.on('open', () => {
      MP.code = code;
      els.roomCode.textContent = code;
      els.roomBox.hidden = false;
      mpMsg('الكود جاهز — ابعتوه لصاحبك', 'ok');
    });
    p.on('connection', (c) => bindConn(c));
    p.on('error', (e) => {
      if (e.type === 'unavailable-id') { mpMsg('الكود محجوز، بجرّب كود تاني…'); setTimeout(hostRoom, 500); }
      else if (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error')
        mpMsg('مش قادر أوصل بسيرفر الاتصال. جرّب نت تاني.', 'bad');
      else mpMsg('خطأ في الاتصال: ' + e.type, 'bad');
    });
  }
  function joinRoom() {
    if (!peerLibReady()) return;
    const code = (els.codeInput.value || '').toUpperCase().replace(/[^A-Z]/g, '');
    els.codeInput.value = code;
    if (code.length !== 4) { mpMsg('الكود ٤ حروف.', 'bad'); return; }
    mpReset();
    mpMsg('بدور على الروم…');
    const p = new Peer({ debug: 0 });
    MP.peer = p;
    p.on('open', () => {
      const c = p.connect('arshot-' + code, { reliable: true });
      bindConn(c);
      c.on('error', () => mpMsg('مفيش روم بالكود ده. اتأكد من الكود.', 'bad'));
    });
    p.on('error', (e) => {
      if (e.type === 'peer-unavailable') mpMsg('مفيش روم بالكود ده. اتأكد من الكود.', 'bad');
      else if (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error')
        mpMsg('مش قادر أوصل بسيرفر الاتصال. جرّب نت تاني.', 'bad');
      else mpMsg('خطأ في الاتصال: ' + e.type, 'bad');
    });
  }

  /* ---------- الشاشات ---------- */
  function resetGame() {
    S.ammo = MAX_AMMO; S.score = 0; S.hits = 0; S.misses = 0;
    S.combo = 0; S.bestCombo = 0; S.reloading = false; S.busy = false;
    paintHud();
  }
  els.startBtn.addEventListener('click', async () => {
    els.introErr.hidden = true;
    els.startBtn.disabled = true;
    els.startBtn.textContent = 'بيفتح الكاميرا…';
    actx();
    try {
      await openCamera();
      resetGame();
      els.intro.hidden = true;
      els.game.hidden = false;
    } catch (e) {
      els.introErr.textContent = cameraErrorText(e);
      els.introErr.hidden = false;
    } finally {
      els.startBtn.disabled = false;
      els.startBtn.textContent = 'شغّل الكاميرا والعب';
    }
  });
  els.shootBtn.addEventListener('click', shoot);
  els.captureBtn.addEventListener('click', capture);
  els.reloadBtn.addEventListener('click', reload);
  els.mpBtn.addEventListener('click', () => { els.roomPanel.hidden = false; });
  els.closeRoom.addEventListener('click', () => { els.roomPanel.hidden = true; });
  els.createRoom.addEventListener('click', hostRoom);
  els.joinRoom.addEventListener('click', joinRoom);
  els.endBtn.addEventListener('click', () => {
    const total = S.hits + S.misses;
    els.rHits.textContent = S.hits;
    els.rMiss.textContent = S.misses;
    els.rAcc.textContent = (total ? Math.round((S.hits / total) * 100) : 0) + '%';
    els.rBest.textContent = '×' + Math.max(1, S.bestCombo);
    els.rScore.textContent = S.score;
    els.game.hidden = true;
    els.result.hidden = false;
  });
  els.againBtn.addEventListener('click', () => {
    resetGame();
    els.result.hidden = true;
    els.game.hidden = false;
  });
  els.homeBtn.addEventListener('click', () => {
    els.result.hidden = true;
    els.intro.hidden = false;
  });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !els.game.hidden) { e.preventDefault(); shoot(); }
  });
  window.__arshot = { S, MP, shoot, capture, sampleAt, deltaE, hostRoom, joinRoom };
})();
