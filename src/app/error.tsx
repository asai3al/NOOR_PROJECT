"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("خطأ في الصفحة:", error);
  }, [error]);

  return (
    <div className="page-container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-700 ring-1 ring-amber-200">
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M12 8v5" strokeLinecap="round" />
          <circle cx="12" cy="16.5" r="1" fill="currentColor" stroke="none" />
          <path d="M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20.2h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" strokeLinejoin="round" />
        </svg>
      </div>
      <h1 className="mt-5 font-display text-2xl font-bold text-navy-900">حدث خطأ غير متوقع</h1>
      <p className="mt-3 max-w-md text-[13px] leading-relaxed text-muted">
        نعتذر عن ذلك. يمكنك إعادة المحاولة الآن، وإذا استمر الخطأ فتحقّق من اتصالك بالإنترنت أو عد
        لاحقاً.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={reset} variant="primary" size="md">
          إعادة المحاولة
        </Button>
        <Button
          type="button"
          onClick={() => {
            window.location.href = "/";
          }}
          variant="outline"
          size="md"
        >
          الصفحة الرئيسية
        </Button>
      </div>
      {error.digest ? (
        <p className="mt-5 font-mono text-[10px] text-muted">رمز الخطأ: {error.digest}</p>
      ) : null}
    </div>
  );
}
