import { describe, expect, it } from "vitest";
import {
  addDays,
  formatHijri,
  hijriMonthLength,
  hijriMonthMatrix,
  hijriToIso,
  toHijri,
} from "@/lib/dates";
import { formatPrayerTime } from "@/lib/format";

describe("التقويم الهجري", () => {
  it("يحوّل 12 ديسمبر 2026 إلى 3 رجب 1448", () => {
    const hijri = toHijri("2026-12-12");
    expect(hijri.year).toBe(1448);
    expect(hijri.month).toBe(7);
    expect(hijri.day).toBe(3);
    expect(hijri.monthName).toBe("رجب");
  });

  it("يعيد التحويل من الهجري إلى الميلادي", () => {
    expect(hijriToIso(1448, 7, 3)).toBe("2026-12-12");
    expect(hijriToIso(1447, 9, 1)).toBe("2026-02-18");
  });

  it("ينتج شهراً كاملاً من مضاعفات الأسبوع", () => {
    const matrix = hijriMonthMatrix(1448, 7);
    expect(matrix.cells.length % 7).toBe(0);
    expect(matrix.cells.filter((cell) => cell.inMonth)).toHaveLength(matrix.length);
    expect([29, 30]).toContain(hijriMonthLength(1448, 7));
    expect(matrix.cells[matrix.leading]?.hijriDay).toBe(1);
  });

  it("يضيف الأيام عبر حدود الشهر والسنة", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
  });

  it("ينسّق التاريخ الهجري بالعربية", () => {
    expect(formatHijri(toHijri("2026-12-12"))).toBe("3 رجب 1448 هـ");
  });
});

describe("تنسيق المواقيت", () => {
  it("يحوّل 24 ساعة إلى 12 ساعة بأرقام عربية", () => {
    expect(formatPrayerTime("06:32")).toBe("٠٦:٣٢ ص");
    expect(formatPrayerTime("13:01")).toBe("٠١:٠١ م");
    expect(formatPrayerTime("00:05")).toBe("١٢:٠٥ ص");
    expect(formatPrayerTime("12:00")).toBe("١٢:٠٠ م");
  });
});
