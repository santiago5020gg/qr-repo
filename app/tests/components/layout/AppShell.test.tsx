import { render, screen } from "@testing-library/react";
import Link from "next/link";
import { expect, it } from "vitest";

import { AppShell } from "@/components/layout/AppShell";

it("renders brand, navigation, content, and logout slots", () => {
  render(
    <AppShell
      brand={<span>Acme Coffee</span>}
      logout={<button type="button">Log out</button>}
      navigation={<a href="/dashboard">Dashboard</a>}
    >
      <h1>Customers</h1>
    </AppShell>,
  );

  expect(screen.getAllByText("Acme Coffee")).toHaveLength(2);
  expect(screen.getAllByRole("link", { name: "Dashboard" })).toHaveLength(2);
  expect(screen.getByRole("heading", { name: "Customers" })).toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: "Log out" })).toHaveLength(2);
});

it("shows compact owner navigation on small screens", () => {
  render(
    <AppShell brand={<span>Acme Coffee</span>} navigation={<Link href="/panel">Dashboard</Link>}>
      <main>Content</main>
    </AppShell>,
  );

  expect(screen.getByLabelText("Abrir menu")).toBeVisible();
});

it("exposes the owner brand color as a css variable", () => {
  render(
    <AppShell
      brand={<span>Acme Coffee</span>}
      brandColor="#123456"
      navigation={<a href="/dashboard">Dashboard</a>}
    >
      <h1>Customers</h1>
    </AppShell>,
  );

  expect(screen.getByTestId("owner-shell")).toHaveStyle({
    "--owner-brand": "#123456",
  });
});
