export async function fetcher<T>(url: string): Promise<T> {
  const response = await fetch(url);
  const data: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : `HTTP ${response.status} ${response.statusText}`.trim();

    throw new Error(message);
  }

  return data as T;
}
