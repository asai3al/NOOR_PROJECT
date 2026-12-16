import type { Metadata } from "next";
import Link from "next/link";
import { LiveStreams } from "@/components/live/live-streams";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { LIVE_STREAMS } from "@/lib/live-streams";
import {
  BellIcon,
  ChevronIcon,
  ExternalIcon,
  MosqueIcon,
  PinIcon,
  RefreshIcon,
} from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "البث المباشر للحرمين",
  description:
    "شاهد البث المباشر من المسجد الحرام بمكة المكرمة والمسجد النبوي بالمدينة المنورة عبر القنوات الرسمية، مع التحقق من حالة البث ومشغّل لا يبدأ تلقائياً.",
  alternates: { canonical: "/live" },
};

const TIPS = [
  {
    title: "لا تشغيل تلقائي",
    text: "لا يُحمَّل مشغّل يوتيوب ولا يبدأ التشغيل إلا بعد ضغطك على زر التشغيل، توفيراً للبيانات ومنعاً للتشغيل المفاجئ.",
  },
  {
    title: "مؤشر «مباشر» موثوق",
    text: "يتحقق الخادم من القنوات الرسمية دورياً. لا يظهر مؤشر «مباشر الآن» إلا بعد تأكيد يوتيوب أن البث نشط وقابل للتضمين؛ وإلا تظهر حالة عدم التوفر بوضوح.",
  },
  {
    title: "بث واحد في الوقت نفسه",
    text: "عند تشغيل بث مسجد ثم الانتقال إلى الآخر يُوقف المشغّل السابق فوراً، فلا يعمل البثان معاً أبداً.",
  },
  {
    title: "المصدر خارجي",
    text: "البث من قنوات يوتيوب الرسمية. قد يظهر إعلان قبل البث أو أثناءه، وقد ينقطع مؤقتاً من المصدر دون تدخل من المنصة.",
  },
  {
    title: "الأذان والتوقيت",
    text: "توقيت البث يتبع توقيت مكة أو المدينة (UTC+3)، ويختلف عن توقيت ليبيا. راجع صفحة المواقيت لمدينتك.",
  },
  {
    title: "بديل عند الانقطاع",
    text: "استخدم زر «القناة الرسمية على يوتيوب» لفتح المصدر مباشرة، أو اضغط «إعادة الفحص»، أو جرّب البث الآخر.",
  },
];

export default function LivePage() {
  return (
    <div className="page-container py-10 sm:py-14">
      <nav aria-label="مسار التصفح" className="mb-6 flex items-center gap-1.5 text-[11px] text-muted">
        <Link href="/" className="transition-colors hover:text-navy-900">
          الرئيسية
        </Link>
        <ChevronIcon className="h-3 w-3" />
        <span className="text-navy-900">البث المباشر</span>
      </nav>

      <div className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <Badge tone="gold">
            <MosqueIcon className="h-3.5 w-3.5" />
            قنوات رسمية
          </Badge>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-navy-900 sm:text-[40px]">
            البث المباشر للحرمين الشريفين
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-muted sm:text-[15px]">
            بثّان رسميان من المسجد الحرام والمسجد النبوي عبر قناة القرآن الكريم وقناة السنة النبوية
            التابعتين لهيئة الإذاعة والتلفزيون السعودية. نتحقق من حالة البث الفعلية قبل عرض مؤشر
            «مباشر»، والمشغّل لا يعمل تلقائياً — اضغط للتشغيل عند الحاجة.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3.5 py-2.5 text-[11px] text-muted shadow-soft">
          <RefreshIcon className="h-3.5 w-3.5 text-gold-600" />
          تحقق تلقائي من حالة البث
        </span>
      </div>

      <LiveStreams className="mt-8" />

      <section className="mt-14">
        <SectionHeading
          eyebrow="قبل المشاهدة"
          title="تنبيهات ونصائح"
          description="البث يُعرض عبر يوتيوب، وقد تتأثر الجودة بسرعة الإنترنت. هذه ملاحظات مهمة لاستخدام مريح."
        />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TIPS.map((item) => (
            <div key={item.title} className="rounded-xl border border-line bg-white p-5 shadow-soft">
              <h3 className="flex items-center gap-2 font-display text-[13.5px] font-bold text-navy-900">
                <BellIcon className="h-4 w-4 text-gold-600" />
                {item.title}
              </h3>
              <p className="mt-2 text-[11.5px] leading-relaxed text-muted">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-xl border border-line bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-navy-900">القنوات الرسمية</h2>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
              يمكنك متابعة البث من صفحات القنوات مباشرة، والتأكد من هوية المصدر.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {LIVE_STREAMS.map((stream) => (
              <a
                key={stream.id}
                href={stream.source.url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 text-[11.5px] font-semibold text-navy-900 transition-colors hover:border-gold-400"
              >
                {stream.channelName}
                <ExternalIcon className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <p className="mt-8 flex items-start gap-2 rounded-lg border border-line bg-white/70 p-3 text-[10.5px] leading-relaxed text-muted">
        <PinIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
        منصة نور لا تستضيف البث ولا تملكه، وتعرضه من المصدر الرسمي فقط. لا نتحكم في جودة البث أو
        الإعلانات التي قد تظهر من يوتيوب، وقد يظهر البث غير متاح عندما لا تبث القناة الرسمية لحظياً.
      </p>
    </div>
  );
}
