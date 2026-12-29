// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const openDemoRoom = async () => {
  window.history.pushState({}, "", "/?demo");
  vi.resetModules();
  const { default: VaultPage } = await import("./VaultPage");
  const user = userEvent.setup();
  render(<VaultPage />);
  await user.type(screen.getByLabelText("Room code"), "1234");
  await user.click(screen.getByRole("button", { name: "Join room" }));
  await screen.findByText("Run 5 km");
  return user;
};

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("demo room", () => {
  it("adds a mission", async () => {
    const user = await openDemoRoom();
    await user.type(screen.getByLabelText("Goal"), "Stretch");
    await user.type(screen.getByLabelText("Penalty"), "Wash the car");
    await user.click(screen.getByRole("button", { name: "Add mission" }));
    expect(await screen.findByText("Stretch")).toBeTruthy();
  });

  it("awards points for a finished mission", async () => {
    const user = await openDemoRoom();
    await user.click(screen.getAllByRole("button", { name: "I did it" })[0]);
    expect(await screen.findByText("Done by Demo Player")).toBeTruthy();
    expect(screen.getByText("Agent, 50 points")).toBeTruthy();
  });

  it("deletes a mission", async () => {
    const user = await openDemoRoom();
    await user.click(screen.getAllByRole("button", { name: "Delete" })[0]);
    expect(await screen.findByText("Mission deleted")).toBeTruthy();
    expect(screen.queryByText("Run 5 km")).toBeNull();
  });
});
