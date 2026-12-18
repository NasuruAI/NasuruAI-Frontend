import { render, screen } from "@testing-library/react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { afterEach, describe, expect, it, vi } from "vitest";
import { API_ERROR_TOAST_EVENT } from "@/lib/api";
import { Alert, AlertAction, AlertDescription, AlertTitle, ErrorToast } from "./alert";
import { Badge, CountBadge } from "./badge";
import { Button } from "./button";
import { Empty, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "./empty";
import { Progress } from "./progress";
import { Skeleton } from "./skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Button", () => {
  it("is type=button by default so it never submits a form by accident", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("type", "button");
  });

  it("swaps its icon for a spinner while loading and keeps the label", () => {
    const { container } = render(
      <Button loading>
        <Plus aria-hidden data-testid="icon" />
        Add
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Add" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector("[data-slot=spinner]")).not.toBeNull();
    expect(button.className).toContain("[&>svg:not([data-slot=spinner])]:hidden");
  });

  it("renders a link when asChild, styled as a button", () => {
    render(
      <Button asChild variant="outline">
        <Link href="/ai/plan">Open plan</Link>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Open plan" });
    expect(link).toHaveAttribute("href", "/ai/plan");
    expect(link).not.toHaveAttribute("type");
    expect(link).toHaveAttribute("data-variant", "outline");
  });
});

describe("Badge", () => {
  it("labels with words and the tone's classes", () => {
    render(<Badge variant="success">Eligible</Badge>);
    expect(screen.getByText("Eligible")).toHaveAttribute("data-variant", "success");
  });

  it("CountBadge hides at zero, caps at 99+ and reads the full count", () => {
    const { rerender, container } = render(<CountBadge count={0} label="unread" />);
    expect(container).toBeEmptyDOMElement();
    rerender(<CountBadge count={120} label="unread" />);
    expect(screen.getByText("99+")).toBeInTheDocument();
    expect(screen.getByText("120 unread")).toHaveClass("sr-only");
  });
});

describe("Alert", () => {
  it("announces warnings politely and danger assertively", () => {
    const { rerender } = render(
      <Alert variant="warning">
        <AlertTitle>Figures awaiting re-check</AlertTitle>
      </Alert>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Figures awaiting re-check");
    rerender(
      <Alert variant="danger">
        <AlertTitle>Couldn&apos;t reach the form</AlertTitle>
        <AlertDescription>Try again.</AlertDescription>
        <AlertAction>
          <Button size="sm">Try again</Button>
        </AlertAction>
      </Alert>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't reach the form");
  });

  it("offers Dismiss when it can be dismissed", () => {
    const onDismiss = vi.fn();
    render(
      <Alert onDismiss={onDismiss}>
        <AlertTitle>Saved</AlertTitle>
      </Alert>,
    );
    screen.getByRole("button", { name: "Dismiss" }).click();
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("ErrorToast publishes the error as a toast and renders nothing", () => {
    const heard: string[] = [];
    const listener = (event: Event) =>
      heard.push((event as CustomEvent<{ message: string }>).detail.message);
    window.addEventListener(API_ERROR_TOAST_EVENT, listener);
    const { container } = render(
      <ErrorToast title="We couldn't load your plan.">
        <p>Reload to try again.</p>
      </ErrorToast>,
    );
    window.removeEventListener(API_ERROR_TOAST_EVENT, listener);
    expect(container).toBeEmptyDOMElement();
    expect(heard).toEqual(["We couldn't load your plan. Reload to try again."]);
  });
});

describe("Empty", () => {
  it("has a heading, a sentence and an action", () => {
    render(
      <Empty>
        <EmptyMedia>
          <Plus />
        </EmptyMedia>
        <EmptyTitle>No documents yet</EmptyTitle>
        <EmptyDescription>Upload your passport to start.</EmptyDescription>
        <EmptyContent>
          <Button>Upload</Button>
        </EmptyContent>
      </Empty>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "No documents yet" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Upload" })).toBeVisible();
  });
});

describe("Progress", () => {
  it("shows the percentage and names the bar after its label", () => {
    render(<Progress value={2} max={4} label="2 of 4 ready" />);
    const bar = screen.getByRole("progressbar", { name: "2 of 4 ready" });
    expect(bar).toHaveAttribute("aria-valuenow", "2");
    expect(bar).toHaveAttribute("aria-valuemax", "4");
    expect(screen.getByText("50%")).toBeInTheDocument();
  });
});

describe("Skeleton", () => {
  it("is hidden from assistive tech", () => {
    const { container } = render(<Skeleton className="h-4" />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });
});

describe("Table", () => {
  it("is a captioned, scrollable table", () => {
    render(
      <Table className="min-w-[40rem]">
        <TableCaption>Routes</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Route</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Blue Card</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const table = screen.getByRole("table", { name: "Routes" });
    expect(table.parentElement).toHaveClass("overflow-x-auto");
    expect(screen.getByRole("columnheader", { name: "Route" })).toBeInTheDocument();
  });
});
