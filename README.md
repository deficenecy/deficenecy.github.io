# هوية عبدالعزيز الرقمية

موقع تعريفي على شكل قائمة PS3، بالعربية والإنجليزية. ملفات جاهزة بدون بناء ولا تثبيت.

## التعديل

| تبي تغيّر | افتح |
|---|---|
| البريد، الحسابات، الصورة، روابط المشاريع | `config.js` |
| النصوص والأقسام العربية | `index.html` |
| النصوص والأقسام الإنجليزية | `en/index.html` |
| ألوان الخلفية والموجة | `wave.js` |
| الأصوات | استبدل الملف في مجلد `sounds` بنفس الاسم |

لإضافة عنصر في القائمة: انسخ `<li class="item">` كامل، وغيّر `id`، وخل رقم الصفحة `page-` وبعده نفس الاسم.

## التشغيل على جهازك

من مجلد الموقع:

```
python3 -m http.server 8000
```

ثم افتح http://localhost:8000

## التحكم

الأسهم و Enter و Esc، أو السكرول، أو السحب باللمس، أو يد تحكم موصولة بالجهاز. حرف M يكتم الصوت.

## لو اشتريت دومين

```
python3 tools/set-domain.py https://your-domain.com
```

ثم أضف الدومين من Settings ثم Pages في المستودع.

## المصادر

- صوت الإقلاع وشعار PS3 (صوره الأصلية استخرجها nonovplayxd) وأشكال الأيقونات ملك لشركة سوني، مستخدمة كتحية من معجب وبدون هدف تجاري
- رمز PlayStation من [Simple Icons](https://simpleicons.org/?q=playstation)
- أصوات القائمة والكأس: أصوات نظام PS3 الأصلية، ملك لسوني ([المصدر](https://archive.org/details/ps3-xmb-sounds))
- صوت زر التشغيل: [Interface Sounds](https://kenney.nl/assets/interface-sounds) من Kenney، CC0
- الموسيقى: [Ambient Relaxing Loop](https://opengameart.org/content/ambient-relaxing-loop) من isaiah658، CC0
- الخطوط: M PLUS 1p و IBM Plex Sans Arabic، رخصة SIL Open Font License
- أغاني الألعاب: مقاطع قصيرة تُبث من Apple Music، والرابط في صفحة كل لعبة. لتغييرها بدّل `data-theme` في الصفحتين
- أغلفة الألعاب ملك لأصحابها، وتُعرض من متاجر Steam و Microsoft الرسمية

مشروع معجب، ما له علاقة بشركة سوني أو ناشري الألعاب.
