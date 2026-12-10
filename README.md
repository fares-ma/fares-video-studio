# محرّك الريلز · فارس

ريلز تقنية بالعربي (9:16) لتيك توك وإنستجرام. شخصية كرتون بتتكلم بصوتك، وكاميرا بتتحرك على لوحة لا نهائية. مبنية بـ Remotion.

- **قواعد الستايل كلها:** [`docs/STYLE_GUIDE.md`](docs/STYLE_GUIDE.md)
- **كل الحقول المتاحة في التايملاين:** [`src/types/timeline.ts`](src/types/timeline.ts)

---

## الفولدرات

```
episodes/                ← كل حلقة في فولدر باسمها (NN-slug)
  _template/             ← انسخه لأي حلقة جديدة
  00-intro-reel/
    recording.wav        الصوت الخام (مش في git — خلّي منه نسخة)
    audio.json           وقفات مقصودة في الماستر (holds)
    cuts.json            خريطة قص الوقفات — مهمة: بتثبّت توقيت التايملاين
    words.json/.txt      كل كلمة بوقتها (من Whisper)
    transcript.md        التفريغ مقروء
    post.md              الفكرة + الستوريبورد + الكابشنات + ملاحظات النشر
    publish/             الجاهز للنشر: الفيديو + الغلاف + الكابشنات
brand/                   ← مصدر الشخصية (ما يتعدلش إلا لو بنغيّر الرسم)
  reference-sheets/      الشيتات الأصلية الخمسة (40 وضعية)
  kit-poses/             الوضعيات الأصلية مقصوصة (للمطابقة)
  poses-edited/          تعديلات يدوية (ألوان الإكسسوارات الدهبي، تشريح 26/39)
  poses_manifest.json
docs/                    ← STYLE_GUIDE + المرجع (reference/) + الأرشيف (archive/)
public/                  ← اللي بيدخل الرندر: poses/ hands/ sfx/ beds/ audio/ textures/
src/                     ← المحرك
  episodes.ts            قائمة الحلقات (كل حلقة = فيديو + غلاف)
  data/timelines/        تايملاين كل حلقة (+ _template.ts)
  components/ engine/ compositions/ tokens/ types/
scripts/                 ← خط الإنتاج (صوت، تفريغ، وضعيات، رندر)
out/  tmp/               ← شغل مؤقت، يتمسح في أي وقت
```

---

## حلقة جديدة خطوة بخطوة

> الـ slug = اسم الفولدر، زي `01-first-study-day`. نفس الاسم بيتستخدم للصوت والتايملاين والفيديو.

```powershell
# 0) فولدر الحلقة من النموذج، وحط التسجيل جواه باسم recording.wav
Copy-Item -Recurse episodes/_template episodes/01-first-study-day
```

```powershell
# 1) ماستر الصوت + قص الوقفات  -> public/audio/<slug>.mp3 و episodes/<slug>/cuts.json
npm run audio:process -- 01-first-study-day
```

```powershell
# 2) تفريغ بتوقيت كل كلمة (من غير نت)  -> episodes/<slug>/words.txt و transcript.md
npm run audio:transcribe -- 01-first-study-day
```

```powershell
# 3) علو الصوت لكل فريم (حركة البُق)  -> src/data/envelopes/<slug>.json
npm run audio:envelope -- 01-first-study-day
```

4. **الستوريبورد:** في `post.md` (Claude بيكتبه وفارس بيراجعه).
5. **التايملاين:** انسخ `src/data/timelines/_template.ts` لـ `<slug>.ts`، وضيف الحلقة في `src/episodes.ts` (التايملاين + بيانات الغلاف).

```powershell
# 6) معاينة سريعة (صور ثابتة في out/) أو Studio
npm run render -- 01-first-study-day --frames 30,300,900
```

```powershell
npm run studio
```

```powershell
# 7) الرندر النهائي: الفيديو (-14 LUFS) + الغلاف + الكابشنات -> episodes/<slug>/publish/
npm run render -- 01-first-study-day
```

### تعديلات بعد كده

- **عاوز لحظة تاخد وقت أطول؟** ضيف وقفة في `audio.json` (`"holds": ["الثانية:المدة"]`)، وبعدها نفّذ الخطوة 1 والخطوة 3. التوقيتات اللي بعد الوقفة بتتزق بمدتها.
- **الخطوة 1 مش بتغيّر التوقيت:** لو `cuts.json` موجود، بيتعاد استخدامه. أما `--new-cuts` فبيعيد اكتشاف الوقفات وبيغيّر التوقيت، فاستخدمه بس قبل كتابة التايملاين.
- **الوضعيات أو الإيدين:** بعد أي تعديل في `brand/` نفّذ `npm run prepare:poses`.

---

## لو حاجة وقفت

| المشكلة | الحل |
| :--- | :--- |
| الرندر واقف على "Fetching … font" | خط بيتحمّل من النت. كل الخطوط لازم تيجي من `@fontsource` (محلي)، مش من Google Fonts |
| `No recording` | الصوت لازم يكون في `episodes/<slug>/recording.wav` (أو mp3/m4a) |
| Whisper بيدوّر على GPU | الجهاز مفيهوش cuBLAS 12. السكريبت بيشتغل على CPU لوحده، والتفريغ بياخد حوالي دقيقة |
| الفيديو صوته واطي | الرندر لازم يكون بـ `npm run render`، لأنه بيظبط علو الصوت على −14 LUFS |
| رسالة `Page.bringToFront: Session closed` | مش مشكلة. الرندر بيكمّل عادي |

**الـ git محلي بس.** اعمل commit بعد كل حلقة. الصوت الخام وملفات الفيديو مش جوه git، فخلّي منهم نسخة برّه الجهاز.
