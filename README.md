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

- صوت الإقلاع وشعار PS3 وأشكال الأيقونات ملك لشركة سوني، مستخدمة كتحية من معجب وبدون هدف تجاري
- رمز PlayStation من [Simple Icons](https://simpleicons.org/?q=playstation)
- أصوات القائمة: [Interface Sounds](https://kenney.nl/assets/interface-sounds) من Kenney، CC0
- الموسيقى: [Ambient Relaxing Loop](https://opengameart.org/content/ambient-relaxing-loop) من isaiah658، CC0
- الخطوط: M PLUS 1p و IBM Plex Sans Arabic، رخصة SIL Open Font License
- أغلفة الألعاب ملك لأصحابها، وتُعرض من متاجر Steam و Microsoft الرسمية

مشروع معجب، ما له علاقة بشركة سوني أو ناشري الألعاب.
