"use client";

import { ErrorState } from "@/components/dara";
import { Button } from "@/components/ui/button";

export default function AppError({
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <ErrorState
        title="مشکلی در نمایش این صفحه پیش آمد"
        description="لطفاً دوباره تلاش کنید. اگر مشکل ادامه داشت، کمی بعد بازگردید."
        action={
          <Button onClick={() => retry()} type="button">
            تلاش مجدد
          </Button>
        }
      />
    </div>
  );
}
