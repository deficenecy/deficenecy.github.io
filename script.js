(() => {
  const site = window.SITE || {};
  const root = document.documentElement;
  const ar = root.lang === "ar";
  const side = ar ? -1 : 1; // العربي يمشي من اليمين لليسار
  const $ = (s, from = document) => from.querySelector(s);
  const $$ = (s, from = document) => [...from.querySelectorAll(s)];
  const say = (a, e) => (ar ? a : e);
  const memory = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} },
  };
  // المحفوظ ممكن يكون خربان، فما ناخذ إلا القوائم
  const saved = (key) => { const v = memory.get(key); return Array.isArray(v) ? v : []; };
  // داخل تغريدة: بدون سجل تصفح، والروابط تفتح في صفحة جديدة
  const framed = window.self !== window.top;
  const remember = (state, url) => { if (!framed) history.pushState(state, "", url); };
  const local = ["", "localhost", "127.0.0.1"].includes(location.hostname);
  const preview = local || new URLSearchParams(location.search).has("preview");
  const icon = (id) => `<svg class="icon" viewBox="0 0 48 48" aria-hidden="true"><use href="#i-${id}" filter="url(#gel)"/></svg>`;

  let now = 0;
  let view = "off"; // off, boot, menu, page, panel, ask, sheet, store

  /* ---------- بيانات config.js ---------- */
  if (site.photo) $$("[data-avatar]").forEach((img) => { img.src = document.body.dataset.base + "images/" + site.photo; });

  let after = null; // اللي يتنفذ بعد ما تنقفل الشاشة
  const names = {
    instagram: ["إنستغرام", "Instagram"], x: ["تويتر", "Twitter"], discord: ["ديسكورد", "Discord"], spotify: ["سبوتيفاي", "Spotify"], github: ["GitHub", "GitHub"],
  };
  const retro = ["instagram", "x", "discord", "spotify", "github"]; // شعاراتها القديمة في images/app-*.webp
  const friends = $("#friends ul");
  function addLink(symbol, title, sub, url) {
    const handle = url && !/^(https?|mailto):/.test(url); // حساب ديسكورد ما له رابط، فالضغط ينسخ الاسم
    const li = document.createElement("li");
    li.className = "item";
    li.dataset.in = "social";
    const link = document.createElement("a");
    link.className = "open";
    if (url && !handle) link.href = url; else link.setAttribute("role", handle ? "button" : "link");
    if (handle) link.onclick = async () => {
      try { await navigator.clipboard.writeText(url); } catch { return; }
      $("p", link).textContent = say("انتسخ: ", "Copied: ") + url;
      setTimeout(() => { $("p", link).textContent = sub; }, 2000);
    };
    if (link.href && !url.startsWith("mailto:")) { link.target = "_blank"; link.rel = "me noopener"; }
    link.innerHTML = `<span class="tile">${retro.includes(symbol) ? `<img class="app" src="${document.body.dataset.base}images/app-${symbol}.webp" width="192" height="192" alt="">` : icon(symbol)}</span><span class="text"><h3></h3><p dir="auto"></p></span>`;
    $("h3", link).textContent = title;
    $("p", link).textContent = sub;
    li.append(link);
    friends.append(li);
  }
  /* ---------- الرسائل وبطاقات الأصدقاء ---------- */
  const photo = (github) => `https://github.com/${github}.png?size=200`;
  const ready = site.formEndpoint || site.email;
  const mine = $("[data-avatar]").src;
  const bare = (id) => `<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const myName = $("#about h3").textContent;
  const pals = (site.friends || []).map((f) => ({ ...f, title: say(f.name, f.nameEn || f.name) }));
  const read = new Set(saved("read"));
  // كل رسالة عنصر لحالها داخل المستلمة أو المرسلة، مثل الجهاز
  const person = (who) => { const pal = pals.find((f) => f.github === who); return { who, pal, name: pal ? pal.title : who === "me" ? myName : who, face: pal ? `<img src="${photo(pal.github)}" width="200" height="200" alt="">` : who === "me" ? `<img src="${mine}" alt="">` : icon("face") }; };
  function letter(m, i) {
    const inbox = !!m.from, other = person(m.from || m.to);
    const li = document.createElement("li");
    li.className = "item";
    li.id = "mail-" + (m.fresh ? other.who : i); // الاسم القديم يبقى، فاللي قرأها من قبل ما توصله مرة ثانية
    li.dataset.in = inbox ? "received" : "sent";
    li.dataset.act = "read";
    li.innerHTML = `<button class="open" type="button"><span class="tile">${other.face}</span><span class="text"><h3 dir="auto"></h3><p dir="auto"></p></span></button>`;
    const mail = { id: li.id, li, inbox, other, fresh: !!m.fresh, unread: false, subject: m.subject, text: m.text };
    $("h3", li).textContent = mail.subject || say("بدون موضوع", "(No Subject)");
    $("p", li).textContent = other.name;
    return mail;
  }
  const mails = (site.messages || []).map((m, i) => letter({ ...m, subject: say(...m.subject), text: say(...m.text) }, i));
  const outbox = saved("sent").filter((m) => m && typeof m.to === "string" && m.to).map((m) => ({ to: m.to, subject: String(m.subject || ""), text: String(m.text || "") }));
  outbox.forEach((m, i) => mails.unshift(letter(m, "s" + i)));
  for (const mail of mails) if (!mail.fresh) friends.append(mail.li);
  for (const id of ["received", "sent"]) {
    const li = document.createElement("li");
    li.className = "item empty";
    li.id = id + "-empty";
    li.dataset.in = id;
    li.dataset.act = "none";
    li.innerHTML = `<button class="open" type="button"><span class="text"><h3>${say("ما فيه رسائل.", "There are no messages.")}</h3></span></button>`;
    friends.append(li);
  }
  // البطاقات الرمادية: بطاقتي أول، وبعدها أصدقائي
  function card(tag, picture, title, bubble, small) {
    const li = document.createElement("li");
    li.className = "item pal";
    li.innerHTML = `<${tag} class="open"><span class="pal-card"><img src="${picture}" width="200" height="200" alt=""><i class="dot"></i><span class="text"><h3></h3><p dir="auto"></p></span>${bare("mail")}</span><span class="bubble" dir="auto"></span></${tag}>`;
    $("h3", li).textContent = title;
    $("p", li).textContent = small;
    $(".bubble", li).textContent = bubble;
    friends.append(li);
    return li;
  }
  const own = card("button", mine, myName, say("هذا أنا", "This is me"), say("متصل الآن", "Online"));
  own.id = "pal-me";
  own.dataset.act = "me";
  for (const pal of pals) {
    pal.li = card("a", photo(pal.github), pal.title, pal.comment || "github.com/" + pal.github, pal.playing || say("متصل الآن", "Online"));
    Object.assign($(".open", pal.li), { href: "https://github.com/" + pal.github, target: "_blank", rel: "noopener" });
    pal.li.dataset.pal = pal.github;
  }
  if (site.email) addLink("mail", say("البريد", "Email"), site.email, "mailto:" + site.email);
  for (const key in names) {
    const url = site.accounts?.[key];
    const title = names[key][ar ? 0 : 1];
    const symbol = retro.includes(key) ? key : "face";
    // رابط سبوتيفاي رموز طويلة، فيظهر بداله كلام
    const sub = key === "spotify" ? say("وش أسمع", "What I listen to") : url?.replace(/^https?:\/\/(www\.)?/, "").replace(/^(x|instagram)\.com\//, "@");
    if (url) addLink(symbol, title, sub, url);
    else if (preview) addLink(symbol, title, say("فاضي. أضف الرابط في config.js، والزوار ما يشوفون هذا السطر", "Empty. Add the link in config.js. Visitors don't see this line"));
  }

  /* ---------- إحصائيات الزوار ---------- */
  // عدّاد مجاني يحفظ أرقام بس. من جهازك أو مع ?preview يقرأ وما يزيد
  const counter = "https://abacus.jasoncameron.dev/", space = "xmb-w3n8r5hc1z";
  const today = "day-" + new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Riyadh" });
  async function count(stat, add) {
    const box = $(`[data-stat="${stat}"]`);
    try {
      const r = await fetch(`${counter}${add && !preview ? "hit" : "get"}/${space}/${stat === "today" ? today : stat}`);
      if (!r.ok && r.status !== 404) throw 0;
      box.textContent = (r.ok ? (await r.json()).value : 0).toLocaleString("en-US");
      return r.ok;
    } catch { box.textContent ||= say("غير متاح الآن", "Not available"); }
  }
  let visited = false;
  try { visited = !!sessionStorage.getItem("visited"); sessionStorage.setItem("visited", 1); } catch {}
  count("visits", !visited);
  count("today", !visited);
  count("trophies");
  count("visitors", !memory.get("visitor")).then((ok) => { if (ok && !preview) memory.set("visitor", 1); });

  /* ---------- القائمة ---------- */
  const cats = $$("#xmb section").map((section) => {
    const all = $$(".item", section);
    return { section, head: $("h2", section), all, items: all.filter((li) => !li.dataset.in), at: Number(section.dataset.start) || 0, outer: null };
  });
  const pages = $("#pages");
  let openPage = null, scroller = null;
  const seen = new Set([0]);

  for (const page of $$(".page")) {
    const li = page.closest(".item");
    if (!$(".card", page)) { // بطاقة المستخدم فيها الصورة والاسم أصلاً
      const header = document.createElement("header");
      // مثل شاشات الجهاز: أيقونة صغيرة وعنوان فوق الخط
      const tile = $("img", li) ? $("h2 .icon", li.closest("section")) : $(".tile", li);
      header.append(tile.cloneNode(true), $("h3", li).cloneNode(true));
      page.prepend(header);
    }
    page.tabIndex = -1;
    page.setAttribute("role", "dialog");
    page.setAttribute("aria-label", $("h3", li).textContent);
    pages.append(page);
  }
  const pageOf = (li) => $("#page-" + li.id);
  const selected = () => cats[now].items[cats[now].at];

  // لو ما فتح غلاف من متجر اللعبة، تطلع الرسمة البديلة
  document.addEventListener("error", (event) => {
    const li = document.getElementById(event.target.dataset?.for || event.target.dataset?.game);
    if (event.target.tagName === "IMG" && li?.dataset.spare && !event.target.src.endsWith(".svg")) event.target.src = li.dataset.spare;
  }, true);

  const art = $("#art");
  // توقيت اللعبة من لحظة الوقوف عليها: الخلفية، ثم الأغنية بعد ثانيتين (WAIT في sound.js)، ثم الفيديو
  const ART_AT = 1500, CLIP_AT = 3250;
  let artOf = "", artTimer = 0;
  const showArt = () => {
    const id = view === "off" ? "" : selected().id;
    if (id !== artOf) {
      artOf = id;
      clearTimeout(artTimer);
      const show = () => {
        for (const img of $$("img", art)) img.classList.toggle("on", img.dataset.for === artOf);
        const li = document.getElementById(artOf);
        li?.classList.add("inserted"); // ديسك اللعبة يتبدل بغلافها
        // والجهاز تعرّف عليه، فلما تطلع منه يبقى الديسك المطبوع حق اللعبة
        const disc = li && $(".disc[data-label]", li);
        if (disc) setTimeout(() => { disc.src = disc.dataset.label; disc.removeAttribute("data-label"); }, 350);
      };
      $$(".inserted").forEach((li) => li.classList.remove("inserted"));
      for (const img of $$("img", art)) img.classList.remove("on");
      if (id && selected().dataset.art) artTimer = setTimeout(show, ART_AT);
    }
    SOUND.theme(id && view !== "listen" ? selected().dataset.theme : "");
    // أغاني القسم تتحمل من أول ما توصله
    const { items, at } = cats[now];
    if (id && selected().dataset.theme) SOUND.ahead((selected().dataset.art ? items : items.slice(Math.max(0, at - 1), at + 2)).map((li) => li.dataset.theme).filter(Boolean));
  };
  for (const li of $$("[data-art]")) {
    const img = new Image();
    img.alt = "";
    img.src = li.dataset.art;
    img.dataset.for = li.id;
    art.append(img);
  }

  function layout() {
    const w = innerWidth, h = innerHeight;
    const inside = cats[now].outer;
    root.classList.toggle("inside", !!inside);
    const phone = w <= 700, short = h <= 520;
    const x0 = phone ? 62 : w * 0.294;
    const y0 = h * (short ? 0.36 : phone ? 0.27 : 0.252);
    const stepX = phone ? 92 : w * 0.105;
    const stepY = short ? 50 : phone ? 58 : h * 0.074;
    const under = short ? 82 : phone ? 112 : h * 0.201;
    const above = short ? 62 : phone ? 76 : h * 0.155;
    const extra = short ? 18 : phone ? 26 : h * 0.088;
    cats.forEach((cat, i) => {
      const x = x0 + (i - now) * stepX;
      const active = i === now;
      cat.section.classList.toggle("now", active);
      const outX = phone ? 34 : x0 - w * 0.135; // مكان القسم والإعداد المفتوح داخل القائمة الثانية
      const hide = x < -40 || x > w + 40 || (inside && !active);
      cat.head.style.transform = `translate(${side * (inside && active ? outX : x)}px, ${y0}px)`;
      cat.head.style.opacity = hide ? 0 : 1;
      cat.head.style.visibility = hide ? "hidden" : "";
      const chain = []; // القوائم المفتوحة، من الأقرب للأبعد
      for (let level = cat.outer; level; level = level.outer) chain.push(level);
      for (const li of cat.all) {
        if (cat.items.includes(li)) continue;
        // خارج القائمة المفتوحة: الإعدادات الثانية تصير أيقونات خافتة على الجنب
        const depth = chain.findIndex((level) => level.items.includes(li));
        const gap = depth < 0 ? 0 : chain[depth].items.indexOf(li) - chain[depth].at;
        const near = active && depth >= 0 && (!depth || !gap);
        const y = gap < 0 ? y0 - above + (gap + 1) * stepY : y0 + under + gap * stepY + (gap > 0 ? extra : 0);
        const visible = near && y > 24 && y < h - 24 && (!phone || (!gap && !depth));
        const lx = gap ? x0 - w * 0.053 : outX - depth * w * 0.104;
        li.style.width = "0px";
        li.style.transform = `translate(${side * (cat.outer ? lx : x + w * 0.05)}px, ${y0 + under}px)`;
        if (near) li.style.transform = `translate(${side * lx}px, ${y}px)`;
        li.style.opacity = visible ? (gap ? 0.3 : 1) : 0;
        li.classList.toggle("show", visible);
        li.classList.toggle("parent", near && !gap);
        li.classList.toggle("grand", near && depth > 0);
        li.classList.toggle("beside", near && !!gap);
        li.classList.remove("sel");
        $(".open", li).tabIndex = -1;
      }
      cat.items.forEach((li, j) => {
        const gap = j - cat.at;
        const y = gap < 0 ? y0 - above + (gap + 1) * stepY : y0 + under + gap * stepY + (gap > 0 ? extra : 0);
        const lx = inside && active && phone ? 104 : x;
        const visible = active && y > (phone || short ? 66 : 24) && y < h - 24;
        li.style.width = w - (inside && active && phone ? 104 : x0) - (phone ? 16 : w * 0.06) + "px";
        li.style.transform = `translate(${side * lx}px, ${y}px)`;
        li.classList.remove("parent", "beside", "grand");
        li.style.opacity = visible ? 1 : 0;
        li.classList.toggle("show", visible);
        li.classList.toggle("sel", active && !gap);
        li.classList.toggle("over", gap < 0);
        $(".open", li).tabIndex = active && !gap ? 0 : -1;
      });
    });
    for (const li of $$("[data-panel]")) {
      const { list, value } = panels[li.dataset.panel];
      $(".value", li).textContent = list.find(([v]) => v === value())?.[1] || "";
    }
    showArt();
    hints();
  }
  const focus = () => $(".open", selected()).focus({ preventScroll: true });

  function goCategory(i) {
    if (cats[now].outer) { if (i <= now) back(); return; }
    if (i < 0 || i >= cats.length || i === now) return;
    now = i;
    seen.add(i);
    SOUND.play("move");
    layout();
    focus();
    if (seen.size === cats.length) win("tour");
  }
  function goItem(i) {
    const cat = cats[now];
    if (i < 0 || i >= cat.items.length || i === cat.at) return;
    cat.at = i;
    SOUND.play("move");
    layout();
    focus();
  }

  /* ---------- الفتح والرجوع ---------- */
  const inside = (cat, id) => {
    const list = cat.all.filter((li) => li.dataset.in === id);
    return list.length > 1 ? list.filter((li) => !li.matches(".empty")) : list;
  };
  function openFolder(id) {
    const cat = cats[now];
    cat.outer = { id, items: cat.items, at: cat.at, outer: cat.outer };
    cat.items = inside(cat, id);
    cat.at = 0;
    layout();
  }
  function closeLevel(cat = cats[now]) { Object.assign(cat, { items: cat.outer.items, at: cat.outer.at, outer: cat.outer.outer }); }
  function closeFolder() {
    for (const cat of cats) while (cat.outer) closeLevel(cat);
    layout();
  }
  // يفتح القائمة من أي مكان، حتى لو كانت داخل قائمة ثانية
  function goFolder(id) {
    closeFolder();
    now = locate(id);
    const path = [];
    for (let next = id; next; next = document.getElementById(next).dataset.in) path.unshift(next);
    for (const step of path) {
      cats[now].at = cats[now].items.findIndex((li) => li.id === step);
      openFolder(step);
    }
  }
  function enter(swap = false) {
    const li = selected();
    if ("folder" in li.dataset) {
      remember({ folder: li.id });
      SOUND.play("enter");
      openFolder(li.id);
      return focus();
    }
    if (li.dataset.panel) return openPanel(li.dataset.panel);
    if (li.dataset.act === "none") return;
    if (li.dataset.act) { SOUND.play("enter"); return actions[li.dataset.act](li); }
    if (li.id === "about" && guest) signIn("");
    const page = li.id && pageOf(li);
    if (page) {
      if (swap && !framed) history.replaceState({ page: li.id }, "", "#" + li.id); else remember({ page: li.id }, "#" + li.id);
      SOUND.play("enter");
      showPage(li.id);
    } else if ($(".open", li).href || $(".open", li).onclick) {
      SOUND.play("enter");
      $(".open", li).click();
    }
  }
  function showPage(id) {
    openPage = $("#page-" + id);
    if (id === "cups") drawCups();
    view = "page";
    root.classList.add("reading", "skilled");
    openPage.classList.add("on");
    scroller = openPage;
    scroller.scrollTop = 0;
    $("#xmb").inert = true;
    openPage.focus({ preventScroll: true });
    hints();
    const cat = openPage.dataset.cat;
    if (id === "about") win("about");
    if (cat === "projects") win("maker");
    if (cat === "games") win("gamer");
  }
  function hidePage() {
    if (!openPage) return;
    openPage.classList.remove("on");
    openPage = null;
    view = "menu";
    root.classList.remove("reading");
    $("#xmb").inert = false;
    hints();
    focus();
  }
  function back() {
    if (view === "page") {
      SOUND.play("back");
      if (history.state?.page) history.back(); else { history.replaceState(null, "", location.pathname + location.search); hidePage(); }
    } else if (view === "listen") {
      SOUND.play("back");
      if (history.state?.listen) history.back(); else hidePlayer();
    } else if (view === "panel") {
      SOUND.play("back");
      closePanel();
    } else if (cats[now].outer) {
      SOUND.play("back");
      if (history.state?.folder) history.back(); else { closeLevel(); layout(); focus(); }
    }
  }
  // الرجوع خطوة يبقي المكان اللي كنت واقف عليه
  function goBackTo(id) {
    let level = cats[now].outer;
    while (level && level.id !== id) level = level.outer;
    if (!level) return goFolder(id);
    while (cats[now].outer.id !== id) closeLevel();
    layout();
  }
  const locate = (id) => cats.findIndex((c) => c.all.some((li) => li.id === id));
  function openFromHash(id = location.hash.slice(1)) {
    const c = id ? locate(id) : -1;
    if (c < 0 || !$("#page-" + id)) return hidePage();
    if (openPage?.id === "page-" + id) return;
    hidePage();
    const folder = document.getElementById(id).dataset.in;
    if (!folder) closeFolder(); else if (cats[c].outer?.id !== folder) goFolder(folder);
    now = c;
    cats[c].at = cats[c].items.findIndex((li) => li.id === id);
    layout();
    showPage(id);
  }
  addEventListener("popstate", (event) => {
    if (view === "off" || view === "boot") return;
    if (view === "ask") return hideAsk();
    if (view === "sheet") return hideSheet();
    if (view === "store") return;
    if (view === "listen") return hidePlayer();
    if (view === "panel") { const busy = !!after; hidePanel(); if (busy || view !== "menu") return; }
    const { panel: name, folder, sheet: closed, ask: asked, listen: heard } = event.state || {};
    if (closed || asked || heard) return; // زر التقدم ما يعيد شاشة انقفلت
    if (folder) {
      hidePage();
      if (cats[now].outer?.id !== folder) goBackTo(folder);
      return focus();
    }
    // زر التقدم في المتصفح يرجّع القائمة الجانبية لعنصرها
    if (name) return selected().dataset.panel === name || (name === "options" && selected().dataset.art) || (name === "friend" && selected().dataset.pal) ? openPanel(name, false) : undefined;
    openFromHash();
    if (!location.hash && cats[now].outer) { closeFolder(); focus(); }
  });

  /* ---------- الإعدادات ---------- */
  const users = saved("users").filter((n) => typeof n === "string").slice(0, 8);
  let guest = memory.get("user") || "";
  if (!users.includes(guest)) guest = "";
  // كل مستخدم له إعداداته، مثل الجهاز
  const drawer = (name) => (name ? "settings:" + name : "settings");
  const settings = {};
  const loadSettings = () => Object.assign(settings, { color: WAVE.ORIGINAL, sound: true, music: true, clips: true, date: "dm", time: "24" }, memory.get(drawer(guest)));
  loadSettings();
  const save = () => memory.set(drawer(guest), settings);
  const applySettings = () => { loadSettings(); WAVE.set(settings.color); tick(); applySound(); };
  const applySound = () => {
    SOUND.set("sound", settings.sound);
    SOUND.set("music", settings.music);
    if (view !== "off" && view !== "boot") SOUND.syncMusic();
    if (view === "menu") layout();
  };
  const onOff = (key) => ({
    value: () => settings[key],
    list: [[true, say("تشغيل", "On")], [false, say("إيقاف", "Off")]],
    pick(v) { settings[key] = v; applySound(); },
  });
  const panels = {
    sound: onOff("sound"),
    music: onOff("music"),
    clips: onOff("clips"),
    date: {
      value: () => settings.date,
      list: [["dm", say("يوم/شهر", "DD/MM")], ["md", say("شهر/يوم", "MM/DD")]],
      pick(v) { settings.date = v; tick(); },
    },
    time: {
      value: () => settings.time,
      list: [["24", say("24 ساعة", "24-Hour Clock")], ["12", say("12 ساعة", "12-Hour Clock")]],
      pick(v) { settings.time = v; tick(); },
    },
    color: {
      value: () => settings.color,
      list: [WAVE.ORIGINAL, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13].map((i) => [i, ar ? WAVE.colors[i].ar : WAVE.colors[i].en, WAVE.colors[i].chip]),
      peek: WAVE.set, // الخلفية تتغير وأنت تمر على الألوان، قبل ما تختار
      pick(v) { settings.color = v; WAVE.set(v); },
    },
    language: {
      value: () => root.lang,
      list: [["ar", "العربية"], ["en", "English"]],
      pick(v) {
        if (v === root.lang) return;
        try { sessionStorage.setItem("booted", "1"); } catch {}
        location.replace(ar ? "en/" : "../");
        return "leaving";
      },
    },
  };
  // زر المثلث على اللعبة
  panels.options = {
    value: () => "about",
    list: [["about", say("عن هذه اللعبة", "About This Game")], ["song", say("اسمع الأغنية", "Play the Song")]],
    pick(v) {
      if (v === "about") { hidePanel(); enter(true); return "leaving"; }
      hidePanel();
      listen(selected(), true);
      return "leaving";
    },
  };
  // زر المثلث على الصديق
  const palOf = (li) => pals.find((f) => f.github === li.dataset.pal);
  panels.friend = {
    value: () => "profile",
    list: [["sort", say("ترتيب حسب", "Sort By")], ["profile", say("الملف الشخصي", "Profile")], ["delete", say("حذف", "Delete")]],
    pick(v) {
      const li = selected(), pal = palOf(li);
      if (v === "sort") { openPanel("sort", false); return "leaving"; }
      if (v === "profile") { $(".open", li).click(); return; }
      after = () => removePal(pal);
      if (history.state?.panel) history.back(); else { hidePanel(); runAfter(); }
      return "leaving";
    },
  };
  let order = "status";
  panels.sort = {
    value: () => order,
    list: [["status", say("الحالة", "Online Status")], ["name", say("الاسم", "Name")]],
    pick(v) {
      order = v;
      const cat = cats[now], li = selected();
      const list = v === "name" ? [...pals].sort((a, b) => a.title.localeCompare(b.title, root.lang)) : pals;
      own.after(...list.map((f) => f.li).filter((x) => x.isConnected));
      sync(cat, li);
    },
  };
  // لمن ترسل: عبدالعزيز أو واحد من أصدقائه
  panels.to = {
    value: () => sheet.to,
    list: [["me", myName], ...pals.map((f) => [f.github, f.title])],
    pick(v) { sheet.to = v; drawSheet(); aimSheet("subject"); },
  };
  const goTo = (id) => { cats[now].at = cats[now].items.findIndex((li) => li.id === id); layout(); };
  function sync(cat, li) {
    cat.all = $$(".item", cat.section);
    if (cat.outer) {
      cat.items = inside(cat, cat.outer.id);
      let level = cat.outer;
      while (level.outer) level = level.outer;
      level.items = cat.all.filter((x) => !x.dataset.in);
    } else cat.items = cat.all.filter((x) => !x.dataset.in);
    cat.at = Math.max(0, cat.items.indexOf(li));
    layout();
  }
  function messageList(pal) {
    remember({ folder: "received" }, location.pathname + location.search);
    goFolder("received");
    cats[now].at = Math.max(0, cats[now].items.findIndex((li) => mails.find((m) => m.li === li)?.other.who === pal.github));
    layout();
    focus();
  }
  function removePal(pal) {
    ask({ text: say(`تبي تحذف ${pal.title} من الأصدقاء؟`, `Do you want to delete ${pal.title} from your friends?`), at: 1, answers: [[YES, () => {
      const cat = cats[now], next = cat.items[cat.at - 1];
      pal.li.remove(); // يرجع لما تنفتح الصفحة من جديد
      sync(cat, next);
      status();
      focus();
    }], [NO]] });
  }
  const runAfter = () => { const then = after; after = null; then?.(); };
  const options = () => {
    if (view !== "menu") return;
    if (selected().dataset.pal) openPanel("friend");
    if (selected().dataset.art) openPanel("options");
    if (selected().dataset.act === "login") removeUser(selected());
  };
  const panel = $("#panel");
  let under = "menu"; // الشاشة اللي تحت القائمة الجانبية
  function openPanel(name, fresh = true) {
    if (fresh) remember({ panel: name });
    const { value, list, pick, peek } = panels[name];
    if (view !== "panel") under = view;
    panel.classList.toggle("still", name === "friend");
    panel.setAttribute("aria-label", $(`[data-panel="${name}"] h3`)?.textContent || say("خيارات", "Options"));
    panel.replaceChildren(...list.map(([v, label, swatch]) => {
      const button = document.createElement("button");
      button.type = "button";
      if (swatch) { button.setAttribute("aria-label", label); button.title = label; } else button.textContent = label;
      if (swatch) button.style.setProperty("--swatch", swatch);
      button.setAttribute("role", "menuitemradio");
      button.setAttribute("aria-checked", v === value());
      button.onclick = () => { SOUND.play("enter"); if (pick(v) === "leaving") return; save(); layout(); closePanel(); };
      button.onfocus = () => { align(button); peek?.(v); };
      return button;
    }));
    view = "panel";
    root.classList.add("choosing", "skilled");
    SOUND.play("enter");
    panel.classList.add("on");
    $("#xmb").inert = $("#sheet").inert = true;
    ($('[aria-checked="true"]', panel) || $("button", panel)).focus();
    hints();
  }
  // الرجوع من المتصفح يقفل القائمة الجانبية بدل ما يطلع من الموقع
  function closePanel() { if (history.state?.panel) history.back(); else hidePanel(); }
  function hidePanel() {
    WAVE.set(settings.color);
    panel.classList.remove("on");
    root.classList.remove("choosing");
    $("#sheet").inert = false;
    view = under;
    $("#xmb").inert = view === "sheet";
    hints();
    if (view === "sheet") return aimSheet(sheet.at);
    focus();
    runAfter();
  }
  // الخيار المحدد يبقى بمستوى العنصر، والباقي يمشي فوقه وتحته
  function align(button) { if (!panel.matches(".still")) panel.scrollTo({ top: button.offsetTop - parseFloat(getComputedStyle(panel).paddingTop), behavior: "smooth" }); }
  function movePanel(step) {
    const buttons = $$("button", panel);
    const next = buttons[buttons.indexOf(document.activeElement) + step];
    if (next) { next.focus(); SOUND.play("move"); }
  }
  function toggleSound() {
    settings.sound = !settings.sound;
    SOUND.init();
    applySound();
    save();
    SOUND.play("enter");
  }

  /* ---------- كؤوس الزائر ---------- */
  const cups = {
    about: ["bronze", say("تشرّفنا", "Nice to meet you"), say("افتح صفحة عني", "Open the About page")],
    maker: ["bronze", say("شفت الورشة", "Workshop visitor"), say("افتح واحد من مشاريعي", "Open one of my projects")],
    gamer: ["bronze", say("من الجيل نفسه", "Same generation"), say("افتح لعبة من ألعابي", "Open one of my games")],
    guest: ["bronze", say("صار لك مكان", "Make yourself at home"), say("سوّ لك مستخدم جديد في الجهاز", "Create your own user on this system")],
    store: ["bronze", say("جولة في المتجر", "Window shopping"), say("ادخل PlayStation®Store", "Enter PlayStation®Store")],
    tour: ["silver", say("لفّيت الجهاز كله", "Full tour"), say("مر على كل أقسام القائمة", "Visit every section of the menu")],
    code: ["gold", say("حافظ الأزرار", "Muscle memory"), say("أشهر شفرة في تاريخ الألعاب، بالأسهم أو بالسحب: فوق فوق، تحت تحت…", "The most famous code in gaming, with arrows or swipes: up up, down down…")],
    platinum: ["platinum", say("البلاتينيوم", "Platinum"), say("اجمع كل الكؤوس الثانية", "Collect all the other trophies")],
  };
  const trophy = (grade) => `<img src="${document.body.dataset.base}images/trophy-${grade}.png" width="128" height="128" alt="">`;
  const won = new Set(saved("cups").filter((id) => cups[id]));
  const queue = [];
  let toasting = false;
  const notify = (note) => { queue.push(note); nextToast(); };
  function win(id) {
    if (won.has(id)) return;
    won.add(id);
    memory.set("cups", [...won]);
    count("trophies", true);
    const [grade, title] = cups[id];
    notify({ sound: "cup", html: `${trophy(grade)}<span>${say("حصلت على كأس", "You have earned a trophy.")}<b>${trophy(grade)}${title}</b></span>` });
    if (won.size === Object.keys(cups).length - 1 && !won.has("platinum")) win("platinum");
  }
  function nextToast() {
    if (toasting || !queue.length) return;
    toasting = true;
    const { kind = "", sound, html, title, tap } = queue.shift();
    const toast = $("#toast");
    setTimeout(() => {
      toast.className = kind;
      toast.innerHTML = html;
      if (title) $("b", toast).textContent = title;
      toast.onclick = tap || null;
      toast.classList.add("on");
      root.classList.add("earning");
      if (sound) SOUND.play(sound);
      const life = kind === "note" ? 2600 : kind === "mail" ? 7000 : 5100;
      setTimeout(() => toast.classList.remove("on"), life);
      setTimeout(() => { toasting = false; root.classList.remove("earning"); nextToast(); }, life + 600);
    }, kind ? 0 : 900);
  }
  function drawCups() {
    $("#cup-list").innerHTML = Object.entries(cups).map(([id, [grade, title, how]]) =>
      `<li class="${won.has(id) ? "" : "locked"}"><span class="plaque">${trophy(won.has(id) ? grade : "lock")}</span><span><b>${trophy(grade)}${title}</b>${won.has(id) ? say("عندك", "Earned") : how}</span></li>`).join("");
    $("#cup-count").textContent = say(`جمعت ${won.size} من ${Object.keys(cups).length}`, `${won.size} of ${Object.keys(cups).length} earned`);
  }

  /* ---------- التشغيل ---------- */
  let bootTimers = [];
  function boot() {
    if (view === "boot") return start();
    view = "boot";
    SOUND.init();
    applySound();
    root.classList.add("booting");
    const quick = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (quick) { bootTimers = [setTimeout(start, 600)]; return; }
    bootTimers = [
      setTimeout(() => {
        root.classList.add("hello");
        SOUND.play("boot");
        WAVE.intro();
      }, 600),
      setTimeout(start, 14400),
    ];
  }
  function start() {
    bootTimers.forEach(clearTimeout);
    if (root.classList.contains("on-air")) return;
    root.classList.add("on-air");
    WAVE.settle();
    SOUND.stop("boot");
    $("#boot").inert = true;
    $("#xmb").inert = false;
    view = "menu";
    SOUND.syncMusic();
    layout();
    hints();
    if (location.hash) openFromHash(); else focus();
    connect();
  }
  $("#boot").onclick = boot;

  /* ---------- الاتصال، الرسائل، وشريط الأخبار ---------- */
  function status() {
    const waiting = mails.filter((m) => m.unread);
    $("#online").textContent = pals.filter((f) => f.li.isConnected).length;
    $("#unread").textContent = waiting.length || "";
    root.classList.toggle("has-mail", !!waiting.length);
    for (const pal of pals) pal.li.classList.toggle("unread", waiting.some((m) => m.other.pal === pal));
    for (const m of mails) m.li.classList.toggle("unread", m.unread);
  }
  const friendsCat = cats[cats.length - 1];
  // الجديد فوق، والمؤشر يبقى على نفس العنصر
  function put(mail) {
    const li = friendsCat.items[friendsCat.at];
    const first = friendsCat.all.find((x) => x.dataset.in === mail.li.dataset.in);
    first.before(mail.li);
    sync(friendsCat, li?.matches(".empty") ? null : li);
  }
  function deliver(mail) {
    mail.unread = !read.has(mail.id);
    put(mail);
    status();
  }
  function openMail(mail) {
    $("#toast").classList.remove("on");
    if (view === "store" || view === "sheet" || (view === "panel" && under === "sheet")) return;
    if (view === "ask") hideAsk();
    if (view === "panel") hidePanel();
    if (view === "page") hidePage();
    const place = location.pathname + location.search, { panel: aside, ask: asked, folder } = history.state || {};
    if (framed || folder === "received") { /* المكان نفسه */ }
    else if (aside || asked) history.replaceState({ folder: "received" }, "", place);
    else remember({ folder: "received" }, place);
    goFolder("received");
    cats[now].at = cats[now].items.indexOf(mail.li);
    layout();
    SOUND.play("enter");
    readMail(mail);
  }
  const signedIn = () => notify({ kind: "note", html: `${bare("friends")}<span>${say("تم تسجيل الدخول", "Signed in.")}</span>` });
  let mailed = false;
  try { mailed = !!sessionStorage.getItem("mailed"); } catch {}
  function connect() {
    const waiting = mails.filter((m) => m.fresh);
    if (mailed) { waiting.forEach(deliver); return online(); }
    waiting.filter((t) => read.has(t.id)).forEach(deliver);
    setTimeout(() => { signedIn(); online(); }, 1500);
    setTimeout(() => {
      for (const mail of waiting.filter((t) => !read.has(t.id))) {
        deliver(mail);
        if (!mail.unread) continue;
        notify({ kind: "mail", sound: "mail", title: mail.other.name, tap: () => openMail(mail), html: `${mail.other.face}<span>${say("وصلتك رسالة جديدة", "You have a new message.")}<b dir="auto"></b></span>` });
      }
      try { sessionStorage.setItem("mailed", 1); } catch {}
    }, 9000);
  }
  let wired = false;
  function online() {
    if (wired) return;
    wired = true;
    root.classList.add("wired");
    status();
    // اللي جمع كل الكؤوس قبل ما ينقص عددها ياخذ البلاتينيوم
    if (won.size === Object.keys(cups).length - 1 && !won.has("platinum")) win("platinum");
  }

  /* ---------- شاشات السؤال ---------- */
  let question = null;
  const nameBox = $("#ask-name");
  function ask({ text, answers = [], name = "", at = 0 }) {
    question = { answers, name };
    if (view !== "ask") remember({ ask: true });
    view = "ask";
    $("#ask-text").textContent = text;
    nameBox.hidden = !name;
    nameBox.textContent = name;
    $("#ask").classList.toggle("naming", !!name);
    const buttons = answers.map(([label], i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.onclick = () => { aim(i); choose(); };
      HOVER(button, () => { if (question && question.at !== i) aim(i); });
      return button;
    });
    $("#ask .answers").replaceChildren(...buttons);
    $("#ask-enter").hidden = !answers.length;
    root.classList.add("questioned");
    $("#xmb").inert = true;
    hints();
    aim(name ? -1 : at);
    if (!answers.length) $("#ask-back").focus();
  }
  // -1 هي خانة الاسم
  function aim(i) {
    question.at = i;
    [nameBox, ...$$("#ask .answers button")].forEach((b, j) => { b.classList.toggle("here", i === j - 1); if (i === j - 1) b.focus({ preventScroll: true }); });
    $("#ask-enter span").textContent = i < 0 ? "Edit" : "Enter";
  }
  function choose() {
    if (question?.at === -1) return editName();
    const answer = question?.answers[question.at];
    if (!answer) return;
    SOUND.play("enter");
    const value = question.name;
    closeAsk(answer[1] && (() => answer[1](value)));
  }
  function editName() {
    SOUND.play("enter");
    root.classList.add("writing");
    $("#ask").inert = true;
    KEYBOARD.show({ title: say("اسم المستخدم", "User Name"), value: question.name, max: 16, done(value) {
      root.classList.remove("writing");
      $("#ask").inert = false;
      if (value?.trim()) question.name = nameBox.textContent = value.trim();
      aim(value === null ? -1 : 0);
    } });
  }
  nameBox.onclick = () => { aim(-1); choose(); };
  HOVER(nameBox, () => { if (question?.name && question.at !== -1) aim(-1); });
  // الرجوع من المتصفح يقفل السؤال، والجواب يتنفذ بعد ما يقفل
  function closeAsk(then) {
    after = then || null;
    if (history.state?.ask) history.back(); else hideAsk();
  }
  function hideAsk() {
    KEYBOARD.hide();
    root.classList.remove("writing");
    $("#ask").inert = false;
    question = null;
    root.classList.remove("questioned");
    $("#xmb").inert = false;
    view = "menu";
    hints();
    focus();
    runAfter();
  }
  $("#ask-enter").onclick = choose;
  $("#ask-back").onclick = () => { SOUND.play("back"); closeAsk(); };

  /* ---------- شاشة الرسالة ---------- */
  const sheetBox = $("#sheet"), part = (name) => $(`[data-part="${name}"]`, sheetBox);
  const parts = ["to", "subject", "text", "send"];
  let sheet = null;
  function showSheet(next) {
    sheet = next;
    if (view !== "sheet") remember({ sheet: true });
    view = "sheet";
    root.classList.add("mailing");
    sheetBox.classList.toggle("reading-mail", !!sheet.mail);
    $("#xmb").inert = true;
    drawSheet();
    part("text").scrollTop = 0;
    hints();
    aimSheet(sheet.at);
  }
  function drawSheet() {
    const { mail } = sheet;
    $("#sheet-who").textContent = mail?.inbox ? say("من", "From") : say("إلى", "To");
    part("to").textContent = mail ? mail.other.name : sheet.to ? person(sheet.to).name : "";
    part("subject").textContent = sheet.subject;
    part("text").textContent = sheet.text;
    part("send").textContent = mail ? say("رد", "Reply") : say("إرسال", "Send");
    part("send").hidden = !!mail && !mail.inbox;
    part("send").disabled = !mail && !sheet.to;
    sheetBox.classList.toggle("ready", !mail && !!sheet.to);
    for (const name of parts.slice(0, 3)) part(name).tabIndex = mail ? -1 : 0;
  }
  function aimSheet(name) {
    sheet.at = name;
    for (const n of parts) part(n).classList.toggle("here", n === name);
    const at = name && part(name);
    if (at && !at.hidden) at.focus({ preventScroll: true }); else sheetBox.focus({ preventScroll: true });
    $("#sheet-enter").hidden = !name;
    $("#sheet-enter span").textContent = name === "subject" || name === "text" ? "Edit" : "Enter";
  }
  function useSheet() {
    const name = sheet.at;
    if (sheet.mail) {
      if (!sheet.mail.inbox) return;
      SOUND.play("enter");
      const { other, subject } = sheet.mail;
      return showSheet({ to: other.who, subject: /^re:/i.test(subject) ? subject : "Re: " + subject, text: "", at: "text" });
    }
    if (name === "to") return openPanel("to");
    if (name === "send") return part("send").disabled ? undefined : sendMail();
    SOUND.play("enter");
    root.classList.add("writing");
    sheetBox.inert = true;
    const text = name === "text";
    KEYBOARD.show({ title: text ? say("الرسالة", "Message") : say("الموضوع", "Subject"), value: sheet[name], max: text ? 512 : 64, lines: text, big: true, done(value) {
      root.classList.remove("writing");
      sheetBox.inert = false;
      if (value !== null) sheet[name] = value;
      drawSheet();
      aimSheet(value === null ? name : text ? "send" : "text");
    } });
  }
  function sheetKey(key) {
    if (key === "enter") return useSheet();
    if (key === "back") return $("#sheet-back").click();
    const step = key === "down" ? 1 : key === "up" ? -1 : 0;
    if (sheet.mail) return void part("text").scrollBy({ top: step * 80, behavior: "smooth" });
    const next = parts[parts.indexOf(sheet.at) + step];
    if (step && next && !part(next).disabled) { aimSheet(next); SOUND.play("move"); }
  }
  function closeSheet(then) {
    after = then || null;
    if (history.state?.sheet) history.back(); else hideSheet();
  }
  function hideSheet() {
    KEYBOARD.hide();
    sheetBox.inert = false;
    root.classList.remove("writing", "mailing");
    sheet = null;
    view = "menu";
    $("#xmb").inert = false;
    hints();
    focus();
    runAfter();
  }
  for (const name of parts) {
    part(name).onclick = () => { if (sheet.mail && name !== "send") return; aimSheet(name); useSheet(); };
    const point = () => { if (sheet && !sheet.mail && sheet.at !== name && !part(name).disabled) aimSheet(name); };
    HOVER(part(name), point);
    part(name).onfocus = point;
  }
  $("#sheet-enter").onclick = () => useSheet();
  $("#sheet-back").onclick = () => { SOUND.play("back"); closeSheet(); };

  function readMail(mail) {
    if (mail.fresh) win("mail");
    if (mail.unread) {
      mail.unread = false;
      read.add(mail.id);
      memory.set("read", [...read]);
      status();
    }
    showSheet({ mail, subject: mail.subject, text: mail.text, at: mail.inbox ? "send" : "" });
  }
  const compose = ({ to = "" } = {}) => showSheet({ to, subject: "", text: "", at: to ? "subject" : "to" });
  function sendMail() {
    const { to, subject, text } = sheet;
    if (!subject.trim() && !text.trim()) { SOUND.play("back"); return aimSheet("subject"); }
    SOUND.play("enter");
    const m = { to, subject: subject.trim(), text };
    outbox.push(m);
    memory.set("sent", outbox.slice(-30));
    const mail = letter(m, "s" + (outbox.length - 1));
    mails.unshift(mail);
    closeSheet(() => { put(mail); post(m, mail.other); });
  }
  // الموقع ما يقدر يوصّل لأحد غير عبدالعزيز، فنقولها بصراحة
  function post({ to, subject, text }, other) {
    if (!ready) return;
    const title = (to === "me" ? "" : `[${other.name}] `) + (subject || say("رسالة من الموقع", "Message from the site"));
    const body = text + (guest ? "\n\n" + guest : "");
    const kept = say("انحفظت رسالتك في المرسلة.", "Your message was saved in Sent.");
    const reach = to === "me" ? say("تبي ترسلها له بالبريد عشان توصله؟", `Do you want to email it so it reaches ${myName}?`)
      : say(`${other.name} ما توصله من الموقع. تبي ترسلها لعبدالعزيز بالبريد؟`, `The site can't deliver it to ${other.name}. Do you want to email it to Abdulaziz instead?`);
    ask({ text: kept + "\n" + reach, answers: [[YES, async () => {
      if (!site.formEndpoint) return void open(`mailto:${site.email}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`, framed ? "_blank" : "_self");
      let ok = false;
      try { ok = (await fetch(site.formEndpoint, { method: "POST", body: new URLSearchParams({ subject: title, message: body }), headers: { Accept: "application/json" } })).ok; } catch {}
      ask({ text: ok ? say("وصلت رسالتك، شكرًا لك.", "Your message was sent. Thank you.") : say("ما انرسلت الرسالة. تأكد من الاتصال وحاول مرة ثانية.", "The message was not sent. Check your connection and try again."), answers: [[OK]] });
    }], [NO]] });
  }

  /* ---------- المستخدمون ---------- */
  const YES = say("نعم", "Yes"), NO = say("لا", "No"), OK = say("موافق", "OK");
  function drawUsers() {
    const cat = cats[0], list = $("ul", cat.section);
    $$('[data-act="login"]', list).forEach((li) => li.remove());
    users.forEach((name, i) => {
      const li = document.createElement("li");
      li.className = "item";
      li.id = "user-" + i;
      li.dataset.act = "login";
      li.innerHTML = `<button class="open" type="button"><span class="tile">${icon("face")}</span><span class="text"><h3 dir="auto"></h3></span></button>`;
      $("h3", li).textContent = name;
      list.append(li);
    });
    cat.items = cat.all = $$(".item", list);
    cat.at = Math.min(cat.at, cat.items.length - 1);
    for (const li of cat.items) li.classList.toggle("current", li.id === "about" ? !guest : li.dataset.act === "login" && $("h3", li).textContent === guest);
    root.classList.toggle("as-guest", !!guest);
  }
  function signIn(name) {
    guest = name;
    memory.set("user", name);
    drawUsers();
    applySettings();
    layout();
    signedIn();
  }
  function removeUser(li) {
    const name = $("h3", li).textContent;
    ask({ text: say(`تبي تحذف المستخدم ${name}؟`, `Do you want to delete the user ${name}?`), at: 1, answers: [[YES, () => {
      users.splice(users.indexOf(name), 1);
      memory.set("users", users);
      memory.set(drawer(name), null);
      if (guest === name) { guest = ""; memory.set("user", ""); applySettings(); }
      drawUsers();
      layout();
      focus();
    }], [NO]] });
  }
  const pause = (ms) => new Promise((done) => setTimeout(done, ms));
  const actions = {
    none() {},
    listen(li) { listen(li); },
    read(li) { readMail(mails.find((m) => m.li === li)); },
    compose() { compose(); },
    me() { remember({ page: "about" }, "#about"); showPage("about"); },
    login(li) { const name = $("h3", li).textContent; if (name !== guest) signIn(name); focus(); },
    power() {
      ask({ text: say("تبي تطفي النظام؟", "Do you want to turn off the system?"), answers: [[YES, async () => {
        view = "store";
        root.classList.add("dark");
        SOUND.theme("");
        await pause(1100);
        const url = new URL(location.href);
        url.hash = "";
        url.searchParams.set("picked", 1);
        location.replace(url);
      }], [NO]] });
    },
    newuser() {
      if (users.length >= 8) return ask({ text: say("ما تقدر تضيف مستخدمين أكثر", "No more users can be created."), answers: [[OK]] });
      let n = 1;
      while (users.includes("User " + n)) n++;
      ask({ text: say("اكتب اسم المستخدم", "Enter a user name."), name: "User " + n, answers: [[OK, (name) => {
        if (!users.includes(name)) users.push(name);
        memory.set("users", users);
        win("guest");
        drawUsers();
        cats[0].at = cats[0].items.findIndex((li) => li.dataset.act === "login" && $("h3", li).textContent === name);
        layout();
        focus();
      }]] });
    },
    async update() {
      ask({ text: say("يبحث عن آخر إصدار…", "Checking for the latest version...") });
      const mark = question;
      await pause(1900);
      if (question === mark) ask({ text: say("آخر إصدار من برنامج النظام مثبّت عندك.\nالإصدار 3.00", "The latest version of the system software is already installed.\nVersion 3.00"), answers: [[OK]] });
    },
    async nettest() {
      ask({ text: say("يختبر الاتصال…", "Testing the connection...") });
      const mark = question;
      const lines = [];
      const line = (name, value) => { lines.push(name + say("، ", ": ") + value); $("#ask-text").textContent = lines.join("\n"); };
      const good = say("ناجح", "Succeeded"), bad = say("فشل", "Failed");
      await pause(900);
      if (question !== mark) return;
      line(say("الشبكة", "Network"), navigator.onLine ? good : bad);
      let speed = 0;
      try {
        const from = performance.now();
        const r = await fetch(document.body.dataset.base + "sounds/boot.mp3?" + Date.now(), { cache: "no-store" });
        if (r.ok) speed = (await r.arrayBuffer()).byteLength * 8 / (performance.now() - from) / 1000;
      } catch {}
      await pause(900);
      if (question !== mark) return;
      line(say("الاتصال بالإنترنت", "Internet Connection"), speed ? good : bad);
      await pause(700);
      if (question !== mark) return;
      if (speed) line(say("سرعة التنزيل", "Connection Speed (Download)"), `${speed.toFixed(1)} Mbps`);
      ask({ text: lines.join("\n"), answers: [[OK]] });
    },
    // شعار المتجر وبس، ثم ترجع القائمة
    async store() {
      view = "store";
      hints();
      root.classList.add("dark");
      await pause(900);
      root.classList.add("splashing");
      await pause(1700);
      root.classList.remove("splashing");
      await pause(500);
      root.classList.remove("dark");
      view = "menu";
      layout();
      focus();
      win("store");
    },
  };

  /* ---------- لوحة المتجر ---------- */
  const shop = $("#shop"), shelf = $$(".shelf button", shop);
  let shopTimers = [];
  function showShop() {
    const on = view === "menu" && selected().id === "shop-item";
    if (on === root.classList.contains("shopping")) return;
    root.classList.toggle("shopping", on);
    shopTimers.forEach(clearTimeout);
    shopTimers = [];
    if (!on) return;
    shelf.forEach((b) => b.classList.remove("in"));
    [0, 3, 1, 4, 2, 5].forEach((n, i) => {
      const img = $("img", shelf[n]);
      if (img && !img.src) img.src = img.dataset.src;
      shopTimers.push(setTimeout(async () => {
        await img?.decode().catch(() => {});
        if (root.classList.contains("shopping")) shelf[n].classList.add("in");
      }, 2500 + i * 450));
    });
  }
  for (const b of shelf) b.onclick = () => {
    if (dragged || view !== "menu") return;
    if (b.dataset.go === "store") return enter();
    goItem(cats[now].items.findIndex((li) => li.id === b.dataset.go));
  };

  /* ---------- الأغنية كاملة من يوتيوب ---------- */
  const player = $("#player"), tube = "https://www.youtube-nocookie.com";
  let tracks = [], turn = 0, frame = null, playing = -1;
  const tell = (func, args = []) => frame?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), tube);
  function listen(li, swap = false) {
    // داخل تغريدة ما يشتغل يوتيوب، فتفتح الأغنية في صفحتها
    if (framed) return void open("https://www.youtube.com/watch?v=" + li.dataset.yt, "_blank", "noopener");
    if (swap && history.state?.panel) history.replaceState({ listen: li.id }, ""); else remember({ listen: li.id });
    tracks = li.dataset.art ? [li] : cats[now].items; // أغنية اللعبة تعيد نفسها، والألبوم يكمل للي بعدها
    view = "listen";
    root.classList.add("listening");
    $("#xmb").inert = true;
    playSong(tracks.indexOf(li));
    player.focus({ preventScroll: true });
    layout();
  }
  function playSong(i) {
    const li = tracks[turn = i], id = li.dataset.yt;
    if (!li.dataset.art) cats[now].at = i; // لما ترجع تكون واقف على آخر أغنية سمعتها
    playing = -1;
    $(".track img", player).src = $(".tile img:not(.disc)", li).src;
    $(".track", player).classList.toggle("game", !!li.dataset.art);
    $(".track b", player).textContent = li.dataset.song;
    $(".track span", player).textContent = li.dataset.artist;
    frame?.remove();
    frame = Object.assign(document.createElement("iframe"), { title: li.dataset.song, allow: "autoplay; encrypted-media; fullscreen", referrerPolicy: "strict-origin-when-cross-origin" });
    frame.onload = ({ target }) => target.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1 }), tube);
    frame.src = `${tube}/embed/${id}?` + new URLSearchParams({ autoplay: 1, playsinline: 1, rel: 0, enablejsapi: 1, origin: location.origin, hl: root.lang, ...(settings.sound ? {} : { mute: 1 }), ...(li.dataset.art ? { loop: 1, playlist: id } : {}) });
    $(".screen", player).append(frame);
  }
  function skip(step) {
    if (!tracks[turn + step]) return;
    SOUND.play("move");
    playSong(turn + step);
  }
  addEventListener("message", (event) => {
    if (event.origin !== tube || !frame || event.source !== frame.contentWindow) return;
    let info;
    try { info = JSON.parse(event.data).info; } catch { return; }
    if (typeof info?.playerState !== "number" || info.playerState === playing) return;
    playing = info.playerState;
    if (playing === 0 && tracks.length > 1) playSong((turn + 1) % tracks.length);
  });
  // الضغط داخل يوتيوب ياخذ الكيبورد، فيرجع للموقع عشان يبقى زر الرجوع شغال
  let over = false;
  $(".screen", player).onpointerenter = () => (over = true);
  $(".screen", player).onpointerleave = () => (over = false);
  addEventListener("blur", () => setTimeout(() => { if (over && view === "listen" && document.activeElement === frame) player.focus({ preventScroll: true }); }, 60));
  function hidePlayer() {
    frame?.remove();
    frame = null;
    view = "menu";
    root.classList.remove("listening");
    $("#xmb").inert = false;
    layout();
    focus();
  }

  /* ---------- فيديو اللعبة داخل صورتها ---------- */
  let clipOn = "", clipTimer = 0, clipLoop = 0, clipBox = null;
  function showClip() {
    const li = selected();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = view === "menu" && settings.clips && !calm && li.dataset.clip ? li.id : "";
    if (id === clipOn) return;
    clipOn = id;
    clearTimeout(clipTimer);
    clearInterval(clipLoop);
    const video = clipBox && $("video", clipBox);
    if (video) { video.pause(); video.removeAttribute("src"); video.load(); }
    clipBox?.remove();
    clipBox = null;
    if (id) clipTimer = setTimeout(() => startClip(li), ART_AT); // يتحمّل مخفي ويطلع في وقته
  }
  function startClip(li) {
    const url = li.dataset.clip;
    const box = clipBox = document.createElement("span");
    box.className = "clip";
    $(".tile", li).append(box);
    const due = performance.now() + CLIP_AT - ART_AT;
    const reveal = (then) => setTimeout(() => { if (clipBox === box) { box.classList.add("on"); then?.(); } }, Math.max(0, due - performance.now()));
    if (url.endsWith("-")) { // ماينكرافت ما له فيديو رسمي للنسخة، فتمشي صوره
      const shots = [1, 2, 3, 4, 5].map((n) => Object.assign(new Image(), { src: url + n + ".webp", alt: "" }));
      box.append(...shots);
      let i = 0;
      const next = () => { shots.forEach((s, j) => s.classList.toggle("on", j === i % 5)); i++; };
      shots[0].decode().catch(() => {}).then(() => reveal(() => { next(); clipLoop = setInterval(next, 2600); }));
      return;
    }
    const [from, to] = (url.split("#t=")[1] || "").split(",").map(Number);
    const video = document.createElement("video");
    video.muted = video.playsInline = video.autoplay = true;
    video.loop = !to;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.disableRemotePlayback = true;
    if (to) video.ontimeupdate = () => { if (video.currentTime >= to) video.currentTime = from; };
    video.onplaying = () => reveal();
    video.src = url;
    box.append(video);
    video.play().catch(() => {});
  }

  /* ---------- اختيار اللغة قبل التشغيل ---------- */
  const tongues = $$("#tongue button");
  const asking = () => root.classList.contains("asking");
  function askLanguage() {
    root.classList.add("asking");
    $("#boot").inert = $("#top").inert = true;
    point(tongues.find((b) => b.dataset.lang === root.lang));
  }
  function point(button) {
    for (const b of tongues) b.classList.toggle("here", b === button);
    button.focus();
  }
  for (const b of tongues) b.onfocus = b.onpointerenter = () => { if (!b.matches(".here")) point(b); };
  for (const b of tongues) b.onclick = () => {
    if (b.dataset.lang !== root.lang) {
      const to = new URL(ar ? "en/" : "../", location.href);
      to.search = location.search;
      to.searchParams.set("picked", 1);
      to.hash = location.hash;
      return location.replace(to);
    }
    root.classList.remove("asking");
    $("#boot").inert = $("#top").inert = false;
    $("#boot").focus();
  };

  function hints() {
    // مثل الجهاز: القائمة نفسها ما فيها تلميحات، تطلع في الشاشات اللي داخلها
    const more = view === "menu" && (!!selected().dataset.art || selected().dataset.act === "login" || !!selected().dataset.pal);
    root.classList.toggle("guide", more);
    $("#hint-enter").hidden = view !== "panel";
    $("#hint-options").hidden = !more;
    $("#hint-back").hidden = !["panel", "page", "listen"].includes(view);
    showShop();
    showClip();
  }
  $("#hint-enter").onclick = () => {
    if (view === "panel") (document.activeElement.closest("#panel button") || $("button", panel)).click();
    else if (view === "menu") enter();
  };
  $("#hint-enter").onpointerdown = (e) => e.preventDefault(); // يبقى التحديد في مكانه
  $("#hint-options").onpointerdown = (e) => e.preventDefault();
  $("#hint-options").onclick = options;
  $("#hint-back").onclick = back;
  $("#shade").onclick = back;

  /* ---------- الكيبورد ويد التحكم ---------- */
  const secret = ["up", "up", "down", "down", "left", "right", "left", "right"];
  let typed = [];
  function spell(key) {
    typed = [...typed, key].slice(-8);
    if (typed.join() === secret.join()) win("code");
  }
  function press(key) {
    if (asking()) {
      const here = $("#tongue .here");
      if (key === "enter") here.click();
      else if (key !== "back" && key !== "options") point(tongues.find((b) => b !== here));
      return;
    }
    if (view === "off" || view === "boot") return boot();
    if (view === "store") return;
    if (KEYBOARD.open) return KEYBOARD.press(key);
    if (view === "ask") {
      if (key === "enter") return question.answers.length ? choose() : undefined;
      if (key === "back") return $("#ask-back").click();
      const next = question.at + (key === "right" ? side : key === "left" ? -side : key === "down" ? 1 : key === "up" ? -1 : 0);
      if (next !== question.at && (question.answers[next] || (next === -1 && question.name))) { aim(next); SOUND.play("move"); }
      return;
    }
    if (view === "sheet") return sheetKey(key);
    if (["up", "down", "left", "right"].includes(key)) spell(key);
    if (view === "page") {
      if (key === "back") back();
      if (key === "up" || key === "down") scroller.scrollBy({ top: key === "down" ? 120 : -120, behavior: "smooth" });
      return;
    }
    if (view === "listen") {
      if (key === "back") back();
      if (key === "enter") tell(playing === 1 ? "pauseVideo" : "playVideo");
      if (key === "right" || key === "left") skip(key === "right" ? side : -side);
      return;
    }
    if (view === "panel") {
      if (key === "up") movePanel(-1);
      if (key === "down") movePanel(1);
      if (key === "enter") document.activeElement.click();
      if (key === "back" || key === "options") back();
      return;
    }
    if (key === "options") options();
    if (key === "back") back();
    if (key === "up") goItem(cats[now].at - 1);
    if (key === "down") goItem(cats[now].at + 1);
    if (key === "right") goCategory(now + side);
    if (key === "left") goCategory(now - side);
    if (key === "enter") enter();
  }
  const keys = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Enter: "enter", " ": "enter", Escape: "back", Backspace: "back" };
  let lastKey = 0;
  addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (KEYBOARD.open) { if (!event.isComposing) KEYBOARD.type(event); return; }
    const field = event.target.closest("input, textarea");
    if (field && event.key !== "Escape") return;
    if (event.code === "KeyM") return toggleSound();
    const key = event.code === "KeyT" ? "options" : keys[event.key];
    if (!key) { if (view === "off" && !asking() && event.key.length === 1) boot(); return; }
    // الأزرار والروابط العادية تشتغل بطريقتها
    if (key === "enter" && event.target.closest("#top button, #top a, #hints button, #sheet .keys button, .page a, .page button")) return;
    event.preventDefault();
    if (event.repeat && (key === "enter" || key === "back" || event.timeStamp - lastKey < 110)) return;
    lastKey = event.timeStamp;
    press(key);
  });

  const pad = { 12: "up", 13: "down", 14: "left", 15: "right", 0: "enter", 1: "back", 3: "options", 2: "square", 4: "l1", 5: "r1", 6: "l2", 7: "r2", 8: "select", 9: "start" };
  const held = {};
  let padLoop = 0;
  function readPad(time) {
    const game = [...navigator.getGamepads()].find(Boolean);
    if (!game) { padLoop = 0; return; }
    const [x = 0, y = 0] = game.axes;
    const down = new Set(Object.keys(pad).filter((b) => game.buttons[b]?.pressed).map((b) => pad[b]));
    if (y < -0.6) down.add("up"); if (y > 0.6) down.add("down");
    if (x < -0.6) down.add("left"); if (x > 0.6) down.add("right");
    for (const key of new Set(Object.values(pad))) {
      if (!down.has(key)) { held[key] = 0; continue; }
      if (!held[key]) { held[key] = time + 380; press(key); }
      else if (time > held[key] && ["up", "down", "left", "right", "square", "l1", "r1"].includes(key)) { held[key] = time + 110; press(key); }
    }
    padLoop = requestAnimationFrame(readPad);
  }
  addEventListener("gamepadconnected", () => { if (!padLoop) padLoop = requestAnimationFrame(readPad); });

  /* ---------- السكرول واللمس والماوس ---------- */
  const xmb = $("#xmb");
  let wheel = 0, wheelTime = 0, wheelMove = 0;
  for (const area of [xmb, shop]) area.addEventListener("wheel", (event) => {
    event.preventDefault();
    if (view !== "menu") return;
    const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    const delta = (sideways ? event.deltaX : event.deltaY) * (event.deltaMode ? 30 : 1);
    if (event.timeStamp - wheelTime > 180) wheel = 0;
    wheelTime = event.timeStamp;
    wheel += delta;
    if (Math.abs(wheel) < 45 || event.timeStamp - wheelMove < 150) return;
    wheelMove = event.timeStamp;
    const step = Math.sign(wheel);
    wheel = 0;
    if (sideways) goCategory(now + step * side); else goItem(cats[now].at + step);
  }, { passive: false });

  let drag = null, dragged = false;
  for (const area of [xmb, shop]) area.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, axis: "" }; dragged = false; });
  addEventListener("pointermove", (e) => {
    if (!drag || view !== "menu") return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.axis) {
      if (Math.hypot(dx, dy) < 14) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      dragged = true;
    }
    if (drag.axis === "x" && Math.abs(dx) > 62) { spell(dx > 0 ? "right" : "left"); goCategory(now - Math.sign(dx) * side); drag.x = e.clientX; }
    if (drag.axis === "y" && Math.abs(dy) > 46) { spell(dy > 0 ? "down" : "up"); goItem(cats[now].at - Math.sign(dy)); drag.y = e.clientY; }
  });
  for (const type of ["pointerup", "pointercancel"]) addEventListener(type, () => (drag = null));

  xmb.addEventListener("dragstart", (e) => e.preventDefault());
  xmb.addEventListener("click", (event) => {
    if (dragged) { event.preventDefault(); dragged = false; return; }
    const cat = event.target.closest(".cat");
    if (cat) return goCategory(cats.findIndex((c) => c.head.contains(cat)));
    const li = event.target.closest(".item");
    if (!li) return;
    if (li.classList.contains("parent") || li.classList.contains("beside")) { event.preventDefault(); return back(); }
    const external = !li.id;
    if (!external) event.preventDefault();
    const index = cats[now].items.indexOf(li);
    if (index !== cats[now].at) { cats[now].at = index; layout(); }
    if (!external) enter();
    else if (event.isTrusted) SOUND.play("enter");
  });

  xmb.addEventListener("contextmenu", (event) => {
    if (!selected().dataset.art && selected().dataset.act !== "login" && !selected().dataset.pal) return;
    event.preventDefault();
    options();
  });

  if (framed) {
    root.classList.add("framed");
    $("#full").hidden = false;
    $$('a[href^="mailto:"]').forEach((a) => { a.target = "_blank"; });
  }

  /* ---------- الساعة والبداية ---------- */
  const tick = () => {
    const d = new Date();
    const hour = settings.time === "12" ? d.getHours() % 12 || 12 : d.getHours();
    const time = `${hour}:${String(d.getMinutes()).padStart(2, "0")}`;
    const day = [d.getDate(), d.getMonth() + 1];
    if (settings.date === "md") day.reverse();
    $("#now").replaceChildren(...[day.join("/"), time].map((text) => {
      const part = document.createElement("bdi");
      part.textContent = text;
      return part;
    }));
    const turn = (d.getHours() % 12 + d.getMinutes() / 60) * 30;
    $("#now").insertAdjacentHTML("beforeend", `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.400"/><path d="M12 13.200V5.800" transform="rotate(${turn} 12 12)"/><path d="M12 13.200V2.500" transform="rotate(${d.getMinutes() * 6} 12 12)"/></svg>`);
  };
  tick();
  setInterval(tick, 10000);
  addEventListener("resize", layout);
  WAVE.set(settings.color);
  applySound();
  drawUsers();
  layout();
  hints();
  $("#xmb").inert = true; // قبل التشغيل ما يوصلها زر Tab
  let booted = false;
  try { booted = sessionStorage.getItem("booted"); sessionStorage.removeItem("booted"); } catch {}
  if (booted) {
    start();
    addEventListener("pointerdown", () => { SOUND.init(); applySound(); }, { once: true });
    addEventListener("keydown", () => { SOUND.init(); applySound(); }, { once: true });
  } else if (new URLSearchParams(location.search).has("picked")) {
    // جاي من اختيار اللغة، فما نسأله مرة ثانية
    const url = new URL(location.href);
    url.searchParams.delete("picked");
    history.replaceState(history.state, "", url);
    $("#boot").focus();
  } else askLanguage();
})();
