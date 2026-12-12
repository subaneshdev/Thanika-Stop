"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";

export function ForgetDevice() {
  const t = useTranslations("my");
  const router = useRouter();
  return (
    <div className="space-y-1">
      <Button
        variant="outline"
        onClick={async () => {
          await createClient().auth.signOut();
          router.refresh();
        }}
      >
        <LogOut aria-hidden />
        {t("forget")}
      </Button>
      <p className="text-sm text-muted-foreground">{t("forgetHint")}</p>
    </div>
  );
}
