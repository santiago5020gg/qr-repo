export type Locale = "es" | "en";

export type TranslationKey =
  | "nav.dashboard"
  | "nav.qr"
  | "nav.scan"
  | "nav.customers"
  | "nav.settings"
  | "actions.login"
  | "actions.register"
  | "landing.eyebrow"
  | "landing.headline"
  | "landing.copy"
  | "landing.preview.label"
  | "landing.preview.title"
  | "landing.preview.reward"
  | "landing.preview.progress";

const translations: Record<Locale, Record<TranslationKey, string>> = {
  es: {
    "nav.dashboard": "Dashboard",
    "nav.qr": "Código QR",
    "nav.scan": "Escanear",
    "nav.customers": "Clientes",
    "nav.settings": "Configuración",
    "actions.login": "Ingresar",
    "actions.register": "Registrarse",
    "landing.eyebrow": "Lealtad que se siente cercana",
    "landing.headline": "Convierte cada visita en una razón para volver.",
    "landing.copy":
      "Crea una tarjeta digital para tu negocio, premia a tus clientes frecuentes y mantén tu comunidad cerca.",
    "landing.preview.label": "Tarjeta de lealtad",
    "landing.preview.title": "Tu café favorito",
    "landing.preview.reward": "Tu próximo café va por la casa",
    "landing.preview.progress": "7 de 10 visitas",
  },
  en: {
    "nav.dashboard": "Dashboard",
    "nav.qr": "QR Code",
    "nav.scan": "Scan",
    "nav.customers": "Customers",
    "nav.settings": "Settings",
    "actions.login": "Log in",
    "actions.register": "Register",
    "landing.eyebrow": "Loyalty that feels personal",
    "landing.headline": "Turn every visit into a reason to come back.",
    "landing.copy":
      "Create a digital card for your business, reward your regulars, and keep your community close.",
    "landing.preview.label": "Loyalty card",
    "landing.preview.title": "Your favorite coffee shop",
    "landing.preview.reward": "Your next coffee is on us",
    "landing.preview.progress": "7 of 10 visits",
  },
};

export function translate(locale: Locale, key: TranslationKey): string {
  return translations[locale][key];
}
