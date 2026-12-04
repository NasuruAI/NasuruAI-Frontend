import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { hasSeenTour, WelcomeTour } from "./WelcomeTour";

describe("WelcomeTour", () => {
  beforeEach(() => window.localStorage.clear());

  it("reports a user as unseen until completion is recorded", () => {
    expect(hasSeenTour("user-1")).toBe(false);
    window.localStorage.setItem("nasuru:welcome-tour:v1:user-1", "done");
    expect(hasSeenTour("user-1")).toBe(true);
  });

  it("tracks completion per user, so a second account still sees it", () => {
    window.localStorage.setItem("nasuru:welcome-tour:v1:user-1", "done");
    expect(hasSeenTour("user-1")).toBe(true);
    expect(hasSeenTour("user-2")).toBe(false);
  });

  it("renders nothing and does not start the tour once it has been seen", () => {
    window.localStorage.setItem("nasuru:welcome-tour:v1:user-1", "done");
    const { container } = render(<WelcomeTour userId="user-1" firstName="Ada" />);
    expect(container).toBeEmptyDOMElement();
  });
});
