import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { parseLocaleCookie, serializeLocaleCookie, useLocale } from "@/hooks/useLocale";

function clearLocaleCookie() {
  document.cookie = "loyalty_locale=; max-age=0; path=/";
}

function setNavigatorLanguage(language: string) {
  Object.defineProperty(window.navigator, "language", {
    configurable: true,
    value: language,
  });
}

describe("locale cookie helpers", () => {
  it("parses cookies with variable whitespace around separators", () => {
    expect(parseLocaleCookie("session=abc;loyalty_locale=en ; theme=dark")).toBe("en");
  });

  it("adds Secure only in production", () => {
    expect(serializeLocaleCookie("en", false)).toBe(
      "loyalty_locale=en; path=/; max-age=31536000; SameSite=Lax",
    );
    expect(serializeLocaleCookie("en", true)).toBe(
      "loyalty_locale=en; path=/; max-age=31536000; SameSite=Lax; Secure",
    );
  });
});

describe("useLocale", () => {
  afterEach(() => {
    clearLocaleCookie();
    vi.restoreAllMocks();
  });

  it("renders Spanish first and syncs the cookie locale after mount", async () => {
    document.cookie = "loyalty_locale=en; path=/";
    const renderedLocales: string[] = [];

    const { result } = renderHook(() => {
      const state = useLocale();
      renderedLocales.push(state.locale);
      return state;
    });

    expect(renderedLocales[0]).toBe("es");
    await waitFor(() => expect(result.current.locale).toBe("en"));
  });

  it("defers post-mount synchronization to preserve the hydration render", () => {
    document.cookie = "loyalty_locale=en; path=/";
    let synchronizeLocale: VoidFunction | undefined;

    vi.spyOn(globalThis, "queueMicrotask").mockImplementation((callback) => {
      synchronizeLocale = callback;
    });

    const { result } = renderHook(() => useLocale());

    expect(result.current.locale).toBe("es");
    expect(synchronizeLocale).toBeTypeOf("function");

    act(() => synchronizeLocale?.());

    expect(result.current.locale).toBe("en");
  });

  it("falls back to navigator language after mount", async () => {
    clearLocaleCookie();
    setNavigatorLanguage("en-US");

    const { result } = renderHook(() => useLocale());

    await waitFor(() => expect(result.current.locale).toBe("en"));
  });
});
