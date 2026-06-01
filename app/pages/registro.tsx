import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { OwnerRegisterContainer } from "@/containers/auth/OwnerRegisterContainer";
import { useLocale } from "@/hooks/useLocale";

export default function RegistroPage() {
  const { locale, setLocale } = useLocale();

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50">
      <div className="absolute right-5 top-5 z-10 rounded-full bg-white/80 p-1 shadow-sm backdrop-blur sm:right-8 sm:top-8">
        <LocaleSwitcher locale={locale} onLocaleChange={setLocale} />
      </div>
      <OwnerRegisterContainer locale={locale} />
    </main>
  );
}
