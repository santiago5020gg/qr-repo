import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";

describe("LocaleSwitcher", () => {
  it("changes locale when the user selects English", async () => {
    const onLocaleChange = vi.fn();
    const user = userEvent.setup();

    render(<LocaleSwitcher locale="es" onLocaleChange={onLocaleChange} />);
    await user.click(screen.getByRole("button", { name: "Inglés" }));

    expect(onLocaleChange).toHaveBeenCalledWith("en");
  });

  it("uses descriptive Spanish accessible names", () => {
    render(<LocaleSwitcher locale="es" onLocaleChange={vi.fn()} />);

    expect(screen.getByRole("group", { name: "Seleccionar idioma" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Español" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Inglés" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("localizes accessible names in English", () => {
    render(<LocaleSwitcher locale="en" onLocaleChange={vi.fn()} />);

    expect(screen.getByRole("group", { name: "Select language" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Spanish" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
