import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { OtpVerificationForm } from "@/components/customer/OtpVerificationForm";

describe("OtpVerificationForm", () => {
  it("shows the local test OTP when provided", () => {
    render(
      <OtpVerificationForm
        locale="es"
        onSubmit={vi.fn()}
        testOtpCode="123456"
      />,
    );

    expect(screen.getByText("Código de prueba: 123456")).toBeInTheDocument();
  });
});
