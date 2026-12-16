"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { CheckIcon, InfoIcon, CopyIcon } from "@/components/ui/icons";
import { cn, toArabicDigits } from "@/lib/utils";
import { cityTodayIso, formatGregorian } from "@/lib/dates";
import {
  CONTRIBUTION_ROLES,
  EMPTY_CONTRIBUTION,
  buildContributionSummary,
  clearSavedContribution,
  readSavedContribution,
  submitContribution,
  validateContribution,
  type ContributionErrors,
  type ContributionValues,
  type SavedContribution,
} from "@/lib/contribute";

function Field({
  id,
  label,
  hint,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-center gap-1 text-[11.5px] font-semibold text-navy-900">
        {label}
        <span aria-hidden className="text-gold-700">
          *
        </span>
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[10.5px] text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-[10.5px] font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputClass = (hasError: boolean) =>
  cn(
    "h-11 w-full rounded-lg border bg-cream/50 px-3.5 text-[13px] text-navy-900 placeholder:text-muted/60 transition-colors focus:outline-none",
    hasError
      ? "border-red-300 focus:border-red-400 focus:bg-white"
      : "border-line focus:border-gold-400 focus:bg-white",
  );

export function ContributionForm() {
  const [values, setValues] = useState<ContributionValues>(EMPTY_CONTRIBUTION);
  const [errors, setErrors] = useState<ContributionErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting">("idle");
  const [saved, setSaved] = useState<SavedContribution | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [cleared, setCleared] = useState(false);

  // استعادة الطلب المحفوظ عند العودة إلى الصفحة، حتى لا يبدو أن الحفظ ضاع.
  useEffect(() => {
    const stored = readSavedContribution();
    if (stored) {
      setSaved(stored);
      setValues(stored.values);
    }
  }, []);

  function update<K extends keyof ContributionValues>(key: K, value: ContributionValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    if (cleared) setCleared(false);
    setErrors((current) => {
      if (!current[key as keyof ContributionErrors]) return current;
      const next = { ...current };
      delete next[key as keyof ContributionErrors];
      return next;
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateContribution(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const first = ["name", "email", "role", "message", "consent"].find(
        (key) => nextErrors[key as keyof ContributionErrors],
      );
      if (first === "role") document.getElementById("contribution-role")?.focus();
      else if (first) document.getElementById(first === "consent" ? "contribution-consent" : `contribution-${first}`)?.focus();
      return;
    }

    setStatus("submitting");
    try {
      const result = await submitContribution(values);
      setSaved(result);
      setCleared(false);
      setStatus("idle");
    } catch {
      setStatus("idle");
      setErrors({ message: "تعذّر حفظ الطلب محلياً. تحقق من إعدادات المتصفح وحاول مجدداً." });
    }
  }

  async function copySummary() {
    if (!saved) return;
    const summary = buildContributionSummary(saved);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const area = document.createElement("textarea");
      area.value = summary;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  }

  function removeSaved() {
    clearSavedContribution();
    setSaved(null);
    setValues(EMPTY_CONTRIBUTION);
    setErrors({});
    setCopied(false);
    setConfirmingClear(false);
    setCleared(true);
  }

  if (saved) {
    const role = CONTRIBUTION_ROLES.find((item) => item.id === saved.values.role)?.label;
    const savedDate = new Date(saved.savedAt);
    const savedOn = Number.isNaN(savedDate.getTime())
      ? ""
      : toArabicDigits(formatGregorian(cityTodayIso(savedDate)));
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-6 sm:p-8">
        <div role="status">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckIcon className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-xl font-bold text-navy-900">
            طلبك جاهز ومحفوظ على جهازك
          </h3>
          <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-navy-900/70">
            شكراً {saved.values.name}. حفظنا طلب الانضمام إلى مسار «{role}» محلياً. هذه
            المرحلة واجهية فقط، وسيُفعَّل الإرسال المباشر عند ربط النموذج بالخادم. يمكنك
            الآن نسخ ملخص الطلب للاحتفاظ به، أو مسحه من جهازك في أي وقت.
          </p>
        </div>

        <dl className="mt-5 grid gap-2 rounded-lg border border-emerald-200/70 bg-white/70 p-4 text-[11.5px] sm:grid-cols-2">
          <div>
            <dt className="text-muted">البريد</dt>
            <dd className="mt-0.5 font-medium text-navy-900">{saved.values.email}</dd>
          </div>
          <div>
            <dt className="text-muted">المسار</dt>
            <dd className="mt-0.5 font-medium text-navy-900">{role}</dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Button type="button" variant="primary" size="sm" onClick={copySummary}>
            {copied ? <CheckIcon className="h-3.5 w-3.5" /> : <CopyIcon className="h-3.5 w-3.5" />}
            {copied ? "تم النسخ" : "نسخ ملخص الطلب"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setConfirmingClear(false);
              setSaved(null);
            }}
          >
            تعديل الطلب
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-emerald-200/70 pt-3.5 text-[11px] text-navy-900/60">
          <span>{savedOn ? `محفوظ بتاريخ ${savedOn}` : "محفوظ على هذا الجهاز"}</span>
          <span aria-hidden>·</span>
          {confirmingClear ? (
            <>
              <button
                type="button"
                onClick={removeSaved}
                className="font-semibold text-red-700 underline-offset-4 hover:underline"
              >
                نعم، امسح الطلب من الجهاز
              </button>
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                className="underline-offset-4 hover:text-navy-900 hover:underline"
              >
                إلغاء
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="underline-offset-4 hover:text-navy-900 hover:underline"
            >
              مسح الطلب من الجهاز
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-4">
      {cleared ? (
        <p
          role="status"
          className="rounded-lg border border-line bg-cream/70 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-muted"
        >
          مسحنا الطلب المحفوظ من هذا الجهاز. يمكنك تعبئة نموذج جديد في أي وقت.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="contribution-name" label="الاسم" error={errors.name}>
          <input
            id="contribution-name"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            autoComplete="name"
            placeholder="اسمك أو اسمك المستعار"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contribution-name-error" : undefined}
            className={inputClass(Boolean(errors.name))}
          />
        </Field>

        <Field id="contribution-email" label="البريد الإلكتروني" error={errors.email}>
          <input
            id="contribution-email"
            type="email"
            dir="ltr"
            value={values.email}
            onChange={(event) => update("email", event.target.value)}
            autoComplete="email"
            placeholder="name@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contribution-email-error" : undefined}
            className={cn(inputClass(Boolean(errors.email)), "text-start")}
          />
        </Field>
      </div>

      <Field id="contribution-role" label="المسار الأنسب" error={errors.role}>
        <Select
          id="contribution-role"
          ariaLabel="المسار الأنسب للمساهمة"
          value={values.role}
          onChange={(value) =>
            update("role", value as ContributionValues["role"])
          }
          placeholder="اختر مسار المساهمة…"
          options={CONTRIBUTION_ROLES.map((role) => ({
            value: role.id,
            label: role.label,
            hint: role.summary,
          }))}
          invalid={Boolean(errors.role)}
          describedBy={errors.role ? "contribution-role-error" : undefined}
        />
      </Field>

      <Field
        id="contribution-link"
        label="رابط أعمال أو معرف"
        hint="اختياري: رابط GitHub أو LinkedIn أو حسابك، يساعدنا في التعرف على خبرتك."
      >
        <input
          id="contribution-link"
          dir="ltr"
          value={values.link}
          onChange={(event) => update("link", event.target.value)}
          placeholder="https://…"
          className={cn(inputClass(false), "text-start")}
        />
      </Field>

      <Field id="contribution-message" label="نبذة عن مساهمتك" error={errors.message}>
        <textarea
          id="contribution-message"
          rows={5}
          value={values.message}
          onChange={(event) => update("message", event.target.value)}
          placeholder="عرّفنا بخبرتك، والوقت الذي يمكنك تخصيصه، وما تحب أن تعمل عليه في نور…"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contribution-message-error" : undefined}
          className={cn(
            "min-h-32 w-full resize-y rounded-lg border bg-cream/50 px-3.5 py-3 text-[13px] leading-relaxed text-navy-900 placeholder:text-muted/60 transition-colors focus:outline-none",
            errors.message
              ? "border-red-300 focus:border-red-400 focus:bg-white"
              : "border-line focus:border-gold-400 focus:bg-white",
          )}
        />
      </Field>

      <div>
        <label className="flex items-start gap-2.5 rounded-lg border border-line bg-cream/40 p-3.5 text-[11.5px] leading-relaxed text-navy-900/80">
          <input
            id="contribution-consent"
            type="checkbox"
            checked={values.consent}
            onChange={(event) => update("consent", event.target.checked)}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "contribution-consent-error" : undefined}
            className="mt-0.5 h-4 w-4 shrink-0 accent-gold-600"
          />
          <span>
            أوافق على حفظ بيانات الطلب لمتابعة المساهمة. لا تُرسَل البيانات إلى أي جهة
            خارجية في هذه المرحلة.
          </span>
        </label>
        {errors.consent ? (
          <p id="contribution-consent-error" className="mt-1.5 text-[10.5px] font-medium text-red-700">
            {errors.consent}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-muted">
          <InfoIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-700" />
          نموذج واجهي في هذه المرحلة: يُحفظ الطلب على جهازك فقط، وجاهز للربط بالخادم لاحقاً.
        </p>
        <Button type="submit" size="md" disabled={status === "submitting"} className="shrink-0">
          {status === "submitting" ? (
            <>
              <span
                aria-hidden
                className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white"
              />
              جارٍ الحفظ…
            </>
          ) : (
            <>
              أرسل طلب الانضمام
              <ChevronSubmit />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

function ChevronSubmit() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M14 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
