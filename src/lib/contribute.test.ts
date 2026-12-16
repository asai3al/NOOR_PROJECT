import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CONTRIBUTION_ROLES,
  CONTRIBUTION_STORAGE_KEY,
  EMPTY_CONTRIBUTION,
  buildContributionSummary,
  clearSavedContribution,
  readSavedContribution,
  validateContribution,
  type ContributionValues,
} from "@/lib/contribute";

const VALID: ContributionValues = {
  name: "سارة العبيدي",
  email: "sara@example.com",
  role: "design",
  link: "",
  message: "مصممة واجهات عربية بخبرة خمس سنوات، أرغب بتحسين تناسق الصفحات.",
  consent: true,
};

describe("التحقق من طلب الانضمام", () => {
  it("يقبل طلباً مكتملاً", () => {
    expect(validateContribution(VALID)).toEqual({});
  });

  it("يرفض كل الحقول الفارغة مع رسالة لكل حقل", () => {
    const errors = validateContribution(EMPTY_CONTRIBUTION);
    expect(Object.keys(errors).sort()).toEqual(
      ["consent", "email", "message", "name", "role"].sort(),
    );
  });

  it("يرفض البريد غير الصحيح والاسم القصير", () => {
    const errors = validateContribution({
      ...VALID,
      name: "س",
      email: "sara@example",
    });
    expect(errors.name).toBeTruthy();
    expect(errors.email).toBeTruthy();
  });

  it("يرفض المسار غير المعروف", () => {
    const errors = validateContribution({
      ...VALID,
      role: "غير-موجود" as ContributionValues["role"],
    });
    expect(errors.role).toBeTruthy();
  });

  it("يقبل كل مسار معلن في المنصة", () => {
    for (const role of CONTRIBUTION_ROLES) {
      expect(validateContribution({ ...VALID, role: role.id })).toEqual({});
    }
  });

  it("يشترط موافقة صريحة على الحفظ المحلي", () => {
    expect(validateContribution({ ...VALID, consent: false }).consent).toBeTruthy();
  });
});

describe("ملخص الطلب", () => {
  it("يضم الاسم والبريد واسم المسار بالعربية", () => {
    const summary = buildContributionSummary({
      id: "nur-test",
      savedAt: "2026-12-12T00:00:00.000Z",
      values: VALID,
    });
    expect(summary).toContain("سارة العبيدي");
    expect(summary).toContain("sara@example.com");
    expect(summary).toContain("التصميم وتجربة المستخدم");
    expect(summary).not.toContain("رابط/معرف");
  });

  it("يضيف الرابط عندما يُذكر", () => {
    const summary = buildContributionSummary({
      id: "nur-test",
      savedAt: "2026-12-12T00:00:00.000Z",
      values: { ...VALID, link: "https://github.com/sara" },
    });
    expect(summary).toContain("https://github.com/sara");
  });
});

describe("الطلب المحفوظ محلياً", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function stubStorage(raw: string | null) {
    const store = new Map<string, string>();
    if (raw !== null) store.set(CONTRIBUTION_STORAGE_KEY, raw);
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
        removeItem: (key: string) => store.delete(key),
      },
    });
    return store;
  }

  it("يستعيد طلباً صالحاً ويطبّع قيمه", () => {
    stubStorage(
      JSON.stringify({
        id: "nur-1",
        savedAt: "2026-12-12T01:23:53.329Z",
        values: { ...VALID, role: "غير-معروف" },
      }),
    );
    const restored = readSavedContribution();
    expect(restored?.values.name).toBe(VALID.name);
    expect(restored?.values.role).toBe("");
    expect(restored?.values.consent).toBe(true);
  });

  it("يتجاهل JSON التالف أو غياب التخزين", () => {
    stubStorage("{not json");
    expect(readSavedContribution()).toBeNull();
    stubStorage(null);
    expect(readSavedContribution()).toBeNull();
  });

  it("يمسح المفتاح دون رمي استثناء", () => {
    const store = stubStorage("{}");
    clearSavedContribution();
    expect(store.has(CONTRIBUTION_STORAGE_KEY)).toBe(false);
  });
});
