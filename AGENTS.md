# AGENTS.md

دليل سريع لمن يعمل على مستودع **نور** (Next.js 16 · React 19 · Tailwind v4 · TypeScript).

## قواعد أساسية

- المنصة عربية RTL بالكامل. أي واجهة جديدة تبدأ من اليمين، وتستخدم `ps-*`/`pe-*` و`ms-*`/`me-*` بدل `pl-*`/`pr-*`.
- لا تُضاف نصوص دينية أو مواقيت أو أحكام من عندك. كل محتوى ديني يأتي من مصدر معلن في `src/lib/sources.ts` أو من بيانات `src/data` المولّدة.
- عند فشل مصدر خارجي تُعرض حالة خطأ واضحة؛ لا تُستخدم نصوص بديلة غير موثّقة.
- لا حسابات ولا قاعدة بيانات. الحالة المحلية فقط في `localStorage` بمفاتيح `nur.*`.
- صفحة `/contribute` واجهية فقط في هذه المرحلة. نقطة الربط المستقبلية هي `submitContribution` في `src/lib/contribute.ts`؛ حافظ على توقيعها عند إضافة خادم.

## الأوامر

```bash
npm run dev            # تطوير
npm run typecheck      # TypeScript
npm test               # Vitest
npm run build          # بناء إنتاج
npm start              # تشغيل البناء
npm run verify:sources # فحص المصادر (يحتاج شبكة)
```

## خريطة سريعة

- `src/app` — المسارات: `/`, `/quran`, `/quran/surah/[id]`, `/quran/[reciterId]`, `/reciters`, `/calendar`, `/prayer-times`, `/live`, `/about`, `/references`, `/contribute`.
- `src/app/api` — BFF: `/api/health`, `/api/prayer-times`, `/api/surah-audio`.
- `src/components/ui` — نظام الواجهة: `button`, `badge`, `select`, `logo`, `icons`, `section-heading`, `ornament`.
- `src/lib/providers` — تكامل المصادر الخارجية (quran، hadith، prayer، surah-audio).
- `src/lib/config.ts` — هوية الموقع والتنقل والبث.
- `src/lib/sources.ts` — مصادر المحتوى والمراجع التقنية (مصدر صفحة `/references`).
- `src/lib/contribute.ts` — أدوار المساهمة، التحقق، والحفظ المحلي.
- `src/data` — JSON مولّد ومضمّن (مدن، آيات، أحاديث).

## اصطلاحات الواجهة

- استخدم `cn` من `src/lib/utils.ts` (مدموج بـ `tailwind-merge`) لدمج الأصناف؛ لا تجمع الأصناف يدوياً.
- لا تستخدم `<select>` الأصلية للفلاتر أو النماذج؛ استخدم `Select` من `src/components/ui/select.tsx` (بحث، مجموعات، لوحة مفاتيح، ARIA).
- الهوية: الشعار من `Logo`/`LogoMark`، وخط الاسم `font-brand` (Aref Ruqaa). لا تعِد رسم الشعار في الصفحات.
- الألوان والمسافات من رموز `globals.css` (`navy-*`, `gold-*`, `cream`, `line`, `muted`). لا تُدخل ألواناً خارج النظام.
- الحركة محترمة لـ `prefers-reduced-motion`، ولا تُشغّل وسائط تلقائياً.

## قبل إنهاء أي تغيير

1. `npm run typecheck`
2. `npm test`
3. `npm run build`
4. فحص المسار المتأثر في 390px و1440px (لا تمرير أفقي).
5. تأكد من عدم كسر التنقل أو المشغّل أو النماذج، ومن بقاء التركيز المرئي ولوحة المفاتيح سليمة.
6. إن غيّرت مصدراً أو ادعاءً في المحتوى، حدّث `/references` و`SOURCES_LAST_VERIFIED` ثم شغّل `npm run verify:sources`.

## التوثيق

- `docs/architecture.md` — البنية وتدفق البيانات وحدود الخادم.
- `docs/testing.md` — طبقات الاختبار وفحص الجودة اليدوي.
- `docs/design-system.md` — الرموز، الخطوط، المكوّنات، RTL والإتاحة.
