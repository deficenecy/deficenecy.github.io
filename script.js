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
  let view = "off"; // off, boot, menu, page, panel, ask, store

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
  const mine = $("[data-avatar]").src;
  const bare = (id) => `<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const myName = $("#about h3").textContent;
  const pals = (site.friends || []).map((f) => ({ ...f, title: say(f.name, f.nameEn || f.name) }));
  const read = new Set(memory.get("read") || []);
  const threads = (site.messages || []).map((talk, i) => {
    const pal = pals.find((f) => f.github === talk.from);
    const id = "mail-" + (pal ? pal.github : i);
    const face = pal ? `<img src="${photo(pal.github)}" width="200" height="200" alt="">` : icon("face");
    const li = document.createElement("li");
    li.className = "item";
    li.id = id;
    li.dataset.in = "mbox";
    li.innerHTML = `<a class="open" href="#${id}"><span class="tile">${face}</span><span class="text"><h3 dir="auto"></h3><p></p></span></a><div class="page" id="page-${id}"><ul class="thread"></ul></div>`;
    const thread = { id, li, face, name: pal ? pal.title : talk.name, fresh: talk.fresh, unread: false };
    $("h3", li).textContent = thread.name;
    const list = $(".thread", li);
    thread.add = (who, text) => {
      const line = document.createElement("li");
      line.className = who;
      line.innerHTML = `${who === "me" ? `<img src="${mine}" alt="">` : face}<div><b dir="auto"></b><p></p></div>`;
      $("b", line).textContent = who === "me" ? myName : thread.name;
      $("p", line).textContent = text;
      list.append(line);
      $("p", li).textContent = text;
    };
    for (const [who, a, e] of talk.lines) thread.add(who, say(a, e));
    friends.append(li);
    return thread;
  });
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
  const showArt = () => {
    const id = view === "off" ? "" : selected().id;
    for (const img of $$("img", art)) img.classList.toggle("on", img.dataset.for === id);
    SOUND.theme(id ? selected().dataset.theme : "");
    // أغاني القسم تتحمل من أول ما توصله
    if (id && selected().dataset.theme) SOUND.ahead(cats[now].items.map((li) => li.dataset.theme).filter(Boolean));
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
    const thread = threads.find((t) => t.id === id);
    scroller = $(".thread", openPage) || openPage;
    scroller.scrollTop = thread ? scroller.scrollHeight : 0; // المحادثة تفتح على آخر رسالة
    if (thread?.fresh && (thread.unread || read.has(id))) win("mail");
    if (thread?.unread) {
      thread.unread = false;
      read.add(id);
      memory.set("read", [...read]);
      status();
    }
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
  function openFromHash(id = location.hash.slice(1)) {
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
    if (view === "ask") return hideAsk();
    if (view === "store") return;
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
  const settings = { color: WAVE.ORIGINAL, sound: true, music: true, clips: true, date: "dm", time: "24", ...memory.get("settings") };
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
      open($(".page-song", pageOf(selected())).href, "_blank", "noopener");
    },
  };
  const options = () => {
    if (view !== "menu") return;
    if (selected().dataset.theme) openPanel("options");
    if (selected().dataset.act === "login") removeUser(selected());
  };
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
    mail: ["#c98a5b", say("وصلت الرسالة", "Message received"), say("افتح الرسالة اللي توصلك من تركي", "Open the message Turki sends you"), "mail"],
    guest: ["#c98a5b", say("صار لك مكان", "Make yourself at home"), say("سوّ لك مستخدم جديد في الجهاز", "Create your own user on this system"), "face"],
    store: ["#c98a5b", say("جولة في المتجر", "Window shopping"), say("ادخل PlayStation®Store", "Enter PlayStation®Store"), "cube"],
    tour: ["#cfd6de", say("لفّيت الجهاز كله", "Full tour"), say("مر على كل أقسام القائمة", "Visit every section of the menu"), "globe"],
    code: ["#f0c14a", say("حافظ الأزرار", "Muscle memory"), say("أشهر شفرة في تاريخ الألعاب، بالأسهم أو بالسحب: فوق فوق، تحت تحت…", "The most famous code in gaming, with arrows or swipes: up up, down down…"), "gear"],
    platinum: ["#a9dcf5", say("البلاتينيوم", "Platinum"), say("اجمع كل الكؤوس الثانية", "Collect all the other trophies"), "cup"],
  };
  const won = new Set((memory.get("cups") || []).filter((id) => cups[id]));
  const queue = [];
  let toasting = false;
  const notify = (note) => { queue.push(note); nextToast(); };
  function win(id) {
    if (won.has(id)) return;
    won.add(id);
    memory.set("cups", [...won]);
    count("trophies", true);
    const [color, title, , picture] = cups[id];
    notify({ color, sound: "cup", html: `${icon(picture)}<span>${say("حصلت على كأس", "You have earned a trophy.")}<b>${icon("cup")}${title}</b></span>` });
    if (won.size === Object.keys(cups).length - 1 && !won.has("platinum")) win("platinum");
  }
  function nextToast() {
    if (toasting || !queue.length) return;
    toasting = true;
    const { color = "#fff", kind = "", sound, html, title, tap } = queue.shift();
    const toast = $("#toast");
    setTimeout(() => {
      toast.style.setProperty("--cup", color);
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
    connect();
  }
  $("#boot").onclick = boot;

  /* ---------- الاتصال، الرسائل، وشريط الأخبار ---------- */
  function status() {
    const waiting = threads.filter((t) => t.unread);
    $("#online").textContent = pals.length;
    $("#unread").textContent = waiting.length || "";
    root.classList.toggle("has-mail", !!waiting.length);
    for (const pal of pals) pal.li.classList.toggle("unread", waiting.some((t) => t.id === "mail-" + pal.github));
    for (const t of threads) t.li.classList.toggle("unread", t.unread);
  }
  function deliver(thread) {
    thread.add("them", say(...thread.fresh));
    thread.unread = !read.has(thread.id);
    if (openPage?.id === "page-" + thread.id && thread.unread) {
      win("mail");
      thread.unread = false;
      read.add(thread.id);
      memory.set("read", [...read]);
      scroller.scrollTop = scroller.scrollHeight;
    }
    status();
  }
  function openThread(id) {
    $("#toast").classList.remove("on");
    if (view === "store") return;
    if (view === "ask") hideAsk();
    if (view === "panel") hidePanel();
    remember({ page: id }, "#" + id);
    SOUND.play("enter");
    openFromHash(id);
  }
  const signedIn = () => notify({ kind: "note", html: `${bare("friends")}<span>${say("تم تسجيل الدخول", "Signed in.")}</span>` });
  let mailed = false;
  try { mailed = !!sessionStorage.getItem("mailed"); } catch {}
  function connect() {
    const waiting = threads.filter((t) => t.fresh);
    if (mailed) { waiting.forEach(deliver); return online(); }
    waiting.filter((t) => read.has(t.id)).forEach(deliver);
    setTimeout(() => { signedIn(); online(); }, 1500);
    setTimeout(() => {
      for (const thread of waiting.filter((t) => !read.has(t.id))) {
        deliver(thread);
        if (!thread.unread) continue;
        notify({ kind: "mail", sound: "mail", title: thread.name, tap: () => openThread(thread.id), html: `${thread.face}<span>${say("وصلتك رسالة جديدة", "You have a new message.")}<b dir="auto"></b></span>` });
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
    news();
  }
  const tips = [
    say("وقّف على أي لعبة شوي ويشتغل فيديوها", "Stay on a game for a moment to watch it play"),
    say("سوّ لك يوزر من قسم المستخدمين", "Create your own user under Users"),
    say("اجمع كل الكؤوس ويطلع لك البلاتينيوم", "Earn every trophy to unlock the Platinum"),
    say("غيّر لون الخلفية من إعدادات السمة", "Change the background color in Theme Settings"),
  ];
  async function news() {
    const line = $("#news span"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rest = (ms) => new Promise((done) => setTimeout(done, ms));
    for (let i = 0; ; i++) {
      const waiting = threads.find((t) => t.unread);
      line.textContent = waiting && i % 2 === 0 ? say("رسالة جديدة من ", "New message from ") + waiting.name : tips[i % tips.length];
      if (calm) { await rest(9000); continue; }
      const width = line.offsetWidth;
      if (!width) { await rest(2000); continue; }
      const move = line.animate([{ transform: "none" }, { transform: `translateX(${-side * width}px)` }], { delay: 400, duration: width / (innerWidth <= 700 ? 40 : innerWidth * 0.055) * 1000, fill: "both" });
      await move.finished.catch(() => {});
      line.textContent = "";
      move.cancel();
      await rest(1500);
    }
  }

  /* ---------- شاشات السؤال ---------- */
  let question = null, after = null;
  const nameBox = $("#ask-name");
  function ask({ text, answers = [], input = false, at = 0 }) {
    question = { answers, input };
    if (view !== "ask") remember({ ask: true });
    view = "ask";
    $("#ask-text").textContent = text;
    nameBox.hidden = !input;
    nameBox.value = "";
    const buttons = answers.map(([label], i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.onclick = () => { aim(i); choose(); };
      button.onpointerenter = () => aim(i);
      return button;
    });
    $("#ask .answers").replaceChildren(...buttons);
    $("#ask-enter").hidden = !answers.length;
    root.classList.add("questioned");
    $("#xmb").inert = true;
    hints();
    aim(at);
    if (input) nameBox.focus(); else if (!answers.length) $("#ask-back").focus();
  }
  function aim(i) {
    question.at = i;
    $$("#ask .answers button").forEach((b, j) => { b.classList.toggle("here", i === j); if (i === j && !question.input) b.focus(); });
  }
  function choose() {
    const answer = question?.answers[question.at];
    if (!answer) return;
    if (question.input && !nameBox.value.trim()) return nameBox.focus();
    SOUND.play("enter");
    const value = nameBox.value.trim();
    closeAsk(answer[1] && (() => answer[1](value)));
  }
  // الرجوع من المتصفح يقفل السؤال، والجواب يتنفذ بعد ما يقفل
  function closeAsk(then) {
    after = then || null;
    if (history.state?.ask) history.back(); else hideAsk();
  }
  function hideAsk() {
    question = null;
    root.classList.remove("questioned");
    $("#xmb").inert = false;
    view = "menu";
    hints();
    focus();
    const then = after;
    after = null;
    then?.();
  }
  $("#ask-enter").onclick = choose;
  $("#ask-back").onclick = () => { SOUND.play("back"); closeAsk(); };
  nameBox.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); choose(); } });

  /* ---------- المستخدمون ---------- */
  const YES = say("نعم", "Yes"), NO = say("لا", "No"), OK = say("موافق", "OK");
  const users = (memory.get("users") || []).filter((n) => typeof n === "string").slice(0, 8);
  let guest = memory.get("user") || "";
  if (!users.includes(guest)) guest = "";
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
    layout();
    signedIn();
  }
  function removeUser(li) {
    const name = $("h3", li).textContent;
    ask({ text: say(`تبي تحذف المستخدم ${name}؟`, `Do you want to delete the user ${name}?`), at: 1, answers: [[YES, () => {
      users.splice(users.indexOf(name), 1);
      memory.set("users", users);
      if (guest === name) { guest = ""; memory.set("user", ""); }
      drawUsers();
      layout();
      focus();
    }], [NO]] });
  }
  const pause = (ms) => new Promise((done) => setTimeout(done, ms));
  const actions = {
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
      ask({ text: say("اكتب اسم المستخدم", "Enter a user name."), input: true, answers: [[OK, (name) => {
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
    if (id) clipTimer = setTimeout(() => startClip(li), 2500);
  }
  function startClip(li) {
    const url = li.dataset.clip;
    const box = clipBox = document.createElement("span");
    box.className = "clip";
    $(".tile", li).append(box);
    if (url.endsWith("-")) { // ماينكرافت ما له فيديو رسمي للنسخة، فتمشي صوره
      const shots = [1, 2, 3, 4, 5].map((n) => Object.assign(new Image(), { src: url + n + ".webp", alt: "" }));
      box.append(...shots);
      let i = 0;
      const next = () => { shots.forEach((s, j) => s.classList.toggle("on", j === i % 5)); i++; };
      shots[0].decode().catch(() => {}).then(() => { box.classList.add("on"); next(); });
      clipLoop = setInterval(next, 2600);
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
    video.onplaying = () => box.classList.add("on");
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
    const more = view === "menu" && (!!selected().dataset.theme || selected().dataset.act === "login");
    root.classList.toggle("guide", more);
    $("#hint-enter").hidden = view !== "panel";
    $("#hint-options").hidden = !more;
    $("#hint-back").hidden = view !== "panel" && view !== "page";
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
    if (view === "ask") {
      if (key === "enter") return question.answers.length ? choose() : undefined;
      if (key === "back") return $("#ask-back").click();
      const next = question.at + (key === "right" ? side : key === "left" ? -side : key === "down" ? 1 : key === "up" ? -1 : 0);
      if (next !== question.at && question.answers[next]) { aim(next); SOUND.play("move"); }
      return;
    }
    if (["up", "down", "left", "right"].includes(key)) {
      spell(key);
    }
    if (view === "page") {
      if (key === "back") back();
      if (key === "up" || key === "down") scroller.scrollBy({ top: key === "down" ? 120 : -120, behavior: "smooth" });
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
    if (!selected().dataset.theme && selected().dataset.act !== "login") return;
    event.preventDefault();
    options();
  });

  /* ---------- نموذج الرسالة ---------- */
  const form = $("#form"), result = $("#status");
  const ready = site.formEndpoint || site.email;
  if (!ready && !preview) {
    $("#message").remove();
    const last = cats[cats.length - 1];
    last.all = $$(".item", friends);
    last.items = last.all.filter((li) => !li.dataset.in);
    last.at--;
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
    if (!ready) return void (result.textContent = say("النموذج يشتغل بعد ما تضيف بريدك في config.js", "The form works once you add your email in config.js"));
    if (!site.formEndpoint) {
      const subject = say("رسالة من ", "Message from ") + data.get("name");
      const text = data.get("message") + "\n\n" + data.get("name") + "\n" + data.get("email");
      location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      result.textContent = say("رسالتك جاهزة في برنامج البريد. اضغط إرسال هناك.", "Your message is ready in your email app. Press send there.");
      return;
    }
    const button = $("button", form);
    button.disabled = true;
    result.textContent = say("جارٍ الإرسال…", "Sending…");
    try {
      const res = await fetch(site.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      result.textContent = say("وصلت رسالتك، شكرًا لك.", "Your message was sent. Thank you.");
    } catch {
      result.textContent = say("ما انرسلت الرسالة. تأكد من الاتصال وحاول مرة ثانية.", "The message was not sent. Check your connection and try again.");
    }
    button.disabled = false;
  });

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
