export const CONTRIBUTION_STORAGE_KEY = "nur.contribution.v1";

export const CONTRIBUTION_ROLES = [
  {
    id: "content-review",
    label: "مراجعة المحتوى الشرعي",
    summary: "تدقيق نصوص القرآن والأحاديث والمناسبات وضبط الإسناد إلى المصدر.",
  },
  {
    id: "engineering",
    label: "تطوير المنصة",
    summary: "واجهات Next.js، الأداء، الإتاحة، وتحسين تجربة الاستخدام.",
  },
  {
    id: "design",
    label: "التصميم وتجربة المستخدم",
    summary: "تناسق الواجهات، التدفقات، الهوية البصرية، والتفاصيل الدقيقة.",
  },
  {
    id: "sources",
    label: "تدقيق المصادر والبيانات",
    summary: "مطابقة درجات الأحاديث، التحقق من الروابط، ومراجعة بيانات المدن والمواقيت.",
  },
  {
    id: "outreach",
    label: "المحتوى والنشر",
    summary: "كتابة تعريفية، مواد مختصرة، ومشاركة المنصة مع من يحتاجها.",
  },
] as const;

export type ContributionRoleId = (typeof CONTRIBUTION_ROLES)[number]["id"];

export interface ContributionValues {
  name: string;
  email: string;
  role: ContributionRoleId | "";
  link: string;
  message: string;
  consent: boolean;
}

export const EMPTY_CONTRIBUTION: ContributionValues = {
  name: "",
  email: "",
  role: "",
  link: "",
  message: "",
  consent: false,
};

export type ContributionErrors = Partial<
  Record<"name" | "email" | "role" | "message" | "consent", string>
>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContribution(values: ContributionValues): ContributionErrors {
  const errors: ContributionErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "اكتب اسماً من حرفين على الأقل.";
  }

  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "أدخل بريداً إلكترونياً صحيحاً.";
  }

  if (!CONTRIBUTION_ROLES.some((role) => role.id === values.role)) {
    errors.role = "اختر المسار الأنسب لك.";
  }

  if (values.message.trim().length < 20) {
    errors.message = "اكتب نبذة من ٢٠ حرفاً على الأقل عن خبرتك أو ما تودّ المساهمة به.";
  }

  if (!values.consent) {
    errors.consent = "نحتاج موافقتك على حفظ الطلب للمتابعة.";
  }

  return errors;
}

export interface SavedContribution {
  id: string;
  savedAt: string;
  values: ContributionValues;
}

/**
 * نقطة الربط المستقبلية بالخادم:
 * استبدل جسم الدالة بطلب `fetch("/api/contribute", { method: "POST", ... })`
 * مع إبقاء نفس التوقيع، وستعمل الواجهة دون تغيير.
 */
export async function submitContribution(
  values: ContributionValues,
): Promise<SavedContribution> {
  await new Promise((resolve) => window.setTimeout(resolve, 700));

  const saved: SavedContribution = {
    id: `nur-${Date.now().toString(36)}`,
    savedAt: new Date().toISOString(),
    values,
  };

  try {
    window.localStorage.setItem(CONTRIBUTION_STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // التخزين المحلي قد يكون معطلاً؛ لا نُفشل التجربة بسبب ذلك.
  }

  return saved;
}

/**
 * يقرأ الطلب المحفوظ محلياً (إن وُجد) ليعرضه عند العودة إلى الصفحة.
 * لا يرمي استثناءً أبداً؛ أي محتوى غير صالح يُعامل كعدم وجود طلب.
 */
export function readSavedContribution(): SavedContribution | null {
  try {
    const raw = window.localStorage.getItem(CONTRIBUTION_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<SavedContribution> | null;
    if (!parsed || typeof parsed !== "object" || !parsed.values) return null;

    const values = parsed.values as Partial<ContributionValues>;
    if (typeof values.name !== "string" || typeof values.email !== "string") return null;

    const role = CONTRIBUTION_ROLES.some((item) => item.id === values.role)
      ? (values.role as ContributionRoleId)
      : "";

    return {
      id: typeof parsed.id === "string" && parsed.id ? parsed.id : "nur-saved",
      savedAt:
        typeof parsed.savedAt === "string" && parsed.savedAt
          ? parsed.savedAt
          : new Date().toISOString(),
      values: {
        name: values.name,
        email: values.email,
        role,
        link: typeof values.link === "string" ? values.link : "",
        message: typeof values.message === "string" ? values.message : "",
        consent: Boolean(values.consent),
      },
    };
  } catch {
    return null;
  }
}

/**
 * يمسح الطلب المحفوظ محلياً. لا يرمي استثناءً إذا كان التخزين معطلاً.
 */
export function clearSavedContribution(): void {
  try {
    window.localStorage.removeItem(CONTRIBUTION_STORAGE_KEY);
  } catch {
    // التخزين المحلي قد يكون معطلاً؛ لا شيء لمسحه عندئذ.
  }
}

export function buildContributionSummary(saved: SavedContribution): string {
  const role =
    CONTRIBUTION_ROLES.find((item) => item.id === saved.values.role)?.label ?? "غير محدد";

  return [
    "طلب انضمام إلى منصة نور",
    `الاسم: ${saved.values.name}`,
    `البريد: ${saved.values.email}`,
    `المسار: ${role}`,
    saved.values.link ? `رابط/معرف: ${saved.values.link}` : "",
    "",
    saved.values.message,
  ]
    .filter(Boolean)
    .join("\n");
}
