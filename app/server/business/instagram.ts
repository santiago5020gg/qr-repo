const HANDLE_PATTERN = /^[A-Za-z0-9._]{1,30}$/;
const INSTAGRAM_URL_PATTERN =
  /^https?:\/\/(?:www\.)?instagram\.com\/([A-Za-z0-9._]{1,30})\/?$/;
const INVALID_INSTAGRAM_ERROR = "Instagram no válido";

export function normalizeInstagram(input: string): string {
  const handle = input.startsWith("@")
    ? input.slice(1)
    : HANDLE_PATTERN.test(input)
      ? input
      : extractHandleFromUrl(input);

  if (!HANDLE_PATTERN.test(handle)) {
    throw new Error(INVALID_INSTAGRAM_ERROR);
  }

  return handle;
}

function extractHandleFromUrl(input: string): string {
  const match = input.match(INSTAGRAM_URL_PATTERN);

  if (!match) {
    throw new Error(INVALID_INSTAGRAM_ERROR);
  }

  return match[1];
}
