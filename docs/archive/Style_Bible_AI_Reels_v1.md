# Style Bible — هوية ريلز التقنية والذكاء الاصطناعي (TikTok 9:16 | Remotion + AI)

> **ملخص الهوية:** أسلوب **2D Mascot Motion Graphics + Mixed Media + Kinetic Typography** هادئ وأنيق بطابع **Editorial Tech-Explainer**، مستوحى في ديناميكية الكاميرا والانتقالات من أسلوب فيديو [Ramy (@romeovisualss)](https://www.youtube.com/watch?v=dg80Mapmxl4)، ومُعاد هندسته بالكامل لهوية لونية **نبيتي غامق + بيج كريمي + رمادي فاتح**، وبنظام إنتاج مؤتمت عبر **Remotion + AI**.

## 1. الهوية العامة والتوجه الإبداعي (Creative Direction)

| العنصر | المواصفة المعتمدة | 
| ----- | ----- | 
| **المجال والمحتوى** | تقنية، ذكاء اصطناعي، وشرح أدوات بأسلوب سريع، ذكي، وعفوي | 
| **الطابع العام (Vibe)** | Editorial هادئ وأنيق، عالي التباين، خالٍ من الزحمة البصرية | 
| **الأبعاد ومعدل الإطارات** | `1080 × 1920 px` (نسبة `9:16` لـ TikTok / Reels / Shorts) — `30 fps` | 
| **المدة المستهدفة** | 30 إلى 75 ثانية | 
| **نظام الإنتاج** | أوتوميشن بالكود عبر **Remotion** + توليد الـ Assets والوضعيات بالذكاء الاصطناعي | 

## 2. لوحة الألوان (Color Design Tokens)

لوحة ألوان محدودة ومقصودة لضمان تميّز فوري في الـ Feed، بحيث تبرز الشخصية المحايدة (أبيض/رمادي) والنصوص الكريمية بوضوح تام فوق الخلفية النبيتي.

```
export const COLORS = {
  // الخلفية
  bgPrimary: "#3B0A16",        // نبيتي غامق أساسي (Deep Burgundy)
  bgVignette: "#1B0309",       // تظليل الحواف (Edge Vignette)
  bgCardDark: "#1C181C",       // كروت الـ UI ولقطات الشاشة الداكنة

  // النصوص والـ Doodles
  textPunchline: "#F2E6D8",    // بيج كريمي دافئ (العناوين الضخمة والـ Punchlines)
  textAccentWarm: "#E6D2BC",   // درجة أدفأ قليلاً للتنويع
  textSecondary: "#B8B8C0",    // رمادي فاتح (النصوص التوضيحية والـ UI)

  // الشخصية الكرتونية (Monochrome Mascot)
  mascotBase: "#F5F5F7",       // لون التعبئة الأساسي (أبيض ناعم)
  mascotShade: "#C6C6CC",      // تظليل ثنائي الدرجة (Soft 2-Tone Cel Shading)
  mascotOutline: "#111114",    // خطوط خارجية سوداء سميكة
  mascotOutfit: "#24242A",     // ملابس داكنة محايدة

  // الظلال
  dropShadow: "rgba(15, 2, 6, 0.55)",
} as const;

```

## 3. نظام الخطوط والتايبوجرافي (Arabic Typography System)

نعتمد على **دمج خطين متكاملين** لخلق هرمية بصرية واضحة بين «الـ Punchline العفوي» و«المعلومة التقنية»:

1. **خط العناوين والـ Punchlines (Expressive Bold Display):**

   * **الدور:** الكلمات المحورية، الأرقام الضخمة، الـ Hook.

   * **الاقتراحات المتوافقة مع الويب وRemotion:** `Readex Pro (800/900)` أو `Lalezar` أو `Baloo Bhaijaan 2 (ExtraBold)`.

   * **التنسيق:** لون `#F2E6D8` مع `text-shadow: 0 8px 24px rgba(15, 2, 6, 0.55)`.

2. **خط الشرح والـ UI (Clean Geometric Tech Sans):**

   * **الدور:** الجمل التوضيحية القصيرة، أسماء الأدوات، التسميات التقنية.

   * **الاقتراحات:** `IBM Plex Sans Arabic (Medium / Regular)` أو `Cairo (Medium)`.

   * **التنسيق:** لون `#B8B8C0` بحجم أصغر (40%–55% من حجم العنوان).

### قواعد الكتابة على الشاشة

* **نصوص انتقائية (Selective Kinetic Typography) وليست Subtitles حرفية:** نعرض فقط الكلمة أو الجملة التي تحمل المعنى أو الإحساس أو الرقم (2 إلى 4 كلمات كحد أقصى في الكادر).

* **الـ Edge Bleed (قصّ الحواف):** يُسمح بتكبير كلمة خلفية أو رئيسية لدرجة قصّ طرفها عند حافة الشاشة لإضفاء إحساس بالعمق والجرأة البصرية.

* **المشاهد النصية الكاملة (Full-Screen Typo Beats):** كل 10–15 ثانية تختفي الشخصية لثانية ونصف لتملأ كلمة ضخمة الشاشة بالكامل كـ Pattern Interrupt.

## 4. مواصفات الشخصية الكرتونية (Mascot Blueprint)

* **الهوية:** شخصية كرتونية مستوحاة من ملامحك الحقيقية *(يتم توليد الـ Character Sheet الخاصة بك بمجرد تزويدنا بصورة أو وصف لملامحك)*.

* **أسلوب الرسم:** 2D Cartoon بـ **خطوط خارجية سوداء سميكة ونظيفة (Bold Clean Outlines)** + تلوين محايد (**أبيض ورمادي فقط**) + **تظليل ناعم ثنائي الدرجة (Soft Cel Shading)** على أطراف الشعر والوجه واليدين + ملابس داكنة (`#24242A`).

* **مكتبة الوضعيات الأساسية (Core 8-Pose Pack — PNG شفاف):**

  1. `01_welcome_smile.png` — ابتسامة ودودة (مقدمة الريل).

  2. `02_explain_finger_up.png` — رفع السبابة بابتسامة واثقة (شرح نقطة ذكية).

  3. `03_curious_hook.png` — رفع حاجبين وتساؤل (للـ Hook مع علامات `؟`).

  4. `04_mindblown_excited.png` — انبهار وحماس (عند كشف أداة AI قوية).

  5. `05_working_laptop.png` — يكتب أو يستخدم لابتوب/قلم (التطبيق العملي).

  6. `06_skeptical_warning.png` — نظرة شك أو تحذير (تصحيح معلومة شائعة).

  7. `07_point_to_ui.png` — يشير بيده للأعلى أو الجانب نحو لقطة شاشة/كارت UI.

  8. `08_wave_outro.png` — يلوّح بالوداع (نهاية الفيديو والـ CTA).

### قالب برومبت توليد الوضعيات (Reusable AI Prompt)

> استخدم هذا القالب مع صورتك المرجعية لضمان ثبات الهوية 100% عبر كل الوضعيات:
>
> `2D cartoon mascot character of [YOUR DESCRIPTION / REFERENCE PHOTO], [POSE & EXPRESSION], drawn with clean thick black outlines, strictly monochromatic white and light-grey flat coloring with soft two-tone grey cel shading, wearing a dark charcoal hoodie, isolated on a solid pure white background for easy transparent cutout, crisp editorial illustration style, no background elements, no text.`

## 5. الخلفيات، الملمس، وعناصر الكولاج (Backgrounds & Mixed Media)

يُبنى كل مشهد من **3 طبقات عمق (Z-Layers)** واضحة:

* **Layer 0 — الخلفية الأساسية:** لون `#3B0A16` + تدرج Vignette داكن على الأطراف + طبقة ملمس ورقي ناعم (`Subtle Paper/Grunge Texture` بشفافية `8%–12%` مع `mix-blend-mode: overlay`).

* **Layer 1 — العمق والكولاج (Midground):**

  * **Doodles يدوية** بلون `#F2E6D8` (أسهم متقطعة، شبكة `#`، نجوم صغيرة، دوائر، علامات `؟`).

  * **لقطات شاشة وكروت UI داكنة** لأدوات الذكاء الاصطناعي بحواف مستديرة وظل ناعم.

  * **عناصر كولاج واقعية مقصوصة** (مؤشر ماوس معدني، أيقونة أداة، زر كيبورد) لكسر رتابة الـ 2D.

  * **المشهد السابق مموّهاً** عند الانتقالات (`Depth of Field`).

* **Layer 2 — المقدمة (Foreground):** الشخصية الكرتونية حادة تماماً + نص الـ Punchline الأساسي.

## 6. مناطق الأمان لمقاس TikTok 9:16 (Safe Zones)

لضمان عدم تغطية واجهة TikTok لأي نص أو ملامح مهمة داخل `1080 × 1920`:

* **الهامش العلوي:** `180 px` فارغ (شريط البحث وFollowing/For You).

* **الهامش السفلي:** `340 px` (الكابشن واسم الحساب) — يُوضع فيه جسم الشخصية السفلي فقط، **بدون أي نصوص**.

* **الهامش الأيمن:** `140 px` (أزرار اللايك والتعليق والحفظ).

* **منطقة التركيز الذهبية (Action Zone):**

  * **الثلث العلوي (Y: 220 → 780):** العناوين والـ Punchlines + الـ Doodles.

  * **الثلث الأوسط (Y: 700 → 1250):** كروت الـ UI ولقطات الشاشة (خلف أو بجانب الشخصية).

  * **الثلث السفلي-الأوسط (Y: 950 → 1750):** الشخصية الكرتونية (`Mascot Anchor`).

## 7. قواعد الحركة والانتقالات (Remotion Motion Grammar)

* **الانتقال الرئيسي — Focus Pull / Depth of Field:**

  * المشهد الخارج (Outgoing) لا يختفي فجأة؛ بل يتراجع للخلف: `scale: 1 → 0.92`، `filter: blur(0px → 12px)`، `opacity: 1 → 0.30` خلال `12 frames`.

  * المشهد الداخل (Incoming) يظهر حاداً (`blur: 0px`) بحركة `spring({ damping: 16, stiffness: 120 })`.

* **حركة الكاميرا المستمرة (Alive Camera):** `Zoom In` أو `Zoom Out` ناعم جداً (`1.00 → 1.04`) طوال المشهد حتى لا يبدو الكادر جامداً.

* **تبديل وضعيات الشخصية:** تبديل سريع على إيقاع الصوت مع Micro-bounce خفيف (`scale: 0.96 → 1.00` خلال `6 frames`).

* **دخول النصوص:** `translateY(24px → 0)` + `opacity(0 → 1)` مع فارق `3–4 frames` بين السطر الرئيسي والثانوي.

* **النهاية (Outro):** `Fade to Black` تدريجي خلال آخر `15 frames` (`0.5s`) أثناء تلويح الشخصية.

## 8. معمارية مشروع Remotion المقترحة (Automation Pipeline)

### هيكل المجلدات

```
ai-reels-remotion/
├── public/
│   ├── audio/voiceover.mp3
│   ├── poses/               # 01_welcome_smile.png ... 08_wave_outro.png
│   ├── doodles/             # arrow.svg, grid.svg, sparkle.svg, question.svg
│   ├── textures/paper.png   # Subtle grunge overlay
│   └── sfx/                 # whoosh.wav, pop.wav, paper.wav, click.wav, chime.wav
├── src/
│   ├── tokens/theme.ts      # COLORS, FONTS, SAFE_ZONES
│   ├── components/
│   │   ├── BackgroundLayer.tsx
│   │   ├── FocusPullTransition.tsx
│   │   ├── MascotRig.tsx
│   │   ├── KineticTitle.tsx
│   │   └── TechUICard.tsx
│   ├── data/timeline.json   # يتم توليده تلقائياً من السكريبت وWhisper
│   └── ReelComposition.tsx

```

### شكل ملف البيانات (`timeline.json`)

```
{
  "fps": 30,
  "audio": "audio/voiceover.mp3",
  "scenes": [
    {
      "id": "hook",
      "startSec": 0.0,
      "endSec": 3.8,
      "pose": "03_curious_hook",
      "headline": "الذكاء الاصطناعي",
      "subtext": "بأسلوب أبسط",
      "uiCard": "ui/workflow_node.png",
      "doodles": ["arrow", "sparkle", "grid"],
      "collage": "cursor_3d.png",
      "transition": "focusPull",
      "sfx": ["soft_whoosh", "subtle_pop"]
    }
  ]
}

```

## 9. نظام الصوت والمؤثرات (Voice + Crisp SFX — بدون موسيقى)

* **الفويس أوفر:** صوتك الحقيقي مسجّل بوضوح (معالجة خفيفة: Noise Reduction + EQ + Compressor + Loudness `-14 LUFS`).

* **المزامنة التلقائية:** تمرير ملف الصوت على **Whisper** لاستخراج الـ Timestamps لكل جملة وكلمة، وتحويلها مباشرة إلى `startSec` و`endSec` في `timeline.json`.

* **باقة الـ SFX الخفيفة (تُضبط عند `-16 dB` إلى `-20 dB` تحت الصوت بدون أي مزيكا خلفية):**

  * `soft_whoosh`: عند كل انتقال Focus Pull / Blur.

  * `subtle_pop`: عند ظهور نص Punchline أو تبديل وضعية الشخصية.

  * `paper_rustle`: عند دخول Doodle أو عنصر كولاج مقصوص.

  * `ui_click`: عند ظهور لقطة شاشة أو كارت أداة تقنية.

  * `chime_soft`: مرة أو مرتين فقط في الريل (عند الـ Hook أو الخلاصة الذهبية).