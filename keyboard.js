/*
  كيبورد البلايستيشن: نفس ترتيب الأزرار ومقاساتها وألوانها.
  يشتغل بالأسهم ويد التحكم واللمس والماوس، والكتابة من كيبورد الجهاز توصله مباشرة.
*/
// الماوس الواقف ما يغيّر التحديد لما تطلع شاشة تحته، لازم يتحرك فعلاً
window.HOVER = (() => {
  let last = "";
  const spot = (e) => e.clientX + "," + e.clientY;
  addEventListener("pointermove", (e) => { last = spot(e); });
  addEventListener("pointerdown", (e) => { last = spot(e); });
  return (el, run) => el.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" && spot(e) !== last) run(); });
})();
window.KEYBOARD = (() => {
  const box = document.querySelector("#osk");
  const $ = (s) => box.querySelector(s);
  const layouts = {
    en: "1234567890qwertyuiopasdfghjkl'zxcvbnm,.?",
    accent: "1234567890àáâäãåæçèéêëìíîïñòóôöõøùúûüýßÿ",
    symbol: "1234567890!@#$%^&*()-_=+[]{}/\\|:;\"<>~`€£",
  };
  const pill = (t) => `<i>${t}</i>`;
  const glyph = (d) => `<i class="round"><svg viewBox="0 0 30 30"><path d="${d}"/></svg></i>`;
  const arrow = (d) => `<svg class="arrow" viewBox="0 0 20 20"><path d="${d}"/></svg>`;
  // [الاسم، اللون، العرض، الشكل]
  const rows = [
    [["symbol", "y sym", 1, "@#:"], ["", "y", 1, ""], ["accent", "y", 1, pill("L2") + "a/à"], ["shift", "y", 1, pill("R2") + "a/A"], ["erase", "b", 2, glyph("M7 7h16v16H7z") + "Backspace"], ["space", "b", 2, glyph("M15 6L25 23H5z") + "Space"], ["break", "b", 2, "Line Break"]],
    [["start", "b", 1, arrow("M10 4L19 16H1z")], ["end", "b", 1, arrow("M10 16L19 4H1z")], ["left", "b", 1, pill("L1") + arrow("M4 10L16 1V19z")], ["right", "b", 1, pill("R1") + arrow("M16 10L4 1V19z")], ["mode", "g", 1, '<svg class="grid" viewBox="0 0 30 22"><path d="M0 0h8v5H0zM11 0h8v5h-8zM22 0h8v5h-8zM0 8h8v5H0zM11 8h8v5h-8zM22 8h8v5h-8zM0 16h8v5H0zM11 16h8v5h-8zM22 16h8v5h-8z"/></svg>'], ["", "g", 1, ""], ["mode", "g", 2, pill("SELECT") + "Input Mode"], ["enter", "g", 2, pill("START") + "Enter"], ["copy", "b out", 1, '<svg class="sheets" viewBox="0 0 26 26"><path d="M0 0h18v18H0z"/><path d="M20 7h6v19H7v-6h13z"/></svg>'], ["paste", "b out", 1, '<svg class="sheets" viewBox="0 0 26 26"><path d="M1 4h5V2h3a3 3 0 0 1 6 0h3v2h5v5h-3V7h-2v2H6V7H4v12h4v3H1z"/><path d="M10 11h15v15H10z"/></svg>']],
  ];

  let open = false, value = "", caret = 0, max = 16, lines = false, done = null, layout = "en", upper = false, clip = "", typing = false;
  const keys = [];
  function key(row, col, span, tone, act) {
    const b = document.createElement("button");
    b.type = "button";
    b.tabIndex = -1;
    b.className = "key " + tone;
    if (span > 1) b.style.gridColumn = "span " + span;
    const item = { b, row, col, span, act };
    HOVER(b, () => aim(item));
    b.onpointerdown = (e) => e.preventDefault();
    b.onclick = () => { aim(item); typing = false; use(item); };
    keys.push(item);
    return b;
  }
  for (let i = 0; i < 40; i++) $(".letters").append(key(Math.floor(i / 10), i % 10, 1, "", "char"));
  rows.forEach((row, r) => {
    let col = 0;
    for (const [act, tone, span, face] of row) {
      const b = key(4 + r, col, span, tone, act);
      b.innerHTML = face;
      const name = { start: "Home", end: "End", left: "Left", right: "Right", mode: "Input Mode", copy: "Copy", paste: "Paste" }[act];
      if (name) b.setAttribute("aria-label", name);
      $(tone.includes("out") ? ".extra" : ".letters").append(b);
      col += span;
    }
  });
  let at = keys[0];

  function draw() {
    const chars = [...layouts[layout]];
    keys.slice(0, 40).forEach((k, i) => {
      const c = chars[i] || "";
      k.char = upper ? c.toUpperCase() : c;
      if (c === "ß") k.char = c;
      k.b.textContent = k.char;
      k.b.classList.toggle("low", c === "," || c === ".");
    });
    for (const k of keys) if (k.act === "paste") k.b.classList.toggle("off", !clip);
    const line = $(".line");
    line.dir = /^[^A-Za-z]*[\u0600-\u06FF]/.test(value) ? "rtl" : "ltr";
    line.querySelector(".before").textContent = value.slice(0, caret);
    line.querySelector(".after").textContent = value.slice(caret);
    line.querySelector(".caret").scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  function aim(item) {
    if (at === item && item.b.classList.contains("at")) return;
    at.b.classList.remove("at");
    at = item;
    at.b.classList.add("at");
  }
  function insert(text) {
    text = [...text].filter((c) => c >= " " || (lines && c === "\n")).join("");
    if (!text || value.length + text.length > max) return SOUND.play("back");
    value = value.slice(0, caret) + text + value.slice(caret);
    caret += text.length;
    draw();
  }
  function run(act) {
    if (act === "erase") { if (caret) { value = value.slice(0, caret - 1) + value.slice(caret); caret--; } }
    if (act === "space") return insert(" ");
    if (act === "break") return insert("\n");
    if (act === "start") caret = 0;
    if (act === "end") caret = value.length;
    // في الكلام العربي السهم يمشي مع اتجاه السطر
    const step = $(".line").dir === "rtl" ? -1 : 1;
    if (act === "left") caret = Math.min(value.length, Math.max(0, caret - step));
    if (act === "right") caret = Math.min(value.length, Math.max(0, caret + step));
    if (act === "shift") upper = !upper;
    if (act === "symbol") layout = layout === "symbol" ? "en" : "symbol";
    if (act === "accent") layout = layout === "accent" ? "en" : "accent";
    if (act === "mode") layout = { en: "accent", accent: "symbol", symbol: "en" }[layout];
    if (act === "copy") clip = value;
    if (act === "paste") return insert(clip);
    if (act === "enter") return close(value);
    draw();
  }
  function use(item) {
    if (!item.act || (item.act === "paste" && !clip) || (item.act === "break" && !lines)) return;
    SOUND.play("enter");
    if (item.act === "char") insert(item.char); else run(item.act);
  }
  function step(dx, dy) {
    let next;
    if (dy) {
      const row = (at.row + dy + 6) % 6, middle = Math.min(9, at.col);
      next = keys.find((k) => k.row === row && middle >= k.col && middle < k.col + k.span);
    } else {
      const line = keys.filter((k) => k.row === at.row && k.b.offsetParent);
      next = line[(line.indexOf(at) + dx + line.length) % line.length];
    }
    aim(next);
    SOUND.play("move");
  }
  function close(result) {
    open = false;
    box.classList.remove("on");
    done(result);
  }
  return {
    get open() { return open; },
    show(options) {
      ({ value, max = 16, done, lines = false } = options);
      box.classList.toggle("big", !!options.big);
      box.classList.toggle("lines", lines);
      keys.find((x) => x.act === "break").b.textContent = lines ? "Line Break" : "";
      keys.find((x) => x.act === "symbol").b.textContent = options.big ? "#/☻" : "@#:";
      caret = value.length;
      layout = "en";
      upper = typing = false;
      $(".name").textContent = options.title;
      open = true;
      box.classList.add("on");
      at.b.classList.remove("at");
      aim(keys[0]);
      draw();
    },
    hide() { open = false; box.classList.remove("on"); },
    // أزرار يد التحكم والأسهم
    press(name) {
      typing = false;
      if (name === "up") step(0, -1);
      if (name === "down") step(0, 1);
      if (name === "left") step(-1, 0);
      if (name === "right") step(1, 0);
      if (name === "enter") use(at);
      if (name === "back") { SOUND.play("back"); close(null); }
      const act = { options: "space", square: "erase", l1: "left", r1: "right", l2: "accent", r2: "shift", select: "mode", start: "enter" }[name];
      if (act) { SOUND.play("enter"); run(act); }
    },
    // الكتابة من كيبورد الجهاز نفسه
    type(event) {
      const { key: k } = event;
      if (/^F\d/.test(k)) return;
      event.preventDefault();
      if (event.repeat && (k === "Enter" || k === "Escape")) return; // ضغطة طويلة ما تنحسب أكثر من مرة
      if (k === "Escape") return this.press("back");
      if (k.startsWith("Arrow")) return this.press(k.slice(5).toLowerCase());
      if (k === "Enter" && lines && event.shiftKey) { typing = true; return run("break"); }
      if (k === "Enter") return typing ? close(value) : use(at);
      if (k === "Backspace") run("erase");
      else if (k === "Home") run("start");
      else if (k === "End") run("end");
      else if ([...k].length === 1) {
        const hit = keys.find((x) => x.char === k) || keys.find((x) => x.char === k.toLowerCase());
        if (hit) aim(hit);
        insert(k);
      } else return;
      typing = true;
    },
  };
})();
