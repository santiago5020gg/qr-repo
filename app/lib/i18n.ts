export type Locale = "es" | "en";

export type TranslationKey =
  | "nav.dashboard"
  | "nav.qr"
  | "nav.scan"
  | "nav.customers"
  | "nav.settings"
  | "actions.login"
  | "actions.register";

const translations: Record<Locale, Record<TranslationKey, string>> = {
  es: {
    "nav.dashboard": "Dashboard",
    "nav.qr": "Código QR",
    "nav.scan": "Escanear",
    "nav.customers": "Clientes",
    "nav.settings": "Configuración",
    "actions.login": "Ingresar",
    "actions.register": "Registrarse",
  },
  en: {
    "nav.dashboard": "Dashboard",
    "nav.qr": "QR Code",
    "nav.scan": "Scan",
    "nav.customers": "Customers",
    "nav.settings": "Settings",
    "actions.login": "Log in",
    "actions.register": "Register",
  },
};

export function translate(locale: Locale, key: TranslationKey): string {
  return translations[locale][key];
}
