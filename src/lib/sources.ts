export interface ReferenceSource {
  id: string;
  title: string;
  provider: string;
  href: string;
  detail: string;
  license: string;
}

export const CONTENT_SOURCES: ReferenceSource[] = [
  {
    id: "quran-text",
    title: "نصوص القرآن الكريم",
    provider: "quran.com API v4",
    href: "https://api.quran.com",
    detail:
      "الرسم العثماني (text_uthmani) وأسماء السور وعدد الآيات ومواضع الصفحات. يُعرض النص كما يرده المصدر دون تعديل.",
    license: "وفق شروط استخدام quran.com",
  },
  {
    id: "quran-audio",
    title: "التلاوات والروايات",
    provider: "mp3quran.net API v3",
    href: "https://mp3quran.net",
    detail:
      "قائمة القرّاء والمصاحف والروايات وخوادم MP3. تُبنى روابط السور من خادم المصحف المعلن، وتُعرض السور المتاحة فعلياً فقط.",
    license: "الملفات تُبثّ من خوادم mp3quran",
  },
  {
    id: "hadith-source",
    title: "نصوص الأحاديث",
    provider: "sunnah.com عبر hadith-json",
    href: "https://sunnah.com",
    detail:
      "نصوص الكتب الستة وأسماء الكتب والأبواب والأرقام، مع رابط مراجعة لكل حديث على sunnah.com.",
    license: "بيانات مجمّعة عبر مشروع hadith-json المفتوح",
  },
  {
    id: "hadith-grades",
    title: "درجات الأحاديث",
    provider: "fawazahmed0/hadith-api",
    href: "https://github.com/fawazahmed0/hadith-api",
    detail:
      "أحكام المحدّثين مطابقةً بالنص المطبّع. في السنن لا يُقبل الحديث إلا إذا كانت جميع درجاته صحيحة أو حسنة.",
    license: "مصدر مفتوح على GitHub",
  },
  {
    id: "prayer",
    title: "مواقيت الصلاة",
    provider: "Aladhan API",
    href: "https://aladhan.com",
    detail:
      "حساب فلكي بدرجات كل طريقة، باستخدام إحداثيات المدينة الصريحة وتوقيت Africa/Tripoli ومذهب العصر المختار.",
    license: "واجهة عامة وفق شروط Aladhan",
  },
  {
    id: "cities",
    title: "إحداثيات المدن الليبية",
    provider: "OpenStreetMap / Nominatim",
    href: "https://www.openstreetmap.org/copyright",
    detail:
      "٣٥ مدينة ليبية، تُجلب الإحداثيات مرة واحدة وتُحفظ محلياً. لا يتم البحث بالاسم وقت التشغيل.",
    license: "© مساهمو OpenStreetMap — ODbL 1.0",
  },
  {
    id: "hijri",
    title: "التقويم الهجري",
    provider: "Intl — تقويم أم القرى",
    href: "https://www.ummulqura.org.sa",
    detail:
      "تحويل داخلي عبر Intl (islamic-umalqura) دون واجهة خارجية وقت التشغيل، مع إمكانية ضبط فارق يوم واحد.",
    license: "حساب محلي داخل المتصفح/الخادم",
  },
  {
    id: "streams",
    title: "البث المباشر",
    provider: "قنوات يوتيوب الرسمية",
    href: "https://www.youtube.com",
    detail:
      "قناة القرآن الكريم (المسجد الحرام) وقناة السنة النبوية (المسجد النبوي) التابعتان لهيئة الإذاعة والتلفزيون السعودية. تُفحص حالة البث من الخادم عبر YouTube Data API v3 عند توفر YOUTUBE_API_KEY، أو عبر صفحة القناة الرسمية كبديل؛ ولا يظهر مؤشر «مباشر» إلا بعد تأكيد أن البث نشط وقابل للتضمين. المشغّل لا يبدأ تلقائياً ولا يعمل بثّان معاً.",
    license: "محتوى مضمّن من يوتيوب",
  },
];

export interface TechReference {
  id: string;
  title: string;
  href: string;
  detail: string;
}

export const TECH_REFERENCES: TechReference[] = [
  {
    id: "next",
    title: "Next.js 16 — App Router",
    href: "https://nextjs.org/docs",
    detail: "التوجيه، مكوّنات الخادم، معالجات المسارات، الميتاداتا، والتخزين المؤقت.",
  },
  {
    id: "react",
    title: "React 19",
    href: "https://react.dev",
    detail: "نماذج الحالة، الخطافات، وقواعد المكوّنات التي بُني عليها المشغّل والنماذج.",
  },
  {
    id: "tailwind",
    title: "Tailwind CSS v4",
    href: "https://tailwindcss.com/docs",
    detail: "رموز التصميم، الألوان، المسافات، والاستجابة لأحجام الشاشات.",
  },
  {
    id: "mdn",
    title: "MDN — Intl & Islamic Calendar",
    href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat",
    detail: "أساس تحويل التاريخ الهجري وتنسيق الأوقات دون واجهات خارجية.",
  },
  {
    id: "aria",
    title: "WAI-ARIA Authoring Practices",
    href: "https://www.w3.org/WAI/ARIA/apg/",
    detail: "أنماط القوائم المنسدلة، نوافذ الحوار، والتنقل بلوحة المفاتيح.",
  },
  {
    id: "webdev",
    title: "web.dev — Accessibility & Performance",
    href: "https://web.dev/learn/accessibility",
    detail: "التباين، بنية العناوين، تقليل الحركة، وأداء تحميل الخطوط.",
  },
  {
    id: "vitest",
    title: "Vitest",
    href: "https://vitest.dev",
    detail: "اختبارات الوحدة لتحويلات التاريخ وبيانات المصادر.",
  },
];

export const SOURCES_LAST_VERIFIED = "ديسمبر ٢٠٢٦";
