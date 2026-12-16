import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { StarOrnament } from "@/components/ui/ornament";
import { ClockIcon, MenuBookIcon } from "@/components/ui/icons";

export default function NotFound() {
  return (
    <div className="page-container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <StarOrnament className="h-16 w-16 text-gold-400" />
      <p className="mt-6 font-display text-6xl font-extrabold text-navy-900">٤٠٤</p>
      <h1 className="mt-3 font-display text-2xl font-bold text-navy-900">
        الصفحة التي تبحث عنها غير موجودة
      </h1>
      <p className="mt-3 max-w-md text-[13px] leading-relaxed text-muted">
        قد يكون الرابط قديماً أو مكتوباً بشكل غير صحيح. يمكنك العودة إلى الرئيسية أو تصفّح المصحف.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/" variant="primary" size="md">
          <MenuBookIcon className="h-4 w-4" />
          الصفحة الرئيسية
        </ButtonLink>
        <ButtonLink href="/quran" variant="outline" size="md">
          <ClockIcon className="h-4 w-4" />
          تصفّح القرآن
        </ButtonLink>
      </div>
      <Link href="/prayer-times" className="mt-6 text-[12px] font-semibold text-gold-700 hover:text-gold-600">
        أو اطّلع على مواقيت الصلاة اليوم
      </Link>
    </div>
  );
}
