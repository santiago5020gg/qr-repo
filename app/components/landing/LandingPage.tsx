import Link from "next/link";

import { translate, type Locale } from "@/lib/i18n";

type LandingPageProps = {
  locale: Locale;
};

export function LandingPage({ locale }: LandingPageProps) {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#f7f3ec] text-slate-950">
      <div className="absolute -left-32 top-20 -z-10 h-72 w-72 rounded-full bg-amber-200/50 blur-3xl" />
      <div className="absolute -right-24 bottom-10 -z-10 h-80 w-80 rounded-full bg-emerald-200/60 blur-3xl" />

      <section className="mx-auto grid min-h-screen max-w-7xl items-center gap-14 px-6 py-20 md:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:px-14">
        <div>
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.22em] text-emerald-800">
            {translate(locale, "landing.eyebrow")}
          </p>
          <h1 className="max-w-3xl text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            {translate(locale, "landing.headline")}
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-700">
            {translate(locale, "landing.copy")}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              className="rounded-full bg-emerald-800 px-7 py-3.5 text-center text-sm font-bold text-white transition hover:bg-emerald-900"
              href="/registro"
            >
              {translate(locale, "actions.register")}
            </Link>
            <Link
              className="rounded-full border border-slate-300 bg-white/70 px-7 py-3.5 text-center text-sm font-bold text-slate-900 transition hover:border-slate-500"
              href="/ingresar"
            >
              {translate(locale, "actions.login")}
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-8 -z-10 rotate-6 rounded-[2.5rem] bg-amber-300/80" />
          <article className="rounded-[2rem] bg-emerald-900 p-7 text-white shadow-2xl shadow-emerald-950/20 sm:p-9">
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-200">
                  {translate(locale, "landing.preview.label")}
                </p>
                <h2 className="mt-3 text-2xl font-bold">
                  {translate(locale, "landing.preview.title")}
                </h2>
              </div>
              <span className="grid h-12 w-12 place-items-center rounded-full bg-amber-300 text-xl font-black text-emerald-950">
                10
              </span>
            </div>

            <div className="mt-14 grid grid-cols-5 gap-3" aria-hidden="true">
              {Array.from({ length: 10 }, (_, index) => (
                <span
                  className={`aspect-square rounded-full ${
                    index < 7 ? "bg-amber-300" : "border border-emerald-500 bg-emerald-800"
                  }`}
                  key={index}
                />
              ))}
            </div>

            <div className="mt-8 flex items-end justify-between gap-5 border-t border-emerald-700 pt-5">
              <p className="max-w-56 text-sm font-semibold leading-5 text-emerald-100">
                {translate(locale, "landing.preview.reward")}
              </p>
              <p className="shrink-0 text-xs font-bold uppercase tracking-wider text-amber-300">
                {translate(locale, "landing.preview.progress")}
              </p>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
