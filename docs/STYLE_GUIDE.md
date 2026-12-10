# دليل الهوية والإنتاج: ريلز فارس التقنية

> **المرجع الوحيد المعتمد** (آخر تحديث 2026-12-10). الوثيقتان السابقتان محفوظتان في `docs/archive/` للرجوع إليهما فقط.
> تحليل فيديو Ramy المرجعي موجود في `docs/reference-style-analysis.md`.

---

## 1. القرارات الأساسية

| البند | القرار |
| :--- | :--- |
| **المنصات** | TikTok + Instagram Reels — رأسي `1080×1920` · `30fps` |
| **الهدف** | يوميات وتوثيق شخصي لما يذاكره ويتابعه فارس قبل الخدمة العسكرية، والاستمرارية أهم من الأرقام |
| **الجمهور** | الكل، وخصوصاً الطلبة والناس اللي حاسين إنهم تايهين أو خايفين من الطريق |
| **المعدل** | فيديو أو اتنين في الأسبوع، 30–75 ثانية |
| **اللغة** | عامية مصرية عفوية، والمصطلحات التقنية بالإنجليزي كما تُنطق |
| **الصوت** | صوت فارس (مايك خارجي) + SFX + طبقة إيقاع خفيفة **بدون أي ميلودي** |
| **النهاية** | وضعية `08_wave_outro` + Fade to Black في آخر 15 فريم، **بدون** Handle أو Watermark |

## 2. الألوان (`src/tokens/theme.ts`)

قاعدة: **3 ألوان + ذهبي للتمييز + أسود حبري**.

| Token | القيمة | الاستخدام |
| :--- | :--- | :--- |
| `bgPrimary` | `#3B0A16` | الخلفية النبيتي |
| `bgCenterGlow` | `#4D1020` | إضاءة المنتصف |
| `bgVignette` | `#1B0309` | الأطراف |
| `bgCardDark` | `#1C181C` | كروت الـ UI |
| `textPunchline` | `#F2E6D8` | العناوين والـ Doodles وحافة الاستيكر |
| `textHighlight` | `#F2A93B` | الكلمة المفتاحية، وإكسسوارات الشخصية |
| `textSecondary` | `#B8B8C0` | النص التوضيحي ومحتوى الكروت |
| `hardShadow` | `0 6px 0 #140207, 0 14px 28px …` | ظل الاستيكر 2.5D |

**قاعدة الاستثناء:** الألوان الصريحة (شعارات حقيقية، لقطات شاشة) تظهر جوه كارت `image` بس.

## 3. الخطوط (`src/tokens/fonts.ts`)

- **العناوين:** `FONTS.display` / `FONTS.displayWeight`. الحالي Readex Pro 700، و**الاختيار النهائي معلّق** على شيت المقارنة `out/font-compare.png` (`npx remotion still FontCompare`).
  - ملاحظة: Aref Ruqaa ما بيمدّش الكشيدة، فلو اخترناه نخلي الكشيدة لخط تاني أو نلغيها.
- **الشرح والـ UI:** IBM Plex Sans Arabic (500/600).
- **الإنجليزي والكود:** JetBrains Mono (`mono: true` في الكلمة).

**قواعد النص:**
- 2–4 كلمات لكل Beat. مش Subtitles.
- كل كلمة تظهر **لحظة نطقها** (`atSec` من Whisper).
- الكلمة المفتاحية بالذهبي (`highlight: true`).
- الكشيدة المتحركة للكلمات المطوّلة في النطق: `kashida: { index, count, durationSec }`.
- Edge Bleed: كلمة ضخمة مفرّغة بحدّ كريمي ومقصوصة عند حافة الكادر (`edgeBleedWord`).

## 4. مناطق الأمان

`top 180 · bottom 340 · right 140 · left 60`. ممنوع أي نص في الـ 340px اللي تحت، والشخصية بس هي اللي ممكن تنزل فيهم.

## 5. الـ Layouts (`sceneLayout()` في `src/engine/camera.ts`)

| Layout | متى | التكوين |
| :--- | :--- | :--- |
| `hero` | مشهد من غير كارت | عنوان 128px بيبدأ من y≈330، وشخصية كبيرة (1080px، الراس عند y=760) في النص |
| `card` | مشهد فيه `uiCard` | عنوان 104px فوق، والكارت تحته، والشخصية 880px على جنب (يمين/شمال بالتبادل أو `mascotSide`) |
| `typo` | `transition: "fullScreenTypo"` | كل كلمة في سطر لوحدها بحجم يملا العرض (حتى 340px)، والشخصية تخرج من الكادر |

## 6. الكاميرا: Infinite Canvas (`src/engine/camera.ts`)

كل مشهد ليه "محطة" على لوحة واحدة كبيرة، والكاميرا بتسافر بينها بدل القطع:

| الانتقال | الحركة |
| :--- | :--- |
| `spatialPan` | سفر للمحطة الجديدة في اتجاه `panFrom`، مع رجوع خفيف للخلف (zoom 0.9) و blur 2.5px |
| `whipZoom` | سفر قطري سريع مع Zoom-out لحد 0.58، وblur 7px (اتجاهات بالتبادل) |
| `focusPull` | نفس المحطة: المشهد القديم يرجع لورا (scale 0.86، blur 12px، opacity 0.28) ويفضل ظاهر وراه، والجديد يدخل من قدام العدسة |
| `fullScreenTypo` | Zoom-punch من 0.7 لـ 1 |

