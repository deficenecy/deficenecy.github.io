/*
  عبّ بياناتك هنا، وتظهر في النسختين العربية والإنجليزية.
  اللي تتركه فاضي "" ما يظهر للزوار أبدًا، لكنه يظهر لك أنت في قسم الأصدقاء
  لما تفتح الصفحة من جهازك (أو تضيف ?preview لآخر الرابط).
*/
window.SITE = {
  // صورتك تجي من حساب GitHub تلقائيًا، وتتغير معه.
  // تبي صورة ثانية؟ حط الملف داخل مجلد images واكتب اسمه، مثال: "avatar.png"
  photo: "",

  // بريد التواصل، مثال: "name@example.com"
  email: "silentrot@gmail.com",

  // اختياري: رابط Formspree عشان توصلك الرسائل بدون ما يفتح الزائر برنامج البريد
  // مثال: "https://formspree.io/f/xxxxxxx"
  formEndpoint: "",

  // أصدقاؤك، تطلع بطاقاتهم في قسم الأصدقاء بصورهم من GitHub. تبي تضيف واحد؟ انسخ السطر وغيّر الاسم واليوزر
  // تبي كلام في الفقاعة البيضاء فوق اسمه؟ أضف comment: "الكلام"، وللعبة اللي يلعبها playing: "اسم اللعبة"
  friends: [
    { name: "تركي", nameEn: "Turki", github: "9de" },
  ],

  // صندوق الرسائل: قصة بينك وبين أصحابك، يشوفها اللي يدخل جهازك.
  // from: يوزر الصديق في GitHub (تطلع صورته واسمه)، أو اكتب name لشخص ثاني.
  // كل سطر: [مين كتب ("me" أنت، "them" هو)، بالعربي، بالإنجليزي]
  // fresh: الرسالة الجديدة اللي يوصل إشعارها بعد ما يشتغل الجهاز بشوي
  messages: [
    {
      from: "9de",
      lines: [
        ["them", "وينك؟ ادخل بلاك أوبس", "Where are you? Get on Black Ops"],
        ["me", "جاي، بس التحديث مطوّل", "Coming, the update is taking forever"],
        ["them", "كل مرة التحديث عندك أنت", "It's always your update"],
        ["me", "النت والله مو أنا", "It's the internet, I swear"],
        ["them", "طيب زومبي؟ راوند واحد بس", "Zombies then? Just one round"],
        ["me", "عندي اختبار بكرة", "I have an exam tomorrow"],
        ["them", "نفس كلامك أمس، وخلصنا الفجر", "You said that yesterday and we finished at dawn"],
        ["me", "خلاص راوند واحد", "Fine, one round"],
      ],
      fresh: ["شايفك أونلاين بس ما ترد، فيه أحد داخل جهازك؟ إذا مو أنت يا عبدالعزيز سلّم عليه، وقول له يشوف مشاريعك", "You're online but not answering, is someone on your PS3? If it's not you Abdulaziz, tell them hi, and tell them to check your projects"],
    },
    {
      name: "xSNIPERx_99",
      lines: [
        ["them", "خلاص نزّلت لك بلاك أوبس 3 على حسابك", "Done, I downloaded Black Ops 3 on your account"],
        ["me", "كفو! كم باقي عليه؟", "Legend! How much is left?"],
        ["them", "99% من ساعتين", "99% for two hours"],
        ["me", "ههههه عادي متعودين", "Haha normal, we're used to it"],
        ["them", "إذا خلص كلمني ندخل Nuk3town", "Tell me when it's done, we'll play Nuk3town"],
        ["me", "تم", "Deal"],
      ],
    },
  ],

  // روابط حساباتك كاملة، مثال: "https://x.com/username"
  accounts: {
    x: "https://x.com/a6l8",
    github: "https://github.com/deficenecy",
    instagram: "",
    discord: "rr2ot", // اسم المستخدم (الضغط عليه ينسخه)، أو رابط سيرفر
    spotify: "https://open.spotify.com/user/bj4pe0afkc25ob94d28pl3qcf",
  },
};
