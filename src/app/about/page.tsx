import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { Badge } from "@/components/ui/badge";
import { Divider } from "@/components/ui/ornament";
import { getHadithPoolInfo } from "@/lib/providers/hadith";
import { CITIES } from "@/lib/providers/prayer";
import { SITE } from "@/lib/config";
import {
  ChevronIcon,
  MenuBookIcon,
  MoonIcon,
  ClockIcon,
  MosqueIcon,
  HeartIcon,
  GearIcon,
  PinIcon,
  LayersIcon,
} from "@/components/ui/icons";
import { toArabicDigits } from "@/lib/utils";

export const metadata: Metadata = {
  title: "حول المنصة",
  description:
    "تعرّف على منصة نور ومنهجيتها: نصوص القرآن من quran.com، التلاوات من mp3quran.net، الأحاديث من sunnah.com، المواقيت من Aladhan، والتقويم الهجري وفق أم القرى.",
  alternates: { canonical: "/about" },
};


export default function AboutPage() {
  const pool = getHadithPoolInfo();

  return (
    <div className="page-container py-10 sm:py-14">
      <nav aria-label="مسار التصفح" className="mb-6 flex items-center gap-1.5 text-[11px] text-muted">
        <Link href="/" className="transition-colors hover:text-navy-900">
          الرئيسية
        </Link>
        <ChevronIcon className="h-3 w-3" />
        <span className="text-navy-900">حول المنصة</span>
      </nav>

      <header className="relative overflow-hidden rounded-xl bg-navy-900 px-6 py-9 text-white shadow-lift sm:px-10 sm:py-12">
        <div className="pattern-nur absolute inset-0 opacity-[0.08]" aria-hidden />
        <div className="relative max-w-3xl">
          <Badge tone="onDark">
            <MenuBookIcon className="h-3.5 w-3.5" />
            عن منصة نور
          </Badge>
          <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-[42px]">
            منصة هادئة، ومصادر واضحة
          </h1>
          <p className="mt-3 text-[13.5px] leading-relaxed text-white/70 sm:text-[15px]">
            {SITE.description}
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-[10.5px] text-white/60">
            {["بدون حسابات", "بدون قاعدة بيانات", "مفضّلة محلية", "عربي RTL", "احترام تقليل الحركة"].map(
              (item) => (
                <span key={item} className="rounded-full border border-white/15 px-2.5 py-1">
                  {item}
                </span>
              ),
            )}
          </div>
        </div>
      </header>

      <section className="mt-14">
        <SectionHeading
          eyebrow="المبدأ الأساسي"
          title="لا نُصدر محتوى بلا مصدر"
          description="كل نص أو صوت أو وقت يُعرض في نور يجب أن يكون له مصدر معلن قابل للمراجعة. لا نولّد آيات ولا أحاديث ولا مواقيت، ولا نخمّن روابط صوتية."
        />

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            {
              title: "تحقّق قبل النشر",
              text: "نتحقق من كل واجهة برمجية قبل استخدامها، ونفحص الملفات الصوتية والروابط باستمرار عبر أمر verify:sources.",
            },
            {
              title: "حدود واضحة",
              text: "نذكر ما هو تقديري (التقويم والمواقيت) وما هو خارج سيطرتنا (البث والإعلانات)، ونحيل إلى المصدر الرسمي.",
            },
            {
              title: "لا تعديل للنص",
              text: "نعرض النص القرآني والحديثي كما يرده المصدر، دون تحسين أو اختصار. التنسيق للعرض فقط.",
            },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-line bg-white p-5 shadow-soft">
              <h3 className="font-display text-[14px] font-bold text-navy-900">{item.title}</h3>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="quran" className="mt-16 scroll-mt-24">
        <SectionHeading
          eyebrow="القرآن الكريم"
          title="النص والتلاوة"
          description="نفصل بين مصدر النص ومصدر الصوت، ولا نربط قارئاً بسورة إلا إذا أعلن المصدر توفرها."
        />
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
            <h3 className="flex items-center gap-2 font-display text-[14px] font-bold text-navy-900">
              <MenuBookIcon className="h-4 w-4 text-gold-600" />
              النص القرآني
            </h3>
            <ul className="mt-3 space-y-2 text-[11.5px] leading-relaxed text-muted">
              <li>• الرسم العثماني من quran.com API v4، مع أسماء السور وعدد الآيات.</li>
              <li>• تُعرض الآيات مرتبة برقمها، وأرقام الآيات داخل زخارف توضيحية.</li>
              <li>• اختلافات الضبط بين المصاحف المطبوعة واردة؛ العبرة بمصحف المدينة النبوية.</li>
              <li>• عند تعذّر المصدر نُظهر حالة خطأ ولا نعرض نصاً بديلاً غير موثّق.</li>
            </ul>
          </div>

          <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
            <h3 className="flex items-center gap-2 font-display text-[14px] font-bold text-navy-900">
              <HeartIcon className="h-4 w-4 text-gold-600" />
              التلاوات والروايات
            </h3>
            <ul className="mt-3 space-y-2 text-[11.5px] leading-relaxed text-muted">
              <li>• بيانات القرّاء والمصاحف والروايات من mp3quran.net API v3.</li>
              <li>• رابط الصوت مبني من خادم المصحف: <span className="font-mono text-[10px]">/001.mp3</span>.</li>
              <li>• لا تُضاف سورة لقارئ إلا إذا وردت في قائمة سور مصحفه.</li>
              <li>• تُحفظ قائمة التشغيل والمفضلة على جهازك فقط، مع استئناف موضع الاستماع.</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="hadith" className="mt-16 scroll-mt-24">
        <SectionHeading
          eyebrow="السنة النبوية"
          title="منهجية حديث اليوم"
          description={`البركة الحالية ${toArabicDigits(pool.total)} حديثاً من الكتب الستة، ولا يدخلها إلا صحيح أو حسن بدرجة موثّقة.`}
        />
        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-white shadow-soft">
          <ol className="divide-y divide-line/70">
            {[
              {
                title: "جمع النصوص",
                text: "نصوص الأحاديث وأسماء الأبواب من إصدار hadith-json المأخوذ من sunnah.com، للكتب: البخاري، مسلم، أبو داود، الترمذي، النسائي، ابن ماجه.",
              },
              {
                title: "مطابقة الدرجات",
                text: "تُطابَق نصوص الأحاديث مع درجات fawazahmed0/hadith-api بعد تطبيع النص العربي (إزالة التشكيل وتوحيد الحروف) لتقليل فشل المطابقة.",
              },
              {
                title: "تصفية الصحة",
                text: "في الصحيحين يُقبل الحديث لثبوت الكتاب. أما السنن فلا يُقبل إلا إذا كانت جميع درجاته الموثقة صحيحة أو حسنة؛ وأي حديث بدرجة ضعيفة يُستبعد.",
              },
              {
                title: "اختيار حتمي",
                text: "تُنتقى الأحاديث بتباعد منتظم ثابت من المتاح، ثم يُعرض حديث واحد لكل يوم بعدد الأيام منذ 2024-01-01. لا عشوائية ولا تحيّز.",
              },
              {
                title: "مراجعة القارئ",
                text: "يُعرض الكتاب والباب والرقم ودرجة الحديث ورابط sunnah.com ليتحقق القارئ بنفسه. بعض الأحاديث في الصحيحين بلا درجة منفصلة لأن الكتاب نفسه هو التوثيق.",
              },
            ].map((step, index) => (
              <li key={step.title} className="flex gap-4 p-5">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-500 text-[12px] font-bold text-navy-950">
                  {toArabicDigits(index + 1)}
                </span>
                <div>
                  <h3 className="font-display text-[13.5px] font-bold text-navy-900">{step.title}</h3>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="border-t border-line bg-cream/60 px-5 py-3 text-[10.5px] leading-relaxed text-muted">
            تنبيه: تغطية الدرجات في المصدر لا تشمل كل الأحاديث (خاصة الصحيحين)، وقد توجد اختلافات
            بين طبعات الكتب وأرقامها. لا يُقصد بهذه المنصة إصدار حكم شرعي، بل عرض ما وثّقه المصدر.
          </p>
        </div>
      </section>

      <section id="calendar" className="mt-16 scroll-mt-24">
        <SectionHeading
          eyebrow="التقويم والمواقيت"
          title="حساب فلكي مع إفصاح"
          description="التقويم الهجري والمواقيت تقديرية، نعرضها بوضوح ولا ندّعي أنها إعلان رسمي."
        />
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
            <h3 className="flex items-center gap-2 font-display text-[14px] font-bold text-navy-900">
              <MoonIcon className="h-4 w-4 text-gold-600" />
              التقويم الهجري
            </h3>
            <ul className="mt-3 space-y-2 text-[11.5px] leading-relaxed text-muted">
              <li>• تحويل محلي عبر Intl بتقويم <span className="font-mono text-[10px]">islamic-umalqura</span>، دون واجهة شبكية.</li>
              <li>• عرض اليوم الهجري والميلادي، مع مناسبات معروفة وتنبيه على اختلاف الرؤية.</li>
              <li>• إمكانية ضبط فارق ‎−١ / ٠ / +١ يوم لتوافق تقويم بلدك، ويُحفظ محلياً.</li>
              <li>• بداية الشهر شرعاً بالرؤية؛ الحساب هنا للاستعانة لا للثبوت.</li>
            </ul>
          </div>

          <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
            <h3 className="flex items-center gap-2 font-display text-[14px] font-bold text-navy-900">
              <ClockIcon className="h-4 w-4 text-gold-600" />
              مواقيت الصلاة
            </h3>
            <ul className="mt-3 space-y-2 text-[11.5px] leading-relaxed text-muted">
              <li>• {toArabicDigits(CITIES.length)} مدينة ليبية بإحداثيات صريحة، لا بالاسم فقط.</li>
              <li>• ٩ طرق حساب معروفة، ومذهب عصر (الجمهور/الحنفي)، وتوقيت Africa/Tripoli.</li>
              <li>• المواقيت من Aladhan API وتُخزَّن مؤقتاً ٦ ساعات لتخفيف الطلبات.</li>
              <li>• عند التعارض مع أذان المسجد المحلي فالعبرة بالأذان، والمواقيت للاستعانة.</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="live" className="mt-16 scroll-mt-24">
        <SectionHeading
          eyebrow="البث المباشر"
          title="مصدر رسمي فقط"
          description="نعرض البث من القنوات الرسمية للحرمين، ولا نستضيفه ولا نتحكم في جودته."
        />
        <div className="mt-6 rounded-xl border border-line bg-white p-5 shadow-soft">
          <ul className="space-y-2.5 text-[11.5px] leading-relaxed text-muted">
            <li className="flex items-start gap-2">
              <MosqueIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
              مكة المكرمة: قناة القرآن الكريم — هيئة الإذاعة والتلفزيون السعودية.
            </li>
            <li className="flex items-start gap-2">
              <MosqueIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
              المدينة المنورة: قناة السنة النبوية — هيئة الإذاعة والتلفزيون السعودية.
            </li>
            <li className="flex items-start gap-2">
              <GearIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
              يُحمَّل مشغّل يوتيوب فقط بعد ضغط المستخدم، ولا يعمل بثّان معاً؛ تشغيل بثّ يوقف الآخر
              فوراً.
            </li>
            <li className="flex items-start gap-2">
              <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
              نتحقق من حالة البث من الخادم، ولا يظهر مؤشر «مباشر» إلا بعد تأكيد يوتيوب أن البث نشط
              وقابل للتضمين؛ وإلا تظهر حالة عدم التوفر بوضوح.
            </li>
            <li className="flex items-start gap-2">
              <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
              قد تظهر إعلانات من يوتيوب أو ينقطع البث من المصدر؛ نوفّر رابط القناة الرسمية للمشاهدة
              المباشرة.
            </li>
          </ul>
        </div>
      </section>

      <section id="privacy" className="mt-16 scroll-mt-24">
        <SectionHeading eyebrow="الخصوصية والتقنية" title="بياناتك على جهازك" />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
            <h3 className="font-display text-[14px] font-bold text-navy-900">الخصوصية</h3>
            <ul className="mt-3 space-y-2 text-[11.5px] leading-relaxed text-muted">
              <li>• لا حسابات ولا تسجيل دخول ولا قاعدة بيانات.</li>
              <li>• لا تتبّع إعلاني ولا تحليلات طرف ثالث.</li>
              <li>• تُحفظ المفضلة وقوائم التشغيل وموضع الاستماع في localStorage على جهازك.</li>
              <li>• يمكنك مسح هذه البيانات من إعدادات المتصفح في أي وقت.</li>
            </ul>
          </div>
          <div className="rounded-xl border border-line bg-white p-5 shadow-soft">
            <h3 className="font-display text-[14px] font-bold text-navy-900">التقنية والتحديث</h3>
            <ul className="mt-3 space-y-2 text-[11.5px] leading-relaxed text-muted">
              <li>• Next.js App Router + TypeScript + Tailwind CSS، وخطوط IBM Plex Sans Arabic وTajawal وAref Ruqaa، وخطا DecoType Naskh Extensions للنص القرآني وNT Panorama Naskh للحديث مع Noto Naskh Arabic احتياطياً.</li>
              <li>• واجهات برمجية داخلية (BFF) لمواقيت الصلاة، مع تخزين مؤقت على الخادم.</li>
              <li>• تحديث بيانات المدن والآيات والأحاديث عبر أوامر: <span className="font-mono text-[10px]">npm run data:all</span>.</li>
              <li>• فحص المصادر عبر: <span className="font-mono text-[10px]">npm run verify:sources</span>.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <div className="relative overflow-hidden rounded-xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-gold-100/60 blur-2xl" aria-hidden />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="arch-sm flex h-12 w-12 shrink-0 items-center justify-center border border-gold-300/70 bg-gold-100/50 text-navy-900">
                <LayersIcon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-navy-900">
                  المصادر والمراجع بالتفصيل
                </h2>
                <p className="mt-1 max-w-xl text-[12px] leading-relaxed text-muted">
                  نصوص القرآن والتلاوات والأحاديث والمواقيت والبث، مع المراجع التقنية
                  والتراخيص ومنهجية التحقق — في صفحة مستقلة ومنظمة.
                </p>
              </div>
            </div>
            <Link
              href="/references"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-5 text-[12.5px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-navy-800 hover:shadow-card"
            >
              فتح صفحة المراجع
              <ChevronIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <Divider className="mt-14" />

      <section className="mt-8 rounded-xl border border-gold-200 bg-gold-100/40 p-6">
        <h2 className="font-display text-base font-bold text-navy-900">إخلاء مسؤولية</h2>
        <p className="mt-2 text-[12px] leading-relaxed text-navy-900/85">
          هذه منصة تقنية تعرض محتوى من مصادر معلنة، وليست جهة فتوى ولا إعلان رسمي للتقويم أو
          المواقيت أو بدايات الشهور. عند الاختلاف فالعبرة بالمصادر الرسمية في بلدك وبأذان مسجدك.
          نسأل الله أن ينفع بها، وأن يجعلها خالصة لوجهه الكريم.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/quran"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-navy-900 px-4 text-[12px] font-semibold text-white transition-colors hover:bg-navy-800"
          >
            ابدأ من المصحف
            <ChevronIcon className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/prayer-times"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line bg-white px-4 text-[12px] font-semibold text-navy-900 transition-colors hover:border-gold-400"
          >
            مواقيت الصلاة
          </Link>
        </div>
      </section>
    </div>
  );
}
