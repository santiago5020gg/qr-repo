export const DEFAULT_BRAND_COLOR = "#6366F1";

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

function hexToRgb(hexColor: string) {
  const value = hexColor.replace("#", "");
  return {
    blue: Number.parseInt(value.slice(4, 6), 16),
    green: Number.parseInt(value.slice(2, 4), 16),
    red: Number.parseInt(value.slice(0, 2), 16),
  };
}

function rgba(hexColor: string, alpha: number) {
  const rgb = hexToRgb(hexColor);
  return `rgba(${rgb.red}, ${rgb.green}, ${rgb.blue}, ${alpha})`;
}

export function normalizeBrandColor(color?: string | null) {
  const normalized = color?.trim().toUpperCase();
  return normalized && HEX_COLOR_PATTERN.test(normalized)
    ? normalized
    : DEFAULT_BRAND_COLOR;
}

export function getBrandTheme(color?: string | null) {
  const brandColor = normalizeBrandColor(color);
  return {
    brandColor,
    brandColorBorder: rgba(brandColor, 0.28),
    brandColorHover: rgba(brandColor, 0.9),
    brandColorSoft: rgba(brandColor, 0.12),
  };
}
