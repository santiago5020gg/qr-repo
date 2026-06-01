const HANDLE_PATTERN = /^[A-Za-z0-9._]{1,30}$/;
const INSTAGRAM_HOSTS = new Set(["instagram.com", "www.instagram.com"]);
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
  try {
    const url = new URL(input);
    const profilePath = url.pathname.match(/^\/([^/]+)\/?$/);

    if (
      !["http:", "https:"].includes(url.protocol) ||
      !INSTAGRAM_HOSTS.has(url.hostname) ||
      url.username ||
      url.password ||
      url.port ||
      url.hash ||
      !profilePath
    ) {
      throw new Error(INVALID_INSTAGRAM_ERROR);
    }

    return profilePath[1];
  } catch {
    throw new Error(INVALID_INSTAGRAM_ERROR);
  }
}
