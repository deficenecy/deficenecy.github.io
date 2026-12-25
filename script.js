(() => {
  const site = window.SITE || {};
  const root = document.documentElement;
  const ar = root.lang === "ar";
  const base = document.body.dataset.base; // "" للعربية و "../" للإنجليزية
  const $ = (s) => document.querySelector(s);

  // الخانات الفاضية تظهر لصاحب الموقع فقط
  const local = ["", "localhost", "127.0.0.1"].includes(location.hostname);
  const preview = local || new URLSearchParams(location.search).has("preview");
  root.classList.toggle("preview", preview);

  // الوضع الداكن والفاتح
  const isDark = () =>
    root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  const themeButton = $("#theme");
  const syncTheme = () => themeButton.setAttribute("aria-pressed", isDark());
  themeButton.addEventListener("click", () => {
    root.dataset.theme = isDark() ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
    syncTheme();
  });
  syncTheme();

  // المصباح
  const lamp = $("#lamp");
  const toggleLamp = () => {
    const off = $(".hero").classList.toggle("night");
    lamp.setAttribute("aria-pressed", !off);
  };
  lamp.addEventListener("click", toggleLamp);
  lamp.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    toggleLamp();
  });

  // صورة أو أفتار (اختياري)
  if (site.photo) {
    const img = new Image();
    img.src = base + "images/" + site.photo;
    img.alt = $("#photo").dataset.alt;
    $("#photo").replaceChildren(img);
    $("#photo").classList.add("filled");
  }

  // روابط المشاريع
  document.querySelectorAll("[data-project]").forEach((el) => {
    const url = site.projects?.[el.dataset.project];
    if (!url) return;
    const a = document.createElement("a");
    a.className = "button";
    a.href = url;
    a.textContent = ar ? "افتح المشروع" : "Open project";
    el.replaceWith(a);
  });

  // الحسابات والبريد
  const names = ar
    ? { x: "إكس", linkedin: "لينكدإن", github: "GitHub", instagram: "إنستغرام", telegram: "تيليجرام", whatsapp: "واتساب" }
    : { x: "X", linkedin: "LinkedIn", github: "GitHub", instagram: "Instagram", telegram: "Telegram", whatsapp: "WhatsApp" };
  const list = $("#accounts");
  const add = (label, url) => {
    const li = document.createElement("li");
    const el = document.createElement(url ? "a" : "span");
    if (url) {
      el.href = url;
      if (!url.startsWith("mailto:")) el.rel = "me noopener";
    } else {
      li.className = "slot";
    }
    el.textContent = label;
    li.append(el);
    list.append(li);
  };
  if (site.email) add(site.email, "mailto:" + site.email);
  else if (preview) add(ar ? "بريدك هنا" : "Your email here");
  for (const key in names) {
    const url = site.accounts?.[key];
    if (url) add(names[key], url);
    else if (preview) add((ar ? "رابط " : "Link: ") + names[key]);
  }

  // نموذج التواصل
  const form = $("#form");
  const status = $("#status");
  const ready = site.formEndpoint || site.email;
  form.hidden = !ready && !preview;
  $("#soon").hidden = Boolean(list.children.length) || !form.hidden;
  const say = (a, e) => (status.textContent = ar ? a : e);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    if (!ready) {
      say("النموذج يشتغل بعد ما تضيف بريدك في config.js", "The form works once you add your email in config.js");
      return;
    }
    if (!site.formEndpoint) {
      const subject = (ar ? "رسالة من " : "Message from ") + data.get("name");
      const text = data.get("message") + "\n\n" + data.get("name") + "\n" + data.get("email");
      location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      say("جهّزنا رسالتك في برنامج البريد. اضغط إرسال هناك.", "Your message is ready in your email app. Press send there.");
      return;
    }
    const button = form.querySelector("button");
    button.disabled = true;
    say("جارٍ الإرسال…", "Sending…");
    try {
      const res = await fetch(site.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      say("وصلت رسالتك، شكرًا لك.", "Your message was sent. Thank you.");
    } catch {
      say("ما انرسلت الرسالة. تأكد من الاتصال وحاول مرة ثانية.", "The message was not sent. Check your connection and try again.");
    }
    button.disabled = false;
  });
})();
