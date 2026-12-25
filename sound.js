/*
  الأصوات في مجلد sounds، ومصادرها في README.md.
  تبي تغيّر صوت؟ استبدل ملفه بملف له نفس الاسم.
*/
window.SOUND = (() => {
  const folder = document.body.dataset.base + "sounds/";
  const files = { move: "select.wav", enter: "select.wav", back: "back.wav", cup: "trophy.wav", power: "power.wav", boot: "boot.mp3", music: "music.mp3" };
  // ملفات الجهاز الأصلية هادية جدًا، فترتفع هنا بدون ما تتعدل
  const volume = { move: 5, enter: 5, back: 6.5, cup: 0.9, power: 0.7, boot: 1, music: 0.55 };
  const state = { sound: true, music: true };
  const raw = {}, ready = {}, playing = {}, skipped = new Set(), tracks = new Set();
  let ctx, master, music, ambient, timer = 0, run = 0, wanted = false;

  // التحميل بعد ما تفتح الصفحة، عشان ما يأخرها
  const load = (name) => (raw[name] ||= fetch(files[name] ? folder + files[name] : name).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).catch(() => null));
  addEventListener("load", () => Object.keys(files).forEach(load));

  const decode = (name) => (ready[name] ||= load(name).then((data) => data && new Promise((ok) => ctx.decodeAudioData(data, ok, () => ok(null))?.catch(() => {}))));

  function init() {
    if (ctx) { if (!document.hidden) ctx.resume(); return; }
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    // بدونها الآيفون الصامت يكتم صوت المواقع كلها، حتى بعد ما يشغّل الزائر الجهاز بنفسه
    try { navigator.audioSession.type = "playback"; } catch {}
    ctx = new Context();
    master = ctx.createGain();
    master.gain.value = state.sound ? 1 : 0;
    master.connect(ctx.destination);
    music = ctx.createGain();
    music.gain.value = 0;
    music.connect(master);
    ambient = ctx.createGain();
    ambient.connect(music);
    Object.keys(files).forEach(decode);
  }
  async function start(name, out = master) {
    const buffer = await decode(name);
    if (!buffer || skipped.has(name)) return null;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = volume[name];
    source.connect(gain).connect(out);
    source.start();
    playing[name] = gain;
    return { gain, buffer, source };
  }

  // المقطع يتداخل مع نفسه، فما تحس متى خلص ومتى بدأ
  const OVERLAP = 3;
  async function loop() {
    const mine = run;
    const part = await start("music", ambient);
    if (!part) return;
    if (mine !== run) return part.source.stop();
    tracks.add(part.source);
    part.source.onended = () => tracks.delete(part.source);
    const t = ctx.currentTime, end = t + part.buffer.duration, g = part.gain.gain;
    g.setValueAtTime(0, t);
    g.linearRampToValueAtTime(volume.music, t + OVERLAP);
    g.setValueAtTime(volume.music, end - OVERLAP);
    g.linearRampToValueAtTime(0, end);
    timer = setTimeout(loop, (part.buffer.duration - OVERLAP) * 1000);
  }
  // أغنية اللعبة: تبدأ لما توقف على اللعبة، وترجع الموسيقى الهادية لما تتركها
  let theme = "", current = "", themeGain, themeTimer = 0;
  function syncTheme() {
    if (!ctx) return;
    const url = wanted && state.sound && state.music ? theme : "";
    if (url === current) return;
    current = url;
    clearTimeout(themeTimer);
    if (themeGain) {
      themeGain.gain.cancelScheduledValues(ctx.currentTime);
      themeGain.gain.setTargetAtTime(0, ctx.currentTime, 0.18);
      themeGain.source.stop(ctx.currentTime + 1.2);
      themeGain = null;
    }
    ambient.gain.cancelScheduledValues(ctx.currentTime);
    ambient.gain.setTargetAtTime(1, ctx.currentTime, 0.6); // تكمل الهادية لين تجهز الأغنية
    if (!url) return;
    themeTimer = setTimeout(async () => {
      const buffer = await decode(url);
      if (current !== url) return;
      if (!buffer) return;
      // الأغاني تتساوى في العلو
      const data = buffer.getChannelData(0);
      let sum = 0, n = 0;
      for (let i = 0; i < data.length; i += 50) { sum += data[i] * data[i]; n++; }
      const level = Math.min(1.5, 0.09 / (Math.sqrt(sum / n) || 1));
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      themeGain = ctx.createGain();
      themeGain.source = source;
      themeGain.gain.value = 0;
      themeGain.gain.setTargetAtTime(level, ctx.currentTime, 0.35);
      source.connect(themeGain).connect(music);
      source.start();
      ambient.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    }, 450);
  }
  function syncMusic() {
    wanted = true; // القائمة طلعت، قبلها ما تشتغل الموسيقى فوق الانترو
    if (!ctx) return;
    const on = state.sound && state.music && !document.hidden;
    music.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, on ? 1.2 : 0.2);
    syncTheme();
    if (on && !timer) { timer = -1; loop(); }
    if (!on && timer) {
      clearTimeout(timer);
      timer = 0;
      run++;
      for (const track of tracks) track.stop(ctx.currentTime + 1);
      tracks.clear();
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (!document.hidden) ctx.resume();
    if (wanted) syncMusic();
    if (document.hidden) ctx.suspend();
  });

  return {
    state, init, syncMusic,
    ahead(urls) { if (ctx && state.sound && state.music) urls.forEach(load); },
    theme(url) { theme = url || ""; syncTheme(); },
    play(name) { skipped.delete(name); if (ctx && state.sound) start(name); },
    // تخطي التشغيل يخفت صوته بهدوء بدل ما ينقطع
    stop(name) { skipped.add(name); playing[name]?.gain.setTargetAtTime(0, ctx.currentTime, 0.5); },
    set(key, on) {
      state[key] = on;
      if (ctx) master.gain.setTargetAtTime(state.sound ? 1 : 0, ctx.currentTime, 0.04);
    },
  };
})();