- الحركة بتبدأ قبل أول كلمة بـ 5 فريمات (`LEAD_FRAMES`).
- Alive camera: push-in من 1.00 لـ 1.035 طول المشهد، مع drift بسيط.
- `WorldDecor` بيوزّع علامات يدوية باهتة على اللوحة، فالحركة بتبان سفر حقيقي.
- الخلفية الورقية بتتحرك بـ 35% من سرعة الكاميرا (parallax).

## 7. الشخصية (`MascotTrack` + `MascotRig`)

- **40 وضعية** في `public/poses/` (800×800 RGBA). الراس متثبّت: التاج عند `(400, 140)` وعرض التاج 330px. **مصدرها** `scripts/extract-poses.py` (راجع §10).
- **حافة استيكر** كريمي + ظل صلب + ظل ناعم (SVG filter على `<Img>`).
- **بتتحرك في الكادر:** بتمشي بـ spring لمكانها الجديد في كل مشهد، وبتتحرك عكس الكاميرا (parallax) مع blur في الحركات السريعة.
- **حركة البُق:** في الوضعيات `17 / 33 / 34` (أو أي cue فيه `talk: true`) بتتبدل بين بُق مقفول ونص مفتوح ومفتوح على حسب علو الصوت (`src/data/envelopes/<slug>.json`).
- **Head bob:** كل الوضعيات بتتهز مع الصوت، على طريقة PNGtuber.
- **رمش تلقائي** كل ~3.2 ثانية في الوضعيات الآمنة.
- الإكسسوارات الذهبي: 05 القلم · 12 الموبايل · 15 القلم · 16 القلوب · 31 القهوة · 40 القلب.

## 8. الكروت والـ Doodles

- **الكروت** (`TechUICard`): `prompt` · `code` · `compare` · `stat` · `image` · `list`. القائمة بتظهر عنصر عنصر مع النطق لو حددت `itemsAtSec`.
- **الـ Doodles** (`DoodlesLayer`): `arrow` · `dashArrow` · `circle` · `sparkle` · `grid` · `question` · `underline` · `burst` · `heart`، بخط 7px كريمي أو ذهبي، وبتترسم قدام العين (trim-path).

## 9. الصوت

**ماستر الصوت** (`scripts/process-audio.py`):
HPF 85Hz → EQ مضبوط على طيف الكلام القياسي (−2dB@290 · −3dB@560 · **+5.5dB@2kHz** · +1dB@3.4k · +2dB shelf@9k) → De-esser → Expander للفراغات → كومبريسور 3:1 soft-knee → قص الوقفات (أكتر من 0.36s) → **−14 LUFS** → Limiter عند −1.5 dBTP.
- مفيش spectral denoise ولا tanh، لأن الأوضة هادية أصلاً (الضوضاء عند −65dB) والاتنين كانوا بيضيفوا تشويه.
- `--reuse-cuts tmp/<slug>_segments.json` بيعيد المعالجة بنفس نقط القص، فتوقيتات التايملاين ما تتغيرش.

**الـ SFX** (`scripts/generate-sfx.py`، كلها متولّدة):

| الاسم | متى |
| :--- | :--- |
| `soft_whoosh` | spatialPan / focusPull |
| `whip_whoosh` | whipZoom / typo |
| `subtle_pop` | ظهور الكلمة المفتاحية أو تبديل وضعية |
| `ui_click` | ظهور كارت أو عنصر قائمة |
| `paper_rustle` | Doodle أو ورق |
| `chime_soft` | مرة أو اتنين في الفيديو (لحظة الفكرة) |
| `kick_soft` / `snap` | ضربة على Punchline |
| `riser_short` | قبل كشف كبير |

مستويات الـ SFX بين `0.16` و `0.24`.

**طبقة الإيقاع:** `public/beds/bed_90bpm.wav` (kick + rim + shaker swing، من غير نغمة). بتدخل بـ fade وتطلع بـ fade، وبتوطى تحت الصوت تلقائياً (ducking بالـ envelope). مستواها `bed.volume` حوالي `0.8`.

## 10. خط الإنتاج لكل فيديو (SOP)

```powershell
# 1) الصوت الخام في recordings/  ->  ماستر + قص الوقفات
python scripts/process-audio.py recordings/<raw>.wav <slug>
# 2) تفريغ بتوقيت كل كلمة (large-v3-turbo من الكاش المحلي، من غير نت)
python scripts/transcribe.py public/audio/<slug>.mp3
# 3) علو الصوت لكل فريم (حركة البُق)
node scripts/audio-envelope.mjs public/audio/<slug>.mp3
# 4) كتابة src/data/<slug>Timeline.ts من tmp/<slug>_words.txt + تسجيلها في Root.tsx
# 5) معاينة سريعة
npx remotion still <CompId> out/previews/x.jpg --frame=300 --scale=0.4
# 6) الرندر النهائي
npx remotion render <CompId> out/<slug>.mp4
```

**تقسيم الشغل:** فارس بيبعت التسجيل. Claude بيعمل الماستر والتفريغ، ويكتب الـ Storyboard (الكلمات الانتقائية والوضعيات والكروت والانتقالات) للمراجعة، وبعد الموافقة بيكتب التايملاين ويرندر، ومعاه الكابشن والهاشتاجات والغلاف.
