(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const els = {
    intro: $('#intro'), game: $('#game'), result: $('#result'),
    video: $('#video'), redflash: $('#redflash'), muzzle: $('#muzzle'),
    score: $('#score'), ammo: $('#ammo'), combo: $('#combo'), swatch: null,
    wName: $('#wName'), oppScore: $('#oppScore'), popup: $('#popup'),
    hitBanner: $('#hitBanner'), mpChip: $('#mpChip'), sensorChip: $('#sensorChip'),
    hpBar: $('#hpBar'), hpNum: $('#hpNum'), pickupToast: $('#pickupToast'),
    oppHpWrap: $('#oppHpWrap'), oppHpBar: $('#oppHpBar'), oppHpNum: $('#oppHpNum'),
    roundBanner: $('#roundBanner'), roundEnd: $('#roundEnd'), reTitle: $('#reTitle'),
    reScore: $('#reScore'), matchEnd: $('#matchEnd'), meTitle: $('#meTitle'),
    meScore: $('#meScore'), rematchBtn: $('#rematchBtn'), meExit: $('#meExit'),
    startMatch: $('#startMatch'), nameInput: $('#nameInput'), settingsBtn: $('#settingsBtn'),
    settingsPanel: $('#settingsPanel'), breakOpts: $('#breakOpts'), breakInput: $('#breakInput'),
    closeSettings: $('#closeSettings'), myNameChip: $('#myNameChip'), dmgLayer: $('#dmgLayer'),
    reSub: $('#reSub'), reCountdown: $('#reCountdown'),
    world: $('#world'), gunWrap: $('#gunWrap'),
    shootBtn: $('#shootBtn'), captureBtn: $('#captureBtn'), reloadBtn: $('#reloadBtn'),
    endBtn: $('#endBtn'), mpBtn: $('#mpBtn'),
    roomPanel: $('#roomPanel'), createRoom: $('#createRoom'), joinRoom: $('#joinRoom'),
    roomBox: $('#roomBox'), roomCode: $('#roomCode'), codeInput: $('#codeInput'),
    mpMsg: $('#mpMsg'), closeRoom: $('#closeRoom'),
    weaponPanel: $('#weaponPanel'), weaponList: $('#weaponList'), closeWeapons: $('#closeWeapons'),
    startBtn: $('#startBtn'), introErr: $('#introErr'),
    rHits: $('#rHits'), rMiss: $('#rMiss'), rAcc: $('#rAcc'), rBest: $('#rBest'), rScore: $('#rScore'),
    againBtn: $('#againBtn'), homeBtn: $('#homeBtn'),
  };

  const MAX_HP = 200;
  const HIT_TOLERANCE = 32;      // CIE76 deltaE
  const WEAPONS = [
    { id: 'pistol',  name: 'مسدس',  rate: 420, ammo: 12, dmg: 10, reload: 1100, gain: 10 },
    { id: 'smg',     name: 'رشاش',  rate: 120, ammo: 30, dmg: 6,  reload: 1400, gain: 6  },
    { id: 'sniper',  name: 'سنيبر', rate: 1250, ammo: 5, dmg: 30, reload: 1700, gain: 30 },
    { id: 'bazooka', name: 'بازوكا', rate: 1500, ammo: 3, dmg: 40, reload: 1900, gain: 40 },
  ];

  const S = {
    hp: MAX_HP, score: 0, hits: 0, misses: 0, combo: 0, bestCombo: 0,
    target: null, stream: null, reloading: false, name: 'لاعب',
    weapon: 'pistol', level: 0, ammo: {}, lastShot: 0, cooldown: false,
    markers: [], yaw: 0, pitch: 0, haveSensor: false,
  };
  WEAPONS.forEach((w) => { S.ammo[w.id] = w.ammo; });
  let breakMs = 5000;
  try { const v = parseInt(localStorage.getItem('arshot_break') || '', 10); if (v >= 1 && v <= 60) breakMs = v * 1000; } catch (e) {}
  const MATCH = { on: false, round: 0, myWins: 0, oppWins: 0, state: 'idle', myPicked: false, oppPicked: false, oppHp: MAX_HP };
  const weaponOf = (id) => WEAPONS.find((w) => w.id === id) || WEAPONS[0];
  const curWeapon = () => weaponOf(S.weapon);
  const dmgOf = (w) => Math.round(w.dmg * (1 + S.level * 0.35));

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
    const len = Math.floor(c.sampleRate * 0.3);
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
  function shotSound(kind) {
    const c = actx(); if (!c) return;
    const heavy = kind === 'bazooka' || kind === 'sniper';
    const src = c.createBufferSource(); src.buffer = noiseBuf(c);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = kind === 'smg' ? 2600 : kind === 'sniper' ? 1200 : 1800;
    const g = env(c, kind === 'smg' ? 0.5 : 0.9, heavy ? 0.3 : 0.16);
    src.connect(lp); lp.connect(g); g.connect(c.destination);
    src.start(); src.stop(c.currentTime + 0.34);
    const o = c.createOscillator(); o.type = 'sine';
    const f0 = kind === 'bazooka' ? 90 : kind === 'sniper' ? 120 : 150;
    o.frequency.setValueAtTime(f0, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(40, c.currentTime + 0.22);
    const og = env(c, heavy ? 0.9 : 0.6, 0.26);
    o.connect(og); og.connect(c.destination);
    o.start(); o.stop(c.currentTime + 0.3);
  }
  function blip(freq, type, peak, dur) {
    const c = actx(); if (!c) return;
    const o = c.createOscillator(); o.type = type || 'triangle';
    o.frequency.setValueAtTime(freq, c.currentTime);
    const g = env(c, peak || 0.3, dur || 0.16);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + (dur || 0.16) + 0.02);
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
    const w = curWeapon();
    els.score.textContent = S.score;
    els.ammo.textContent = S.reloading ? '…' : S.ammo[w.id];
    els.combo.textContent = '×' + Math.max(1, S.combo);
    els.wName.textContent = w.name + (S.level ? ' +' + S.level : '');
    els.hpNum.textContent = S.hp;
    if (els.oppHpBar) {
      els.oppHpBar.style.width = Math.max(0, Math.min(100, (MATCH.oppHp / MAX_HP) * 100)) + '%';
      els.oppHpNum.textContent = MATCH.oppHp;
    }
    els.hpBar.style.width = Math.max(0, Math.min(100, (S.hp / MAX_HP) * 100)) + '%';
    els.hpBar.classList.toggle('low', S.hp <= 35);
    els.shootBtn.disabled = S.ammo[w.id] <= 0 || S.reloading;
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
  let toastTimer = null;
  function toast(text) {
    els.pickupToast.textContent = text;
    els.pickupToast.classList.remove('on');
    void els.pickupToast.offsetWidth;
    els.pickupToast.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.pickupToast.classList.remove('on'), 1300);
  }

  function dmgFloat(amount, hurt) {
    const d = document.createElement('div');
    d.className = 'dmgNum' + (hurt ? ' hurt' : '');
    d.textContent = (hurt ? '-' : '') + amount;
    const W = window.innerWidth, H = window.innerHeight;
    d.style.left = (W / 2 + (Math.random() * 90 - 45)) + 'px';
    d.style.top = (H / 2 + (Math.random() * 50 - 25)) + 'px';
    els.dmgLayer.appendChild(d);
    setTimeout(() => d.remove(), 1000);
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

  /* ---------- شكل السلاح ---------- */
  const GUN_STYLE = 'fill="rgba(16,20,24,.95)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  function gunSvg(id) {
    const col = id === 'smg' ? '#00e5ff' : id === 'sniper' ? '#ffd400' : id === 'bazooka' ? '#ff7a00' : '#39ff14';
    let body = '';
    if (id === 'smg') {
      body = '<rect x="20" y="40" width="168" height="26" rx="6"/><rect x="150" y="66" width="22" height="48" rx="4"/>' +
        '<path d="M58 66 h32 l-8 50 H48 Z"/><path d="M102 66 v9 a16 16 0 0 0 30 0 V66" fill="none"/>' +
        '<rect x="6" y="44" width="16" height="18" rx="3"/><rect x="188" y="44" width="34" height="12" rx="4"/>';
    } else if (id === 'sniper') {
      body = '<rect x="14" y="54" width="150" height="18" rx="4"/><rect x="164" y="58" width="88" height="8" rx="3"/>' +
        '<rect x="64" y="30" width="76" height="16" rx="7"/><circle cx="70" cy="38" r="10"/><circle cx="134" cy="38" r="10"/>' +
        '<path d="M58 72 h28 l-8 50 H48 Z"/><path d="M94 72 v8 a14 14 0 0 0 26 0 V72" fill="none"/>' +
        '<rect x="6" y="46" width="12" height="34" rx="4"/>';
    } else if (id === 'bazooka') {
      body = '<rect x="12" y="32" width="188" height="36" rx="18"/><rect x="198" y="22" width="28" height="54" rx="10"/>' +
        '<path d="M84 66 h34 l-10 56 H72 Z"/><path d="M128 66 v8 a14 14 0 0 0 26 0 V66" fill="none"/>';
    } else {
      body = '<rect x="28" y="34" width="152" height="26" rx="6"/><rect x="180" y="40" width="16" height="14" rx="3"/>' +
        '<rect x="168" y="24" width="8" height="10" rx="2" fill="' + col + '" stroke="none"/>' +
        '<rect x="40" y="24" width="14" height="10" rx="2" fill="' + col + '" stroke="none"/>' +
        '<path d="M60 60 h36 l-8 64 H42 Z"/><path d="M104 60 v10 a17 17 0 0 0 34 0 V60" fill="none"/>';
    }
    return '<svg viewBox="0 0 240 150" aria-hidden="true"><g ' + GUN_STYLE + ' stroke="' + col + '">' + body + '</g></svg>';
  }
  function paintGun() {
    els.gunWrap.innerHTML = gunSvg(S.weapon);
  }

  /* ---------- عناصر العالم ---------- */
  const FOV_H = 62;
  let sensorYaw = 0, sensorPitch = 0, dragYaw = 0, dragPitch = 0, dragging = false, lastX = 0, lastY = 0;

  function placeMarkers() {
    els.world.innerHTML = '';
    S.markers = [];
    const kinds = ['weapon', 'weapon', 'upgrade', 'health', 'weapon', 'health'];
    kinds.forEach((kind, i) => {
      const el = document.createElement('div');
      el.className = 'marker ' + kind;
      const icon = kind === 'health'
        ? '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M12 21s-7-4.6-7-9.4A4.6 4.6 0 0 1 12 8a4.6 4.6 0 0 1 7 3.6C19 16.4 12 21 12 21z" fill="currentColor"/></svg>'
        : kind === 'upgrade'
        ? '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M12 3l8 14H4z" fill="currentColor"/><rect x="10" y="18" width="4" height="3" fill="currentColor"/></svg>'
        : '<svg width="32" height="32" viewBox="0 0 32 32"><path d="M2 13h21v6h-9l-3 7H7l2-7H2z" fill="currentColor"/><rect x="23" y="11" width="7" height="4" fill="currentColor"/></svg>';
      const lbl = kind === 'health' ? 'صحة' : kind === 'upgrade' ? 'ترقية' : 'سلاح';
      el.style.left = '0px';
      el.style.top = '0px';
      el.innerHTML = '<div class="box">' + icon + '</div><div class="lbl">' + lbl + '</div>';
      els.world.appendChild(el);
      S.markers.push({
        kind, el, dead: false, hot: false,
        yaw: (i * 58 + 26) % 360,
        pitch: i % 2 ? 7 : -5,
        dist: 0.55 + ((i * 7) % 5) / 12,
      });
    });
  }
  function renderMarkers() {
    const W = window.innerWidth, H = window.innerHeight;
    const degPerPx = FOV_H / W;
    S.markers.forEach((m) => {
      if (m.dead) { if (m.el.style.visibility !== 'hidden') m.el.style.visibility = 'hidden'; m.hot = false; return; }
      if (m.el.style.visibility === 'hidden') m.el.style.visibility = 'visible';
      const dy = ((m.yaw - S.yaw + 540) % 360) - 180;
      const dx = dy / degPerPx;
      const x = W / 2 + dx;
      const y = H / 2 - (m.pitch - S.pitch) * (H / 70);
      const scale = 0.7 + m.dist * 0.6;
      m.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + scale.toFixed(2) + ')';
      const fade = Math.min(1, Math.max(0, 1 - (Math.abs(dy) - 60) / 40));
      if (m.el.style.opacity !== String(fade.toFixed(2))) m.el.style.opacity = fade.toFixed(2);
      const hot = Math.abs(dx) < 46 && Math.abs(y - H / 2) < 100;
      if (hot !== m.hot) { m.hot = hot; m.el.classList.toggle('hot', hot); }
    });
  }
  let smoothYaw = 0, smoothPitch = 0, loopOn = false;
  function loop() {
    const targetYaw = (sensorYaw + dragYaw + 720) % 360;
    let d = ((targetYaw - smoothYaw + 540) % 360) - 180;
    smoothYaw = (smoothYaw + d * 0.2 + 360) % 360;
    smoothPitch += ((sensorPitch + dragPitch) - smoothPitch) * 0.2;
    S.yaw = smoothYaw;
    S.pitch = Math.max(-30, Math.min(30, smoothPitch));
    renderMarkers();
    requestAnimationFrame(loop);
  }

  function startSensors() {
    const handler = (e) => {
      const alpha = (e.webkitCompassHeading != null) ? e.webkitCompassHeading : e.alpha;
      if (alpha == null) return;
      S.haveSensor = true;
      els.sensorChip.hidden = true;
      sensorYaw = (e.webkitCompassHeading != null) ? e.webkitCompassHeading : (360 - alpha);
      sensorPitch = Math.max(-30, Math.min(30, (e.beta || 60) - 60));
    };
  'use strict';
  const $ = (s) => document.querySelector(s);
  const els = {
    intro: $('#intro'), game: $('#game'), result: $('#result'),
    video: $('#video'), redflash: $('#redflash'), muzzle: $('#muzzle'),
    score: $('#score'), ammo: $('#ammo'), combo: $('#combo'), swatch: null,
    wName: $('#wName'), oppScore: $('#oppScore'), popup: $('#popup'),
    hitBanner: $('#hitBanner'), mpChip: $('#mpChip'), sensorChip: $('#sensorChip'),
    hpBar: $('#hpBar'), hpNum: $('#hpNum'), pickupToast: $('#pickupToast'),
    oppHpWrap: $('#oppHpWrap'), oppHpBar: $('#oppHpBar'), oppHpNum: $('#oppHpNum'),
    roundBanner: $('#roundBanner'), roundEnd: $('#roundEnd'), reTitle: $('#reTitle'),
    reScore: $('#reScore'), matchEnd: $('#matchEnd'), meTitle: $('#meTitle'),
    meScore: $('#meScore'), rematchBtn: $('#rematchBtn'), meExit: $('#meExit'),
    startMatch: $('#startMatch'), nameplate: $('#nameplate'), npName: $('#npName'), nameInput: $('#nameInput'), settingsBtn: $('#settingsBtn'),
    settingsPanel: $('#settingsPanel'), breakOpts: $('#breakOpts'), breakInput: $('#breakInput'),
    closeSettings: $('#closeSettings'), myNameChip: $('#myNameChip'), dmgLayer: $('#dmgLayer'),
    reSub: $('#reSub'), reCountdown: $('#reCountdown'),
    world: $('#world'), gunWrap: $('#gunWrap'),
    shootBtn: $('#shootBtn'), captureBtn: $('#captureBtn'), reloadBtn: $('#reloadBtn'),
    endBtn: $('#endBtn'), mpBtn: $('#mpBtn'),
    roomPanel: $('#roomPanel'), createRoom: $('#createRoom'), joinRoom: $('#joinRoom'),
    roomBox: $('#roomBox'), roomCode: $('#roomCode'), codeInput: $('#codeInput'),
    mpMsg: $('#mpMsg'), closeRoom: $('#closeRoom'),
    weaponPanel: $('#weaponPanel'), weaponList: $('#weaponList'), closeWeapons: $('#closeWeapons'),
    startBtn: $('#startBtn'), introErr: $('#introErr'),
    rHits: $('#rHits'), rMiss: $('#rMiss'), rAcc: $('#rAcc'), rBest: $('#rBest'), rScore: $('#rScore'),
    againBtn: $('#againBtn'), homeBtn: $('#homeBtn'),
  };

  const MAX_HP = 200;
  const HIT_TOLERANCE = 32;      // CIE76 deltaE
  const WEAPONS = [
    { id: 'pistol',  name: 'مسدس',  rate: 420, ammo: 12, dmg: 10, reload: 1100, gain: 10 },
    { id: 'smg',     name: 'رشاش',  rate: 120, ammo: 30, dmg: 6,  reload: 1400, gain: 6  },
    { id: 'sniper',  name: 'سنيبر', rate: 1250, ammo: 5, dmg: 30, reload: 1700, gain: 30 },
    { id: 'bazooka', name: 'بازوكا', rate: 1500, ammo: 3, dmg: 40, reload: 1900, gain: 40 },
  ];

  const S = {
    hp: MAX_HP, score: 0, hits: 0, misses: 0, combo: 0, bestCombo: 0,
    target: null, stream: null, reloading: false, name: 'لاعب',
    weapon: 'pistol', level: 0, ammo: {}, lastShot: 0, cooldown: false,
    markers: [], yaw: 0, pitch: 0, haveSensor: false,
  };
  WEAPONS.forEach((w) => { S.ammo[w.id] = w.ammo; });
  let breakMs = 5000;
  try { const v = parseInt(localStorage.getItem('arshot_break') || '', 10); if (v >= 1 && v <= 60) breakMs = v * 1000; } catch (e) {}
  const MATCH = { on: false, round: 0, myWins: 0, oppWins: 0, state: 'idle', myPicked: false, oppPicked: false, oppHp: MAX_HP };
  const weaponOf = (id) => WEAPONS.find((w) => w.id === id) || WEAPONS[0];
  const curWeapon = () => weaponOf(S.weapon);
  const dmgOf = (w) => Math.round(w.dmg * (1 + S.level * 0.35));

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
    const len = Math.floor(c.sampleRate * 0.3);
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
  function shotSound(kind) {
    const c = actx(); if (!c) return;
    const heavy = kind === 'bazooka' || kind === 'sniper';
    const src = c.createBufferSource(); src.buffer = noiseBuf(c);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = kind === 'smg' ? 2600 : kind === 'sniper' ? 1200 : 1800;
    const g = env(c, kind === 'smg' ? 0.5 : 0.9, heavy ? 0.3 : 0.16);
    src.connect(lp); lp.connect(g); g.connect(c.destination);
    src.start(); src.stop(c.currentTime + 0.34);
    const o = c.createOscillator(); o.type = 'sine';
    const f0 = kind === 'bazooka' ? 90 : kind === 'sniper' ? 120 : 150;
    o.frequency.setValueAtTime(f0, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(40, c.currentTime + 0.22);
    const og = env(c, heavy ? 0.9 : 0.6, 0.26);
    o.connect(og); og.connect(c.destination);
    o.start(); o.stop(c.currentTime + 0.3);
  }
  function blip(freq, type, peak, dur) {
    const c = actx(); if (!c) return;
    const o = c.createOscillator(); o.type = type || 'triangle';
    o.frequency.setValueAtTime(freq, c.currentTime);
    const g = env(c, peak || 0.3, dur || 0.16);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + (dur || 0.16) + 0.02);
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
    const w = curWeapon();
    els.score.textContent = S.score;
    els.ammo.textContent = S.reloading ? '…' : S.ammo[w.id];
    els.combo.textContent = '×' + Math.max(1, S.combo);
    els.wName.textContent = w.name + (S.level ? ' +' + S.level : '');
    els.hpNum.textContent = S.hp;
    if (els.oppHpBar) {
      els.oppHpBar.style.width = Math.max(0, Math.min(100, (MATCH.oppHp / MAX_HP) * 100)) + '%';
      els.oppHpNum.textContent = MATCH.oppHp;
    }
    els.hpBar.style.width = Math.max(0, Math.min(100, (S.hp / MAX_HP) * 100)) + '%';
    els.hpBar.classList.toggle('low', S.hp <= 35);
    els.shootBtn.disabled = S.ammo[w.id] <= 0 || S.reloading;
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
  let toastTimer = null;
  function toast(text) {
    els.pickupToast.textContent = text;
    els.pickupToast.classList.remove('on');
    void els.pickupToast.offsetWidth;
    els.pickupToast.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.pickupToast.classList.remove('on'), 1300);
  }

  function dmgFloat(amount, hurt) {
    const d = document.createElement('div');
    d.className = 'dmgNum' + (hurt ? ' hurt' : '');
    d.textContent = (hurt ? '-' : '') + amount;
    const W = window.innerWidth, H = window.innerHeight;
    d.style.left = (W / 2 + (Math.random() * 90 - 45)) + 'px';
    d.style.top = (H / 2 + (Math.random() * 50 - 25)) + 'px';
    els.dmgLayer.appendChild(d);
    setTimeout(() => d.remove(), 1000);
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

  /* ---------- شكل السلاح ---------- */
  const GUN_DEFS = `<defs>
    <linearGradient id="gm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#616b74"/><stop offset=".45" stop-color="#39424a"/><stop offset="1" stop-color="#171c21"/></linearGradient>
    <linearGradient id="gm2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2e353c"/><stop offset="1" stop-color="#12161a"/></linearGradient>
    <linearGradient id="sk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d29d72"/><stop offset="1" stop-color="#9d6a45"/></linearGradient>
    <linearGradient id="sl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f3942"/><stop offset="1" stop-color="#14181d"/></linearGradient>
  </defs>`;

  function armAndHand() {
    return `
      <path d="M150 168 q46 16 96 42 l-12 34 q-54 -20 -102 -32 z" fill="url(#sk)"/>
      <path d="M234 204 q32 16 56 40 l0 34 -46 -6 q-12 -26 -22 -40 z" fill="url(#sl)"/>
      <path d="M234 204 q-8 18 2 30 q18 8 34 6 q-6 -22 -12 -32 z" fill="#3c464f"/>
      <path d="M234 204 q-8 18 2 30" stroke="#2b3238" stroke-width="3" fill="none" opacity=".7"/>
      <path d="M104 108 q28 -12 48 0 l8 64 q-24 12 -50 2 z" fill="url(#sk)"/>
      <g stroke="#8d5f3d" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round">
        <path d="M112 124 q22 6 44 2"/><path d="M112 140 q22 6 44 2"/><path d="M112 156 q22 6 44 2"/>
      </g>
      <g fill="url(#sk)">
        <rect x="138" y="112" width="44" height="13" rx="6"/>
        <rect x="140" y="127" width="44" height="13" rx="6"/>
        <rect x="142" y="142" width="42" height="13" rx="6"/>
        <rect x="146" y="157" width="38" height="12" rx="6"/>
      </g>
      <path d="M150 90 q26 -4 32 10 q4 10 -8 12 q-16 3 -26 -8 z" fill="url(#sk)"/>
      <path d="M150 90 q26 -4 32 10" stroke="#8d5f3d" stroke-width="3" fill="none" opacity=".45"/>`;
  }
  function weaponBody(id) {
    if (id === 'smg') {
      return `<rect x="26" y="66" width="164" height="30" rx="5" fill="url(#gm)"/>
        <rect x="10" y="72" width="18" height="16" rx="3" fill="url(#gm2)"/>
        <rect x="70" y="96" width="34" height="62" rx="5" fill="url(#gm2)"/>
        <path d="M70 96 h34 l-6 20 H76 z" fill="#4b545c" opacity=".8"/>
        <rect x="150" y="60" width="44" height="10" rx="4" fill="url(#gm2)"/>
        <rect x="40" y="70" width="10" height="22" fill="#0d1114" opacity=".6"/>
        <rect x="56" y="70" width="10" height="22" fill="#0d1114" opacity=".6"/>`;
    }
    if (id === 'sniper') {
      return `<rect x="8" y="76" width="206" height="10" rx="4" fill="url(#gm2)"/>
        <rect x="96" y="64" width="110" height="30" rx="6" fill="url(#gm)"/>
        <rect x="104" y="40" width="86" height="20" rx="9" fill="url(#gm2)"/>
        <circle cx="110" cy="50" r="12" fill="#0b0f12" stroke="#5b646d" stroke-width="3"/>
        <circle cx="184" cy="50" r="12" fill="#0b0f12" stroke="#5b646d" stroke-width="3"/>
        <rect x="150" y="90" width="10" height="26" rx="3" fill="url(#gm2)"/>
        <rect x="206" y="70" width="26" height="22" rx="5" fill="url(#gm2)"/>`;
    }
    if (id === 'bazooka') {
      return `<rect x="18" y="56" width="182" height="46" rx="20" fill="url(#gm)"/>
        <rect x="0" y="46" width="26" height="66" rx="9" fill="url(#gm2)"/>
        <rect x="40" y="62" width="120" height="8" rx="4" fill="#6d7781" opacity=".5"/>
        <rect x="150" y="40" width="46" height="14" rx="6" fill="url(#gm2)"/>
        <circle cx="196" cy="79" r="7" fill="#ff7a00" opacity=".85"/>`;
    }
    return `<rect x="40" y="70" width="132" height="28" rx="5" fill="url(#gm)"/>
      <rect x="24" y="76" width="18" height="16" rx="3" fill="url(#gm2)"/>
      <rect x="60" y="74" width="9" height="20" fill="#0d1114" opacity=".55"/>
      <rect x="76" y="74" width="9" height="20" fill="#0d1114" opacity=".55"/>
      <rect x="92" y="74" width="9" height="20" fill="#0d1114" opacity=".55"/>
      <rect x="150" y="66" width="16" height="8" rx="2" fill="#3a434a"/>`;
  }
  function gunSvg(id) {
    const grip = `<path d="M132 96 h42 l-12 78 h-40 z" fill="url(#gm2)"/><path d="M170 100 q14 6 8 18 q-6 10 -16 6" fill="none" stroke="#2b3238" stroke-width="4"/>
      <path d="M132 96 h42 l-4 12 h-40 z" fill="#4a545c" opacity=".7"/>`;
    return '<svg viewBox="0 0 300 250" preserveAspectRatio="xMidYMax meet">' + GUN_DEFS +
      '<g transform="rotate(13 170 150)">' + armAndHand() + weaponBody(id) + grip +
      '</g></svg>';
  }
  function paintGun() {
    els.gunWrap.innerHTML = gunSvg(S.weapon);
  }

  /* ---------- عناصر العالم ---------- */
  const FOV_H = 62;
  let sensorYaw = 0, sensorPitch = 0, dragYaw = 0, dragPitch = 0, dragging = false, lastX = 0, lastY = 0;

  function placeMarkers() {
    els.world.innerHTML = '';
    S.markers = [];
    const kinds = ['weapon', 'weapon', 'upgrade', 'health', 'weapon', 'health'];
    kinds.forEach((kind, i) => {
      const el = document.createElement('div');
      el.className = 'marker ' + kind;
      const icon = kind === 'health'
        ? '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M12 21s-7-4.6-7-9.4A4.6 4.6 0 0 1 12 8a4.6 4.6 0 0 1 7 3.6C19 16.4 12 21 12 21z" fill="currentColor"/></svg>'
        : kind === 'upgrade'
        ? '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M12 3l8 14H4z" fill="currentColor"/><rect x="10" y="18" width="4" height="3" fill="currentColor"/></svg>'
        : '<svg width="32" height="32" viewBox="0 0 32 32"><path d="M2 13h21v6h-9l-3 7H7l2-7H2z" fill="currentColor"/><rect x="23" y="11" width="7" height="4" fill="currentColor"/></svg>';
      const lbl = kind === 'health' ? 'صحة' : kind === 'upgrade' ? 'ترقية' : 'سلاح';
      el.style.left = '0px';
      el.style.top = '0px';
      el.innerHTML = '<div class="box">' + icon + '</div><div class="lbl">' + lbl + '</div>';
      els.world.appendChild(el);
      S.markers.push({
        kind, el, dead: false, hot: false,
        yaw: (i * 58 + 26) % 360,
        pitch: i % 2 ? 7 : -5,
        dist: 0.55 + ((i * 7) % 5) / 12,
      });
    });
  }
  function renderMarkers() {
    const W = window.innerWidth, H = window.innerHeight;
    const degPerPx = FOV_H / W;
    S.markers.forEach((m) => {
      if (m.dead) { if (m.el.style.visibility !== 'hidden') m.el.style.visibility = 'hidden'; m.hot = false; return; }
      if (m.el.style.visibility === 'hidden') m.el.style.visibility = 'visible';
      const dy = ((m.yaw - S.yaw + 540) % 360) - 180;
      const dx = dy / degPerPx;
      const x = W / 2 + dx;
      const y = H / 2 - (m.pitch - S.pitch) * (H / 70);
      const scale = 0.7 + m.dist * 0.6;
      m.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + scale.toFixed(2) + ')';
      const fade = Math.min(1, Math.max(0, 1 - (Math.abs(dy) - 60) / 40));
      if (m.el.style.opacity !== String(fade.toFixed(2))) m.el.style.opacity = fade.toFixed(2);
      const hot = Math.abs(dx) < 46 && Math.abs(y - H / 2) < 100;
      if (hot !== m.hot) { m.hot = hot; m.el.classList.toggle('hot', hot); }
    });
  }
  let smoothYaw = 0, smoothPitch = 0, loopOn = false;
  function loop() {
    const targetYaw = (sensorYaw + dragYaw + 720) % 360;
    let d = ((targetYaw - smoothYaw + 540) % 360) - 180;
    smoothYaw = (smoothYaw + d * 0.2 + 360) % 360;
    smoothPitch += ((sensorPitch + dragPitch) - smoothPitch) * 0.2;
    S.yaw = smoothYaw;
    S.pitch = Math.max(-30, Math.min(30, smoothPitch));
    renderMarkers();
    requestAnimationFrame(loop);
  }

  function startSensors() {
    const handler = (e) => {
      const alpha = (e.webkitCompassHeading != null) ? e.webkitCompassHeading : e.alpha;
      if (alpha == null) return;
      S.haveSensor = true;
      els.sensorChip.hidden = true;
      sensorYaw = (e.webkitCompassHeading != null) ? e.webkitCompassHeading : (360 - alpha);
      sensorPitch = Math.max(-30, Math.min(30, (e.beta || 60) - 60));
    };
    window.addEventListener('deviceorientationabsolute', handler, true);
    window.addEventListener('deviceorientation', handler, true);
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().catch(() => {});
    }
    setTimeout(() => {
      if (!S.haveSensor) {
        els.sensorChip.hidden = false;
        els.sensorChip.textContent = 'الحساسات مش متاحة — اسحب بإصبعك على الشاشة تلف حوالين نفسك';
      }
    }, 2500);
  }
  els.game.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, input, .panel')) return;
    dragging = true; lastX = e.clientX; lastY = e.clientY;
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dragYaw += (e.clientX - lastX) * 0.22;
    dragPitch = Math.max(-35, Math.min(35, dragPitch - (e.clientY - lastY) * 0.18));
    lastX = e.clientX; lastY = e.clientY;
  });
  window.addEventListener('pointerup', () => { dragging = false; });
  window.addEventListener('pointercancel', () => { dragging = false; });

  function collect(m) {
    m.dead = true;
    m.el.style.display = 'none';
    setTimeout(() => {
      m.dead = false;
      m.yaw = (m.yaw + 97) % 360;
      m.pitch = (Math.random() * 16) - 8;
    }, 15000);
    blip(880, 'square', 0.25, 0.1);
    if (m.kind === 'weapon') {
      openWeapons();
    } else if (m.kind === 'upgrade') {
      upgradeWeapon();
    } else {
      S.hp = Math.min(MAX_HP, S.hp + 40);
      toast('صحة +40');
      paintHud();
    }
  }
  function upgradeWeapon() {
    const idx = WEAPONS.findIndex((w) => w.id === S.weapon);
    if (idx < WEAPONS.length - 1) {
      S.weapon = WEAPONS[idx + 1].id;
      S.ammo[S.weapon] = weaponOf(S.weapon).ammo;
      toast('ترقية! بقت ' + weaponOf(S.weapon).name);
    } else {
      S.level = Math.min(3, S.level + 1);
      S.ammo[S.weapon] = weaponOf(S.weapon).ammo;
      toast('ترقية! قوة أعلى +' + S.level);
    }
    paintGun();
    paintHud();
    mpSend({ t: 'state', weapon: S.weapon, level: S.level });
  }

  /* ---------- الضرب ---------- */
  function fireFx(w) {
    shotSound(w.id);
    els.redflash.classList.add('on');
    setTimeout(() => els.redflash.classList.remove('on'), 90);
    els.muzzle.classList.remove('on');
    void els.muzzle.offsetWidth;
    els.muzzle.classList.add('on');
    els.game.classList.remove('shake');
    void els.game.offsetWidth;
    els.game.classList.add('shake');
    setTimeout(() => els.game.classList.remove('shake'), 260);
    if (navigator.vibrate) { try { navigator.vibrate(w.id === 'bazooka' ? 45 : 22); } catch (e) {} }
  }

  function fire() {
    const w = curWeapon();
    const now = performance.now();
    if (S.reloading) return;
    if (S.ammo[w.id] <= 0) { popup('الذخيرة خلصت', 'miss'); return; }
    if (now - S.lastShot < w.rate) return;
    S.lastShot = now;
    S.ammo[w.id]--;
    fireFx(w);
    const marker = S.markers.find((m) => !m.dead && m.hot);
    if (marker) { collect(marker); paintHud(); return; }
    if (!S.target) { popup('سجّل لون الهدف الأول', 'miss'); paintHud(); return; }
    const c = centerColor();
    if (!c) { popup('مش شايف الكاميرا', 'miss'); paintHud(); return; }
    if (deltaE(c, S.target) <= HIT_TOLERANCE) {
      S.hits++;
      S.combo = Math.min(S.combo + 1, 9);
      S.bestCombo = Math.max(S.bestCombo, S.combo);
      const dmg = dmgOf(w);
      dmgFloat(dmg, false);
      if (MATCH.on && MATCH.state === 'fight') {
        S.score += dmg;
        MATCH.oppHp = Math.max(0, MATCH.oppHp - dmg);
        mpSend({ t: 'dmg', amt: dmg, score: S.score });
        if (MATCH.oppHp <= 0) roundWon();
      } else {
        S.score += dmg * S.combo;
      }
      hitSound(S.combo);
      popup(w.id === 'bazooka' ? 'انفجار ×' + S.combo : 'إصابة ×' + S.combo, 'hit');
      if (navigator.vibrate) { try { navigator.vibrate([0, 25, 40, 25]); } catch (e) {} }
    } else {
      S.misses++;
      S.combo = 0;
      missSound();
      popup('خابت', 'miss');
    }
    paintHud();
  }

  function capture() {
    const c = centerColor();
    if (!c) { popup('مش شايف الكاميرا', 'miss'); return; }
    S.target = c;
    popup('تم تسجيل اللون', 'hit');
    hitSound(1);
  }

  function reload() {
    const w = curWeapon();
    if (S.reloading || S.ammo[w.id] >= w.ammo) return;
    S.reloading = true;
    paintHud();
    setTimeout(() => {
      S.ammo[w.id] = w.ammo;
      S.reloading = false;
      paintHud();
      popup('تمت التعبئة', 'hit');
    }, w.reload);
  }

  /* ---------- شاشة اختيار السلاح ---------- */
  let autoFire = null;
  function buildWeaponList() {
    els.weaponList.innerHTML = '';
    WEAPONS.forEach((w) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wCard' + (w.id === S.weapon ? ' sel' : '');
      b.innerHTML = '<span>' + w.name + '</span><small>قوة ' + dmgOf(w) + ' · ' + w.ammo + ' طلقة</small>';
      b.addEventListener('click', () => {
        S.weapon = w.id;
        S.ammo[w.id] = w.ammo;
        S.level = 0;
        paintGun();
        paintHud();
        mpSend({ t: 'state', weapon: S.weapon, level: S.level });
        if (MATCH.on && MATCH.state === 'pick') { pickedWeapon(); }
        else { els.weaponPanel.hidden = true; toast('معاك ' + w.name); }
      });
      els.weaponList.appendChild(b);
    });
  }
  function openWeapons(forced) {
    buildWeaponList();
    els.closeWeapons.style.display = forced ? 'none' : 'inline-block';
    els.weaponPanel.hidden = false;
  }

  /* ---------- اللعب مع صاحبك ---------- */
  const MP = { peer: null, conn: null, code: null, oppName: 'صاحبك' };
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
    if (els.nameplate) els.nameplate.hidden = true;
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
      els.nameplate.hidden = false;
      els.npName.textContent = MP.oppName;
      els.startMatch.hidden = false;
      mpSend({ t: 'hi', name: S.name, weapon: S.weapon });
    });
    conn.on('data', (d) => {
      if (!d || typeof d !== 'object') return;
      if (d.t === 'hi') {
        MP.oppName = d.name || 'صاحبك';
        mpChip('مع ' + MP.oppName);
        els.npName.textContent = MP.oppName;
        els.nameplate.hidden = false;
        mpMsg('متصل بـ ' + MP.oppName, 'ok');
      }
      if (d.t === 'state') mpChip('مع ' + MP.oppName + ' · ' + weaponOf(d.weapon).name);
      if (d.t === 'matchStart') beginMatch(true);
      if (d.t === 'picked') { MATCH.oppPicked = true; if (MATCH.myPicked && MATCH.state === 'pick') beginFight(); }
      if (d.t === 'dmg') {
        S.hp = Math.max(0, S.hp - (d.amt | 0));
        dmgFloat(d.amt | 0, true);
        if (typeof d.score === 'number') els.oppScore.textContent = d.score;
        paintHud();
        banner('اتضربت من ' + MP.oppName);
        mpSend({ t: 'hp', hp: S.hp });
        if (S.hp <= 0) endRound(false);
      }
      if (d.t === 'dead') { if (MATCH.state === 'fight') endRound(true); }
      if (d.t === 'hp') {
        MATCH.oppHp = Math.max(0, d.hp | 0);
        paintHud();
        if (MATCH.oppHp <= 0 && MATCH.state === 'fight') endRound(true);
      }
      if (d.t === 'hit') { els.oppScore.textContent = d.score | 0; }
    });
    conn.on('close', () => { mpMsg('صاحبك خرج من الروم', 'bad'); mpChip(''); els.nameplate.hidden = true; });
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

  /* ---------- الماتش (٤ جولات، أول من يكسب ٣) ---------- */
  function showBanner(text) {
    els.roundBanner.hidden = !text;
    els.roundBanner.textContent = text || '';
  }
  function beginMatch(fromRemote) {
    MATCH.on = true; MATCH.round = 1; MATCH.myWins = 0; MATCH.oppWins = 0;
    MATCH.oppHp = MAX_HP; S.hp = MAX_HP; S.score = 0;
    els.oppHpWrap.hidden = false;
    els.matchEnd.hidden = true; els.roundEnd.hidden = true;
    els.roomPanel.hidden = true;
    if (!fromRemote) mpSend({ t: 'matchStart' });
    startRound(1);
  }
  function startRound(n) {
    if (!MATCH.on) return;
    MATCH.round = n; MATCH.state = 'pick';
    MATCH.myPicked = false; MATCH.oppPicked = false;
    MATCH.oppHp = MAX_HP; S.hp = MAX_HP; S.combo = 0;
    els.roundEnd.hidden = true;
    paintHud();
    openWeapons(true);
    showBanner('الجولة ' + n + ' — اختار سلاحك');
  }
  function pickedWeapon() {
    MATCH.myPicked = true;
    mpSend({ t: 'picked', weapon: S.weapon });
    if (MATCH.oppPicked) beginFight(); else showBanner('مستني صاحبك يختار…');
  }
  function beginFight() {
    MATCH.state = 'fight';
    els.weaponPanel.hidden = true;
    showBanner('الجولة ' + MATCH.round);
    setTimeout(() => { if (MATCH.state === 'fight') showBanner(''); }, 1800);
  }
  function endRound(iWon) {
    if (MATCH.state !== 'fight') return;
    MATCH.state = 'roundEnd';
    if (iWon) MATCH.myWins++; else MATCH.oppWins++;
    els.reTitle.textContent = iWon ? 'كسبت' : 'خسرت';
    els.reSub.textContent = 'الجولة ' + MATCH.round;
    els.reScore.textContent = MATCH.myWins + ' - ' + MATCH.oppWins;
    els.roundEnd.hidden = false;
    showBanner('');
    mpSend({ t: 'dead' });
    const decided = MATCH.myWins >= 3 || MATCH.oppWins >= 3 || MATCH.round >= 4;
    const secs = Math.round(breakMs / 1000);
    let left = secs;
    els.reCountdown.textContent = decided ? '' : ('الجولة الجاية بعد ' + left + ' ثانية');
    clearInterval(MATCH.cd);
    MATCH.cd = setInterval(() => {
      left--;
      if (left <= 0) { clearInterval(MATCH.cd); return; }
      els.reCountdown.textContent = 'الجولة الجاية بعد ' + left + ' ثانية';
    }, 1000);
    setTimeout(() => {
      clearInterval(MATCH.cd);
      els.roundEnd.hidden = true;
      if (decided) endMatch(); else startRound(MATCH.round + 1);
    }, breakMs);
  }
  function endMatch() {
    MATCH.state = 'matchEnd';
    const won = MATCH.myWins > MATCH.oppWins;
    els.meTitle.textContent = won ? 'كسبت الماتش' : 'خسرت الماتش';
    els.meScore.textContent = MATCH.myWins + ' - ' + MATCH.oppWins + '  ·  ' + (MP.oppName || 'صاحبك');
    els.matchEnd.hidden = false;
    showBanner('');
  }

  /* ---------- الشاشات ---------- */
  function resetGame() {
    S.score = 0; S.hits = 0; S.misses = 0; S.combo = 0; S.bestCombo = 0;
    S.hp = MAX_HP; S.level = 0; S.weapon = 'pistol'; S.reloading = false; S.lastShot = 0;
    WEAPONS.forEach((w) => { S.ammo[w.id] = w.ammo; });
    paintGun();
    paintHud();
  }
  els.startBtn.addEventListener('click', async () => {
    els.introErr.hidden = true;
    els.startBtn.disabled = true;
    els.startBtn.textContent = 'بيفتح الكاميرا…';
    actx();
    S.name = (els.nameInput.value || '').trim() || 'لاعب';
    els.myNameChip.textContent = S.name;
    try {
      await openCamera();
      resetGame();
      placeMarkers();
      startSensors();
      els.intro.hidden = true;
      els.game.hidden = false;
      if (!loopOn) { loopOn = true; requestAnimationFrame(loop); }
    } catch (e) {
      els.introErr.textContent = cameraErrorText(e);
      els.introErr.hidden = false;
    } finally {
      els.startBtn.disabled = false;
      els.startBtn.textContent = 'شغّل الكاميرا والعب';
    }
  });
  els.shootBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    fire();
    clearInterval(autoFire);
    const w = curWeapon();
    if (w.rate < 300) autoFire = setInterval(fire, w.rate);
  });
  window.addEventListener('pointerup', () => { clearInterval(autoFire); autoFire = null; });
  window.addEventListener('pointercancel', () => { clearInterval(autoFire); autoFire = null; });
  els.captureBtn.addEventListener('click', capture);
  els.reloadBtn.addEventListener('click', reload);
  els.closeWeapons.addEventListener('click', () => { els.weaponPanel.hidden = true; });
  els.mpBtn.addEventListener('click', () => { els.roomPanel.hidden = false; });
  els.closeRoom.addEventListener('click', () => { els.roomPanel.hidden = true; });
  els.settingsBtn.addEventListener('click', () => { els.settingsPanel.hidden = false; });
  els.closeSettings.addEventListener('click', () => { els.settingsPanel.hidden = true; });
  function setBreak(secs) {
    const v = Math.max(1, Math.min(60, parseInt(secs, 10) || 5));
    breakMs = v * 1000;
    els.breakInput.value = v;
    Array.from(els.breakOpts.children).forEach((b) => b.classList.toggle('sel', parseInt(b.dataset.v, 10) === v));
    try { localStorage.setItem('arshot_break', String(v)); } catch (e) {}
  }
  Array.from(els.breakOpts.children).forEach((b) => b.addEventListener('click', () => setBreak(b.dataset.v)));
  els.breakInput.addEventListener('change', () => setBreak(els.breakInput.value));
  setBreak(Math.round(breakMs / 1000));
  els.createRoom.addEventListener('click', hostRoom);
  els.startMatch.addEventListener('click', () => beginMatch(false));
  els.rematchBtn.addEventListener('click', () => beginMatch(false));
  els.myNameChip.textContent = S.name;
  els.meExit.addEventListener('click', () => {
    els.matchEnd.hidden = true;
    MATCH.on = false; MATCH.state = 'idle';
    els.oppHpWrap.hidden = true;
    showBanner('');
  });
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
    placeMarkers();
    els.result.hidden = true;
    els.game.hidden = false;
  });
  els.homeBtn.addEventListener('click', () => {
    els.result.hidden = true;
    els.intro.hidden = false;
  });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !els.game.hidden) { e.preventDefault(); fire(); }
  });
  window.__arshot = { S, MP, MATCH, fire, capture, sampleAt, deltaE, hostRoom, joinRoom, collect, placeMarkers,
    setLook: (y, p) => { dragYaw = y; dragPitch = p || 0; smoothYaw = y; smoothPitch = p || 0; } };
})();
