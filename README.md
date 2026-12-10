# محرّك الريلز · فارس

ريلز تقنية بالعربي (9:16) لتيك توك وإنستجرام. شخصية كرتون بتتكلم بصوتك، وكاميرا بتتحرك على لوحة لا نهائية.

## الفولدرات

| الفولدر | فيه إيه | بتفتحه إمتى |
| :--- | :--- | :--- |
| 🎬 `1-episodes/` | **الحلقات**: كل حلقة في فولدر باسمها | دايماً: هنا التسجيل والفيديو الجاهز |
| 🎨 `2-character/` | **مصدر الشخصية**: الشيتات الأصلية والوضعيات والتعديلات اليدوية | لو هنغيّر رسم الشخصية بس |
| 📦 `3-assets/` | **الملفات اللي بتدخل الفيديو**: صور، وأصوات، وماستر الصوت لكل حلقة | لو عاوز تشوف الوضعيات أو تسمع مؤثر صوت |
| 📖 `4-docs/` | **الدليل**: قواعد الستايل، والمرجع، والأرشيف | لو عاوز تعرف قاعدة أو تفصيلة |
| ⚙️ `engine/` | **الكود والباكجات**: مش محتاج تفتحه | Claude بيشتغل فيه |

### جوه كل حلقة (`1-episodes/00-intro-reel/`)

```
recording.wav     🎙️ الصوت الخام اللي بتسجّله (مش في git، خلّي منه نسخة)
post.md           📝 الفكرة + الـ Hook + الستوريبورد + الكابشنات + ملاحظات النشر
publish/          ✅ الجاهز للنشر: الفيديو + الغلاف + الكابشنات + الكومنت المثبّت
data/             🔧 ملفات الآلة (ما تتعدّلش بالإيد)
   cuts.json         خريطة قص الوقفات: بتثبّت توقيت الفيديو
   audio.json        وقفات مقصودة في الصوت (holds)
   words.txt/.json   كل كلمة بوقتها (Whisper)
   transcript.md     التفريغ مقروء
```

### جوه `3-assets/`

```
images/poses/     🧑 الـ 40 وضعية
images/hands/     ✋ الـ 29 إيد المنفصلة
images/textures/  🧻 ورق الخلفية
sounds/sfx/       🔊 الـ 16 مؤثر صوت
sounds/beds/      🥁 طبقة الإيقاع (من غير ميلودي)
voice/            🎙️ ماستر الصوت لكل حلقة (<slug>.mp3)
```

---

## حلقة جديدة خطوة بخطوة

> الـ **slug** هو اسم فولدر الحلقة، زي `01-first-study-day`، وبيتكرر في كل مكان. كل الأوامر بتتنفذ من جوه `engine/`.

1. انسخ `1-episodes/_template` لفولدر باسم الحلقة، وحط التسجيل جواه باسم `recording.wav`. ابعت لـ Claude وهو هيكمّل.
2. Claude بينفّذ:

```powershell
cd D:\Fares\my-video\engine
```

```powershell
npm run audio:process -- 01-first-study-day      # ماستر + قص الوقفات
```

```powershell
npm run audio:transcribe -- 01-first-study-day   # كل كلمة بوقتها (من غير نت)
```

```powershell
npm run audio:envelope -- 01-first-study-day     # حركة البُق
```

3. **الستوريبورد** في `post.md`. Claude بيكتبه وانت بتراجعه.
4. **التايملاين** في `engine/src/data/timelines/<slug>.ts` (من `_template.ts`)، ومعاه سطر للحلقة في `engine/src/episodes.ts`.
5. معاينة وبعدها رندر:

```powershell
npm run render -- 01-first-study-day --frames 30,300,900   # صور ثابتة في engine/out/
```

```powershell
npm run render -- 01-first-study-day                       # الفيديو + الغلاف + الكابشنات -> publish/
```

### تعديلات بعد كده

- **لحظة محتاجة وقت أطول؟** ضيف وقفة في `data/audio.json` (`"holds": ["الثانية:المدة"]`)، وبعدها نفّذ `audio:process` و`audio:envelope`. التوقيتات اللي بعد الوقفة بتتزق بمدتها.
- **`audio:process` مش بيغيّر التوقيت:** لو `cuts.json` موجود، بيتعاد استخدامه. أما `--new-cuts` فبيعيد اكتشاف الوقفات وبيغيّر التوقيت، فاستخدمه بس قبل كتابة التايملاين.
- **غيّرت حاجة في `2-character/`؟** نفّذ `npm run prepare:poses`، وهو بيعيد عمل الوضعيات والإيدين.
- **`engine/out` و`engine/tmp`** ملفات مؤقتة، تمسحهم في أي وقت.

---

## لو حاجة وقفت

| المشكلة | الحل |
| :--- | :--- |
| الرندر واقف على "Fetching … font" | خط بيتحمّل من النت. كل الخطوط لازم تيجي من `@fontsource` (محلي) |
| `No recording` | الصوت لازم يكون `1-episodes/<slug>/recording.wav` (أو mp3/m4a) |
| فولدر `node_modules` اتمسح | نفّذ `npm install` جوه `engine/` (محتاج نت) |
| Whisper بطيء | مفيش cuBLAS للـ GPU، فالتفريغ بيشتغل على الـ CPU وبياخد حوالي دقيقة |
| رسالة `Page.bringToFront: Session closed` | مش مشكلة. الرندر بيكمّل عادي |

**git محلي بس.** اعمل commit بعد كل حلقة. التسجيلات والفيديوهات مش جوه git، فخلّي منهم نسخة برّه الجهاز.

قواعد الستايل كلها في [`4-docs/STYLE_GUIDE.md`](4-docs/STYLE_GUIDE.md)، وكل حقول التايملاين في [`engine/src/types/timeline.ts`](engine/src/types/timeline.ts).
