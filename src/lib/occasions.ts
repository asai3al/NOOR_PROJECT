import type { IslamicOccasion } from "@/lib/types";

/**
 * مناسبات هجرية معروفة. التواريخ تقديرية بحسب تقويم أم القرى،
 * وقد تختلف يوماً واحداً بين البلدان بحسب رؤية الهلال والإعلان الرسمي.
 */
export const ISLAMIC_OCCASIONS: IslamicOccasion[] = [
  {
    id: "hijri-new-year",
    month: 1,
    day: 1,
    title: "رأس السنة الهجرية",
    summary: "ذكرى هجرة النبي ﷺ من مكة إلى المدينة، وبداية العام الهجري.",
    type: "observance",
  },
  {
    id: "ashura",
    month: 1,
    day: 10,
    title: "يوم عاشوراء",
    summary: "يوم صامه النبي ﷺ وأمر بصيامه، ويُستحب صيام التاسع والعاشر.",
    type: "recommended",
  },
  {
    id: "mawlid",
    month: 3,
    day: 12,
    title: "المولد النبوي",
    summary: "ذكرى مولد النبي محمد ﷺ، ويختلف العلماء في حكم الاحتفال به.",
    type: "observance",
    note: "تاريخ ميلاد النبي ﷺ محل خلاف بين المؤرخين، وهذا التاريخ هو الأشهر عند الجمهور.",
  },
  {
    id: "isra-miraj",
    month: 7,
    day: 27,
    title: "الإسراء والمعراج",
    summary: "ذكرى رحلة النبي ﷺ من المسجد الحرام إلى المسجد الأقصى ثم إلى السماء.",
    type: "observance",
    note: "تحديد الليلة محل خلاف تاريخي، ولا يترتب على تعيينها عمل تعبدي خاص.",
  },
  {
    id: "ramadan-start",
    month: 9,
    day: 1,
    title: "بداية شهر رمضان",
    summary: "شهر الصيام والقرآن، تُفتح فيه أبواب الجنة وتُغلق أبواب النار.",
    type: "major",
  },
  {
    id: "laylat-al-qadr",
    month: 9,
    day: 27,
    title: "ليلة القدر (المرجّحة)",
    summary: "خير من ألف شهر، وهي في العشر الأواخر من رمضان وأرجى لياليها السابعة والعشرون.",
    type: "major",
    note: "ليست محصورة في هذه الليلة، بل تُلتمس في جميع العشر الأواخر، وأرجى ما تكون في الليالي الوترية.",
  },
  {
    id: "eid-fitr",
    month: 10,
    day: 1,
    title: "عيد الفطر المبارك",
    summary: "أول أيام شوال، يبدأ بصلاة العيد ويُسنّ فيه التكبير والفطر قبل الصلاة.",
    type: "major",
  },
  {
    id: "arafah",
    month: 12,
    day: 9,
    title: "يوم عرفة",
    summary: "أفضل أيام السنة، يقف فيه الحجاج بعرفة ويُستحب صيامه لغير الحاج.",
    type: "major",
  },
  {
    id: "eid-adha",
    month: 12,
    day: 10,
    title: "عيد الأضحى المبارك",
    summary: "يوم النحر، يبدأ بصلاة العيد والأضاحي، وتستمر أيام التشريق بعده.",
    type: "major",
  },
  {
    id: "tashreeq",
    month: 12,
    day: 11,
    title: "أيام التشريق",
    summary: "الحادي عشر والثاني عشر والثالث عشر من ذي الحجة، أيام أكل وشرب وذكر لله.",
    type: "observance",
  },
];

export function occasionsForMonth(month: number): IslamicOccasion[] {
  return ISLAMIC_OCCASIONS.filter((occasion) => occasion.month === month);
}

export function upcomingOccasions(
  today: { year: number; month: number; day: number },
  count = 3,
): Array<IslamicOccasion & { daysAway: number }> {
  const todaySerial = today.year * 12 * 31 + today.month * 31 + today.day;

  const candidates = ISLAMIC_OCCASIONS.map((occasion) => {
    let serial = today.year * 12 * 31 + occasion.month * 31 + occasion.day;
    if (serial < todaySerial) {
      serial = (today.year + 1) * 12 * 31 + occasion.month * 31 + occasion.day;
    }
    const daysAway = Math.max(0, serial - todaySerial);
    return { ...occasion, daysAway };
  });

  return candidates.sort((a, b) => a.daysAway - b.daysAway).slice(0, count);
}

/** أعمال مستحبة ثابتة في السنة، تُعرض كتذكير لا كأحكام ملزمة. */
export const WEEKLY_REMINDERS = [
  { title: "صيام الاثنين والخميس", detail: "من السنن المؤكدة إذا لم يشق على المسلم." },
  { title: "الأيام البيض (١٣–١٥)", detail: "يُستحب صيامها من كل شهر هجري." },
  { title: "قراءة سورة الكهف", detail: "تُستحب يوم الجمعة، مع الإكثار من الصلاة على النبي ﷺ." },
  { title: "قيام الليل", detail: "أفضل الصلاة بعد الفريضة، ولو بركعتين خفيفتين." },
];
