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

  // صندوق الرسائل: كل سطر رسالة لحالها، والأحدث فوق.
  // from: رسالة مستلمة، to: رسالة أرسلتها أنت. اكتب يوزر الصديق في GitHub أو أي اسم ثاني.
  // subject و text: [النسخة العربية، النسخة الإنجليزية]. الجهاز ما كان فيه عربي، فالأولى بالمعرّب
  // fresh: الرسالة الجديدة اللي يوصل إشعارها بعد ما يشتغل الجهاز بشوي
  messages: [
    { from: "9de", subject: ["shayfk online", "I see you online"], text: ["shayfk online bs ma trd, feh a7d da5l jhazk? etha mo ent ya abdulaziz slm 3leh, w gol lah yshof msharee3k", "You're online but not answering, is someone on your PS3? If it's not you Abdulaziz, tell them hi, and tell them to check your projects"], fresh: true },
    { to: "9de", subject: ["Re: zombie?", "Re: zombie?"], text: ["5la9 round wa7d", "Fine, one round"] },
    { from: "9de", subject: ["Re: zombie?", "Re: zombie?"], text: ["nfs klamk ams, w 5l9na elfjr", "You said that yesterday and we finished at dawn"] },
    { to: "9de", subject: ["Re: zombie?", "Re: zombie?"], text: ["3ndi e5tbar bkra", "I have an exam tomorrow"] },
    { from: "9de", subject: ["zombie?", "zombie?"], text: ["6yb zombie? round wa7d bs", "Zombies then? Just one round"] },
    { to: "9de", subject: ["Re: weenk?", "Re: where are you?"], text: ["elnet wallah mo ana", "It's the internet, I swear"] },
    { from: "9de", subject: ["Re: weenk?", "Re: where are you?"], text: ["kl mrra elt7deeth 3ndk ent", "It's always your update"] },
    { to: "9de", subject: ["Re: weenk?", "Re: where are you?"], text: ["jay bs elt7deeth m6awwl", "Coming, the update is taking forever"] },
    { from: "9de", subject: ["weenk?", "where are you?"], text: ["weenk? ed5l black ops", "Where are you? Get on Black Ops"] },
    { to: "xSNIPERx_99", subject: ["Re: Nuk3town", "Re: Nuk3town"], text: ["tm", "Deal"] },
    { from: "xSNIPERx_99", subject: ["Nuk3town", "Nuk3town"], text: ["etha 5l9 klmni nd5l Nuk3town", "Tell me when it's done, we'll play Nuk3town"] },
    { to: "xSNIPERx_99", subject: ["Re: black ops 3", "Re: black ops 3"], text: ["hhhhh 3adi mt3wdeen", "Haha normal, we're used to it"] },
    { from: "xSNIPERx_99", subject: ["Re: black ops 3", "Re: black ops 3"], text: ["99% mn sa3teen", "99% for two hours"] },
    { to: "xSNIPERx_99", subject: ["Re: black ops 3", "Re: black ops 3"], text: ["kfooo! km bagi 3leh?", "Legend! How much is left?"] },
    { from: "xSNIPERx_99", subject: ["black ops 3", "black ops 3"], text: ["5la9 nzlt lk black ops 3 3la 7sabk", "Done, I downloaded Black Ops 3 on your account"] },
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
