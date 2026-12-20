(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const els = {
    intro: $('#intro'), game: $('#game'), result: $('#result'),
    video: $('#video'), redflash: $('#redflash'), muzzle: $('#muzzle'), vignette: $('#vignette'), taggedOut: $('#taggedOut'),
    score: $('#score'), ammo: $('#ammo'), combo: $('#combo'), swatch: null,
    wName: $('#wName'), oppScore: $('#oppScore'), popup: $('#popup'),
    hitBanner: $('#hitBanner'), mpChip: $('#mpChip'), sensorChip: $('#sensorChip'),
    hpBar: $('#hpBar'), hpNum: $('#hpNum'), pickupToast: $('#pickupToast'),
    oppHpWrap: $('#oppHpWrap'), oppHpBar: $('#oppHpBar'), oppHpNum: $('#oppHpNum'),
    roundBanner: $('#roundBanner'), roundEnd: $('#roundEnd'), reTitle: $('#reTitle'),
    reScore: $('#reScore'), matchEnd: $('#matchEnd'), meTitle: $('#meTitle'),
    rematchBtn: $('#rematchBtn'), meExit: $('#meExit'), meSub: $('#meSub'),
    meNameL: $('#meNameL'), meNameR: $('#meNameR'), meWinsL: $('#meWinsL'), meWinsR: $('#meWinsR'),
    meKillsL: $('#meKillsL'), meKillsR: $('#meKillsR'),
    startMatch: $('#startMatch'), nameplate: $('#nameplate'), npName: $('#npName'), nameInput: $('#nameInput'), settingsBtn: $('#settingsBtn'),
    settingsPanel: $('#settingsPanel'), breakOpts: $('#breakOpts'), breakInput: $('#breakInput'),
    trainOpts: $('#trainOpts'),
    closeSettings: $('#closeSettings'), myNameChip: $('#myNameChip'), dmgLayer: $('#dmgLayer'),
    hitMark: $('#hitMark'), fxLayer: $('#fxLayer'),
    reSub: $('#reSub'), reCountdown: $('#reCountdown'),
    world: $('#world'), gunWrap: $('#gunWrap'),
    shootBtn: $('#shootBtn'), captureBtn: $('#captureBtn'), reloadBtn: $('#reloadBtn'),
    reloadBtnHud: $('#reloadBtnHud'), reloadRing: $('#reloadRing'), reloadPct: $('#reloadPct'), ammoV: $('#ammoV'),
    endBtn: $('#endBtn'), mpBtn: $('#mpBtn'),
    roomPanel: $('#roomPanel'), createRoom: $('#createRoom'), joinRoom: $('#joinRoom'),
    roomBox: $('#roomBox'), roomCode: $('#roomCode'), codeInput: $('#codeInput'),
    mpMsg: $('#mpMsg'), closeRoom: $('#closeRoom'),
    weaponPanel: $('#weaponPanel'), weaponList: $('#weaponList'), closeWeapons: $('#closeWeapons'),
    startBtn: $('#startBtn'), introErr: $('#introErr'),
    matchTimer: $('#matchTimer'), ammoTotal: $('#ammoTotal'), ammoTicks: $('#ammoTicks'),
    lowAmmo: $('#lowAmmo'), aimBtn: $('#aimBtn'), menuBtn: $('#menuBtn'), gameMenu: $('#gameMenu'),
    closeMenu: $('#closeMenu'), settingsBtnGame: $('#settingsBtnGame'), oppScoreChip: $('#oppScoreChip'),
    rHits: $('#rHits'), rMiss: $('#rMiss'), rAcc: $('#rAcc'), rBest: $('#rBest'), rScore: $('#rScore'),
    againBtn: $('#againBtn'), homeBtn: $('#homeBtn'),
  };

  const MAX_HP = 200;
  const HIT_TOLERANCE = 32;      // CIE76 deltaE
  const WEAPONS = [
    { id: 'pistol',  name: 'مسدس',  rate: 420, ammo: 12, dmg: 40, reload: 1400, gain: 10 },
    { id: 'smg',     name: 'رشاش',  rate: 120, ammo: 30, dmg: 16, reload: 1800, gain: 6  },
    { id: 'sniper',  name: 'سنيبر', rate: 1250, ammo: 5, dmg: 100, reload: 2200, gain: 30 },
    { id: 'bazooka', name: 'بازوكا', rate: 1500, ammo: 3, dmg: 120, reload: 2400, gain: 40 },
  ];


  /* ---------- اللغة ---------- */
  const I18N = {
    ar: {
      title: 'AR شوت', sub: 'سجّل لون أي حاجة قدامك، وصوّب عليها واضرب', namePh: 'اسمك',
      start: 'شغّل الكاميرا والعب', opening: 'بيفتح الكاميرا…', settings: 'الإعدادات',
      privacy: 'كل حاجة على تليفونك. مفيش تسجيل ومفيش رفع صور.',
      menu: 'القائمة', capture: 'سجّل لون الهدف', reload: 'تعبئة', end: 'إنهاء',
      mp: 'اللعب مع صاحبك', close: 'إغلاق', roomNote: 'واحد يعمل روم ويبعت الكود، والتاني يكتبه ويدخل.',
      createRoom: 'اعمل روم', code: 'الكود', codePh: 'كود', join: 'ادخل',
      startMatch: 'ابدأ الماتش (٤ جولات)', rematch: 'ماتش جديد', leave: 'خروج',
      weaponTitle: 'اختار السلاح', result: 'النتيجة', rHits: 'إصابات', rMiss: 'خايب',
      rAcc: 'الدقة', rBest: 'أعلى كومبو', rScore: 'النقاط', again: 'العب تاني', home: 'الرئيسية',
      breakNote: 'وقفة بين الجولات (ثواني)', player: 'لاعب', rival: 'صاحبك', me: 'أنا',
      trainNote: 'درون تدريبي في اللعب الفردي', trainName: 'درون تدريبي', on: 'شغّال', off: 'مقفول',
      taggedSub: 'صحتك خلصت — خرجت من الجولة',
      hitTaken: 'اتضربت من {n}', reloadCut: 'التعبئة اتقطعت — اتضربت', ready: 'جاهز',
      noAmmo: 'الذخيرة خلصت', captured: 'سجّلت اللون — اضرب تاني', needTarget: 'سجّل لون الهدف الأول',
      noCam: 'مش شايف الكاميرا', miss: 'خابت', capturedOk: 'تم تسجيل اللون',
      heal: 'صحة +40', upgradeTo: 'ترقية! بقت {w}', upgradePow: 'ترقية! قوة أعلى +{n}',
      gotWeapon: 'معاك {w}', power: 'قوة {d} · {a} طلقة', sensorOff: 'الحساسات مش متاحة — اسحب بإصبعك على الشاشة تلف حوالين نفسك',
      mk_health: 'صحة', mk_upgrade: 'ترقية', mk_weapon: 'سلاح', teammate: 'ده زميلك في التيم', rotate: 'لف الموبايل بالعرض',
      mpConnected: 'متصل ✓', mpOnline: 'متصل', mpWith: 'مع {n}', mpConnectedTo: 'متصل بـ {n}',
      mpLeft: '{n} خرج من الروم', mpErr: 'حصلت مشكلة في الاتصال', mpNoLib: 'مكتبة الاتصال مش محمّلة. اتأكد من النت وجرّب تاني.',
      mpPreparing: 'بجهّز الروم…', mpCodeReady: 'الكود جاهز — ابعتوه لصاحبك', mpCodeTaken: 'الكود محجوز، بجرّب كود تاني…',
      mpNoServer: 'مش قادر أوصل بسيرفر الاتصال. جرّب نت تاني.', mpErrType: 'خطأ في الاتصال: {e}',
      mpCode4: 'الكود ٤ حروف.', mpSearching: 'بدور على الروم…', mpNoRoom: 'مفيش روم بالكود ده. اتأكد من الكود.',
      roundPick: 'الجولة {n} — اختار سلاحك', waitingOpp: 'مستني صاحبك يختار…', roundN: 'الجولة {n}',
      won: 'كسبت', lost: 'خسرت', nextRound: 'الجولة الجاية بعد {n} ثانية',
      draw: 'تعادل', youWon: 'كسبت الماتش', taggedOut: 'طلعوك من الماتش', youLost: 'خسرت الماتش',
      kills: 'KILLS {k} · ضرر {d}',
      errHttps: 'الصفحة لازم تتفتح على https عشان المتصفح يسمح بالكاميرا.',
      errSupport: 'المتصفح ده مش بيدعم الكاميرا من الصفحة. جرّب تفتح اللينك في كروم.',
      errDenied: 'المتصفح رفض إذن الكاميرا. دوس على أيقونة القفل → أذونات → الكاميرا → سماح، وبعدين حدّث الصفحة.',
      errNone: 'مفيش كاميرا متاحة على الجهاز، أو الكاميرا الخلفية مش موجودة.',
      errBusy: 'الكاميرا مشغولة بتطبيق تاني. اقفل أي تطبيق بيستخدم الكاميرا وجرّب تاني.',
      errGeneric: 'حصلت مشكلة في فتح الكاميرا: {e}. جرّب تحديث الصفحة.',
      w_pistol: 'مسدس', w_smg: 'رشاش', w_sniper: 'سنيبر', w_bazooka: 'بازوكا'
    },
    en: {
      title: 'AR SHOT', sub: 'Capture the colour of anything in front of you, aim and shoot', namePh: 'Your name',
      start: 'Start camera & play', opening: 'Opening camera…', settings: 'Settings',
      privacy: 'Everything stays on your phone. No recording, no uploads.',
      menu: 'Menu', capture: 'Capture target colour', reload: 'Reload', end: 'End',
      mp: 'Play with a friend', close: 'Close', roomNote: 'One player creates a room and shares the code, the other enters it.',
      createRoom: 'Create room', code: 'Code', codePh: 'Code', join: 'Join',
      startMatch: 'Start match (4 rounds)', rematch: 'Rematch', leave: 'Leave',
      weaponTitle: 'Choose your weapon', result: 'Result', rHits: 'Hits', rMiss: 'Misses',
      rAcc: 'Accuracy', rBest: 'Best combo', rScore: 'Score', again: 'Play again', home: 'Home',
      breakNote: 'Break between rounds (seconds)', player: 'Player', rival: 'Rival', me: 'You',
      trainNote: 'Training drone in solo play', trainName: 'Training drone', on: 'On', off: 'Off',
      taggedSub: 'Your health hit zero — you are out',
      hitTaken: 'Hit by {n}', reloadCut: 'Reload interrupted — you got hit', ready: 'Ready',
      noAmmo: 'Out of ammo', captured: 'Colour captured — shoot again', needTarget: 'Capture a target colour first',
      noCam: 'Camera not visible', miss: 'Miss', capturedOk: 'Colour captured',
      heal: 'Health +40', upgradeTo: 'Upgraded! Now {w}', upgradePow: 'Upgraded! Power +{n}',
      gotWeapon: 'You have {w}', power: 'Power {d} · {a} rounds', sensorOff: 'Sensors unavailable — drag your finger to look around',
      mk_health: 'Health', mk_upgrade: 'Upgrade', mk_weapon: 'Weapon', teammate: 'That is your teammate', rotate: 'Rotate your phone to landscape',
      mpConnected: 'Connected ✓', mpOnline: 'Online', mpWith: 'With {n}', mpConnectedTo: 'Connected to {n}',
      mpLeft: '{n} left the room', mpErr: 'Connection problem', mpNoLib: 'Connection library not loaded. Check your internet and retry.',
      mpPreparing: 'Preparing room…', mpCodeReady: 'Code ready — send it to your friend', mpCodeTaken: 'Code taken, trying another…',
      mpNoServer: 'Cannot reach the signalling server. Try another network.', mpErrType: 'Connection error: {e}',
      mpCode4: 'Code is 4 letters.', mpSearching: 'Looking for the room…', mpNoRoom: 'No room with that code. Check the code.',
      roundPick: 'Round {n} — pick your weapon', waitingOpp: 'Waiting for your rival…', roundN: 'Round {n}',
      won: 'You won', lost: 'You lost', nextRound: 'Next round in {n}s',
      draw: 'Draw', youWon: 'You won the match', taggedOut: 'You got tagged out', youLost: 'You lost the match',
      kills: 'KILLS {k} · DMG {d}',
      errHttps: 'This page must be opened over https so the browser allows the camera.',
      errSupport: 'This browser cannot open the camera from a page. Try Chrome.',
      errDenied: 'Camera permission was denied. Tap the lock icon → Permissions → Camera → Allow, then reload.',
      errNone: 'No camera available on this device, or no rear camera.',
      errBusy: 'The camera is busy in another app. Close it and try again.',
      errGeneric: 'Could not open the camera: {e}. Try reloading the page.',
      w_pistol: 'Pistol', w_smg: 'SMG', w_sniper: 'Sniper', w_bazooka: 'Bazooka'
    }
  };
  let LANG = 'ar';
  function t(k, v) {
    const table = I18N[LANG] || I18N.ar;
    let out = table[k] != null ? table[k] : (I18N.ar[k] != null ? I18N.ar[k] : k);
    if (v) out = out.replace(/\{(\w+)\}/g, (m, key) => (v[key] != null ? v[key] : m));
    return out;
  }
  function wName(w) { return w ? t('w_' + w.id) : ''; }
  function applyLang(l) {
    LANG = (l === 'en') ? 'en' : 'ar';
    try { localStorage.setItem('arshot_lang', LANG); } catch (e) {}
    document.documentElement.lang = LANG;
    document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    document.querySelectorAll('#langBtn, #langBtnGame').forEach((b) => { b.textContent = LANG === 'ar' ? 'English' : 'عربي'; });
    if (els.myNameChip) els.myNameChip.textContent = S.name || t('player');
    paintHud(); buildWeaponList();
  }

  const S = {
    hp: MAX_HP, score: 0, hits: 0, misses: 0, combo: 0, bestCombo: 0, dmgLog: [],
    target: null, stream: null, reloading: false, name: 'لاعب',
    weapon: 'pistol', level: 0, ammo: {}, lastShot: 0, cooldown: false,
    markers: [], yaw: 0, pitch: 0, haveSensor: false,
  };
  WEAPONS.forEach((w) => { S.ammo[w.id] = w.ammo; });
  let breakMs = 5000;
  try { const v = parseInt(localStorage.getItem('arshot_break') || '', 10); if (v >= 1 && v <= 60) breakMs = v * 1000; } catch (e) {}
  const MATCH = { on: false, round: 0, myWins: 0, oppWins: 0, state: 'idle', myPicked: false, oppPicked: false,
    oppHp: MAX_HP, myDmg: 0, oppDmg: 0, lastKO: false };
  const TRAIN = { on: true, hp: MAX_HP, respawnT: null };
  try { TRAIN.on = localStorage.getItem('arshot_train') !== '0'; } catch (e) {}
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
    const z = (els.game && els.game.classList.contains('aiming')) ? 1.8 : 1;
    const zx = z === 1 ? cx : (cx - dw / 2) / z + dw / 2;
    const zy = z === 1 ? cy : (cy - dh / 2) / z + dh / 2;
    const vx = (zx + offX) / scale;
    const vy = (zy + offY) / scale;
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
    els.ammo.textContent = S.ammo[w.id];
    els.combo.textContent = '×' + Math.max(1, S.combo);
    els.wName.textContent = wName(w) + (S.level ? ' +' + S.level : '');
    els.hpNum.textContent = Math.round(S.hp);
    if (els.oppHpBar) {
      els.oppHpBar.style.width = Math.max(0, Math.min(100, (MATCH.oppHp / MAX_HP) * 100)) + '%';
      els.oppHpNum.textContent = Math.max(0, Math.round(MATCH.oppHp));
    }
    if (S.opp && S.opp.hpEl) {
      const ehp = MATCH.on ? MATCH.oppHp : (S.opp.live && trainActive() ? TRAIN.hp : MAX_HP);
      const k = Math.max(0, Math.min(1, ehp / MAX_HP));
      S.opp.hpEl.style.width = (k * 100).toFixed(1) + '%';
      S.opp.hpNum.textContent = Math.max(0, Math.round(ehp));
      S.opp.hpWrap.classList.toggle('low', k <= 0.35);
    }
    paintEnemyTint();
    els.hpBar.style.height = Math.max(0, Math.min(100, (S.hp / MAX_HP) * 100)) + '%';
    els.hpBar.classList.toggle('low', S.hp <= 35);
    els.shootBtn.disabled = S.ammo[w.id] <= 0 || S.reloading;
    if (els.reloadBtnHud) els.reloadBtnHud.classList.toggle('busy', S.reloading);
    paintAmmo(w);
  }
  function paintAmmo(w) {
    const left = Math.max(0, S.ammo[w.id] | 0);
    const cap = w.ammo;
    if (els.ammoTotal) els.ammoTotal.textContent = '/' + cap;
    if (els.ammoTicks) {
      if (els.ammoTicks.childElementCount !== cap) {
        els.ammoTicks.innerHTML = '';
        for (let i = 0; i < cap; i++) els.ammoTicks.appendChild(document.createElement('i'));
      }
      const kids = els.ammoTicks.children;
      for (let i = 0; i < kids.length; i++) {
        const fromBottom = kids.length - 1 - i;
        kids[i].className = (fromBottom < left ? 'on' : '') + (fromBottom < 2 ? ' gold' : '');
      }
    }
    const low = left > 0 && left <= Math.max(1, Math.ceil(cap * 0.25));
    if (els.lowAmmo) els.lowAmmo.hidden = !(low || (left === 0 && !S.reloading));
    if (els.ammoV) {
      els.ammoV.classList.toggle('reloading', !!S.reloading);
      els.ammoV.classList.toggle('empty', left === 0 && !S.reloading);
      els.ammoV.classList.toggle('ready', left > 0 && !S.reloading);
    }
  }
  let matchT0 = 0, matchTimerId = null;
  function startTimer() {
    matchT0 = Date.now();
    if (matchTimerId) clearInterval(matchTimerId);
    const tick = () => {
      const t = Math.max(0, Math.floor((Date.now() - matchT0) / 1000));
      const mm = String(Math.floor(t / 60)).padStart(2, '0');
      const ss = String(t % 60).padStart(2, '0');
      if (els.matchTimer) els.matchTimer.textContent = mm + ':' + ss;
    };
    tick();
    matchTimerId = setInterval(tick, 1000);
  }
  function stopTimer() { if (matchTimerId) { clearInterval(matchTimerId); matchTimerId = null; } }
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

  function dmgFloat(amount, hurt, atOpp) {
    const d = document.createElement('div');
    d.className = 'dmgNum' + (hurt ? ' hurt' : '');
    d.textContent = (hurt ? '-' : '') + amount;
    const W = window.innerWidth, H = window.innerHeight;
    let px = W / 2 + (Math.random() * 90 - 45);
    let py = H / 2 + (Math.random() * 50 - 25);
    if (atOpp) {
      px = W / 2 + (Math.random() * 90 - 45);
      py = H / 2 - 72 + (Math.random() * 34 - 17);
    }
    px = Math.max(46, Math.min(W - 46, px));
    py = Math.max(96, Math.min(H - 160, py));
    d.style.left = px + 'px';
    d.style.top = py + 'px';
    if (S.dmgLog) { S.dmgLog.push({ t: Math.round(performance.now()), amt: amount, hurt: !!hurt, x: Math.round(px), y: Math.round(py) }); if (S.dmgLog.length > 40) S.dmgLog.shift(); }
    els.dmgLayer.appendChild(d);
    setTimeout(() => d.remove(), 1000);
  }

  /* ---------- فييدباك الإصابة ---------- */
  function showHitMark(kill) {
    const h = els.hitMark;
    if (!h) return;
    h.classList.remove('show', 'kill');
    void h.offsetWidth;
    h.classList.add('show');
    if (kill) h.classList.add('kill');
    clearTimeout(h._t);
    h._t = setTimeout(() => h.classList.remove('show', 'kill'), 170);
  }
  function impactSpark(x, y, kind) {
    if (!els.fxLayer) return;
    const s = document.createElement('div');
    s.className = 'spark ' + (kind || 'hit');
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    els.fxLayer.appendChild(s);
    setTimeout(() => s.remove(), 430);
  }
  function oppFlash(kill) {
    const o = S.opp;
    if (!o || !o.live) return;
    o.el.classList.remove('hitflash', 'killflash');
    void o.el.offsetWidth;
    o.el.classList.add('hitflash');
    if (kill) o.el.classList.add('killflash');
    clearTimeout(o._ft);
    o._ft = setTimeout(() => o.el.classList.remove('hitflash', 'killflash'), 230);
  }
  function oppHitFx(kill) {
    const sc = (S.opp && S.opp.sscale) || 1;
    showHitMark(kill);
    oppFlash(kill);
    oppRecoil();
    if (S.opp && S.opp.sx != null) impactSpark(S.opp.sx, S.opp.sy - 150 * sc, kill ? 'kill' : 'hit');
    blip(kill ? 1500 : 1180, 'square', kill ? 0.4 : 0.24, 0.07);
  }
  function hurtFx(amt) {
    const k = Math.min(1, (amt | 0) / 40);
    const v = els.vignette;
    if (v) {
      v.style.opacity = (0.42 + 0.5 * k).toFixed(2);
      v.classList.remove('pulse'); void v.offsetWidth; v.classList.add('pulse');
      clearTimeout(v._t);
      v._t = setTimeout(() => { v.style.opacity = '0'; v.classList.remove('pulse'); }, 520);
    }
    if (els.video) {
      els.video.style.setProperty('--punch', (1 + 0.05 + 0.09 * k).toFixed(3));
      clearTimeout(els.video._pt);
      els.video._pt = setTimeout(() => els.video.style.setProperty('--punch', '1'), 170);
    }
    els.game.classList.remove('shake'); void els.game.offsetWidth; els.game.classList.add('shake');
    setTimeout(() => els.game.classList.remove('shake'), 260);
    if (navigator.vibrate) { try { navigator.vibrate(amt >= 30 ? [0, 60, 40, 30] : [0, 35]); } catch (e) {} }
  }
  let tintLive = false, tintHp = MAX_HP, tintEl = null;
  function ensureTint() {
    if (tintEl && tintEl.isConnected) return tintEl;
    tintEl = document.createElement('div');
    tintEl.id = 'dmgTint';
    els.game.appendChild(tintEl);
    return tintEl;
  }
  function paintEnemyTint(pulse) {
    const t = ensureTint();
    const k = tintLive ? Math.min(1, Math.max(0, 1 - tintHp / MAX_HP)) : 0;
    t.style.opacity = (k * 0.7).toFixed(3);
    t.classList.toggle('deep', k >= 0.6);
    if (pulse) { t.classList.remove('pulse'); void t.offsetWidth; t.classList.add('pulse'); }
  }
  function oppRecoil() {
    const o = S.opp;
    if (!o || !o.live) return;
    o.el.classList.remove('recoil');
    void o.el.offsetWidth;
    o.el.classList.add('recoil');
    clearTimeout(o._rt);
    o._rt = setTimeout(() => o.el.classList.remove('recoil'), 260);
  }
  function oppDeath() {
    const o = S.opp;
    if (!o) return;
    o.el.classList.remove('recoil');
    o.el.classList.add('dying');
  }
  function resetEnemyFx() {
    tintLive = false; tintHp = MAX_HP;
    paintEnemyTint();
    if (S.opp) { S.opp.el.classList.remove('dying', 'recoil', 'hitflash', 'killflash'); }
  }
  function applyDamage(amt, score) {
    amt = amt | 0;
    S.hp = Math.max(0, S.hp - amt);
    S.lastHurt = performance.now();
    MATCH.oppDmg += amt;
    dmgFloat(amt, true);
    hurtFx(amt);
    if (S.reloading) cancelReload(t('reloadCut'));
    if (typeof score === 'number') { els.oppScore.textContent = score; if (els.oppScoreChip) els.oppScoreChip.hidden = false; }
    paintHud();
    banner(t('hitTaken', { n: MP.oppName }));
    mpSend({ t: 'hp', hp: S.hp });
    if (S.hp <= 0) { MATCH.lastKO = true; showTaggedOut(); endRound(false); }
  }
  function healTick() {
    if (!els.game || els.game.hidden) return;
    const idleFor = performance.now() - (S.lastHurt || 0);
    const active = S.hp > 0 && S.hp < MAX_HP && idleFor > 3000;
    if (els.hpBar) els.hpBar.classList.toggle('healing', active);
    if (!active) return;
    S.hp = Math.min(MAX_HP, S.hp + MAX_HP * 0.0143);
    paintHud();
    if (performance.now() - (S.healSend || 0) > 500 && MP.conn && MP.conn.open) {
      S.healSend = performance.now();
      mpSend({ t: 'hp', hp: S.hp });
    }
  }
  setInterval(healTick, 100);
  function showTaggedOut() {
    if (!els.taggedOut) return;
    els.taggedOut.hidden = false;
    els.taggedOut.classList.remove('on'); void els.taggedOut.offsetWidth; els.taggedOut.classList.add('on');
    clearTimeout(els.taggedOut._t);
    els.taggedOut._t = setTimeout(() => { els.taggedOut.hidden = true; els.taggedOut.classList.remove('on'); }, 1600);
  }
  function wallPuff() {
    impactSpark(window.innerWidth / 2, window.innerHeight / 2, 'wall');
    blip(190, 'sawtooth', 0.12, 0.07);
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
  function closeCamera() {
    stopTimer();
    try { if (S.stream) S.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
    S.stream = null;
    try { els.video.pause(); } catch (e) {}
    try { els.video.srcObject = null; } catch (e) {}
  }

  function cameraErrorText(e) {
    const n = e && e.name ? e.name : '';
    if (e && e.message === 'insecure')
      return t('errHttps');
    if (e && e.message === 'unsupported')
      return t('errSupport');
    if (n === 'NotAllowedError' || n === 'SecurityError' || n === 'PermissionDeniedError')
      return t('errDenied');
    if (n === 'NotFoundError' || n === 'OverconstrainedError' || n === 'DevicesNotFoundError')
      return t('errNone');
    if (n === 'NotReadableError' || n === 'TrackStartError')
      return t('errBusy');
    return t('errGeneric', { e: n || '?' });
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
  const GUN_IMG = {
    pistol: 'ar-pistol.webp',
    smg: 'ar-smg2.webp',
    sniper: 'ar-sniper2.webp',
    bazooka: 'ar-bazooka (2).webp',
  };

  const MUZZLE_AT = { pistol: [0.14, 0.13], smg: [0.12, 0.12], sniper: [0.05, 0.12], bazooka: [0.10, 0.20] };
  function placeMuzzle() {
    const img = els.gunWrap && els.gunWrap.querySelector('img');
    if (!img || !els.muzzle) return;
    const r = img.getBoundingClientRect();
    if (r.width < 10) return;
    const f = MUZZLE_AT[S.weapon] || [0.14, 0.14];
    els.muzzle.style.left = (r.left + r.width * f[0]).toFixed(1) + 'px';
    els.muzzle.style.top = (r.top + r.height * f[1]).toFixed(1) + 'px';
    els.muzzle.style.bottom = 'auto';
    els.muzzle.style.transform = 'translate(-50%,-50%)';
  }
  function paintGun() {
    els.gunWrap.className = S.weapon === 'pistol' ? 'w-pistol' : 'w-big';
    const src = GUN_IMG[S.weapon];
    if (src) {
      els.gunWrap.innerHTML = '<img class="gunImg" src="' + src + '" alt="">';
      els.gunWrap.classList.remove('svgGun');
      const im = els.gunWrap.querySelector('img');
      if (im) im.addEventListener('load', placeMuzzle);
      setTimeout(placeMuzzle, 60);
    } else {
      els.gunWrap.innerHTML = gunSvg(S.weapon);
      els.gunWrap.classList.add('svgGun');
    }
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
      const lbl = t('mk_' + kind);
      el.style.left = '0px';
      el.style.top = '0px';
      el.innerHTML = '<div class="box">' + icon + '</div><div class="lbl">' + lbl + '</div>';
      els.world.appendChild(el);
      const m = {
        kind, el, dead: false, hot: false, nearSince: 0,
        yaw: (i * 58 + 26) % 360,
        pitch: i % 2 ? 7 : -5,
        dist: 0.55 + ((i * 7) % 5) / 12,
      };
      const tap = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (!m.dead) collect(m);
      };
      el.addEventListener('pointerdown', tap);
      el.querySelector('.box').addEventListener('pointerdown', tap);
      S.markers.push(m);
    });
    makeOppFigure();
  }
  const HUMAN_SVG = '<svg class="oppBody" viewBox="0 0 120 240" aria-hidden="true">' +
    '<ellipse cx="60" cy="228" rx="42" ry="9" fill="rgba(0,0,0,.45)"/>' +
    '<circle cx="60" cy="34" r="21" fill="#151b21" stroke="#ff2b3d" stroke-width="3"/>' +
    '<path d="M60 57 q26 0 30 26 l6 46 q-8 8 -18 8 h-36 q-10 0 -18 -8 l6 -46 q4 -26 30 -26z" fill="#151b21" stroke="#ff2b3d" stroke-width="3"/>' +
    '<path d="M28 84 q-12 20 -10 46 l10 4 8 -34z" fill="#151b21" stroke="#ff2b3d" stroke-width="3"/>' +
    '<path d="M92 84 q12 20 10 46 l-10 4 -8 -34z" fill="#151b21" stroke="#ff2b3d" stroke-width="3"/>' +
    '<path d="M46 137 l-6 78 14 2 8 -56 8 56 14 -2 -6 -78z" fill="#151b21" stroke="#ff2b3d" stroke-width="3"/>' +
    '<path d="M60 70 l0 60" stroke="#ff2b3d" stroke-width="2" opacity=".5"/>' +
    '</svg>';
  const DRONE_SVG = '<svg class="oppBody droneBody" viewBox="0 0 200 120" aria-hidden="true">' +
    '<g stroke-linecap="round">' +
    '<path d="M74 58 L44 30 M126 58 L156 30 M74 62 L44 90 M126 62 L156 90" stroke="#ff2b3d" stroke-width="4" fill="none"/>' +
    '<ellipse cx="44" cy="30" rx="24" ry="6.5" fill="none" stroke="#00e5ff" stroke-width="3"/>' +
    '<ellipse cx="156" cy="30" rx="24" ry="6.5" fill="none" stroke="#00e5ff" stroke-width="3"/>' +
    '<ellipse cx="44" cy="90" rx="24" ry="6.5" fill="none" stroke="#00e5ff" stroke-width="3"/>' +
    '<ellipse cx="156" cy="90" rx="24" ry="6.5" fill="none" stroke="#00e5ff" stroke-width="3"/>' +
    '<rect x="70" y="40" width="60" height="40" rx="14" fill="#151b21" stroke="#ff2b3d" stroke-width="3"/>' +
    '<circle cx="100" cy="60" r="10" fill="#0a0f12" stroke="#ff2b3d" stroke-width="3"/>' +
    '<circle cx="100" cy="60" r="4" fill="#ff2b3d"><animate attributeName="opacity" values="1;.2;1" dur="1s" repeatCount="indefinite"/></circle>' +
    '<path d="M86 84 l4 8 M114 84 l-4 8" stroke="#ffd400" stroke-width="3"/>' +
    '</g></svg>';
  function makeOppFigure() {
    const el = document.createElement('div');
    el.className = 'oppFig';
    el.style.left = '0px';
    el.style.top = '0px';
    el.style.visibility = 'hidden';
    el.innerHTML = '<div class="oppName" id="oppFigName"></div>' +
      '<div class="oppHp"><i></i><b>200</b></div>' + HUMAN_SVG;
    els.world.appendChild(el);
    S.opp = { el, name: el.querySelector('.oppName'), hpEl: el.querySelector('.oppHp i'),
      hpNum: el.querySelector('.oppHp b'), hpWrap: el.querySelector('.oppHp'),
      yaw: 90, pitch: 0, live: false, hot: false };
    if (MP.conn && MP.conn.open) setOppLive(true);
  }
  function setOppShape(kind) {
    if (!S.opp) return;
    const body = S.opp.el.querySelector('.oppBody');
    if (!body) return;
    const isDrone = body.classList.contains('droneBody');
    if ((kind === 'drone') === isDrone) return;
    const box = document.createElement('div');
    box.innerHTML = kind === 'drone' ? DRONE_SVG : HUMAN_SVG;
    body.replaceWith(box.firstChild);
  }
  function setOppLive(on) {
    if (!S.opp) return;
    S.opp.live = !!on;
    if (on) { S.opp.drone = true; setOppShape('drone'); S.opp.pitch = 0; }
    if (on) S.opp.yaw = MP.host ? 90 : 270;
    S.opp.el.style.visibility = on ? 'visible' : 'hidden';
    if (on) S.opp.name.textContent = MP.oppName;
  }
  function trainActive() { return TRAIN.on && !(MP.conn && MP.conn.open) && !MP.arena && !(MP.peers && Object.keys(MP.peers).length); }
  function trainSpawn() {
    if (!S.opp) return;
    TRAIN.hp = MAX_HP;
    TRAIN.phase = 'fly';
    TRAIN.t0 = performance.now();
    TRAIN.dur = 6000 + Math.random() * 4000;
    TRAIN.until = TRAIN.t0 + 11000 + Math.random() * 6000;
    TRAIN.fromYaw = (S.yaw + (Math.random() * 36 - 18) + 360) % 360;
    TRAIN.toYaw = TRAIN.fromYaw + (Math.random() * 44 - 22);
    S.opp.drone = true;
    setOppShape('drone');
    S.opp.live = true;
    S.opp.pitch = 0;
    S.opp.el.classList.remove('dying', 'recoil', 'hitflash', 'killflash', 'gone');
    S.opp.el.style.visibility = 'visible';
    if (!(MP.conn && MP.conn.open)) S.opp.name.textContent = t('trainName');
    tintLive = false; tintHp = MAX_HP; paintEnemyTint();
    paintHud();
  }
  function trainLeave() {
    if (!S.opp) return;
    TRAIN.phase = 'gone';
    TRAIN.next = performance.now() + 1600 + Math.random() * 1400;
    S.opp.el.classList.add('gone');
    tintLive = false; paintEnemyTint();
  }
  function respawnTrain() {
    if (!S.opp) return;
    TRAIN.phase = 'gone';
    TRAIN.next = performance.now() + 1900;
    S.opp.el.classList.add('gone');
    tintLive = false; paintEnemyTint();
    paintHud();
  }
  function trainTick() {
    if (!S.opp) return;
    if (!trainActive()) {
      if (MP.conn && MP.conn.open) {
        if (S.opp.drone && S.opp.live) {
          S.opp.pitch = Math.sin(performance.now() / 780) * 1.7;
          if (S.opp.name.textContent !== MP.oppName) S.opp.name.textContent = MP.oppName;
        }
      } else {
        if (S.opp.drone) { S.opp.drone = false; setOppShape('human'); }
        if (S.opp.live) {
          S.opp.live = false;
          S.opp.el.style.visibility = 'hidden';
          S.opp.el.classList.remove('gone', 'dying', 'recoil', 'hitflash', 'killflash');
        }
        if (TRAIN.phase !== 'off') { TRAIN.phase = 'off'; tintLive = false; paintEnemyTint(); }
      }
      return;
    }
    const now = performance.now();
    if (TRAIN.phase === 'gone') {
      if (now >= TRAIN.next) trainSpawn();
      return;
    }
    if (TRAIN.phase !== 'fly') { trainSpawn(); return; }
    const p = Math.min(1, (now - TRAIN.t0) / TRAIN.dur);
    const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    S.opp.yaw = (TRAIN.fromYaw + (TRAIN.toYaw - TRAIN.fromYaw) * e + 360) % 360;
    S.opp.pitch = Math.sin(now / 850) * 3.2;
    if (p >= 1) {
      TRAIN.fromYaw = TRAIN.toYaw;
      TRAIN.toYaw = TRAIN.fromYaw + (Math.random() * 44 - 22);
      TRAIN.t0 = now;
      TRAIN.dur = 6000 + Math.random() * 4000;
    }
    if (now > TRAIN.until) trainLeave();
  }
  function oppUnderCrosshair() {
    if (trainActive() && (TRAIN.hp <= 0 || TRAIN.phase !== 'fly')) return false;
    if (!S.opp || !S.opp.live || S.opp.el.style.visibility === 'hidden') return false;
    const r = S.opp.el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) return false;
    const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    return cx >= r.left + r.width * 0.12 && cx <= r.right - r.width * 0.12 &&
      cy >= r.top + r.height * 0.05 && cy <= r.bottom - r.height * 0.02;
  }
  let HUD_RECTS = [];
  function measureHud() {
    const ids = ['hpV', 'ammoV', 'matchTimer', 'scoreChip', 'oppScoreChip', 'aimBtn', 'shootBtn', 'gunWrap', 'menuBtn'];
    HUD_RECTS = ids.map((id) => {
      const e = document.getElementById(id);
      if (!e || e.hidden || !e.offsetParent) return null;
      const r = e.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return null;
      return { x0: r.left - 20, y0: r.top - 20, x1: r.right + 20, y1: r.bottom + 20 };
    }).filter(Boolean);
  }
  function keepOffHud(mx, my, half) {
    const rects = HUD_RECTS;
    if (!rects.length) return [mx, my];
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      for (let i = 0; i < rects.length; i++) {
        const r = rects[i];
        const a = { x0: mx - half, y0: my - half, x1: mx + half, y1: my + half };
        if (a.x1 < r.x0 || a.x0 > r.x1 || a.y1 < r.y0 || a.y0 > r.y1) continue;
        const dL = a.x1 - r.x0, dR = r.x1 - a.x0, dT = a.y1 - r.y0, dB = r.y1 - a.y0;
        const m = Math.min(dL, dR, dT, dB);
        if (m === dT) my = r.y0 - half;
        else if (m === dB) my = r.y1 + half;
        else if (m === dL) mx = r.x0 - half;
        else mx = r.x1 + half;
        moved = true;
      }
      if (!moved) break;
    }
    return [mx, my];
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
      let mx = x, my = y;
      if (S.opp && S.opp.live && S.opp.sx != null) {
        const halfW = 60 * (S.opp.sscale || 1) + 46;
        const top = S.opp.sy - 250 * (S.opp.sscale || 1);
        const bot = S.opp.sy + 10;
        if (Math.abs(mx - S.opp.sx) < halfW && my > top - 40 && my < bot) {
          mx = S.opp.sx + (mx >= S.opp.sx ? halfW + 10 : -(halfW + 10));
          my = Math.max(top + 30, Math.min(my, bot - 20));
        }
      }
      const off = keepOffHud(mx, my, 56 * scale);
      mx = off[0]; my = off[1];
      m.el.style.transform = 'translate3d(' + mx.toFixed(1) + 'px,' + my.toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + scale.toFixed(2) + ')';
      const fade = Math.min(1, Math.max(0, 1 - (Math.abs(dy) - 60) / 40));
      if (m.el.style.opacity !== String(fade.toFixed(2))) m.el.style.opacity = fade.toFixed(2);
      const hot = Math.abs(dx) < 46 && Math.abs(y - H / 2) < 100;
      if (hot !== m.hot) { m.hot = hot; m.el.classList.toggle('hot', hot); }
      const near = Math.abs(dx) < 64 && Math.abs(y - H / 2) < 110 && fade > 0.35;
      if (near) {
        if (!m.nearSince) m.nearSince = performance.now();
        else if (performance.now() - m.nearSince > 420) { m.nearSince = 0; collect(m); return; }
      } else if (m.nearSince) m.nearSince = 0;
    });
    trainTick();
    if (S.opp) {
      const o = S.opp;
      if (!o.live) { if (o.el.style.visibility !== 'hidden') o.el.style.visibility = 'hidden'; }
      else {
        if (o.el.style.visibility === 'hidden') o.el.style.visibility = 'visible';
        const dy = ((o.yaw - S.yaw + 540) % 360) - 180;
        const dx = dy / degPerPx;
        const x = W / 2 + dx;
        const scale = 0.62 + (1 - Math.min(1, Math.abs(dy) / 120)) * 0.18;
        const y = H / 2 - (o.pitch - S.pitch) * (H / 70) + H * 0.12 - (o.drone ? 12 * scale : 0);
        o.sx = x; o.sy = y; o.sscale = scale;
        o.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-100%) scale(' + scale.toFixed(2) + ')';
        const fade = Math.min(1, Math.max(0, 1 - (Math.abs(dy) - 55) / 35));
        if (o.el.style.opacity !== String(fade.toFixed(2))) o.el.style.opacity = fade.toFixed(2);
        const hot = Math.abs(dx) < 60 && Math.abs(y - H / 2) < 190;
        if (hot !== o.hot) { o.hot = hot; o.el.classList.toggle('hot', hot); }
      }
    }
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
        els.sensorChip.textContent = t('sensorOff');
      }
    }, 2500);
  }
  els.game.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, input, .panel, .marker')) return;
    dragging = true; lastX = e.clientX; lastY = e.clientY;
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dragYaw += (e.clientX - lastX) * 0.22;
    dragPitch = Math.max(-35, Math.min(35, dragPitch - (e.clientY - lastY) * 0.18));
    lastX = e.clientX; lastY = e.clientY;
  });
  window.addEventListener('pointerup', () => { dragging = false; });
  window.addEventListener('resize', () => { measureHud(); });
  window.addEventListener('orientationchange', () => setTimeout(measureHud, 300));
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
      toast(t('heal'));
      paintHud();
    }
  }
  function upgradeWeapon() {
    const idx = WEAPONS.findIndex((w) => w.id === S.weapon);
    if (idx < WEAPONS.length - 1) {
      cancelReload('');
      S.weapon = WEAPONS[idx + 1].id;
      S.ammo[S.weapon] = weaponOf(S.weapon).ammo;
      toast(t('upgradeTo', { w: wName(weaponOf(S.weapon)) }));
    } else {
      S.level = Math.min(3, S.level + 1);
      S.ammo[S.weapon] = weaponOf(S.weapon).ammo;
      toast(t('upgradePow', { n: S.level }));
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
    placeMuzzle();
    els.muzzle.classList.remove('on');
    void els.muzzle.offsetWidth;
    els.muzzle.classList.add('on');
    els.game.classList.remove('shake');
    void els.game.offsetWidth;
    els.game.classList.add('shake');
    els.gunWrap.classList.remove('kick');
    void els.gunWrap.offsetWidth;
    els.gunWrap.classList.add('kick');
    setTimeout(() => els.game.classList.remove('shake'), 260);
    if (navigator.vibrate) { try { navigator.vibrate(w.id === 'bazooka' ? 45 : 22); } catch (e) {} }
  }

  function hitOpponent(w) {
    S.hits++;
    S.combo = Math.min(S.combo + 1, 9);
    S.bestCombo = Math.max(S.bestCombo, S.combo);
    const dmg = dmgOf(w);
    if (MATCH.on && MATCH.state === 'fight') {
      MATCH.myDmg += dmg;
      S.score += dmg;
      MATCH.oppHp = Math.max(0, MATCH.oppHp - dmg);
      const kill = MATCH.oppHp <= 0;
      tintLive = true; tintHp = MATCH.oppHp;
      dmgFloat(dmg, false, true);
      oppHitFx(kill);
      paintEnemyTint(true);
      mpSend({ t: 'dmg', amt: dmg, score: S.score });
      if (kill) { oppDeath(); setTimeout(() => { if (MATCH.state === 'fight') endRound(true); }, 650); }
    } else if (trainActive() && S.opp && S.opp.live && TRAIN.hp > 0) {
      TRAIN.hp = Math.max(0, TRAIN.hp - dmg);
      const kill = TRAIN.hp <= 0;
      tintLive = true; tintHp = TRAIN.hp;
      dmgFloat(dmg, false, true);
      oppHitFx(kill);
      paintEnemyTint(true);
      S.score += dmg * S.combo;
      if (kill) { oppDeath(); clearTimeout(TRAIN.respawnT); TRAIN.respawnT = setTimeout(respawnTrain, 1900); }
    } else {
      dmgFloat(dmg, false, true);
      oppHitFx(false);
      S.score += dmg * S.combo;
      mpSend({ t: 'hit', score: S.score });
    }
    hitSound(S.combo);
    if (navigator.vibrate) { try { navigator.vibrate([0, 25, 40, 25]); } catch (e) {} }
    paintHud();
  }

  function fire() {
    const w = curWeapon();
    const now = performance.now();
    if (S.reloading) return;
    if (S.ammo[w.id] <= 0) { popup(t('noAmmo'), 'miss'); return; }
    if (now - S.lastShot < w.rate) return;
    S.lastShot = now;
    S.ammo[w.id]--;
    fireFx(w);
    if (S.ammo[w.id] <= 0) { clearTimeout(reloadAuto); reloadAuto = setTimeout(() => reload(true), 140); }
    if (MP.arena) { if (arenaOppUnderCrosshair()) { arenaHitOpponent(w); return; } }
    else if (oppUnderCrosshair()) { hitOpponent(w); return; }
    const marker = S.markers.find((m) => !m.dead && m.hot);
    if (marker) { collect(marker); paintHud(); return; }
    if (!S.target) {
      const cc = centerColor();
      if (cc) {
        S.target = cc;
        toast(t('captured'));
        blip(900, 'triangle', 0.2, 0.08);
        paintHud();
        return;
      }
      wallPuff(); popup(t('needTarget'), 'miss'); paintHud(); return;
    }
    const c = centerColor();
    if (!c) { popup(t('noCam'), 'miss'); paintHud(); return; }
    if (deltaE(c, S.target) <= HIT_TOLERANCE) {
      S.hits++;
      S.combo = Math.min(S.combo + 1, 9);
      S.bestCombo = Math.max(S.bestCombo, S.combo);
      const dmg = dmgOf(w);
      const oppUp = S.opp && S.opp.live;
      dmgFloat(dmg, false, !!oppUp);
      showHitMark(false);
      impactSpark(oppUp ? S.opp.sx : window.innerWidth / 2, oppUp ? S.opp.sy - 150 * (S.opp.sscale || 1) : window.innerHeight / 2, 'hit');
      blip(1180, 'square', 0.22, 0.06);
      if (MATCH.on && MATCH.state === 'fight') {
        MATCH.myDmg += dmg;
        S.score += dmg;
        MATCH.oppHp = Math.max(0, MATCH.oppHp - dmg);
        mpSend({ t: 'dmg', amt: dmg, score: S.score });
        if (MATCH.oppHp <= 0) endRound(true);
      } else {
        S.score += dmg * S.combo;
      }
      hitSound(S.combo);
      if (navigator.vibrate) { try { navigator.vibrate([0, 25, 40, 25]); } catch (e) {} }
    } else {
      S.misses++;
      S.combo = 0;
      wallPuff();
      missSound();
      popup(t('miss'), 'miss');
    }
    paintHud();
  }

  function capture() {
    const c = centerColor();
    if (!c) { popup(t('noCam'), 'miss'); return; }
    S.target = c;
    popup(t('capturedOk'), 'hit');
    hitSound(1);
  }

  let reloadRaf = 0, reloadAuto = null;
  function reloadSound(start) {
    const c = actx(); if (!c) return;
    const base = start ? 320 : 760;
    [0, 0.07].forEach((t, i) => {
      const o = c.createOscillator(); o.type = 'square';
      o.frequency.setValueAtTime(base * (i ? 0.7 : 1), c.currentTime + t);
      const g = env(c, start ? 0.22 : 0.3, 0.06);
      o.connect(g); g.connect(c.destination);
      o.start(c.currentTime + t); o.stop(c.currentTime + t + 0.08);
    });
    if (start) blip(1200, 'triangle', 0.12, 0.05);
  }
  function reloadTick() {
    if (!S.reloading) return;
    const w = curWeapon();
    const p = Math.min(1, (performance.now() - S.reloadStart) / S.reloadDur);
    if (els.reloadRing) els.reloadRing.style.setProperty('--p', p.toFixed(3));
    if (els.reloadPct) els.reloadPct.textContent = 'RELOAD ' + Math.round(p * 100) + '%';
    const shown = Math.max(S.reloadFrom || 0, Math.floor(w.ammo * p));
    if (S.ammo[w.id] !== shown) { S.ammo[w.id] = shown; paintHud(); }
    if (p >= 1) { finishReload(); return; }
    reloadRaf = requestAnimationFrame(reloadTick);
  }
  function finishReload() {
    const w = curWeapon();
    cancelAnimationFrame(reloadRaf);
    S.reloading = false;
    S.ammo[w.id] = w.ammo;
    if (els.reloadRing) els.reloadRing.classList.remove('on');
    if (els.reloadPct) els.reloadPct.hidden = true;
    paintHud();
    reloadSound(false);
    popup(t('ready'), 'hit');
    if (navigator.vibrate) { try { navigator.vibrate(18); } catch (e) {} }
  }
  function cancelReload(why) {
    if (!S.reloading) return;
    cancelAnimationFrame(reloadRaf);
    S.reloading = false;
    if (els.reloadRing) els.reloadRing.classList.remove('on');
    if (els.reloadPct) els.reloadPct.hidden = true;
    paintHud();
    if (why) popup(why, 'miss');
  }
  function reload(auto) {
    const w = curWeapon();
    if (S.reloading) return;
    if (S.ammo[w.id] >= w.ammo) return;
    S.reloading = true;
    S.reloadFrom = S.ammo[w.id] | 0;
    S.reloadStart = performance.now();
    S.reloadDur = w.reload;
    if (els.reloadRing) { els.reloadRing.style.setProperty('--p', '0'); els.reloadRing.classList.add('on'); }
    if (els.reloadPct) { els.reloadPct.textContent = 'RELOAD 0%'; els.reloadPct.hidden = false; }
    paintHud();
    reloadSound(true);
    if (navigator.vibrate) { try { navigator.vibrate(auto ? [0, 20] : [0, 15, 40, 15]); } catch (e) {} }
    reloadRaf = requestAnimationFrame(reloadTick);
  }

  /* ---------- شاشة اختيار السلاح ---------- */
  let autoFire = null;
  function buildWeaponList() {
    els.weaponList.innerHTML = '';
    WEAPONS.forEach((w) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wCard' + (w.id === S.weapon ? ' sel' : '');
      b.innerHTML = '<span>' + wName(w) + '</span><small>' + t('power', { d: dmgOf(w), a: w.ammo }) + '</small>';
      b.addEventListener('click', () => {
        S.weapon = w.id;
        S.ammo[w.id] = w.ammo;
        S.level = 0;
        paintGun();
        paintHud();
        mpSend({ t: 'state', weapon: S.weapon, level: S.level });
        if (MATCH.on && MATCH.state === 'pick') { pickedWeapon(); }
        else { els.weaponPanel.hidden = true; toast(t('gotWeapon', { w: wName(w) })); }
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
    if (!text) { els.mpChip.hidden = true; els.oppScore.textContent = '—'; if (els.oppScoreChip) els.oppScoreChip.hidden = true; return; }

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
      mpMsg(t('mpConnected'), 'ok');
      mpChip(t('mpOnline'));
      els.nameplate.hidden = true;
      setOppLive(true);
      els.startMatch.hidden = false;
      mpSend({ t: 'hi', name: S.name, weapon: S.weapon });
    });
    conn.on('data', (d) => {
      if (!d || typeof d !== 'object') return;
      if (d.t === 'hi') {
        MP.oppName = d.name || 'صاحبك';
        mpChip(t('mpWith', { n: MP.oppName }));
        els.nameplate.hidden = true;
        if (S.opp) S.opp.name.textContent = MP.oppName;
        setOppLive(true);
        mpMsg(t('mpConnectedTo', { n: MP.oppName }), 'ok');
      }
      if (d.t === 'state') mpChip(t('mpWith', { n: MP.oppName }) + ' · ' + wName(weaponOf(d.weapon)));
      if (d.t === 'matchStart') beginMatch(true);
      if (d.t === 'picked') { MATCH.oppPicked = true; if (MATCH.myPicked && MATCH.state === 'pick') beginFight(); }
      if (d.t === 'dmg') applyDamage(d.amt | 0, d.score);
      if (d.t === 'dead') { if (MATCH.state === 'fight') endRound(true); }
      if (d.t === 'hp') {
        MATCH.oppHp = Math.max(0, d.hp | 0);
        if (MATCH.state === 'fight') { tintLive = true; tintHp = MATCH.oppHp; }
        paintHud();
        if (MATCH.oppHp <= 0 && MATCH.state === 'fight') endRound(true);
      }
      if (d.t === 'hit') { els.oppScore.textContent = d.score | 0; if (els.oppScoreChip) els.oppScoreChip.hidden = false; }
    });
    conn.on('close', () => { mpMsg(t('mpLeft', { n: MP.oppName }), 'bad'); mpChip(''); els.nameplate.hidden = true; setOppLive(false); });
    conn.on('error', () => mpMsg(t('mpErr'), 'bad'));
  }
  function peerLibReady() {
    if (typeof Peer !== 'undefined') return true;
    mpMsg(t('mpNoLib'), 'bad');
    return false;
  }
  function hostRoom() {
    if (!peerLibReady()) return;
    mpReset();
    els.roomBox.hidden = true;
    mpMsg(t('mpPreparing'));
    MP.host = true;
    const code = newCode();
    const p = new Peer('arshot-' + code, { debug: 0 });
    MP.peer = p;
    p.on('open', () => {
      MP.code = code;
      els.roomCode.textContent = code;
      els.roomBox.hidden = false;
      mpMsg(t('mpCodeReady'), 'ok');
    });
    p.on('connection', (c) => bindConn(c));
    p.on('error', (e) => {
      if (e.type === 'unavailable-id') { mpMsg(t('mpCodeTaken')); setTimeout(hostRoom, 500); }
      else if (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error')
        mpMsg(t('mpNoServer'), 'bad');
      else mpMsg(t('mpErrType', { e: e.type }), 'bad');
    });
  }
  function joinRoom() {
    if (!peerLibReady()) return;
    const code = (els.codeInput.value || '').toUpperCase().replace(/[^A-Z]/g, '');
    els.codeInput.value = code;
    if (code.length !== 4) { mpMsg(t('mpCode4'), 'bad'); return; }
    mpReset();
    mpMsg(t('mpSearching'));
    MP.host = false;
    const p = new Peer({ debug: 0 });
    MP.peer = p;
    p.on('open', () => {
      const c = p.connect('arshot-' + code, { reliable: true });
      bindConn(c);
      c.on('error', () => mpMsg(t('mpNoRoom'), 'bad'));
    });
    p.on('error', (e) => {
      if (e.type === 'peer-unavailable') mpMsg(t('mpNoRoom'), 'bad');
      else if (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error')
        mpMsg(t('mpNoServer'), 'bad');
      else mpMsg(t('mpErrType', { e: e.type }), 'bad');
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
    MATCH.myDmg = 0; MATCH.oppDmg = 0; MATCH.lastKO = false;
    resetEnemyFx();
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
    MATCH.oppHp = MAX_HP; S.hp = MAX_HP; S.combo = 0; MATCH.lastKO = false;
    resetEnemyFx();
    els.roundEnd.hidden = true;
    paintHud();
    openWeapons(true);
    showBanner(t('roundPick', { n: n }));
  }
  function pickedWeapon() {
    MATCH.myPicked = true;
    mpSend({ t: 'picked', weapon: S.weapon });
    if (MATCH.oppPicked) beginFight(); else showBanner(t('waitingOpp'));
  }
  function beginFight() {
    MATCH.state = 'fight';
    els.weaponPanel.hidden = true;
    showBanner(t('roundN', { n: MATCH.round }));
    setTimeout(() => { if (MATCH.state === 'fight') showBanner(''); }, 1800);
  }
  function endRound(iWon) {
    if (MATCH.state !== 'fight') return;
    MATCH.state = 'roundEnd';
    tintLive = false; paintEnemyTint();
    if (iWon) MATCH.myWins++; else MATCH.oppWins++;
    els.reTitle.textContent = iWon ? t('won') : t('lost');
    els.reTitle.className = iWon ? 'win' : 'lose';
    els.reSub.textContent = t('roundN', { n: MATCH.round });
    els.reScore.textContent = MATCH.myWins + ' - ' + MATCH.oppWins;
    els.roundEnd.hidden = false;
    showBanner('');
    mpSend({ t: 'dead' });
    const decided = MATCH.myWins >= 3 || MATCH.oppWins >= 3 || MATCH.round >= 4;
    const secs = Math.round(breakMs / 1000);
    let left = secs;
    els.reCountdown.textContent = decided ? '' : t('nextRound', { n: left });
    clearInterval(MATCH.cd);
    MATCH.cd = setInterval(() => {
      left--;
      if (left <= 0) { clearInterval(MATCH.cd); return; }
      els.reCountdown.textContent = t('nextRound', { n: left });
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
    const draw = MATCH.myWins === MATCH.oppWins;
    const tagged = !won && !draw && MATCH.lastKO;
    els.meTitle.textContent = draw ? 'DRAW' : won ? 'VICTORY' : tagged ? 'TAGGED OUT' : 'DEFEAT';
    els.meTitle.className = 'meTitle ' + (draw ? 'draw' : won ? 'win' : 'lose');
    els.meSub.textContent = draw ? t('draw') : won ? t('youWon') : tagged ? t('taggedOut') : t('youLost');
    els.meWinsL.textContent = MATCH.myWins;
    els.meWinsR.textContent = MATCH.oppWins;
    els.meNameL.textContent = S.name || t('me');
    els.meNameR.textContent = MP.oppName || t('rival');
    els.meKillsL.textContent = t('kills', { k: MATCH.myWins, d: MATCH.myDmg });
    els.meKillsR.textContent = t('kills', { k: MATCH.oppWins, d: MATCH.oppDmg });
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
  document.querySelectorAll('#langBtn, #langBtnGame').forEach((b) => b.addEventListener('click', () => applyLang(LANG === 'ar' ? 'en' : 'ar')));
  let savedLang = 'ar';
  try { savedLang = localStorage.getItem('arshot_lang') || 'ar'; } catch (e) {}
  setTimeout(() => applyLang(savedLang), 0);
  function tryLandscape() {
    try { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
    try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) {}
  }
  function updateRotateHint() {
    const h = document.getElementById('rotateHint');
    if (!h) return;
    const portrait = window.innerHeight > window.innerWidth;
    h.hidden = !(portrait && els.game && !els.game.hidden);
  }
  window.addEventListener('resize', updateRotateHint);
  window.addEventListener('orientationchange', () => setTimeout(updateRotateHint, 250));
  els.startBtn.addEventListener('click', async () => {
    els.introErr.hidden = true;
    els.startBtn.disabled = true;
    els.startBtn.textContent = t('opening');
    actx();
    S.name = (els.nameInput.value || '').trim() || t('player');
    els.myNameChip.textContent = S.name;
    try {
      await openCamera();
      resetGame();
      placeMarkers();
      startSensors();
      els.intro.hidden = true;
      els.game.hidden = false;
      updateRotateHint();
      tryLandscape();
      startTimer();
      measureHud(); setTimeout(measureHud, 600);
      if (!loopOn) { loopOn = true; requestAnimationFrame(loop); }
    } catch (e) {
      els.introErr.textContent = cameraErrorText(e);
      els.introErr.hidden = false;
    } finally {
      els.startBtn.disabled = false;
      els.startBtn.textContent = t('start');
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
  els.reloadBtn.addEventListener('click', () => reload(false));
  if (els.reloadBtnHud) els.reloadBtnHud.addEventListener('click', () => reload(false));
  els.closeWeapons.addEventListener('click', () => { els.weaponPanel.hidden = true; });
  els.mpBtn.addEventListener('click', () => { els.roomPanel.hidden = false; });
  els.closeRoom.addEventListener('click', () => { els.roomPanel.hidden = true; });
  els.settingsBtn.addEventListener('click', () => { els.settingsPanel.hidden = false; });
  els.settingsBtnGame.addEventListener('click', () => { els.gameMenu.hidden = true; els.settingsPanel.hidden = false; });
  els.menuBtn.addEventListener('click', () => { els.gameMenu.hidden = !els.gameMenu.hidden; });
  els.closeMenu.addEventListener('click', () => { els.gameMenu.hidden = true; });
  const aimOn = () => { els.game.classList.add('aiming'); els.aimBtn.classList.add('on'); };
  const aimOff = () => { els.game.classList.remove('aiming'); els.aimBtn.classList.remove('on'); };
  els.aimBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); aimOn(); });
  els.aimBtn.addEventListener('pointerup', aimOff);
  els.aimBtn.addEventListener('pointercancel', aimOff);
  els.aimBtn.addEventListener('pointerleave', aimOff);
  els.closeSettings.addEventListener('click', () => { els.settingsPanel.hidden = true; });
  function setBreak(secs) {
    const v = Math.max(1, Math.min(60, parseInt(secs, 10) || 5));
    breakMs = v * 1000;
    els.breakInput.value = v;
    Array.from(els.breakOpts.children).forEach((b) => b.classList.toggle('sel', parseInt(b.dataset.v, 10) === v));
    try { localStorage.setItem('arshot_break', String(v)); } catch (e) {}
  }
  function setTrain(on) {
    TRAIN.on = !!on;
    try { localStorage.setItem('arshot_train', TRAIN.on ? '1' : '0'); } catch (e) {}
    if (els.trainOpts) Array.from(els.trainOpts.children).forEach((b) => b.classList.toggle('sel', (b.dataset.v === '1') === TRAIN.on));
    if (TRAIN.on) {
      TRAIN.phase = 'gone'; TRAIN.next = 0;
      trainTick();
      paintHud();
    } else {
      TRAIN.hp = MAX_HP; TRAIN.phase = 'off';
      tintLive = false; paintEnemyTint();
      if (S.opp && !(MP.conn && MP.conn.open) && !MP.arena) { S.opp.live = false; S.opp.el.style.visibility = 'hidden'; S.opp.el.classList.remove('dying', 'recoil', 'gone'); }
      paintHud();
    }
  }
  if (els.trainOpts) {
    Array.from(els.trainOpts.children).forEach((b) => b.addEventListener('click', () => setTrain(b.dataset.v === '1')));
    Array.from(els.trainOpts.children).forEach((b) => b.classList.toggle('sel', (b.dataset.v === '1') === TRAIN.on));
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
    closeCamera();
  });
  els.againBtn.addEventListener('click', () => {
    resetGame();
    placeMarkers();
    els.result.hidden = true;
    els.game.hidden = false;
    startTimer();
  });
  els.homeBtn.addEventListener('click', () => {
    els.result.hidden = true;
    els.intro.hidden = false;
    closeCamera();
  });
  window.addEventListener('pagehide', closeCamera);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !els.game.hidden) { e.preventDefault(); fire(); }
  });

  /* ================= أرينا متعددة اللاعبين ================= */
  Object.assign(MP, {
    peers: {}, figs: {}, slot: 0, mode: 'ffa', arena: false, alive: true,
    kills: 0, arenaHp: MAX_HP, team: 0, host: false, code: null, peer: null, conn: null
  });
  const ARENA_MAX = 6;
  const FIG_SVG = '<svg class="oppBody" viewBox="0 0 120 240" aria-hidden="true">' +
    '<ellipse cx="60" cy="228" rx="42" ry="9" fill="rgba(0,0,0,.45)"/>' +
    '<circle cx="60" cy="34" r="21" fill="#151b21" stroke="#ff2b3d" stroke-width="3"/>' +
    '<path d="M60 57 q26 0 30 26 l6 46 q-8 8 -18 8 h-36 q-10 0 -18 -8 l6 -46 q4 -26 30 -26z" fill="#151b21" stroke="#ff2b3d" stroke-width="3"/>' +
    '<path d="M28 84 q-12 20 -10 46 l10 4 8 -34z" fill="#151b21" stroke="#ff2b3d" stroke-width="3"/>' +
    '<path d="M92 84 q12 20 10 46 l-10 4 -8 -34z" fill="#151b21" stroke="#ff2b3d" stroke-width="3"/>' +
    '<path d="M46 137 l-6 78 14 2 8 -56 8 56 14 -2 -6 -78z" fill="#151b21" stroke="#ff2b3d" stroke-width="3"/>' +
    '</svg>';

  function arenaIds() { return Object.keys(MP.peers); }
  function arenaAlive() { return arenaIds().filter((id) => MP.peers[id].alive); }
  function arenaSend(id, obj) {
    const p = MP.peers[id];
    if (p && p.conn && p.conn.open) { try { p.conn.send(obj); } catch (e) {} }
  }
  function arenaBroadcast(obj, except) {
    if (MP.host) { arenaIds().forEach((id) => { if (id !== except) arenaSend(id, obj); }); }
    else if (MP.hostId) { arenaSend(MP.hostId, Object.assign({}, obj, { bc: 1 })); }
  }
  function arenaRouteTo(to, obj) {
    if (!to) { arenaBroadcast(obj); return; }
    if (to === MP.myId) { arenaHandleLocal(obj); return; }
    if (MP.host) { arenaSend(to, obj); return; }
    if (MP.hostId) arenaSend(MP.hostId, Object.assign({}, obj, { to: to }));
  }
  function arenaHandleLocal(obj) {
    if (!obj) return;
    if (obj.t === 'dmg') arenaApplyDamage(obj.amt | 0);
  }
  function arenaBoard() {
    let el = document.getElementById('arenaBoard');
    if (!el) { el = document.createElement('div'); el.id = 'arenaBoard'; els.game.appendChild(el); }
    const n = arenaIds().length + 1;
    const alive = arenaAlive().length + (MP.alive ? 1 : 0);
    el.textContent = (MP.mode === 'tdm' ? 'TDM' : 'FFA') + ' · ' + n + 'P · ' + alive + ' alive';
    el.hidden = !MP.arena;
  }
  function arenaFig(id) {
    let f = MP.figs[id];
    if (!f) {
      const el = document.createElement('div');
      el.className = 'oppFig';
      el.style.left = '0px'; el.style.top = '0px'; el.style.visibility = 'hidden';
      el.innerHTML = '<div class="oppName"></div><div class="oppHp"><i></i><b>200</b></div>' + DRONE_SVG;
      els.world.appendChild(el);
      f = MP.figs[id] = { el, name: el.querySelector('.oppName'), hpEl: el.querySelector('.oppHp i'),
        hpNum: el.querySelector('.oppHp b'), hpWrap: el.querySelector('.oppHp'),
        sx: 0, sy: 0, sscale: 1, live: false, alive: true, slot: 0, team: 0, bearing: 0 };
    }
    return f;
  }
  function arenaRender() {
    const W = window.innerWidth, H = window.innerHeight;
    const degPerPx = FOV_H / W;
    Object.keys(MP.figs).forEach((id) => {
      const f = MP.figs[id];
      const p = MP.peers[id];
      if (!p) { f.el.style.visibility = 'hidden'; f.live = false; return; }
      if (!f.alive) { f.el.style.visibility = 'hidden'; f.live = false; return; }
      const dy = ((f.bearing - S.yaw + 540) % 360) - 180;
      const dx = dy / degPerPx;
      const x = W / 2 + dx;
      const scale = 0.62 + (1 - Math.min(1, Math.abs(dy) / 120)) * 0.18;
      const bob = Math.sin(performance.now() / 780 + (f.slot || 0) * 1.7) * 4;
      const y = H / 2 - (0 - S.pitch) * (H / 70) + H * 0.12 - 14 * scale + bob;
      f.sx = x; f.sy = y; f.sscale = scale; f.live = true;
      f.el.style.visibility = 'visible';
      f.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-100%) scale(' + scale.toFixed(2) + ')';
      const fade = Math.min(1, Math.max(0, 1 - (Math.abs(dy) - 55) / 35));
      f.el.style.opacity = fade.toFixed(2);
      f.name.textContent = p.name + (MP.mode === 'tdm' ? (p.team === MP.team ? ' · TEAM' : ' · ENEMY') : '');
      const hpNow = (typeof p.hp === 'number') ? p.hp : MAX_HP;
      if (f.hpEl) {
        const kk = Math.max(0, Math.min(1, hpNow / MAX_HP));
        f.hpEl.style.width = (kk * 100).toFixed(1) + '%';
        f.hpNum.textContent = Math.max(0, Math.round(hpNow));
        f.hpWrap.classList.toggle('low', kk <= 0.35);
      }
      const t1 = MP.mode === 'tdm' && p.team === 1;
      const t2 = MP.mode === 'tdm' && p.team !== 1;
      if (f.el.classList.contains('t1') !== t1) f.el.classList.toggle('t1', t1);
      if (f.el.classList.contains('t2') !== t2) f.el.classList.toggle('t2', t2);
    });
    if (MP.arena) arenaBoard();
  }
  function arenaLoop() { try { arenaRender(); } catch (e) {} requestAnimationFrame(arenaLoop); }
  requestAnimationFrame(arenaLoop);

  function arenaOppUnderCrosshair() {
    const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    let hit = null;
    Object.keys(MP.figs).forEach((id) => {
      const f = MP.figs[id];
      if (!f.live || !f.alive) return;
      const r = f.el.getBoundingClientRect();
      if (r.width < 8) return;
      if (cx >= r.left + r.width * 0.12 && cx <= r.right - r.width * 0.12 &&
          cy >= r.top + r.height * 0.05 && cy <= r.bottom - r.height * 0.02) hit = id;
    });
    return hit;
  }
  function arenaHitOpponent(w) {
    const id = arenaOppUnderCrosshair();
    if (!id) return;
    const p = MP.peers[id];
    if (MP.mode === 'tdm' && p && p.team === MP.team) { popup(t('teammate'), 'miss'); return; }
    const dmg = dmgOf(w);
    const f = MP.figs[id];
    const curHp = (p && typeof p.hp === 'number') ? p.hp : MAX_HP;
    const after = Math.max(0, curHp - dmg);
    if (p) p.hp = after;
    tintLive = true; tintHp = after;
    dmgFloat(dmg, false, true);
    showHitMark(after <= 0);
    paintEnemyTint(true);
    if (f) {
      impactSpark(f.sx, f.sy - 150 * (f.sscale || 1), after <= 0 ? 'kill' : 'hit');
      f.el.classList.add('hitflash'); setTimeout(() => f.el.classList.remove('hitflash'), 200);
      f.el.classList.remove('recoil'); void f.el.offsetWidth; f.el.classList.add('recoil');
      setTimeout(() => f.el.classList.remove('recoil'), 260);
      if (after <= 0) f.el.classList.add('dying');
    }
    blip(1180, 'square', 0.22, 0.06);
    hitSound(S.combo);
    arenaRouteTo(id, { t: 'dmg', amt: dmg, from: S.name });
    S.score += dmg;
    S.hits++;
    paintHud();
  }
  function arenaHurt(amt) {
    if (!MP.arena || !MP.alive) return;
    MP.arenaHp = Math.max(0, MP.arenaHp - amt);
    S.hp = MP.arenaHp;
    S.lastHurt = performance.now();
    dmgFloat(amt, true);
    hurtFx(amt);
    paintHud();
    arenaBroadcast({ t: 'hp', id: MP.myId, hp: MP.arenaHp, alive: MP.arenaHp > 0 });
    if (MP.arenaHp <= 0) {
      MP.alive = false;
      showTaggedOut();
      arenaBroadcast({ t: 'dead', id: MP.myId });
      arenaCheckEnd();
    }
  }
  function arenaApplyDamage(amt) {
    S.hp = Math.max(0, S.hp - amt);
    S.lastHurt = performance.now();
    dmgFloat(amt, true);
    hurtFx(amt);
    paintHud();
  }
  function arenaCheckEnd() {
    if (!MP.arena) return;
    const aliveIds = arenaAlive();
    const meAlive = MP.alive;
    if (MP.mode === 'tdm') {
      const t1 = aliveIds.filter((id) => MP.peers[id].team === 1).length + (meAlive && MP.team === 1 ? 1 : 0);
      const t2 = aliveIds.filter((id) => MP.peers[id].team === 2).length + (meAlive && MP.team === 2 ? 1 : 0);
      if (t1 === 0 || t2 === 0) { if (t1 !== t2) arenaEnd(t1 > t2); }
    } else {
      if (aliveIds.length + (meAlive ? 1 : 0) <= 1) arenaEnd(meAlive);
    }
  }
  function arenaEnd(won) {
    if (MP.ended) return;
    MP.ended = true;
    els.meTitle.textContent = won ? 'VICTORY' : 'DEFEAT';
    els.meTitle.className = 'meTitle ' + (won ? 'win' : 'lose');
    els.meSub.textContent = won ? t('youWon') : t('youLost');
    els.meWinsL.textContent = MP.kills;
    els.meWinsR.textContent = Object.keys(MP.peers).reduce((m, id) => Math.max(m, MP.peers[id].kills || 0), 0);
    els.meKillsL.textContent = t('kills', { k: MP.kills, d: S.score });
    els.meKillsR.textContent = '';
    els.matchEnd.hidden = false;
  }
  function arenaStart(fromRemote) {
    MP.arena = true; MP.ended = false; MP.alive = true; MP.arenaHp = MAX_HP; MP.kills = 0;
    resetEnemyFx();
    S.hp = MAX_HP; S.score = 0;
    els.matchEnd.hidden = true; els.roundEnd.hidden = true; els.roomPanel.hidden = true;
    Object.keys(MP.figs).forEach((id) => { MP.figs[id].alive = true; });
    arenaBoard();
    if (!fromRemote) arenaBroadcast({ t: 'start', mode: MP.mode });
  }
  function beginMatch(fromRemote) { arenaStart(fromRemote); }

  function arenaRegister(conn) {
    const id = conn.peer;
    if (MP.peers[id] && MP.peers[id].conn && MP.peers[id].conn.open) { try { conn.close(); } catch (e) {} return; }
    MP.peers[id] = MP.peers[id] || { name: 'P', slot: 0, team: 0, alive: true, kills: 0 };
    MP.peers[id].conn = conn;
    MP.peers[id].alive = true;
    const fig = arenaFig(id);
    fig.alive = true;
    conn.on('data', (d) => {
      if (!d || typeof d !== 'object') return;
      if (MP.host && d.bc) { arenaBroadcast(d, id); }
      if (d.to && d.to !== MP.myId) {
        if (MP.host) { const tgt = MP.peers[d.to]; if (tgt) arenaSend(d.to, d); }
        return;
      }
      if (d.t === 'pinfo' && d.id) {
        if (d.id === MP.myId) return;
        const np = MP.peers[d.id] || (MP.peers[d.id] = { name: 'P', slot: 0, team: 0, alive: true, kills: 0, conn: null });
        np.name = d.name || np.name; np.slot = d.slot | 0; np.team = np.slot % 2 === 1 ? 1 : 2;
        const nf = arenaFig(d.id); nf.alive = true; nf.bearing = (np.slot * 57) % 360;
        arenaBoard();
        return;
      }
      const p = MP.peers[id];
      if (!p) return;
      if (d.t === 'hello') {
        p.name = d.name || 'P';
        if (MP.host) { try { arenaBroadcast({ t: 'pinfo', id: id, name: p.name, slot: p.slot }); } catch (e) {} }
        if (!MP.host) p.slot = d.slot | 0;
        if (!p.slot) p.slot = 2;
        p.team = p.slot % 2 === 1 ? 1 : 2;
        fig.bearing = (p.slot * 57) % 360;
        arenaBoard();
      }
      if (d.t === 'slot') { MP.slot = d.slot | 0; MP.team = (MP.slot % 2 === 1) ? 1 : 2; }
      if (d.t === 'start') { MP.mode = d.mode || MP.mode; arenaStart(true); }
      if (d.t === 'dmg') arenaApplyDamage(d.amt | 0);
      if (d.t === 'hp') { p.alive = !!d.alive; p.hp = d.hp | 0; fig.alive = p.alive; if (!p.alive) arenaCheckEnd(); }
      if (d.t === 'dead') { p.alive = false; fig.alive = false; MP.kills++; arenaCheckEnd(); }
      if (d.t === 'gone') {
        const gp = MP.peers[d.id];
        if (gp) { gp.alive = false; gp.gone = true; }
        if (MP.figs[d.id]) { try { MP.figs[d.id].el.remove(); } catch (e) {} delete MP.figs[d.id]; }
        arenaCheckEnd(); arenaBoard();
      }
    });
    conn.on('close', () => {
      delete MP.peers[id];
      arenaBroadcast({ t: 'gone', id: id });
      if (MP.figs[id]) { try { MP.figs[id].el.remove(); } catch (e) {} delete MP.figs[id]; }
      arenaBoard(); arenaCheckEnd();
    });
    conn.on('error', () => {});
    if (conn.open) { /* already open */ } 
    conn.on('open', () => {
      try { conn.send({ t: 'hello', name: S.name, slot: MP.slot, id: MP.myId }); } catch (e) {}
      const ids = arenaIds().filter((x) => x !== id);
      if (MP.host) {
        const slot = arenaIds().length + 1;
        const p2 = MP.peers[id];
        p2.slot = slot; p2.team = slot % 2 === 1 ? 1 : 2;
        fig.bearing = (slot * 57) % 360;
        try { conn.send({ t: 'slot', slot: slot }); } catch (e) {}
        arenaBroadcast({ t: 'pinfo', id: id, name: p2.name, slot: slot });
        arenaIds().forEach((pid) => { if (pid !== id && MP.peers[pid] && MP.peers[pid].name) { try { conn.send({ t: 'pinfo', id: pid, name: MP.peers[pid].name, slot: MP.peers[pid].slot }); } catch (e) {} } });
        try { conn.send({ t: 'pinfo', id: MP.myId, name: S.name, slot: MP.slot }); } catch (e) {}
      }
      arenaBoard();
    });
  }

  function hostRoom() {
    if (!peerLibReady()) return;
    mpReset();
    els.roomBox.hidden = true;
    mpMsg(t('mpPreparing'));
    MP.host = true;
    MP.code = newCode();
    MP.slot = 1;
    MP.team = 1;
    MP.peer = new Peer('arshot-' + MP.code, { debug: 0 });
    MP.myId = 'arshot-' + MP.code;
    MP.peer.on('open', () => {
      mpMsg(t('mpCodeReady'), 'ok');
      els.roomCode.textContent = MP.code;
      els.roomBox.hidden = false;
      els.startMatch.hidden = false;
      els.createRoom.hidden = true;
    });
    MP.peer.on('connection', (c) => arenaRegister(c));
    MP.peer.on('error', (e) => {
      if (e.type === 'unavailable-id') { mpMsg(t('mpCodeTaken')); setTimeout(hostRoom, 500); }
      else if (e.type === 'network' || e.type === 'server-error') mpMsg(t('mpNoServer'), 'bad');
      else mpMsg(t('mpErrType', { e: e.type }), 'bad');
    });
  }
  function joinRoom() {
    if (!peerLibReady()) return;
    const code = (els.codeInput.value || '').trim().toUpperCase();
    if (code.length !== 4) { mpMsg(t('mpCode4'), 'bad'); return; }
    mpReset();
    MP.host = false; MP.code = code;
    mpMsg(t('mpSearching'));
    MP.peer = new Peer(null, { debug: 0 });
    MP.peer.on('open', (id) => {
      MP.myId = id;
      MP.hostId = 'arshot-' + code;
      const c = MP.peer.connect(MP.hostId, { reliable: true });
      arenaRegister(c);
      mpMsg(t('mpConnected'), 'ok');
      els.startMatch.hidden = true;
    });
    MP.peer.on('error', (e) => {
      if (e.type === 'peer-unavailable') mpMsg(t('mpNoRoom'), 'bad');
      else if (e.type === 'network' || e.type === 'server-error') mpMsg(t('mpNoServer'), 'bad');
      else mpMsg(t('mpErrType', { e: e.type }), 'bad');
    });
  }
  function mpReset() {
    Object.keys(MP.peers).forEach((id) => { try { MP.peers[id].conn.close(); } catch (e) {} });
    Object.keys(MP.figs).forEach((id) => { try { MP.figs[id].el.remove(); } catch (e) {} });
    MP.peers = {}; MP.figs = {}; MP.arena = false; MP.ended = false; MP.alive = true;
    try { if (MP.conn) MP.conn.close(); } catch (e) {}
    try { if (MP.peer) MP.peer.destroy(); } catch (e) {}
    MP.conn = null; MP.peer = null; MP.code = null;
    if (els.createRoom) els.createRoom.hidden = false;
    if (els.startMatch) els.startMatch.hidden = true;
    mpChip('');
    const b = document.getElementById('arenaBoard'); if (b) b.hidden = true;
  }
  function setOppLive(on) { if (S.opp) { S.opp.live = false; S.opp.el.style.visibility = 'hidden'; } }
  document.querySelectorAll('.btn.chip.mode').forEach((b) => b.addEventListener('click', () => {
    MP.mode = b.dataset.mode;
    document.querySelectorAll('.btn.chip.mode').forEach((x) => x.classList.toggle('sel', x === b));
  }));

  window.__arshot = { S, MP, MATCH, fire, resetEnemyFx, paintEnemyTint, oppDeath, TRAIN, setTrain, trainTick, respawnTrain, trainSpawn, trainLeave, capture, sampleAt, deltaE, hostRoom, joinRoom, collect, placeMarkers, endMatch, dmgFloat, arenaStart, arenaRegister, arenaFig, arenaHurt, arenaRender, reload, cancelReload, paintHud, hurtFx, showTaggedOut, applyDamage, paintGun, placeMuzzle,
    setLook: (y, p) => { dragYaw = y; dragPitch = p || 0; smoothYaw = y; smoothPitch = p || 0; } };
})();
