/*
  الأصوات في مجلد sounds، ومصادرها في README.md.
  تبي تغيّر صوت؟ استبدل ملفه بملف له نفس الاسم.
*/
window.SOUND = (() => {
  const folder = document.body.dataset.base + "sounds/";
  const files = { move: "move.wav", enter: "enter.wav", back: "back.wav", cup: "trophy.wav", power: "power.wav", boot: "boot.mp3", music: "music.mp3" };
  const volume = { move: 0.7, enter: 0.8, back: 0.8, cup: 0.8, power: 0.7, boot: 1, music: 0.55 };
  const state = { sound: true, music: true };
  const raw = {}, ready = {}, playing = {}, skipped = new Set(), tracks = new Set();
  let ctx, master, music, timer = 0, run = 0, wanted = false;

  // التحميل بعد ما تفتح الصفحة، عشان ما يأخرها
  const load = (name) => (raw[name] ||= fetch(folder + files[name]).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).catch(() => null));
  addEventListener("load", () => Object.keys(files).forEach(load));

  const decode = (name) => (ready[name] ||= load(name).then((data) => data && new Promise((ok) => ctx.decodeAudioData(data, ok, () => ok(null)))));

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
    const part = await start("music", music);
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
  function syncMusic() {
    wanted = true; // القائمة طلعت، قبلها ما تشتغل الموسيقى فوق الانترو
    if (!ctx) return;
    const on = state.sound && state.music && !document.hidden;
    music.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, on ? 1.2 : 0.2);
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
    play(name) { skipped.delete(name); if (ctx && state.sound) start(name); },
    // تخطي التشغيل يخفت صوته بهدوء بدل ما ينقطع
    stop(name) { skipped.add(name); playing[name]?.gain.setTargetAtTime(0, ctx.currentTime, 0.5); },
    set(key, on) {
      state[key] = on;
      if (ctx) master.gain.setTargetAtTime(state.sound ? 1 : 0, ctx.currentTime, 0.04);
    },
  };
})();
