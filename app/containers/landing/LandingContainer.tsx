import { LandingPage } from "@/components/landing/LandingPage";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { useLocale } from "@/hooks/useLocale";

export function LandingContainer() {
  const { locale, setLocale } = useLocale();

  return (
    <div className="relative">
      <div className="absolute right-5 top-5 z-10 rounded-full bg-white/75 p-1 shadow-sm backdrop-blur sm:right-8 sm:top-8">
        <LocaleSwitcher locale={locale} onLocaleChange={setLocale} />
      </div>
      <LandingPage locale={locale} />
    </div>
  );
}
