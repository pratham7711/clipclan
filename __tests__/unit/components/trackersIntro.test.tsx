/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from "@testing-library/react";

jest.mock("@/components/ds", () => ({
  Button: ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
    <button onClick={onClick}>{children}</button>
  ),
}));

import { TrackersIntro } from "@/app/(dashboard)/trackers/TrackersIntro";

/* A new org's plan carries no trackers. On a phone the page subtitle that said
   so is not shown, and this card's button opened a form the server refused
   with "Upgrade", for which there is no page (clipclan.app, 2026-12-01). */
describe("TrackersIntro", () => {
  it("offers the first sound when the plan has trackers", () => {
    const onAdd = jest.fn();
    render(<TrackersIntro onAdd={onAdd} />);
    fireEvent.click(screen.getByRole("button", { name: "Track your first sound" }));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it("says the plan has none, and where to ask, instead of offering a refused form", () => {
    render(<TrackersIntro onAdd={jest.fn()} notOnPlan />);
    expect(screen.queryByRole("button", { name: "Track your first sound" })).toBeNull();
    expect(screen.getByText(/Trackers are not on your plan/)).toBeTruthy();
    const link = screen.getByRole("link", { name: "hello@clipclan.app" });
    expect(link.getAttribute("href")).toMatch(/^mailto:hello@clipclan\.app\?subject=/);
  });
});
