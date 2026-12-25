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
  // داخل تغريدة: بدون سجل تصفح، والروابط تفتح في صفحة جديدة
  const framed = window.self !== window.top;
  const remember = (state, url) => { if (!framed) history.pushState(state, "", url); };
  const local = ["", "localhost", "127.0.0.1"].includes(location.hostname);
  const preview = local || new URLSearchParams(location.search).has("preview");
  const icon = (id) => `<svg class="icon" viewBox="0 0 48 48" aria-hidden="true"><use href="#i-${id}" filter="url(#gel)"/></svg>`;

  let now = 0;
  let view = "off"; // off, boot, menu, page, panel

  /* ---------- بيانات config.js ---------- */
  if (site.photo) $$("[data-avatar]").forEach((img) => { img.src = document.body.dataset.base + "images/" + site.photo; });

  const names = {
    instagram: ["إنستغرام", "Instagram"], x: ["تويتر", "Twitter"], discord: ["ديسكورد", "Discord"], spotify: ["سبوتيفاي", "Spotify"], github: ["GitHub", "GitHub"],
  };
  const retro = ["instagram", "x", "discord", "spotify", "github"]; // شعاراتها القديمة في images/app-*.webp
  const friends = $("#friends ul");
  function addLink(symbol, title, sub, url) {
    const handle = url && !/^(https?|mailto):/.test(url); // حساب ديسكورد ما له رابط، فالضغط ينسخ الاسم
    const li = document.createElement("li");
    li.className = "item";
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
  // الأصدقاء فوق، وبعدهم الرسالة وحساباتي
  const people = (site.friends || []).map(({ name, nameEn, github }) => {
    const li = document.createElement("li");
    li.className = "item";
    li.innerHTML = `<a class="open" href="https://github.com/${github}" target="_blank" rel="noopener"><span class="tile"><img src="https://github.com/${github}.png?size=200" width="200" height="200" alt=""></span><span class="text"><h3></h3><p dir="auto">github.com/${github}</p></span></a>`;
    $("h3", li).textContent = say(name, nameEn || name);
    return li;
  });
  friends.prepend(...people);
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
    return { section, head: $("h2", section), all, items: all.filter((li) => !li.dataset.in), at: 0, outer: null };
  });
  const pages = $("#pages");
  let openPage = null;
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
  const showArt = () => {
    const id = view === "off" ? "" : selected().id;
    for (const img of $$("img", art)) img.classList.toggle("on", img.dataset.for === id);
    SOUND.theme(id ? selected().dataset.theme : "");
    // أغاني القسم تتحمل من أول ما توصله
    if (id && selected().dataset.theme) SOUND.ahead(cats[now].items.map((li) => li.dataset.theme));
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
      const level = cat.outer || cat;
      for (const li of cat.all) {
        if (cat.items.includes(li)) continue;
        // خارج القائمة المفتوحة: الإعدادات الثانية تصير أيقونات خافتة على الجنب
        const gap = level.items.indexOf(li) - level.at;
        const near = !!cat.outer && active && level.items.includes(li);
        const y = gap < 0 ? y0 - above + (gap + 1) * stepY : y0 + under + gap * stepY + (gap > 0 ? extra : 0);
        const visible = near && y > 24 && y < h - 24 && (!gap || !phone);
        const lx = gap ? x0 - w * 0.053 : outX;
        li.style.width = "0px";
        li.style.transform = `translate(${side * (cat.outer ? lx : x + w * 0.05)}px, ${y0 + under}px)`;
        if (near) li.style.transform = `translate(${side * lx}px, ${y}px)`;
        li.style.opacity = visible ? (gap ? 0.3 : 1) : 0;
        li.classList.toggle("show", visible);
        li.classList.toggle("parent", near && !gap);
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
        li.classList.remove("parent", "beside");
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
  function openFolder(id) {
    const cat = cats[now];
    if (cat.outer) return;
    cat.outer = { items: cat.items, at: cat.at };
    cat.items = cat.all.filter((li) => li.dataset.in === id);
    cat.at = 0;
    layout();
  }
  function closeFolder() {
    for (const cat of cats) if (cat.outer) { cat.items = cat.outer.items; cat.at = cat.outer.at; cat.outer = null; }
    layout();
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
    openPage.scrollTop = 0;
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
    } else if (view === "panel") {
      SOUND.play("back");
      closePanel();
    } else if (cats[now].outer) {
      SOUND.play("back");
      if (history.state?.folder) history.back(); else { closeFolder(); focus(); }
    }
  }
  const locate = (id) => cats.findIndex((c) => c.all.some((li) => li.id === id));
  function openFromHash() {
    const id = location.hash.slice(1);
    const c = id ? locate(id) : -1;
    if (c < 0 || !$("#page-" + id)) return hidePage();
    if (openPage?.id === "page-" + id) return;
    hidePage();
    const folder = document.getElementById(id).dataset.in;
    if (!folder || cats[c].items[0].dataset.in !== folder) closeFolder();
    now = c;
    if (folder && !cats[c].outer) {
      cats[c].at = cats[c].items.findIndex((li) => li.id === folder);
      openFolder(folder);
    }
    cats[c].at = cats[c].items.findIndex((li) => li.id === id);
    layout();
    showPage(id);
  }
  addEventListener("popstate", (event) => {
    if (view === "off" || view === "boot") return;
    if (view === "panel") hidePanel();
    const { panel: name, folder } = event.state || {};
    if (folder) {
      hidePage();
      const c = locate(folder);
      if (!cats[c].outer) { now = c; cats[c].at = cats[c].items.findIndex((li) => li.id === folder); openFolder(folder); }
      return focus();
    }
    // زر التقدم في المتصفح يرجّع القائمة الجانبية لعنصرها
    if (name) return selected().dataset.panel === name || (name === "options" && selected().dataset.theme) ? openPanel(name, false) : undefined;
    openFromHash();
    if (!location.hash && cats[now].outer) { closeFolder(); focus(); }
  });

  /* ---------- الإعدادات ---------- */
  const settings = { color: WAVE.ORIGINAL, sound: true, music: true, ...memory.get("settings") };
  const save = () => memory.set("settings", settings);
  const applySound = () => {
    SOUND.set("sound", settings.sound);
    SOUND.set("music", settings.music);
    if (view !== "off" && view !== "boot") SOUND.syncMusic();
    $("#sound").setAttribute("aria-pressed", settings.sound);
    $("#sound span").textContent = settings.sound ? say("الصوت شغال", "Sound on") : say("الصوت مكتوم", "Sound off");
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
      open($(".page-song", pageOf(selected())).href, "_blank", "noopener");
    },
  };
  const options = () => { if (view === "menu" && selected().dataset.theme) openPanel("options"); };
  const panel = $("#panel");
  function openPanel(name, fresh = true) {
    if (fresh) remember({ panel: name });
    const { value, list, pick, peek } = panels[name];
    panel.setAttribute("aria-label", name === "options" ? say("خيارات", "Options") : $(`[data-panel="${name}"] h3`).textContent);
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
    $("#xmb").inert = true;
    ($('[aria-checked="true"]', panel) || $("button", panel)).focus();
    hints();
  }
  // الرجوع من المتصفح يقفل القائمة الجانبية بدل ما يطلع من الموقع
  function closePanel() { if (history.state?.panel) history.back(); else hidePanel(); }
  function hidePanel() {
    WAVE.set(settings.color);
    panel.classList.remove("on");
    root.classList.remove("choosing");
    $("#xmb").inert = false;
    view = "menu";
    hints();
    focus();
  }
  // الخيار المحدد يبقى بمستوى العنصر، والباقي يمشي فوقه وتحته
  function align(button) { panel.scrollTo({ top: button.offsetTop - parseFloat(getComputedStyle(panel).paddingTop), behavior: "smooth" }); }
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
  $("#sound").onclick = toggleSound;
  // تغيير اللغة ما يعيد شاشة التشغيل إذا كان الجهاز شغال
  $("#lang").onclick = () => {
    if (view === "off" || view === "boot") return;
    try { sessionStorage.setItem("booted", "1"); } catch {}
  };

  /* ---------- كؤوس الزائر ---------- */
  const cups = {
    about: ["#c98a5b", say("تشرّفنا", "Nice to meet you"), say("افتح صفحة عني", "Open the About page"), "person"],
    maker: ["#c98a5b", say("شفت الورشة", "Workshop visitor"), say("افتح واحد من مشاريعي", "Open one of my projects"), "tools"],
    gamer: ["#c98a5b", say("من الجيل نفسه", "Same generation"), say("افتح لعبة من ألعابي", "Open one of my games"), "pad"],
    tour: ["#cfd6de", say("لفّيت الجهاز كله", "Full tour"), say("مر على كل أقسام القائمة", "Visit every section of the menu"), "globe"],
    code: ["#f0c14a", say("حافظ الأزرار", "Muscle memory"), say("كأس مخفي: أشهر شفرة أزرار في تاريخ الألعاب", "Hidden: the most famous button code in gaming"), "gear"],
    platinum: ["#a9dcf5", say("البلاتينيوم", "Platinum"), say("اجمع كل الكؤوس الثانية", "Collect all the other trophies"), "cup"],
  };
  const won = new Set((memory.get("cups") || []).filter((id) => cups[id]));
  const queue = [];
  let toasting = false;
  function win(id) {
    if (won.has(id)) return;
    won.add(id);
    memory.set("cups", [...won]);
    count("trophies", true);
    queue.push(id);
    nextToast();
    if (won.size === Object.keys(cups).length - 1 && !won.has("platinum")) win("platinum");
  }
  function nextToast() {
    if (toasting || !queue.length) return;
    toasting = true;
    const [color, title, , picture] = cups[queue.shift()];
    const toast = $("#toast");
    setTimeout(() => {
      toast.style.setProperty("--cup", color);
      toast.innerHTML = `${icon(picture)}<span>${say("حصلت على كأس", "You have earned a trophy.")}<b>${icon("cup")}${title}</b></span>`;
      toast.classList.add("on");
      root.classList.add("earning");
      SOUND.play("cup");
      setTimeout(() => toast.classList.remove("on"), 5100);
      setTimeout(() => { toasting = false; root.classList.remove("earning"); nextToast(); }, 5700);
    }, 900);
  }
  function drawCups() {
    $("#cup-list").innerHTML = Object.entries(cups).map(([id, [color, title, how]]) =>
      `<li class="${won.has(id) ? "" : "locked"}" style="--cup:${won.has(id) ? color : "#fff"}">${icon("cup")}<span><b>${title}</b>${won.has(id) ? say("عندك", "Earned") : how}</span></li>`).join("");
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
  }
  $("#boot").onclick = boot;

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
    const game = view === "menu" && !!selected().dataset.theme;
    root.classList.toggle("guide", view === "menu" && (game || !!cats[now].outer));
    $("#hint-enter").hidden = view === "page" || (view === "menu" && !!$("[data-stat]", selected()));
    $("#hint-options").hidden = !game;
    $("#hint-back").hidden = view === "menu" && !cats[now].outer;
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
  function press(key) {
    if (asking()) {
      const here = $("#tongue .here");
      if (key === "enter") here.click();
      else if (key !== "back" && key !== "options") point(tongues.find((b) => b !== here));
      return;
    }
    if (view === "off" || view === "boot") return boot();
    if (["up", "down", "left", "right"].includes(key)) {
      typed = [...typed, key].slice(-8);
      if (typed.join() === secret.join()) win("code");
    }
    if (view === "page") {
      if (key === "back") back();
      if (key === "up" || key === "down") openPage.scrollBy({ top: key === "down" ? 120 : -120, behavior: "smooth" });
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
    const field = event.target.closest("input, textarea");
    if (field && event.key !== "Escape") return;
    if (event.code === "KeyM") return toggleSound();
    const key = event.code === "KeyT" ? "options" : keys[event.key];
    if (!key) { if (view === "off" && !asking() && event.key.length === 1) boot(); return; }
    // الأزرار والروابط العادية تشتغل بطريقتها
    if (key === "enter" && event.target.closest("#top button, #top a, #hints button, .page a, .page button")) return;
    event.preventDefault();
    if (event.repeat && (key === "enter" || key === "back" || event.timeStamp - lastKey < 110)) return;
    lastKey = event.timeStamp;
    press(key);
  });

  const pad = { 12: "up", 13: "down", 14: "left", 15: "right", 0: "enter", 1: "back", 3: "options" };
  const held = {};
  let padLoop = 0;
  function readPad(time) {
    const game = [...navigator.getGamepads()].find(Boolean);
    if (!game) { padLoop = 0; return; }
    const [x = 0, y = 0] = game.axes;
    const down = new Set(Object.keys(pad).filter((b) => game.buttons[b]?.pressed).map((b) => pad[b]));
    if (y < -0.6) down.add("up"); if (y > 0.6) down.add("down");
    if (x < -0.6) down.add("left"); if (x > 0.6) down.add("right");
    for (const key of ["up", "down", "left", "right", "enter", "back", "options"]) {
      if (!down.has(key)) { held[key] = 0; continue; }
      if (!held[key]) { held[key] = time + 380; press(key); }
      else if (time > held[key] && !["enter", "back", "options"].includes(key)) { held[key] = time + 110; press(key); }
    }
    padLoop = requestAnimationFrame(readPad);
  }
  addEventListener("gamepadconnected", () => { if (!padLoop) padLoop = requestAnimationFrame(readPad); });

  /* ---------- السكرول واللمس والماوس ---------- */
  const xmb = $("#xmb");
  let wheel = 0, wheelTime = 0, wheelMove = 0;
  xmb.addEventListener("wheel", (event) => {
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
  xmb.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, axis: "" }; dragged = false; });
  addEventListener("pointermove", (e) => {
    if (!drag || view !== "menu") return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.axis) {
      if (Math.hypot(dx, dy) < 14) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      dragged = true;
    }
    if (drag.axis === "x" && Math.abs(dx) > 62) { goCategory(now - Math.sign(dx) * side); drag.x = e.clientX; }
    if (drag.axis === "y" && Math.abs(dy) > 46) { goItem(cats[now].at - Math.sign(dy)); drag.y = e.clientY; }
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
    const external = !li.id && !li.dataset.panel;
    if (!external) event.preventDefault();
    const index = cats[now].items.indexOf(li);
    if (index !== cats[now].at) { cats[now].at = index; layout(); }
    if (!external) enter();
    else if (event.isTrusted) SOUND.play("enter");
  });

  xmb.addEventListener("contextmenu", (event) => {
    if (!selected().dataset.theme) return;
    event.preventDefault();
    options();
  });

  /* ---------- نموذج الرسالة ---------- */
  const form = $("#form"), status = $("#status");
  const ready = site.formEndpoint || site.email;
  if (!ready && !preview) {
    $("#message").remove();
    cats[cats.length - 1].items = cats[cats.length - 1].all = $$(".item", friends);
  }
  if (framed) {
    root.classList.add("framed");
    $("#full").hidden = false;
    $$('a[href^="mailto:"]').forEach((a) => { a.target = "_blank"; });
    // X يمنع إرسال النماذج داخل التغريدة، فنفتح صفحة الرسالة في الموقع
    const open = document.createElement("a");
    open.className = "go";
    open.href = "./#" + form.closest(".page").id.slice(5);
    open.target = "_blank";
    open.rel = "noopener";
    open.textContent = say("اكتب لي من الموقع", "Write to me on the site");
    form.replaceWith(open);
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    if (!ready) return void (status.textContent = say("النموذج يشتغل بعد ما تضيف بريدك في config.js", "The form works once you add your email in config.js"));
    if (!site.formEndpoint) {
      const subject = say("رسالة من ", "Message from ") + data.get("name");
      const text = data.get("message") + "\n\n" + data.get("name") + "\n" + data.get("email");
      location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      status.textContent = say("رسالتك جاهزة في برنامج البريد. اضغط إرسال هناك.", "Your message is ready in your email app. Press send there.");
      return;
    }
    const button = $("button", form);
    button.disabled = true;
    status.textContent = say("جارٍ الإرسال…", "Sending…");
    try {
      const res = await fetch(site.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = say("وصلت رسالتك، شكرًا لك.", "Your message was sent. Thank you.");
    } catch {
      status.textContent = say("ما انرسلت الرسالة. تأكد من الاتصال وحاول مرة ثانية.", "The message was not sent. Check your connection and try again.");
    }
    button.disabled = false;
  });

  /* ---------- الساعة والبداية ---------- */
  const tick = () => {
    const d = new Date();
    const time = `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
    $("#clock").replaceChildren(...[`${d.getDate()}/${d.getMonth() + 1}`, time].map((text) => {
      const part = document.createElement("bdi");
      part.textContent = text;
      return part;
    }));
    const turn = (d.getHours() % 12 + d.getMinutes() / 60) * 30;
    $("#clock").insertAdjacentHTML("beforeend", `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.400"/><path d="M12 13.200V5.800" transform="rotate(${turn} 12 12)"/><path d="M12 13.200V2.500" transform="rotate(${d.getMinutes() * 6} 12 12)"/></svg>`);
  };
  tick();
  setInterval(tick, 10000);
  addEventListener("resize", layout);
  WAVE.set(settings.color);
  applySound();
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
