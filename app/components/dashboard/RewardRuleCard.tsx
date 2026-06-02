import type { Locale } from "@/lib/i18n";

type RewardRuleCardProps = {
  locale: Locale;
  primaryColor: string;
  requiredStamps: number;
  rewardText: string;
};

export function RewardRuleCard({
  locale,
  primaryColor,
  requiredStamps,
  rewardText,
}: RewardRuleCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold text-slate-950">
        {locale === "es" ? "Regla de lealtad" : "Loyalty rule"}
      </h2>
      <p className="mt-3 text-sm text-slate-600">
        {locale === "es"
          ? `${requiredStamps} sellos para obtener:`
          : `${requiredStamps} stamps to receive:`}
      </p>
      <p className="mt-2 font-bold" style={{ color: primaryColor }}>{rewardText}</p>
    </section>
  );
}
