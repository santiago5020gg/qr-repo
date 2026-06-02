import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { StampEditor } from "@/components/stamps/StampEditor";

describe("stamp editor", () => {
  it("requires confirmation before removing an active stamp", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();

    render(
      <StampEditor
        currentStamps={2}
        onAdd={vi.fn()}
        onRemove={onRemove}
        requiredStamps={8}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Quitar sello 2" }));

    expect(screen.getByRole("dialog", { name: "Confirmar eliminación" })).toBeVisible();
    expect(onRemove).not.toHaveBeenCalled();
  });
});
