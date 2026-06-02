import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ScannerContainer } from "@/containers/scanner/ScannerContainer";

describe("scanner container", () => {
  it("shows manual search when camera permission fails", async () => {
    const user = userEvent.setup();
    const deniedScanner = {
      start: vi.fn().mockRejectedValue(new Error("Permission denied")),
      stop: vi.fn(),
    };

    render(<ScannerContainer scanner={deniedScanner} />);
    await user.click(screen.getByRole("button", { name: "Iniciar cámara" }));

    expect(await screen.findByLabelText("Buscar por nombre, teléfono o correo")).toBeVisible();
  });
});
